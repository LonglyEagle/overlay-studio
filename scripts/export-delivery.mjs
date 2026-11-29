// 导出交付：选择保存位置、消费已选目标、把完成的本地文件交付到目标路径。
// 与 export-server.mjs 内置的 chooseSaveLocation 使用相同的 macOS 系统保存窗口约定。
import { spawn } from 'node:child_process'
import { copyFile, mkdir, rename, stat } from 'node:fs/promises'
import { dirname, resolve, win32 } from 'node:path'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'

const reservations = new Map()

export async function chooseSaveLocation(defaultName) {
  if(process.platform==='win32'){
    const script=`Add-Type -AssemblyName System.Windows.Forms
$dialog = New-Object System.Windows.Forms.SaveFileDialog
$dialog.Title = 'Save exported video'
$dialog.FileName = $env:OVERLAY_STUDIO_SAVE_NAME
$dialog.InitialDirectory = [Environment]::GetFolderPath('DesktopDirectory')
$dialog.Filter = 'Video files|*.mp4;*.mov|All files|*.*'
$dialog.OverwritePrompt = $true
if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::OutputEncoding = [Text.Encoding]::UTF8; [Console]::Write($dialog.FileName) } else { [Console]::Write('__CANCELLED__') }`
    const child=spawn('powershell.exe',['-NoProfile','-STA','-EncodedCommand',Buffer.from(script,'utf16le').toString('base64')],{env:{...process.env,OVERLAY_STUDIO_SAVE_NAME:String(defaultName)},stdio:['ignore','pipe','pipe'],windowsHide:false})
    let output='',errors='';child.stdout.on('data',b=>output+=b);child.stderr.on('data',b=>errors+=b)
    const [code]=await once(child,'exit');if(code!==0)throw Error(errors.trim()||'Windows 保存窗口未能打开。')
    return output.trim()==='__CANCELLED__'?null:output.trim()
  }
  if (process.platform !== 'darwin') return undefined
  const script = [
    'on run argv',
    'try',
    'set destinationFile to choose file name with prompt "保存导出视频" default name (item 1 of argv) default location (path to desktop folder)',
    'return POSIX path of destinationFile',
    'on error number -128',
    'return "__CANCELLED__"',
    'end try',
    'end run',
  ]
  const child = spawn('/usr/bin/osascript', script.flatMap(line => ['-e', line]).concat(defaultName))
  let output = '', errors = ''
  child.stdout.on('data', chunk => output += chunk)
  child.stderr.on('data', chunk => errors += chunk)
  const [code] = await once(child, 'exit')
  if (code !== 0) throw Error(errors.trim() || '无法打开系统保存窗口。')
  const destination = output.trim()
  return destination === '__CANCELLED__' ? null : destination
}

export async function chooseExportDestination(fileName) {
  const path = await chooseSaveLocation(String(fileName || '动效导出'))
  if (path === null) return { cancelled: true }
  if (!path) return { cancelled: false, download:true }
  const token = randomUUID()
  reservations.set(token, { path, createdAt: Date.now() })
  return { cancelled: false, token, path }
}

export function revealInvocation(file,platform=process.platform){
  if(platform==='win32')return {command:'explorer.exe',args:['/select,',win32.normalize(file)]}
  if(platform==='darwin')return {command:'/usr/bin/open',args:['-R',file]}
  return {command:'xdg-open',args:[dirname(file)]}
}

export async function revealExport(file){
  const call=revealInvocation(file),child=spawn(call.command,call.args,{detached:true,stdio:'ignore'})
  await new Promise((done,fail)=>{child.once('spawn',done);child.once('error',fail)});child.unref()
}

export function consumeDestination(token, kind) {
  if (!token) return null
  const found = reservations.get(token)
  if (!found) throw Error('保存位置令牌无效，请重新选择保存位置。')
  reservations.delete(token)
  return { ...found, kind }
}

export async function deliverExport(job) {
  const destination = job?.destination?.path
  const source = job?.file
  if (!source) throw Error('没有可交付的导出文件。')
  if (!destination) return job // 无外部目标时，文件保留在 exports 目录即可
  await mkdir(dirname(destination), { recursive: true })
  const ext = source.slice(source.lastIndexOf('.'))
  if (destination.toLowerCase().endsWith(ext.toLowerCase())) {
    await copyFile(source, destination)
  } else {
    await copyFile(source, `${destination}${ext}`)
  }
  job.deliveredAt = new Date().toISOString()
  return job
}
