# Overlay Studio 视频剪辑工作台

这是 Overlay Studio 视频剪辑工作台的公开源码，提供本地剪辑、动效预览与视频导出能力，可配合 Easel 的 `overlay-studio` skill 安装与调用。公开源码不包含私人草稿、私人原始媒体、私人导出成片或凭据。

## 目录与入口

- `index.html`、`src/`：Web 工作台界面与核心逻辑。
- `scripts/`：本地启动、安装检查、草稿创建、测试与渲染脚本。
- `public/`：通用素材、由脱敏演示工程真实渲染的中性预览与模板画廊封面；`remotion-flipbook/`：翻转书相关源码。
- `templates/`：六份脱敏演示模板，保留场景 ID、时序、版式与运动结构，供结构回归测试和分类模板包使用。
- `package.json`、`vite.config.ts`：依赖、命令与构建配置。
- `scripts/studio-launcher.mjs`：启动、安装及环境检查入口。
- `scripts/studio-cli.mjs`：只读通用调用入口。
- `scripts/create-new-video-draft.mjs`：从新视频与 SRT 字幕创建草稿。
- `scripts/run-tests.mjs`：测试入口；未附带测试文件时明确提示本次未执行测试。

## 本地命令

需要 Node.js 22.18.0 或更高版本：

```bash
npm ci
npm run build
npm test
npm run dev
```

也可使用 `npm run start:local` 启动本机服务，或通过 `npm start` 启动工作台。`npm run setup` 用于准备依赖与运行环境，`npm run doctor` 用于环境检查。

公开树未附带 `tests/` 时，`npm test` 会提示未执行测试并正常退出，不代表测试已通过。

## 私有数据位置

私人草稿、媒体和导出目录应通过 `OVERLAY_STUDIO_DATA_HOME` 设置为源码树之外的独立目录。不要将这些私有数据或凭据放入公开源码树。

## 发布与许可

`v0.3.0` 在 `v0.2.0` 的脱敏演示工程、通用动效与媒体资产之上，加入通用模板库页面（按条目选择性安装到本机）与企业卡片视频素材支持；私人草稿、私人原始媒体和导出成片仍不进入公开树。模板与媒体分类包随 Release 提供，Easel 安装器应使用固定 tag 或 commit，并核对随 Release 提供的 `source-manifest.json` 与 `SHA256SUMS`。

本项目源码采用 Apache License 2.0，详见 `LICENSE`；第三方组件的许可与使用限制见 `THIRD-PARTY-NOTICES.md`。
