#!/usr/bin/env python3
"""faster-whisper → SRT 适配器（Overlay Studio 自动字幕按钮的 Easel 后端）。

契约与上游 transcribe-local.py 一致: --input --output --model --model-dir。
模型复用 Easel 缓存约定 ~/.cache/easel-models/faster-whisper-<name>/（install_tool model 配方）。
未装 faster-whisper 时报错引导 install_tool fw/model 配方，不静默降级。
"""
import argparse
import os
import sys
from pathlib import Path


def die(msg, code=1):
    print(msg, file=sys.stderr)
    sys.exit(code)


def fmt_ts(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def resolve_model(name, model_dir):
    p = Path(name)
    if p.exists():
        return str(p)
    bases = []
    if model_dir:
        bases.append(Path(model_dir))
    bases.append(Path.home() / ".cache" / "easel-models")
    for base in bases:
        local = base / f"faster-whisper-{name}"
        if (local / "model.bin").is_file():
            return str(local)
    os.environ.setdefault("HF_ENDPOINT", "https://hf-mirror.com")
    return name


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True)
    ap.add_argument("--output", required=True)
    ap.add_argument("--model", default="large-v3")
    ap.add_argument("--model-dir", default=None)
    ap.add_argument("--language", default="zh")
    a = ap.parse_args()
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        die("未安装 faster-whisper。请运行 Easel install_tool.py 的 fw 与 model 配方"
            "（python3 skills/shared/scripts/install_tool.py install fw model），"
            "或直接在工作台导入 SRT 字幕。", 3)
    src = Path(a.input)
    if not src.is_file():
        die(f"输入文件不存在: {src}", 2)
    model_ref = resolve_model(a.model, a.model_dir)
    device = "cuda" if os.environ.get("OVERLAY_FW_DEVICE") == "cuda" else "cpu"
    compute = "float16" if device == "cuda" else "int8"
    print(f"[transcribe-fw] 模型 {model_ref}（{device}/{compute}）", file=sys.stderr)
    try:
        model = WhisperModel(model_ref, device=device, compute_type=compute)
    except Exception as e:
        die(f"加载模型失败: {e}\n提示: 先跑 install_tool.py install model 下载 large-v3，"
            "或手动放到 ~/.cache/easel-models/faster-whisper-large-v3/", 4)
    segments, info = model.transcribe(str(src), language=a.language or None,
                                    vad_filter=True, beam_size=5)
    cues = []
    for seg in segments:
        text = (seg.text or "").strip()
        if text:
            cues.append((seg.start, seg.end, text))
    if not cues:
        die("faster-whisper 没有识别到字幕。", 5)
    lines = [f"{i}\n{fmt_ts(s)} --> {fmt_ts(e)}\n{t}\n"
             for i, (s, e, t) in enumerate(cues, 1)]
    Path(a.output).write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"[transcribe-fw] {len(cues)} 条字幕 → {a.output}", file=sys.stderr)


if __name__ == "__main__":
    main()