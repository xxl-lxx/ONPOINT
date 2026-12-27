from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import re
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from typing import Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from .model_registry import public_catalog, model_catalog

APP_ENV = os.getenv("APP_ENV", "development")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_TEXT_MODEL = os.getenv("GEMINI_TEXT_MODEL", "gemini-3.1-flash-lite")
GEMINI_IMAGE_MODEL = os.getenv("GEMINI_IMAGE_MODEL", "gemini-3.1-flash-image")
ACCESS_PASSWORD = os.getenv("ONPOINT_ACCESS_PASSWORD", "")
SESSION_SECRET = os.getenv("ONPOINT_SESSION_SECRET", "")
ALLOWED_ORIGINS = [x.strip() for x in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",") if x.strip()]

app = FastAPI(title="ONPOINT AI API", version="2.0.0", docs_url="/api/docs" if APP_ENV != "production" else None)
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
    models = public_catalog()
    providers = sorted({m["provider"] for m in models})
    return {
        "status": "ok",
        "service": "onpoint-ai-api",
        "version": "2.0.0",
        "platform": "ONPOINT V2",
        "providers": {provider: any(m["configured"] for m in models if m["provider"] == provider) for provider in providers},
        "video_model_configured": any("video_generation" in m["capabilities"] and m["configured"] for m in models),
        "image_model_configured": any("image_generation" in m["capabilities"] and m["configured"] for m in models),
        "vision_model_configured": any("vision" in m["capabilities"] and m["configured"] for m in models),
        "session_configured": bool(SESSION_SECRET and ACCESS_PASSWORD),
    }



@app.get("/api/v2/models")
def list_models(_: dict = Depends(require_session)):
    """Return provider-neutral model capabilities and configuration state; never return secrets."""
    return {"models": public_catalog()}


@app.get("/api/v2/capabilities")
def list_capabilities(_: dict = Depends(require_session)):
    models = public_catalog()
    return {
        "capabilities": {
            capability: [m["key"] for m in models if capability in m["capabilities"] and m["configured"]]
            for capability in ("text", "vision", "image_generation", "video_generation")
        }
    }


@app.post("/api/v2/models/{model_key}/test")
def test_model(model_key: str, _: dict = Depends(require_session)):
    """Safe text-only connectivity test for Ark-compatible chat-completions endpoints."""
    configs = {m.key: m for m in model_catalog()}
    config = configs.get(model_key)
    if not config:
        raise HTTPException(status_code=404, detail="模型配置不存在")
    if not config.configured:
        raise HTTPException(status_code=409, detail="模型尚未配置完整，请检查供应商密钥与模型/接入点 ID")
    if config.provider != "volcengine":
        raise HTTPException(status_code=501, detail="该供应商的连接测试适配器尚未实现")
    key = os.getenv("VOLCENGINE_API_KEY") or os.getenv("ARK_API_KEY")
    payload = {
        "model": config.model_id,
        "messages": [{"role": "user", "content": "Reply with exactly: ONPOINT_CONNECTION_OK"}],
        "max_tokens": 24,
        "temperature": 0,
        "stream": False,
    }
    req = Request(
        config.base_url.rstrip("/") + "/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
        method="POST",
    )
    started = time.time()
    try:
        with urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode("utf-8"))
        choices = data.get("choices") or []
        output = (choices[0].get("message") or {}).get("content", "") if choices else ""
        return {"status": "ok", "model": config.model_id, "latency_ms": round((time.time()-started)*1000), "response_received": bool(output)}
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:500]
        code = {401: "AUTH_FAILED", 403: "PERMISSION_DENIED", 404: "MODEL_OR_ENDPOINT_NOT_FOUND", 429: "RATE_LIMITED"}.get(exc.code, "PROVIDER_ERROR")
        raise HTTPException(status_code=502, detail={"code": code, "provider_status": exc.code, "message": detail})
    except Exception as exc:
        raise HTTPException(status_code=502, detail={"code": "NETWORK_OR_TIMEOUT", "message": str(exc)[:300]})

@app.post("/api/auth/login")
def login(body: LoginRequest):
    if not ACCESS_PASSWORD or not SESSION_SECRET:
        raise HTTPException(status_code=503, detail="登录服务未配置，请联系项目管理员")
    if not hmac.compare_digest(body.password, ACCESS_PASSWORD):
        raise HTTPException(status_code=401, detail="访问口令不正确")
    return {"access_token": _issue_token(), "token_type": "bearer", "expires_in": 43200}


@app.post("/api/v1/references/analyze")
def analyze_references(body: ReferenceAnalysisRequest, _: dict = Depends(require_session)):
    config = next((m for m in model_catalog() if m.key == "ark-vision"), None)
    key = os.getenv("VOLCENGINE_API_KEY") or os.getenv("ARK_API_KEY")
    if not key or not config or not config.model_id:
        raise HTTPException(status_code=503, detail="Doubao Vision 未配置 API Key 或 Endpoint ID")
    content = [{
        "type": "text",
        "text": (
            "你是一名资深汽车造型设计总监。分析参考图并提取可迁移设计规律。"
            f"重点：{body.focus}。中文输出：1可观察事实；2比例姿态与体块；3曲面/结构/灯具特征；"
            "4可迁移设计原则；5转译到汽车外饰的建议；6不应复制的内容。不要臆测不可见信息。"
        ),
    }]
    for ref in body.references:
        encoded = base64.b64encode(_decode_reference(ref)).decode("ascii")
        content.append({"type": "image_url", "image_url": {"url": f"data:{ref.mime_type};base64,{encoded}"}})
    payload = {"model": config.model_id, "messages": [{"role": "user", "content": content}],
               "max_tokens": 3000, "temperature": 0.2, "stream": False}
    req = Request(config.base_url.rstrip("/") + "/chat/completions",
                  data=json.dumps(payload, ensure_ascii=False).encode(),
                  headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"}, method="POST")
    try:
        with urlopen(req, timeout=120) as response:
            data = json.loads(response.read().decode())
        choices = data.get("choices") or []
        message = choices[0].get("message", {}) if choices else {}
        result = message.get("content", "")
        if isinstance(result, list):
            result = "\\n".join(part.get("text", "") for part in result if isinstance(part, dict))
        if not isinstance(result, str) or not result.strip():
            raise RuntimeError("视觉模型未返回有效分析文本")
        return {"analysis": result.strip(), "model": config.model_id}
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:600]
        code = {401:"AUTH_FAILED",403:"PERMISSION_DENIED",404:"MODEL_OR_ENDPOINT_NOT_FOUND",429:"RATE_LIMITED"}.get(exc.code,"PROVIDER_ERROR")
        raise HTTPException(status_code=502, detail={"code":code,"provider_status":exc.code,"message":detail})
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"火山视觉分析失败：{str(exc)[:400]}")


@app.post("/api/v1/concepts/generate/seedream")
@app.post("/api/v1/concepts/generate")
def generate_concepts(body: GenerationRequest, _: dict = Depends(require_session)):
    key = os.getenv("VOLCENGINE_API_KEY") or os.getenv("ARK_API_KEY")
    model = os.getenv("VOLCENGINE_IMAGE_MODEL", "doubao-seedream-5-0-pro-260628")
    base = os.getenv("VOLCENGINE_BASE_URL", "https://ark.cn-beijing.volces.com/api/v3")
    if not key:
        raise HTTPException(status_code=503, detail="未配置火山方舟 API Key")
    prompt = f"""汽车设计概念渲染。项目：{body.project_name}；车型：{body.vehicle_type}；
市场：{body.target_market}；用户：{body.target_user}；设计任务：{body.design_brief}；
设计主题：{body.design_theme}；风格：{body.style}；创新程度：{body.innovation_level}/10；
约束：{body.constraints}；补充：{body.extra_direction}。
要求：完整车辆、前方四分之三视角、优秀整车比例和姿态、清晰体块与曲面张力、
原创汽车设计语言、高级摄影棚渲染；不要文字、水印、拼贴或多视角。"""
    payload = {"model": model, "prompt": prompt, "size": "2K",
               "optimize_prompt_options": {"mode": "fast"},
               "response_format": "url", "watermark": True}
    if body.references:
        refs = [f"data:{r.mime_type};base64,{r.data_base64}" for r in body.references]
        payload["image"] = refs[0] if len(refs) == 1 else refs
    req = Request(base.rstrip("/") + "/images/generations",
                  data=json.dumps(payload, ensure_ascii=False).encode(),
                  headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"}, method="POST")
    outputs = []
    try:
        for index in range(body.candidate_count):
            with urlopen(req, timeout=240) as response:
                data = json.loads(response.read().decode())
            for item in data.get("data", []):
                image_url = item.get("url")
                if not image_url:
                    continue
                image_req = Request(image_url, headers={"User-Agent": "ONPOINT/2.0"})
                with urlopen(image_req, timeout=60) as image_response:
                    image_bytes = image_response.read()
                outputs.append({"index": len(outputs)+1, "mime_type": "image/png",
                                "data_base64": base64.b64encode(image_bytes).decode("ascii")})
        if not outputs:
            raise RuntimeError("Seedream 未返回可下载的图片 URL")
        return {"status":"completed","model":model,"outputs":outputs}
    except HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:600]
        code = {401:"AUTH_FAILED",403:"PERMISSION_DENIED",404:"MODEL_OR_ENDPOINT_NOT_FOUND",429:"RATE_LIMITED"}.get(exc.code,"PROVIDER_ERROR")
        raise HTTPException(status_code=502, detail={"code":code,"provider_status":exc.code,"message":detail})
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Seedream 生成失败：{str(exc)[:500]}")


class VideoRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=1500)
    image: ImageReference


def _ark_video(task_id="", payload=None):
    key = os.getenv("ARK_API_KEY")
    if not key or not os.getenv("SEEDANCE_MODEL"):
        raise HTTPException(503, "请在后端配置 ARK_API_KEY 和 SEEDANCE_MODEL")
    url = "https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks"
    if task_id:
        if not re.fullmatch(r"[a-zA-Z0-9_-]{1,128}", task_id):
            raise HTTPException(400, "任务编号无效")
        url += "/" + task_id
    req = Request(url, data=json.dumps(payload).encode() if payload else None,
                  headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"})
    try:
        with urlopen(req, timeout=45) as response:
            return json.load(response)
    except HTTPError as exc:
        raise HTTPException(502, f"方舟返回 HTTP {exc.code}，请检查模型权限与额度")
    except (OSError, ValueError):
        raise HTTPException(502, "方舟请求异常，请先核对任务记录再重试")


@app.post("/api/v1/videos")
def create_video(body: VideoRequest, _: dict = Depends(require_session)):
    _decode_reference(body.image)
    data = f"data:{body.image.mime_type};base64,{body.image.data_base64}"
    result = _ark_video(payload={"model": os.getenv("SEEDANCE_MODEL"), "content": [
        {"type": "text", "text": body.prompt},
        {"type": "image_url", "image_url": {"url": data}, "role": "first_frame"}
    ]})
    if not result.get("id"):
        raise HTTPException(502, "方舟未返回任务编号")
    return {"id": result["id"]}


@app.get("/api/v1/videos/{task_id}")
def video_status(task_id: str, _: dict = Depends(require_session)):
    result = _ark_video(task_id)
    return {"status": result.get("status"), "video_url": (result.get("content") or {}).get("video_url")}
