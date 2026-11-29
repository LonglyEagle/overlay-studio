// Overlay Studio 依赖安装命令解析。
// 优先使用本机已安装的、与锁定版本一致的 pnpm；否则通过 npm 调用锁定的 pnpm 版本。
// 使用 pnpm-lock.yaml 锁定依赖，不依赖任何云端账号。

export function packageInstallCommand(pinned, installedVersion, windows) {
  const args = ['install', '--frozen-lockfile']
  const pinnedVersion = String(pinned).split('@').pop()
  const current = installedVersion ? String(installedVersion).trim().split('@')[0] : ''

  if (current === pinnedVersion) {
    return { command: windows ? 'pnpm.cmd' : 'pnpm', args }
  }

  // 通过 npm 调用指定版本的 pnpm，确保与 pnpm-lock.yaml 一致。
  return { command: 'npm', args: ['exec', '--yes', `--package=${pinned}`, '--', 'pnpm', ...args] }
}

// npm's lock is the current, complete dependency graph. The restored pnpm lock
// predates Remotion's renderer packages and cannot install this release frozen.
export function npmInstallInvocation(nodePath, npmCli) {
  return {command:nodePath,args:[npmCli,'ci','--include=dev','--no-audit','--no-fund']}
}
