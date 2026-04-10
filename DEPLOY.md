# 窗帘报价系统 v2.4 - 部署指南

## 📦 文件清单

```
curtain-quotation/
├── index.html        # 主程序（单文件，含所有逻辑）
├── manifest.json     # PWA 应用清单
├── sw.js             # Service Worker（离线缓存）
├── icons/            # 图标目录（需生成）
│   ├── icon-192.png  # 192×192
│   ├── icon-512.png  # 512×512
│   └── icon-maskable-512.png  # 自适应图标
└── DEPLOY.md         # 本文件
```

---

## 🎨 第一步：生成图标

### 方案 A：在线生成（推荐）

1. 访问 https://realfavicongenerator.net/
2. 上传你的店铺 LOGO（正方形 PNG，建议 512×512）
3. 下载生成的 ZIP 包
4. 解压后取出三个文件放入 `icons/` 目录：
   - `android-chrome-192x192.png` → 重命名为 `icon-192.png`
   - `android-chrome-512x512.png` → 重命名为 `icon-512.png`
   - `apple-touch-icon.png` → 重命名为 `icon-maskable-512.png`

### 方案 B：临时占位（测试用）

如果没有 LOGO，可以用以下命令生成简单占位图标：

```bash
# 需要安装 ImageMagick: brew install imagemagick
cd /Users/ling/.openclaw/workspace/docs/curtain-quotation/icons

# 生成 192×192 蓝色方块
convert -size 192x192 xc:'#1E293B' icon-192.png

# 生成 512×512 蓝色方块
convert -size 512x512 xc:'#1E293B' icon-512.png

# 复制一份作为 maskable
cp icon-512.png icon-maskable-512.png
```

---

## 🚀 第二步：部署到 Vercel

### 1. 安装 Vercel CLI

```bash
npm install -g vercel
```

### 2. 部署

```bash
cd /Users/ling/.openclaw/workspace/docs/curtain-quotation
vercel deploy
```

按提示操作：
- Set up and deploy? → **Y**
- Which scope? → 选择你的账号
- Link to existing project? → **N**
- Project name? → `curtain-app`（或自定义）
- Directory? → **./**
- Override settings? → **N**

### 3. 获取网址

部署完成后会得到类似网址：
```
https://curtain-app.vercel.app
```

---

## 📱 第三步：添加到手机主屏幕

### Android Chrome

1. 浏览器打开部署网址
2. 右上角菜单 → **添加到主屏幕**
3. 确认添加

### iOS Safari

1. 浏览器打开部署网址
2. 底部分享按钮 → **添加到主屏幕**
3. 右上角「完成」

---

## ✅ 验证清单

- [ ] 桌面图标出现，名称为「窗帘报价」
- [ ] 点击图标全屏打开（无浏览器地址栏）
- [ ] 顶部状态栏颜色为深蓝色
- [ ] 断网后仍可正常使用
- [ ] 数据本地存储不丢失

---

## 🔧 故障排查

### 图标显示空白

检查 `icons/` 目录文件是否存在：
```bash
ls -la icons/
```

确保 manifest.json 中路径正确：
```json
"icons": [
  {"src": "icons/icon-192.png", ...}
]
```

### 离线无法使用

打开 Chrome DevTools → **Application** → **Service Workers**

检查状态是否为 `activated`。如果显示 `redundant`，清除缓存后刷新。

### PWA 安装条不显示

- iOS Safari 不支持自动安装提示（正常）
- 手动引导用户「分享 → 添加到主屏幕」
- 确保部署在 HTTPS（Vercel 自动提供）

---

## 📊 本地测试（不部署）

### 方式 1：用 Python 启动本地服务器

```bash
cd /Users/ling/.openclaw/workspace/docs/curtain-quotation
python3 -m http.server 8080
```

浏览器访问：http://localhost:8080

**注意：** 本地 HTTP 环境 PWA 功能受限（Service Worker 需要 HTTPS），但核心功能可测试。

### 方式 2：直接打开文件

双击 `index.html` 可直接打开使用，但：
- ❌ PWA 功能不可用
- ❌ 部分 CDN 资源可能跨域限制
- ✅ 核心算料/保存功能正常

---

## 🔄 更新版本

修改代码后重新部署：

```bash
cd /Users/ling/.openclaw/workspace/docs/curtain-quotation
vercel deploy --prod
```

**注意：** 更新 `sw.js` 中的 `CACHE_NAME` 版本号（如 `curtain-app-v2.5`），确保用户获取最新缓存。

---

## 📝 使用说明

### 首次使用

1. 打开应用 → 自动初始化 1 个空窗户
2. 填写客户信息（姓名必填）
3. 选择或输入面料名称
4. 输入窗宽/窗高（支持「2.7 米」「270cm」「8.1 尺」）
5. 选择褶皱倍数、加工方式、开片方式
6. 可选：添加纱帘、轨道、附加项
7. 点击「保存」→ 报价单存入历史记录

### 查看历史

切换到「历史」Tab（移动端）或侧边导航（桌面端），可：
- 加载历史报价单
- 导出 JSON 备份
- 删除旧记录

### 导出数据

当历史记录超过 30 条时，顶部显示黄色备份提醒条，点击「立即导出」打包所有数据。

---

## 🎯 下一步

- [ ] 生成店铺 LOGO 图标
- [ ] 部署到 Vercel
- [ ] 手机添加到主屏幕测试
- [ ] 分享给团队成员使用

---

_最后更新：2026-04-10_
