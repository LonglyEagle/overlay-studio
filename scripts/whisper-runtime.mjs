// 本地 Whisper 运行环境探测（自动字幕可选功能，需要用户自行安装 Python + openai-whisper）。
import { access } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

export const whisperModelName = process.env.OVERLAY_WHISPER_MODEL || 'small'
export const whisperModelDir = process.env.OVERLAY_WHISPER_MODEL_DIR || resolve(homedir(), '.cache/whisper')

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))

export async function findWhisperPython() {
  if (process.env.OVERLAY_WHISPER_PYTHON) {
    const candidate = process.env.OVERLAY_WHISPER_PYTHON
    await access(candidate)
    return candidate
  }
  const candidates = [
    resolve(root, '.venv/Scripts/python.exe'),
    resolve(root, '.venv/bin/python'),
    resolve(root, '.venv/bin/python3'),
  ]
  for (const candidate of candidates) {
    try { await access(candidate); return candidate } catch {}
  }
  throw Error('未找到本地 Whisper 环境。请安装 Python 3.11 并配置项目 .venv，或直接在工作台导入 SRT 字幕。')
}

export function whisperInvocation(python, args) {
  return { command: python, args }
}
