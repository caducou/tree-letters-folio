# 部署说明

## 1. 构建产物

本项目是纯静态 Vite 应用，构建命令：

```bash
npm install
npm run build
```

产物位于 `dist/`，可直接上传到任意静态托管服务。项目使用 hash 路由（`#letter=...`），因此不需要为 `/letter/:id` 之类的路径配置服务器 rewrite。

## 2. 常见托管方式

### GitHub Pages / 子目录部署

`vite.config.js` 已设置 `base: './'`，资源使用相对路径，可部署在仓库 Pages 的子目录中。部署后访问形如：

```text
https://<user>.github.io/<repository>/
```

仓库内置 `.github/workflows/deploy.yml`，会在推送到 `main` 时执行测试、构建并上传 Pages 产物。首次启用时进入仓库 **Settings → Pages**，将 **Source** 设置为 **GitHub Actions**。

### 静态对象存储 / Nginx

将 `dist/` 目录中的全部文件上传到站点根目录。Nginx 示例：

```nginx
server {
  listen 80;
  server_name example.com;
  root /var/www/tree-letters-folio/dist;
  index index.html;

  location / {
    try_files $uri $uri/ /index.html;
  }

  location /assets/ {
    expires 30d;
    add_header Cache-Control "public, immutable";
  }
}
```

### Cloudflare Pages / Vercel / Netlify

- 构建命令：`npm run build`
- 输出目录：`dist`
- 无需配置 SPA rewrite，因为分享链接使用 URL hash。

## 3. 分享链接与数据边界

当前分享链接把信件 JSON 编码为 URL-safe Base64 并放在 hash 中：

```text
https://example.com/#letter=<encoded-data>
```

这不是加密，也不是服务端存储。任何人都可以解码、修改并重新编码链接；链接长度受浏览器和托管平台限制，因此当前正文限制为 240 字，照片不进入链接。

若后续要支持照片、长文本、真实收件人、访问控制或服务端配额，应增加后端接口、对象存储、密钥管理、限流、内容审核和过期清理，而不是继续把全部数据放入 URL。

## 4. 环境变量

当前版本不依赖任何环境变量。若未来接入 API 地址，建议使用 Vite 的 `VITE_` 前缀变量，例如：

```bash
VITE_API_BASE_URL=https://api.example.com
```

注意：`VITE_` 变量会进入浏览器产物，不能存放服务端密钥。

## 5. 部署前检查

1. `npm test` 全部通过。
2. `npm run build` 成功。
3. 本地执行 `npm run preview`，打开首页、写信、预览、生成链接、新标签打开链接和损坏链接状态。
4. 在 360px 宽度检查无横向滚动，按钮和输入框可正常操作。
5. 确认站点没有引用目标演示站的域名、图片、字体或接口。
6. 若使用自定义域名，确认 HTTPS、安全响应头和缓存策略符合托管平台要求。
