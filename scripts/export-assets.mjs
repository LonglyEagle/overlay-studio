// 导出资源快照：把工作台 public/ 素材库复制到独立导出包的 web 目录，并在恢复时校验。
import { cp, access, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'

export async function snapshotExportLibrary(publicDir, webDir) {
  const library = resolve(publicDir, 'library')
  try {
    await access(library)
  } catch {
    return { copied: false }
  }
  await cp(library, resolve(webDir, 'library'), { recursive: true, force: true })
  return { copied: true }
}

export async function verifyExportLibrary(webDir) {
  const library = resolve(webDir, 'library')
  try {
    await access(library)
    const entries = await readdir(library)
    return { ok: true, entries: entries.length }
  } catch {
    throw Error('导出包素材库缺失，请删除该导出任务后重新导出。')
  }
}
