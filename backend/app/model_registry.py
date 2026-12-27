"""Provider configuration and capability registry for ONPOINT V2."""
from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Literal


Capability = Literal["text", "vision", "image_generation", "video_generation"]


@dataclass(frozen=True)
class ModelConfig:
    key: str
    provider: str
    display_name: str
    model_id: str
    capabilities: tuple[Capability, ...]
    configured: bool
    base_url: str


def _env(*names: str, default: str = "") -> str:
    for name in names:
        value = os.getenv(name, "").strip()
        if value:
            return value
    return default


def model_catalog() -> list[ModelConfig]:
    ark_key = _env("VOLCENGINE_API_KEY", "ARK_API_KEY")
    ark_url = _env("VOLCENGINE_BASE_URL", default="https://ark.cn-beijing.volces.com/api/v3")
    vision = _env("VOLCENGINE_VISION_MODEL")
    image = _env("VOLCENGINE_IMAGE_MODEL", "SEEDREAM_MODEL")
    video = _env("SEEDANCE_MODEL")
    gemini_key = _env("GEMINI_API_KEY")
    gemini_text = _env("GEMINI_TEXT_MODEL", default="gemini-2.5-flash")
    gemini_image = _env("GEMINI_IMAGE_MODEL")
    return [
        ModelConfig("ark-vision", "volcengine", "Doubao Vision", vision,
                    ("vision",), bool(ark_key and vision), ark_url),
        ModelConfig("ark-image", "volcengine", "Seedream", image,
                    ("image_generation",), bool(ark_key and image), ark_url),
        ModelConfig("ark-video", "volcengine", "Seedance", video,
                    ("video_generation",), bool(ark_key and video), ark_url),
        ModelConfig("gemini-text", "google", "Gemini Text", gemini_text,
                    ("text",), bool(gemini_key), "https://generativelanguage.googleapis.com"),
        ModelConfig("gemini-image", "google", "Gemini Image", gemini_image,
                    ("image_generation",), bool(gemini_key and gemini_image), "https://generativelanguage.googleapis.com"),
    ]


def public_catalog() -> list[dict]:
    return [{
        "key": item.key,
        "provider": item.provider,
        "display_name": item.display_name,
        "model_id": item.model_id or None,
        "capabilities": list(item.capabilities),
        "configured": item.configured,
        "base_url": item.base_url,
    } for item in model_catalog()]


def resolve_model(capability: Capability) -> ModelConfig:
    for item in model_catalog():
        if capability in item.capabilities and item.configured:
            return item
    raise RuntimeError(f"No configured provider model for capability: {capability}")
