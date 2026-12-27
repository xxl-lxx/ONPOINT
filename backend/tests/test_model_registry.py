import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.model_registry import model_catalog, public_catalog, resolve_model


def test_public_catalog_never_contains_secret_values(monkeypatch):
    monkeypatch.setenv("VOLCENGINE_API_KEY", "do-not-expose-this")
    monkeypatch.setenv("VOLCENGINE_VISION_MODEL", "ep-test-vision")
    models = public_catalog()
    serialized = repr(models)
    assert "do-not-expose-this" not in serialized
    vision = next(item for item in models if item["key"] == "ark-vision")
    assert vision["configured"] is True
    assert vision["model_id"] == "ep-test-vision"


def test_ark_aliases_are_supported(monkeypatch):
    monkeypatch.delenv("VOLCENGINE_API_KEY", raising=False)
    monkeypatch.setenv("ARK_API_KEY", "test-key")
    monkeypatch.setenv("VOLCENGINE_VISION_MODEL", "ep-vision")
    vision = next(item for item in model_catalog() if item.key == "ark-vision")
    assert vision.configured is True


def test_resolve_model_requires_configured_capability(monkeypatch):
    monkeypatch.delenv("VOLCENGINE_API_KEY", raising=False)
    monkeypatch.delenv("ARK_API_KEY", raising=False)
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    try:
        resolve_model("vision")
    except RuntimeError as exc:
        assert "vision" in str(exc)
    else:
        raise AssertionError("Expected missing vision configuration to fail")
