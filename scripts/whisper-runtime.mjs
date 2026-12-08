// 本地 Whisper 运行环境探测（自动字幕可选功能）。
// Easel 补丁 0002：默认后端 auto——有 .venv 走 openai-whisper（上游原路径），
// 否则走 faster-whisper（Easel fw/model 配方 + scripts/transcribe-fw.py）。
// OVERLAY_TRANSCRIBE_BACKEND 可强制 openai-whisper / faster-whisper。
import { access } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { homedir } from 'node:os'

const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
const backend = () => process.env.OVERLAY_TRANSCRIBE_BACKEND
  || (existsSync(resolve(root, '.venv')) ? 'openai-whisper' : 'faster-whisper')

export const whisperModelName = process.env.OVERLAY_WHISPER_MODEL
  || (backend() === 'faster-whisper' ? 'large-v3' : 'small')
export const whisperModelDir = process.env.OVERLAY_WHISPER_MODEL_DIR || resolve(homedir(), '.cache/whisper')

export async function findWhisperPython() {
  if (backend() === 'faster-whisper') {
    const candidates = []
    if (process.env.OVERLAY_FW_PYTHON) candidates.push(process.env.OVERLAY_FW_PYTHON)
    if (process.platform === 'win32') {
      const where = spawnSync('where', ['python'], { encoding: 'utf8' })
      if (where.status === 0) candidates.push(...where.stdout.trim().split(/\r?\n/).filter(Boolean))
    } else {
      candidates.push('/opt/homebrew/bin/python3', '/usr/local/bin/python3', '/usr/bin/python3')
    }
    for (const candidate of candidates) {
      try { await access(candidate); return candidate } catch {}
    }
    throw Error('faster-whisper 环境未就绪。请运行 Easel install_tool.py 的 fw 与 model 配方，或直接在工作台导入 SRT 字幕。')
  }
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
  if (backend() === 'faster-whisper') {
    return { command: python, args: [resolve(root, 'scripts/transcribe-fw.py'), ...args.slice(1)] }
  }
  return { command: python, args }
}
