const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "127.0.0.1";
const ROOT = __dirname;
const SYSTEM_PROMPT_PATH = path.join(ROOT, "prompts", "agent-system-prompt.md");
const systemPrompt = fs.readFileSync(SYSTEM_PROMPT_PATH, "utf8");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error("请求内容过大"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("请求体不是合法 JSON"));
      }
    });
    req.on("error", reject);
  });
}

function buildUserPrompt(mode, payload, platformPreset) {
  const presetLine = platformPreset ? `平台风格：${platformPreset}` : "";

  if (mode === "analysis") {
    const texts = Array.isArray(payload.texts) ? payload.texts.filter(Boolean) : [];
    if (texts.length < 2) {
      throw new Error("共性分析至少需要两份材料");
    }
    return [
      "请进入共性分析模式。",
      presetLine,
      "请重点提炼跨文本稳定重复的共享主题、共同语气、结构模式和需要保留的差异。",
      "输出格式：",
      "1. 总体共性",
      "2. 核心共享主题",
      "3. 共同语气与重复表达",
      "4. 结构模式",
      "5. 需要保留的差异",
      "",
      ...texts.map((text, index) => `材料${index + 1}：\n${text}`)
    ].filter(Boolean).join("\n");
  }

  if (mode === "rewrite") {
    if (!payload.sourceText) {
      throw new Error("缺少待改写内容");
    }
    return [
      "请进入改写模式。",
      presetLine,
      payload.rewriteGoal ? `改写目标：${payload.rewriteGoal}` : "",
      payload.targetTone ? `目标语气：${payload.targetTone}` : "",
      "",
      "共性依据：",
      payload.commonalitySummary || "未提供额外共性依据，请直接按目标完成高质量改写。",
      "",
      "原文：",
      payload.sourceText,
      "",
      "请输出：",
      "1. 改写方向",
      "2. 改写后的完整内容"
    ].filter(Boolean).join("\n");
  }

  if (mode === "create") {
    if (!payload.topic && !payload.goal) {
      throw new Error("方向创作至少需要主题或目标");
    }
    return [
      "请进入方向创作模式。",
      presetLine,
      payload.topic ? `主题 / 方向：${payload.topic}` : "",
      payload.audience ? `目标受众：${payload.audience}` : "",
      payload.goal ? `内容目标：${payload.goal}` : "",
      payload.platform ? `平台 / 形式：${payload.platform}` : "",
      payload.tone ? `语气风格：${payload.tone}` : "",
      payload.length ? `篇幅要求：${payload.length}` : "",
      payload.points ? `必须覆盖的要点：${payload.points}` : "",
      payload.notes ? `补充要求：${payload.notes}` : "",
      "",
      "请输出：",
      "1. 写法重点",
      "2. 完整成稿"
    ].filter(Boolean).join("\n");
  }

  throw new Error("不支持的模式");
}

function extractOutputText(data) {
  if (typeof data.output_text === "string" && data.output_text.trim()) {
    return data.output_text.trim();
  }

  if (!Array.isArray(data.output)) {
    return "";
  }

  const texts = [];
  data.output.forEach((item) => {
    if (!Array.isArray(item.content)) return;
    item.content.forEach((content) => {
      if (content.type === "output_text" && content.text) {
        texts.push(content.text);
      }
    });
  });
  return texts.join("\n").trim();
}

async function callOpenAI({ mode, model, platformPreset, payload }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("服务端还没有配置 OPENAI_API_KEY");
  }

  const userPrompt = buildUserPrompt(mode, payload, platformPreset);
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || "gpt-4.1-mini",
      instructions: systemPrompt,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: userPrompt
            }
          ]
        }
      ]
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error && data.error.message ? data.error.message : "OpenAI 请求失败";
    throw new Error(message);
  }

  return {
    id: data.id,
    model: data.model,
    outputText: extractOutputText(data)
  };
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.join(ROOT, safePath);
  const normalized = path.normalize(filePath);

  if (!normalized.startsWith(ROOT)) {
    sendJson(res, 403, { error: "禁止访问" });
    return;
  }

  fs.readFile(normalized, (error, file) => {
    if (error) {
      if (error.code === "ENOENT") {
        sendJson(res, 404, { error: "文件不存在" });
        return;
      }
      sendJson(res, 500, { error: "读取文件失败" });
      return;
    }

    const ext = path.extname(normalized).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(file);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "GET" && url.pathname === "/api/health") {
    sendJson(res, 200, {
      ok: true,
      hasApiKey: Boolean(process.env.OPENAI_API_KEY),
      message: process.env.OPENAI_API_KEY
        ? `后端服务已启动，当前可直接调用 OpenAI。默认端口：${PORT}。`
        : "后端服务已启动，但还没有配置 OPENAI_API_KEY。配置后即可切换到真实 AI 模式。"
    });
    return;
  }

  if (req.method === "POST" && url.pathname === "/api/run") {
    try {
      const body = await readJsonBody(req);
      const result = await callOpenAI(body);
      sendJson(res, 200, result);
    } catch (error) {
      sendJson(res, 400, { error: error.message || "请求失败" });
    }
    return;
  }

  if (req.method === "GET") {
    serveStatic(req, res, url.pathname);
    return;
  }

  sendJson(res, 405, { error: "不支持的请求方法" });
});

server.listen(PORT, HOST, () => {
  console.log(`Text Commonality Analyst is running at http://${HOST}:${PORT}`);
});
