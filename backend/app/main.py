from __future__ import annotations

import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import time
import urllib.request
import urllib.error
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field

APP_ENV = os.getenv("APP_ENV", "development")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_TEXT_MODEL = os.getenv("GEMINI_TEXT_MODEL", "gemini-3.1-flash-lite")
GEMINI_IMAGE_MODEL = os.getenv("GEMINI_IMAGE_MODEL", "gemini-3.1-flash-image")
VOLCENGINE_API_KEY = os.getenv("VOLCENGINE_API_KEY", "")
VOLCENGINE_IMAGE_MODEL = os.getenv("VOLCENGINE_IMAGE_MODEL", "doubao-seedream-5-0-pro-260628")
VOLCENGINE_VISION_MODEL = os.getenv("VOLCENGINE_VISION_MODEL", "doubao-seed-1-6-vision-250815")
VOLCENGINE_BASE_URL = os.getenv("VOLCENGINE_BASE_URL", "https://ark.cn-beijing.volces.com/api/v3")
ACCESS_PASSWORD = os.getenv("ONPOINT_ACCESS_PASSWORD", "")
SESSION_SECRET = os.getenv("ONPOINT_SESSION_SECRET", "")
ALLOWED_ORIGINS = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",") if x.strip()]

logger = logging.getLogger('onpoint.api')

app = FastAPI(title="ONPOINT AI API", version="0.2.0", docs_url="/api/docs" if APP_ENV != "production" else None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
)


class LoginRequest(BaseModel):
    password: str = Field(min_length=1, max_length=256)


class ImageReference(BaseModel):
    mime_type: Literal["image/jpeg", "image/png", "image/webp"]
    data_base64: str = Field(min_length=16, max_length=12_000_000)


class GenerationRequest(BaseModel):
    project_name: str = Field(min_length=1, max_length=160)
    vehicle_type: str = Field(min_length=1, max_length=100)
    target_market: str = Field(default="Global", max_length=100)
    target_user: str = Field(default="", max_length=1000)
    design_brief: str = Field(min_length=10, max_length=5000)
    constraints: str = Field(default="", max_length=3000)
    design_theme: str = Field(default="", max_length=500)
    style: str = Field(default="", max_length=300)
    innovation_level: int = Field(default=7, ge=1, le=10)
    extra_direction: str = Field(default="", max_length=3000)
    candidate_count: int = Field(default=1, ge=1, le=4)
    references: list[ImageReference] = Field(default_factory=list, max_length=4)


class ReferenceAnalysisRequest(BaseModel):
    references: list[ImageReference] = Field(min_length=1, max_length=4)
    focus: str = Field(default="比例、姿态、体块、结构、曲面、灯光与材料", max_length=1000)


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _issue_token() -> str:
    if not SESSION_SECRET:
        raise HTTPException(status_code=503, detail="服务端尚未配置 ONPOINT_SESSION_SECRET")
    now = int(time.time())
    header = _b64url(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    payload = _b64url(json.dumps({"sub": "onpoint-user", "iat": now, "exp": now + 12 * 3600}).encode())
    signing = f"{header}.{payload}".encode()
    signature = hmac.new(SESSION_SECRET.encode(), signing, hashlib.sha256).digest()
    return f"{header}.{payload}.{_b64url(signature)}"


def require_session(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="请先登录 ONPOINT AI")
    token = authorization[7:].strip()
    try:
        header, payload, signature = token.split(".")
        expected = _b64url(hmac.new(SESSION_SECRET.encode(), f"{header}.{payload}".encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(signature, expected):
            raise ValueError("signature")
        claims = json.loads(base64.urlsafe_b64decode(payload + "=" * (-len(payload) % 4)))
        if claims.get("exp", 0) < time.time():
            raise ValueError("expired")
        return claims
    except Exception:
        raise HTTPException(status_code=401, detail="登录已失效，请重新登录")


def _client() -> genai.Client:
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="服务端尚未配置 GEMINI_API_KEY")
    return genai.Client(api_key=GEMINI_API_KEY)


def _decode_reference(ref: ImageReference) -> bytes:
    try:
        data = base64.b64decode(ref.data_base64, validate=True)
    except Exception:
        raise HTTPException(status_code=400, detail="参考图片编码无效")
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="单张参考图片不能超过 8MB")
    return data


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "onpoint-ai-api",
        "version": "0.2.0",
        "image_model_configured": bool(GEMINI_API_KEY),
        "session_configured": bool(SESSION_SECRET and ACCESS_PASSWORD),
    }


@app.post("/api/auth/login")
def login(body: LoginRequest):
    if not ACCESS_PASSWORD or not SESSION_SECRET:
        raise HTTPException(status_code=503, detail="登录服务未配置，请联系项目管理员")
    if not hmac.compare_digest(body.password, ACCESS_PASSWORD):
        raise HTTPException(status_code=401, detail="访问口令不正确")
    return {"access_token": _issue_token(), "token_type": "bearer", "expires_in": 43200}


@app.post("/api/v1/references/analyze")
def analyze_references(body: ReferenceAnalysisRequest, _: dict = Depends(require_session)):
    """Analyze reference images with Volcengine Ark vision; Gemini is not required."""
    if not VOLCENGINE_API_KEY:
        raise HTTPException(status_code=503, detail="服务端尚未配置 VOLCENGINE_API_KEY")
    request_id = secrets.token_hex(4)
    user_content = [{
        "type": "text",
        "text": (
            "你是一名资深汽车造型设计总监。请分析用户上传的参考图，提取可迁移的设计规律，而不是复述物体。"
            f"重点维度：{body.focus}。请用中文输出：1.可观察事实；2.造型特征；3.可迁移设计原则；"
            "4.转译到汽车外饰时的建议；5.不建议直接复制的部分。无法确认的信息请明确标注，不要臆测。"
        ),
    }]
    for ref in body.references:
        encoded = base64.b64encode(_decode_reference(ref)).decode("ascii")
        user_content.append({
            "type": "image_url",
            "image_url": {"url": f"data:{ref.mime_type};base64,{encoded}"},
        })
    payload = {
        "model": VOLCENGINE_VISION_MODEL,
        "messages": [{"role": "user", "content": user_content}],
        "max_tokens": 3000,
        "temperature": 0.2,
        "stream": False,
    }
    request = urllib.request.Request(
        f"{VOLCENGINE_BASE_URL.rstrip('/')}/chat/completions",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {VOLCENGINE_API_KEY}",
        },
        method="POST",
    )
    try:
        logger.info("reference_analysis[%s] provider_request model=%s images=%s", request_id, VOLCENGINE_VISION_MODEL, len(body.references))
        with urllib.request.urlopen(request, timeout=120) as response:
            result = json.loads(response.read().decode("utf-8"))
        choices = result.get("choices") or []
        message = choices[0].get("message", {}) if choices else {}
        content = message.get("content", "")
        if isinstance(content, list):
            content = "\n".join(
                part.get("text", "") for part in content
                if isinstance(part, dict) and part.get("type") in ("text", "output_text")
            )
        if not isinstance(content, str) or not content.strip():
            raise RuntimeError("视觉模型未返回有效文本分析")
        logger.info("reference_analysis[%s] completed model=%s", request_id, VOLCENGINE_VISION_MODEL)
        return {"analysis": content.strip(), "model": VOLCENGINE_VISION_MODEL}
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:700]
        logger.exception("reference_analysis[%s] provider_http_error status=%s", request_id, exc.code)
        raise HTTPException(status_code=502, detail=f"火山引擎视觉分析失败（HTTP {exc.code}）：{detail}")
    except urllib.error.URLError as exc:
        logger.exception("reference_analysis[%s] provider_network_error", request_id)
        raise HTTPException(status_code=502, detail=f"火山引擎视觉分析网络请求失败：{str(exc.reason)[:300]}")
    except Exception as exc:
        logger.exception("reference_analysis[%s] analysis_error", request_id)
        raise HTTPException(status_code=502, detail=f"参考图分析失败：{str(exc)[:400]}")


@app.post("/api/v1/concepts/generate")
def generate_concepts(body: GenerationRequest, _: dict = Depends(require_session)):
    client = _client()
    prompt = f"""
你是一名世界级汽车概念设计总监与汽车视觉创意专家。请生成一张高质量汽车概念设计视觉图。
项目：{body.project_name}
车型：{body.vehicle_type}；目标市场：{body.target_market}
目标用户：{body.target_user}
设计任务：{body.design_brief}
主导主题：{body.design_theme}
审美风格：{body.style}
创新程度：{body.innovation_level}/10
必须遵守：{body.constraints}
本轮补充：{body.extra_direction}
设计要求：
- 重点表现完整汽车的整车比例、姿态、轮径、座舱体量、前后悬和轮廓关系。
- 建立清晰的主形面、体块结构、曲面张力与前后端识别特征。
- 设计必须具有原创性和专业汽车设计美感，避免常规量产车套壳、无意义装饰堆砌。
- 视觉表达为高质量汽车设计概念渲染，完整车辆，前方四分之三视角，干净摄影棚背景。
- 参考图只提取形态规律与设计逻辑，不复制其具体产品或商标。
- 画面中不要出现文字、标签、水印、拼贴边框或多个视角。
只输出图像，不要输出文字说明。
"""
    contents: list = [{"type": "text", "text": prompt}]
    for ref in body.references:
        contents.append({
            "type": "image",
            "mime_type": ref.mime_type,
            "data": base64.b64encode(_decode_reference(ref)).decode("ascii"),
        })
    outputs = []
    try:
        for index in range(body.candidate_count):
            interaction = client.interactions.create(
                model=GEMINI_IMAGE_MODEL,
                input=contents,
                response_format={"type": "image", "mime_type": "image/png", "aspect_ratio": "16:9", "image_size": "2K"},
            )
            image_data = None
            mime_type = "image/png"
            output_image = getattr(interaction, "output_image", None)
            if output_image and getattr(output_image, "data", None):
                image_data = base64.b64decode(output_image.data)
                mime_type = getattr(output_image, "mime_type", None) or mime_type
            if not image_data:
                for step in (getattr(interaction, "steps", None) or []):
                    if getattr(step, "type", None) == "model_output":
                        for part in (getattr(step, "content", None) or []):
                            if getattr(part, "type", None) == "image" and getattr(part, "data", None):
                                image_data = base64.b64decode(part.data)
                                mime_type = getattr(part, "mime_type", None) or mime_type
                                break
                    if image_data:
                        break
            if not image_data:
                raise RuntimeError("模型没有返回图像内容")
            outputs.append({"index": index + 1, "mime_type": mime_type, "data_base64": base64.b64encode(image_data).decode("ascii")})
        return {"status": "completed", "model": GEMINI_IMAGE_MODEL, "outputs": outputs}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"概念图生成失败：{str(exc)[:500]}")

@app.post("/api/v1/concepts/generate/seedream")
def generate_seedream_concepts(body: GenerationRequest, _: dict = Depends(require_session)):
    """Generate automotive concept images through Volcengine Ark Seedream."""
    request_id = secrets.token_hex(4)
    started = time.monotonic()
    logger.info("seedream[%s] request_received model=%s candidates=%s refs=%s", request_id, VOLCENGINE_IMAGE_MODEL, body.candidate_count, len(body.references))
    if not VOLCENGINE_API_KEY:
        raise HTTPException(status_code=503, detail="服务端尚未配置 VOLCENGINE_API_KEY")
    prompt = f"""你是一名世界级汽车概念设计总监与汽车视觉创意专家。生成一张高质量汽车概念设计视觉图。
项目：{body.project_name}
车型：{body.vehicle_type}；目标市场：{body.target_market}
目标用户：{body.target_user}
设计任务：{body.design_brief}
主导主题：{body.design_theme}
审美风格：{body.style}
创新程度：{body.innovation_level}/10
必须遵守：{body.constraints}
本轮补充：{body.extra_direction}
设计要求：完整汽车、前方四分之三视角、整车比例姿态准确、轮径与座舱体量协调、主形面清晰、曲面张力精致、前后端识别鲜明；保持汽车结构可信，避免量产车套壳与无意义装饰；高质量专业汽车设计渲染，干净摄影棚背景；不要文字、水印或拼贴。"""
    images = [
        f"data:{ref.mime_type};base64,{base64.b64encode(_decode_reference(ref)).decode('ascii')}"
        for ref in body.references
    ]
    outputs = []
    for index in range(body.candidate_count):
        logger.info("seedream[%s] candidate_start index=%s", request_id, index + 1)
        payload = {
            "model": VOLCENGINE_IMAGE_MODEL,
            "prompt": prompt,
            "size": "2K",
            "output_format": "png",
            "response_format": "b64_json",
            "watermark": False,
        }
        if images:
            payload["image"] = images if len(images) > 1 else images[0]
        request = urllib.request.Request(
            f"{VOLCENGINE_BASE_URL.rstrip('/')}/images/generations",
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {VOLCENGINE_API_KEY}",
            },
            method="POST",
        )
        try:
            logger.info("seedream[%s] provider_request_start index=%s", request_id, index + 1)
            with urllib.request.urlopen(request, timeout=240) as response:
                raw = response.read()
                logger.info("seedream[%s] provider_response status=%s bytes=%s elapsed=%.1fs", request_id, response.status, len(raw), time.monotonic()-started)
                result = json.loads(raw.decode("utf-8"))
            logger.info("seedream[%s] provider_payload keys=%s", request_id, list(result.keys()))
            for item in result.get("data", []):
                encoded = item.get("b64_json")
                if not encoded and item.get("url"):
                    with urllib.request.urlopen(item["url"], timeout=60) as image_response:
                        encoded = base64.b64encode(image_response.read()).decode("ascii")
                if encoded:
                    logger.info("seedream[%s] image_received index=%s encoded_chars=%s", request_id, index + 1, len(encoded))
                    outputs.append({
                        "index": len(outputs) + 1,
                        "mime_type": "image/png" if item.get("output_format", "png") == "png" else "image/jpeg",
                        "data_base64": encoded,
                    })
        except urllib.error.HTTPError as exc:
            logger.exception("seedream[%s] provider_http_error index=%s status=%s", request_id, index + 1, exc.code)
            detail = exc.read().decode("utf-8", errors="replace")[:700]
            raise HTTPException(status_code=502, detail=f"Seedream API 调用失败（HTTP {exc.code}）：{detail}")
        except urllib.error.URLError as exc:
            logger.exception("seedream[%s] provider_network_error index=%s", request_id, index + 1)
            raise HTTPException(status_code=502, detail=f"Seedream 网络请求失败：{str(exc.reason)[:300]}")
        except Exception as exc:
            logger.exception("seedream[%s] generation_error index=%s", request_id, index + 1)
            raise HTTPException(status_code=502, detail=f"Seedream 图像生成失败：{str(exc)[:400]}")
    if not outputs:
        raise HTTPException(status_code=502, detail="Seedream 请求成功，但没有返回可用图像")
    logger.info("seedream[%s] completed images=%s elapsed=%.1fs", request_id, len(outputs), time.monotonic()-started)
    return {"status": "completed", "model": VOLCENGINE_IMAGE_MODEL, "outputs": outputs}
