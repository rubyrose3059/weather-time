# 实时天气与时间 · 轻量工具站

一个**纯静态、零依赖、秒开**的轻量级工具网站，展示实时时间与天气，用于测试 SEO。
免费托管方案：GitHub Pages + GitHub Actions 自动部署。

## 功能
- 🕒 实时时钟（本地时间，每秒刷新，含日期与星期）
- 🌤️ 实时天气（温度 / 体感 / 湿度 / 风速 / 天气状况）
- 📍 浏览器定位获取当地天气（需 HTTPS 或 localhost 环境）
- 🔎 城市搜索（Open-Meteo 地理编码，无需 API Key）
- 📱 响应式布局，移动端友好

## 技术说明
- 纯 HTML5 + CSS3 + 原生 JavaScript，无框架、无构建步骤
- 天气数据：[Open-Meteo](https://open-meteo.com)（免费、无需密钥）
- 城市名反查：[BigDataCloud](https://www.bigdatacloud.com) 反向地理编码（免费、无需密钥）
- 部署：GitHub Pages + 官方 `actions/deploy-pages`

## 本地预览
方式一（最简单）：直接双击 `index.html` 用浏览器打开。
> 注意：用 `file://` 打开时，浏览器定位功能可能受限，会自动回退到默认城市；城市搜索与时钟均正常。

方式二（推荐，功能最全）：在本目录起一个本地服务器
```powershell
python -m http.server 8000
# 然后浏览器访问 http://localhost:8000
```
`localhost` 属于安全上下文，定位功能可用。

## 部署到 GitHub Pages（免费）
> 前置：已安装 git、gh，并 `gh auth login` 登录。

1. 在项目目录初始化并提交（已完成本地部分）：
   ```powershell
   git init
   git add .
   git commit -m "init: 天气时间站点"
   ```
2. 在 GitHub 创建公开仓库（仓库名随意，例如 `weather-time`）：
   ```powershell
   gh repo create weather-time --public --source=. --remote=origin
   git branch -M main
   git push -u origin main
   ```
3. 进入仓库 **Settings → Pages → Source** 选择 **GitHub Actions**，保存。
4. 每次 push 到 `main` 即自动部署，访问 `https://<你的用户名>.github.io/<仓库名>/`。

## 日常更新（两步）
1. 修改 `index.html` / `assets/` 下的文件（或在 `sitemap.xml` 增删页面）。
2. 提交并推送：
   ```powershell
   git add .
   git commit -m "更新内容"
   git push
   ```
   GitHub Actions 会自动重新部署，通常 1 分钟内上线。

## SEO 要点
- 每个页面 `<head>` 已包含：title、description、keywords、canonical、Open Graph、Twitter Card、JSON-LD 结构化数据。
- `robots.txt` 指向 `sitemap.xml`；新增页面请同步更新 `sitemap.xml` 的 `<loc>`。
- 如需更换站点地址，请全局替换 `https://rubyrose3059.github.io/weather-time/` 为你的实际地址。
