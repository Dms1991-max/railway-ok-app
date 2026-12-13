# 小工具箱 (Railway Toolbox)

A small Chinese toolbox web page running as a dependency-free Node.js app on Railway.

Tools on the home page (all processed locally in the browser):

- 字数统计 (character count for articles)
- 文案清理 (text cleanup)
- 蛋白质计算 (daily protein estimate)
- 时间转换 (timestamp conversion)
- 密码生成 (local password generator)

Routes:

- `GET /` returns the toolbox page
- `GET /health` returns `ok`
- `GET /api/time` returns the server time as JSON
- Listens on `PORT` when provided, otherwise `8080`

Run locally:

```bash
npm start
```
