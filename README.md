# 文案共性分析与创作助手

这是一个已经可以交给别人使用的网页工具。

它现在支持两种模式：

- 真实 AI 模式：通过后端调用 OpenAI，适合正式给用户使用
- 本地快速模式：不配 API 也能跑，适合演示和兜底

## 你现在最关心的：怎么给别人用

最推荐的方式只有一句话：

把它部署成一个网址，然后把网址发给别人。

别人使用时，不需要懂提示词，也不需要打开 Codex，只要打开网页就能：

1. 粘贴原文
2. 选择改写方向
3. 点击按钮
4. 拿到结果

## 最省事的方案

建议直接部署到 Railway。

因为这套项目我已经帮你补好了这些文件：

- [server.js](/Users/wangjun/Documents/Codex/2026-04-28/new-chat/text-commonality-analyst/server.js)
- [app.js](/Users/wangjun/Documents/Codex/2026-04-28/new-chat/text-commonality-analyst/app.js)
- [index.html](/Users/wangjun/Documents/Codex/2026-04-28/new-chat/text-commonality-analyst/index.html)
- [Dockerfile](/Users/wangjun/Documents/Codex/2026-04-28/new-chat/text-commonality-analyst/Dockerfile)
- [railway.json](/Users/wangjun/Documents/Codex/2026-04-28/new-chat/text-commonality-analyst/railway.json)
- [.env.example](/Users/wangjun/Documents/Codex/2026-04-28/new-chat/text-commonality-analyst/.env.example)

也就是说，它已经是“适合部署”的状态了。

## 你自己本地先用

如果你只是想先在自己电脑上打开看看：

```bash
export OPENAI_API_KEY="你的 OpenAI API Key"
npm start
```

然后打开：

```text
http://localhost:3000
```

如果页面里的“模型工作台”显示已连接，就说明真实 AI 模式已经通了。

## 正式给别人用：Railway 上线步骤

### 第一步：把项目传到 GitHub

你需要先把这个项目放到一个 GitHub 仓库里。

### 第二步：注册 Railway

打开 Railway，用 GitHub 账号登录。

### 第三步：新建项目

在 Railway 里：

1. 选择 `New Project`
2. 选择 `Deploy from GitHub repo`
3. 选中这个项目仓库

### 第四步：配置环境变量

在 Railway 项目设置里增加：

```text
OPENAI_API_KEY=你的 OpenAI API Key
HOST=0.0.0.0
PORT=3000
```

### 第五步：等待部署完成

Railway 会自动识别 `Dockerfile` 并启动这个服务。

部署成功后，它会给你一个公网网址。

这个网址就是你发给别人的链接。

## 发给别人时怎么说

你可以直接发这句话：

```text
打开这个链接，把原文贴进去，选择你要的改写方式，点一下就能生成结果。
```

如果你想更像正式产品，可以发成这样：

```text
这是我做的文案改写工具，支持公众号改写、共性分析和方向创作，打开就能直接用。
```

## 这套网页现在能做什么

1. 多文本共性分析
2. 基于共性改写原文
3. 按方向直接创作内容
4. 自动生成可复制提示词
5. 切换真实 AI 和本地快速模式

## 这套结构为什么适合长期用

- 前端页面负责输入、文件读取、结果展示
- 后端服务负责安全调用 OpenAI
- API Key 不暴露在浏览器里
- 后面很容易继续加登录、付费、次数限制和模板

## 如果你准备收费或长期对外

下一步最值得加的是这 4 个：

1. 登录功能
2. 每人每天次数限制
3. 结果导出 Word / Markdown
4. 公众号、小红书、朋友圈模板库

## 一句话总结

这套东西现在已经不是“一个提示词页面”，而是一个可以部署成网址、直接发给别人使用的 AI 网页工具。
