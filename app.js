const stopWords = new Set([
  "的","了","和","是","在","就","都","而","及","与","着","或","一个","一种","我们","你们","他们","以及",
  "因为","所以","如果","但是","并且","需要","可以","这个","那个","进行","通过","对于","没有","不是","自己",
  "已经","比较","一些","这些","那些","然后","还是","并","更","很","让","把","被","从","到","对","将","给",
  "the","a","an","and","or","to","of","in","on","for","with","is","are","was","were","be","been","being",
  "that","this","it","as","at","by","from","we","you","they","our","their","your","but","if","than","then",
  "have","has","had","can","could","will","would","should","may","might","about","into","over","after","before"
]);

const positiveWords = ["喜欢","认可","满意","高效","清晰","方便","稳定","顺畅","放心","专业","值得","有效","真实","自然","positive","good","great","helpful","clear","easy","smooth"];
const negativeWords = ["担心","问题","复杂","困难","麻烦","不满","拖延","混乱","风险","不足","模糊","重复","焦虑","难","bad","difficult","hard","issue","problem","confusing","slow"];
const structureSignals = [
  { label: "问题 -> 原因 -> 建议", patterns: ["问题", "原因", "建议", "改进", "优化", "因为", "所以"] },
  { label: "现状 -> 痛点 -> 期待", patterns: ["目前", "现在", "痛点", "麻烦", "希望", "期待", "想要"] },
  { label: "观点 -> 解释 -> 结论", patterns: ["认为", "觉得", "说明", "因此", "结论", "总的来说"] },
  { label: "体验 -> 评价 -> 推荐", patterns: ["使用", "体验", "感觉", "评价", "推荐", "建议"] }
];

const demoTexts = [
  "这款工具最大的优点是上手快，界面清晰，团队成员不需要培训也能直接开始用。不过在多人协作的时候，大家还是希望它能给出更明确的提示和下一步建议。",
  "从访谈记录来看，用户普遍认可这个方案的易用性，认为流程比较清楚，第一次使用也不会有太高门槛。但他们也反复提到，希望系统能在关键节点给出更明确的引导。",
  "多数反馈都集中在两个点：一是操作逻辑足够直观，能降低理解成本；二是如果能增加步骤提示和建议文案，整体体验会更稳定、更有安全感。"
];

const textInputs = document.getElementById("textInputs");
const analysisResult = document.getElementById("analysisResult");
const commonalitySummary = document.getElementById("commonalitySummary");
const sourceText = document.getElementById("sourceText");
const rewriteResult = document.getElementById("rewriteResult");
const createResult = document.getElementById("createResult");
const promptResult = document.getElementById("promptResult");
const rewriteFile = document.getElementById("rewriteFile");
const rewriteFileName = document.getElementById("rewriteFileName");
const rewriteFileStatus = document.getElementById("rewriteFileStatus");
const libraryNotice = document.getElementById("libraryNotice");
const apiStatus = document.getElementById("apiStatus");
const apiStatusText = document.getElementById("apiStatusText");
const apiModeLabel = document.getElementById("apiModeLabel");
const useAiToggle = document.getElementById("useAiToggle");
const modelNameInput = document.getElementById("modelName");
const platformPreset = document.getElementById("platformPreset");

let inputCount = 0;
let lastAnalysis = null;
let lastApiHealth = null;

function updateStatus(element, text, type = "") {
  element.textContent = text;
  element.className = `status${type ? ` status-${type}` : ""}`;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function normalizeText(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/[“”‘’"'`]/g, "")
    .trim()
    .toLowerCase();
}

function splitSentences(text) {
  return text
    .split(/(?<=[。！？!?\.])|\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function tokenize(text) {
  const chineseChunks = text.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  const latinWords = text.match(/[a-zA-Z]{3,}/g) || [];
  const rawTokens = [...chineseChunks, ...latinWords].map((item) => item.toLowerCase());
  const refined = [];

  rawTokens.forEach((token) => {
    if (stopWords.has(token) || token.length < 2) {
      return;
    }
    refined.push(token);
    if (/^[\u4e00-\u9fa5]+$/.test(token) && token.length >= 4) {
      for (let i = 0; i < token.length - 1; i += 1) {
        const piece = token.slice(i, i + 2);
        if (!stopWords.has(piece)) {
          refined.push(piece);
        }
      }
    }
  });

  return refined;
}

function countTone(text) {
  let positive = 0;
  let negative = 0;
  positiveWords.forEach((word) => {
    if (text.includes(word)) positive += 1;
  });
  negativeWords.forEach((word) => {
    if (text.includes(word)) negative += 1;
  });
  if (positive === 0 && negative === 0) return "中性偏理性";
  if (positive > negative) return "整体偏积极，强调价值与可用性";
  if (negative > positive) return "整体偏谨慎，强调问题与风险";
  return "正反并存，属于平衡表达";
}

function detectStructures(texts) {
  return structureSignals
    .map((signal) => {
      const hits = texts.filter((text) => signal.patterns.some((pattern) => text.includes(pattern))).length;
      return { label: signal.label, hits };
    })
    .filter((item) => item.hits >= 2)
    .sort((a, b) => b.hits - a.hits);
}

function extractSharedPhrases(texts) {
  const phraseMap = new Map();

  texts.forEach((text, docIndex) => {
    const seen = new Set();
    const clean = text.replace(/\s+/g, "");
    for (let size = 2; size <= 6; size += 1) {
      for (let i = 0; i <= clean.length - size; i += 1) {
        const fragment = clean.slice(i, i + size);
        if (/^[\u4e00-\u9fa5a-zA-Z]+$/.test(fragment) && !stopWords.has(fragment)) {
          seen.add(fragment);
        }
      }
    }
    seen.forEach((fragment) => {
      if (!phraseMap.has(fragment)) {
        phraseMap.set(fragment, new Set());
      }
      phraseMap.get(fragment).add(docIndex);
    });
  });

  return [...phraseMap.entries()]
    .map(([phrase, docs]) => ({ phrase, count: docs.size }))
    .filter((item) => item.count >= 2 && item.phrase.length >= 2)
    .sort((a, b) => b.count - a.count || b.phrase.length - a.phrase.length)
    .filter((item, index, list) => !list.some((other, otherIndex) => otherIndex < index && other.phrase.includes(item.phrase)))
    .slice(0, 8);
}

function buildAnalysisSummary(result) {
  const themeLine = result.themes.length
    ? result.themes.map((theme) => `${theme.label}（${theme.confidence}）`).join("、")
    : "暂无明显高强度共享主题";
  const phraseLine = result.phrases.length
    ? result.phrases.map((item) => item.phrase).join("、")
    : "暂无明显重复短语";
  const structureLine = result.structures.length
    ? result.structures.map((item) => item.label).join("、")
    : "结构模式暂不明显";

  return [
    `整体共性：${result.overall}`,
    `核心共享主题：${themeLine}`,
    `共同语气：${result.tone}`,
    `重复表达：${phraseLine}`,
    `结构模式：${structureLine}`
  ].join("\n");
}

function analyzeTexts(texts) {
  const normalizedTexts = texts.map(normalizeText);
  const sentenceDocs = texts.map(splitSentences);
  const tokenDocs = normalizedTexts.map(tokenize);
  const docCount = texts.length;
  const documentFrequency = new Map();
  const tokenCounts = new Map();

  tokenDocs.forEach((tokens) => {
    const unique = new Set(tokens);
    unique.forEach((token) => {
      documentFrequency.set(token, (documentFrequency.get(token) || 0) + 1);
    });
    tokens.forEach((token) => {
      tokenCounts.set(token, (tokenCounts.get(token) || 0) + 1);
    });
  });

  const sharedTokens = [...documentFrequency.entries()]
    .filter(([, count]) => count >= 2)
    .map(([token, count]) => ({
      token,
      count,
      weight: count * 2 + (tokenCounts.get(token) || 0) * 0.2 + Math.min(token.length, 6) * 0.08
    }))
    .sort((a, b) => b.weight - a.weight);

  const themes = [];
  const used = new Set();
  for (const item of sharedTokens) {
    if (themes.length >= 5) break;
    const base = item.token;
    if (used.has(base) || base.length < 2) continue;
    const related = sharedTokens
      .filter((candidate) => candidate.token.includes(base) || base.includes(candidate.token))
      .slice(0, 3)
      .map((candidate) => candidate.token);

    related.forEach((token) => used.add(token));
    const evidence = sentenceDocs
      .map((sentences, index) => {
        const hit = sentences.find((sentence) => related.some((token) => sentence.includes(token)));
        return hit ? `材料${index + 1}：${hit}` : "";
      })
      .filter(Boolean)
      .slice(0, 3);

    const ratio = item.count / docCount;
    themes.push({
      label: related[0],
      explanation: `围绕“${related.join(" / ")}”反复出现，说明这是跨材料较稳定的共同关注点。`,
      confidence: ratio >= 0.8 ? "高" : ratio >= 0.6 ? "中" : "低",
      evidence
    });
  }

  const phrases = extractSharedPhrases(normalizedTexts);
  const structures = detectStructures(texts);
  const tone = countTone(normalizedTexts.join(" "));
  const summaryTokens = sharedTokens.slice(0, 4).map((item) => item.token);
  const overall = summaryTokens.length
    ? `这些材料的共同点主要集中在 ${summaryTokens.join("、")} 等主题上，整体语气 ${tone}，并且在表达上呈现出较强的一致性。`
    : "这些材料之间存在一定关联，但明确的高强度共性较少，建议补充更多同主题样本。";

  return {
    overall,
    themes,
    phrases,
    structures,
    tone,
    summaryText: buildAnalysisSummary({ overall, themes, phrases, structures, tone })
  };
}

function renderAnalysis(result) {
  const themesHtml = result.themes.length
    ? `<ul>${result.themes.map((theme) => `
        <li>
          <strong>${escapeHtml(theme.label)}</strong>：${escapeHtml(theme.explanation)}<br />
          置信度：${escapeHtml(theme.confidence)}<br />
          ${theme.evidence.map((item) => escapeHtml(item)).join("<br />")}
        </li>
      `).join("")}</ul>`
    : "<p>当前样本中的显著共性较弱，建议增加更多围绕同主题的材料。</p>";

  const phrasesHtml = result.phrases.length
    ? `<ul>${result.phrases.map((item) => `<li>${escapeHtml(item.phrase)}（出现在 ${item.count} 份材料中）</li>`).join("")}</ul>`
    : "<p>没有识别到稳定重复的短语。</p>";

  const structuresHtml = result.structures.length
    ? `<ul>${result.structures.map((item) => `<li>${escapeHtml(item.label)}（命中 ${item.hits} 份材料）</li>`).join("")}</ul>`
    : "<p>暂未识别出明显一致的行文结构。</p>";

  analysisResult.innerHTML = `
    <div class="result-card" style="margin-top:0;">
      <h4>整体共性</h4>
      <p>${escapeHtml(result.overall)}</p>
    </div>
    <div class="result-card">
      <h4>核心共享主题</h4>
      ${themesHtml}
    </div>
    <div class="result-card">
      <h4>共同语气与重复表达</h4>
      <p><strong>共同语气：</strong>${escapeHtml(result.tone)}</p>
      ${phrasesHtml}
    </div>
    <div class="result-card">
      <h4>结构模式</h4>
      ${structuresHtml}
    </div>
  `;
}

function extractRewriteKeywords(summary) {
  return summary
    .split(/[\n，、：,;；]/)
    .map((item) => item.trim())
    .filter((item) => item.length >= 2)
    .slice(0, 10);
}

function rewriteText(source, summary, goal, tone) {
  const sentences = splitSentences(source);
  if (!sentences.length) {
    return "请输入待改写内容。";
  }

  const keywords = extractRewriteKeywords(summary);
  const lead = goal ? `这版改写会更突出“${goal}”。` : "这版改写会优先统一主旨和表达节奏。";
  const toneLine = tone ? `语气会尽量保持 ${tone}。` : "语气会尽量保持自然、清楚、完整。";
  const summaryLine = keywords.length
    ? `会重点吸收这些共性线索：${keywords.slice(0, 5).join("、")}。`
    : "没有额外共性依据时，会优先保留原文信息并适度收束表达。";

  const distilled = sentences.map((sentence, index) => {
    let current = sentence.replace(/\s+/g, " ").trim();
    if (!current) return "";
    if (index > 0) {
      current = current.replace(/^(另外|而且|并且|不过|但是)/, "同时");
    }
    return current;
  }).filter(Boolean);

  const opening = distilled[0] || "";
  const body = distilled.slice(1).join(" ");
  const polished = [
    opening,
    body,
    goal ? `整体落点会更集中在“${goal}”上。` : "整体落点会更集中，便于理解和传达。"
  ].filter(Boolean).join(" ");

  return [lead, toneLine, summaryLine, "", polished].join("\n");
}

function buildCreationOutline(brief) {
  const lines = [];
  const opener = brief.platform ? `这是一版适合${brief.platform}发布的内容。` : "这是一版可直接使用的内容首稿。";
  lines.push(opener);
  if (brief.topic) lines.push(`主题围绕 ${brief.topic} 展开。`);
  if (brief.audience) lines.push(`表达会尽量贴近 ${brief.audience} 的关注点。`);
  if (brief.goal) lines.push(`重点服务于“${brief.goal}”这个目标。`);
  if (brief.tone) lines.push(`整体语气保持 ${brief.tone}。`);
  return lines.join("");
}

function createFromDirection(brief) {
  if (!brief.topic && !brief.goal) {
    return "请至少填写主题 / 方向，或者内容目标。";
  }

  const points = brief.points
    .split(/\n|，|,|、|；|;/)
    .map((item) => item.trim())
    .filter(Boolean);

  const opening = brief.topic
    ? `如果你正在关注${brief.topic}，这版内容会更直接地告诉你为什么值得继续看下去。`
    : "这版内容会先把最关键的信息说清楚。";

  const bodyA = brief.audience
    ? `对于${brief.audience}来说，最重要的通常不是空泛描述，而是它到底能解决什么问题、带来什么变化。`
    : "这类内容最重要的是把价值讲清楚，让读者迅速知道它和自己有什么关系。";

  const bodyB = points.length
    ? `这一版会重点放大这些信息：${points.slice(0, 5).join("、")}。`
    : "这一版会优先把核心卖点、使用场景和实际感受写得更具体。";

  const bodyC = brief.notes
    ? `写作时还会注意这些要求：${brief.notes.replace(/\n+/g, " ")}`
    : "表达上会尽量自然，不堆砌词藻，也不故意写得太像广告。";

  const closing = brief.goal
    ? `最后会把内容自然收束到“${brief.goal}”这个目标上，让读者知道接下来该怎么行动。`
    : "最后会自然收束，给读者一个清楚的判断或下一步动作。";

  return [
    buildCreationOutline(brief),
    "",
    opening,
    bodyA,
    bodyB,
    bodyC,
    closing,
    brief.length ? `篇幅参考：${brief.length}。` : ""
  ].filter(Boolean).join("\n");
}

function getSelectedModel() {
  return modelNameInput.value.trim() || "gpt-4.1-mini";
}

function getSelectedPreset() {
  return platformPreset.value.trim();
}

function buildPrompt(mode) {
  const preset = getSelectedPreset();

  if (mode === "analysis") {
    const texts = getTextValues();
    if (texts.length < 2) {
      return "请先准备至少两份分析材料。";
    }
    return [
      "你是一个文本共性分析助手。",
      "请分析下面多份文本的共同点，不要分别总结每一段，而是重点提炼它们之间稳定重复出现的共性。",
      preset ? `输出风格偏向：${preset}常用表达，但保持分析结构清晰。` : "",
      "",
      "请按以下结构输出：",
      "1. 总体共性",
      "2. 核心共享主题",
      "3. 共同语气与重复表达",
      "4. 结构模式",
      "5. 需要保留的差异或限制",
      "",
      "分析材料：",
      ...texts.map((text, index) => `材料${index + 1}：\n${text}`)
    ].filter(Boolean).join("\n");
  }

  if (mode === "rewrite") {
    const source = sourceText.value.trim();
    if (!source) {
      return "请先填写待改写内容。";
    }
    const summary = commonalitySummary.value.trim();
    const goal = document.getElementById("rewriteGoal").value.trim();
    const tone = document.getElementById("targetTone").value.trim();

    return [
      "你是一个基于共性分析进行内容改写的助手。",
      "请先理解下面的原文和共性依据，再输出一版改写后的内容。",
      "要求：保留原文核心信息，吸收共性主题、共同语气和结构特征，让成稿更统一、更顺手。",
      preset ? `优先采用的平台写法：${preset}` : "",
      goal ? `改写目标：${goal}` : "",
      tone ? `目标语气：${tone}` : "",
      "",
      "共性依据：",
      summary || "暂无额外共性依据，请仅根据改写目标和语气进行优化。",
      "",
      "原文：",
      source,
      "",
      "请输出：",
      "1. 改写方向",
      "2. 改写后的完整内容"
    ].filter(Boolean).join("\n");
  }

  const brief = getCreateBrief();
  if (!brief.topic && !brief.goal) {
    return "请先填写主题 / 方向，或者内容目标。";
  }

  return [
    "你是一个内容创作助手。",
    "请根据下面的创作方向，直接生成一版可使用的内容。",
    "要求：结构清楚、语气统一、内容可发布，不要写成空泛提纲。",
    preset ? `优先采用的平台写法：${preset}` : "",
    brief.topic ? `主题 / 方向：${brief.topic}` : "",
    brief.audience ? `目标受众：${brief.audience}` : "",
    brief.goal ? `内容目标：${brief.goal}` : "",
    brief.platform ? `平台 / 形式：${brief.platform}` : "",
    brief.tone ? `语气风格：${brief.tone}` : "",
    brief.length ? `篇幅要求：${brief.length}` : "",
    brief.points ? `必须覆盖的要点：${brief.points}` : "",
    brief.notes ? `补充要求：${brief.notes}` : "",
    "",
    "请输出完整成稿，并在开头先用一句话说明这版内容的写法重点。"
  ].filter(Boolean).join("\n");
}

function getTextValues() {
  return [...textInputs.querySelectorAll("textarea")]
    .map((area) => area.value.trim())
    .filter(Boolean);
}

function getCreateBrief() {
  return {
    topic: document.getElementById("createTopic").value.trim(),
    audience: document.getElementById("createAudience").value.trim(),
    goal: document.getElementById("createGoal").value.trim(),
    platform: document.getElementById("createPlatform").value.trim(),
    tone: document.getElementById("createTone").value.trim(),
    length: document.getElementById("createLength").value.trim(),
    points: document.getElementById("createPoints").value.trim(),
    notes: document.getElementById("createNotes").value.trim()
  };
}

function copyText(text) {
  navigator.clipboard.writeText(text)
    .then(() => alert("已复制到剪贴板。"))
    .catch(() => alert("复制失败，请手动复制。"));
}

async function extractTextFromFile(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt") || name.endsWith(".md") || name.endsWith(".markdown")) {
    return file.text();
  }

  if (name.endsWith(".pdf")) {
    if (typeof window.pdfjsLib === "undefined") {
      throw new Error("当前环境未加载 PDF 解析组件");
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pages = [];
    for (let pageNo = 1; pageNo <= pdf.numPages; pageNo += 1) {
      const page = await pdf.getPage(pageNo);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => item.str).join(" "));
    }
    return pages.join("\n\n");
  }

  if (name.endsWith(".docx")) {
    if (typeof window.mammoth === "undefined") {
      throw new Error("当前环境未加载 Word 解析组件");
    }
    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  if (name.endsWith(".doc")) {
    throw new Error("旧版 DOC 暂不直接支持，请先转换成 DOCX 或 PDF");
  }

  throw new Error("暂不支持该文件格式");
}

async function handleRewriteFile(file) {
  if (!file) {
    rewriteFileName.textContent = "未选择文件";
    updateStatus(rewriteFileStatus, "等待上传");
    sourceText.value = "";
    return;
  }

  rewriteFileName.textContent = file.name;
  updateStatus(rewriteFileStatus, "正在读取", "warn");
  try {
    const text = await extractTextFromFile(file);
    sourceText.value = text;
    updateStatus(rewriteFileStatus, "读取完成", "ok");
  } catch (error) {
    updateStatus(rewriteFileStatus, error.message || "读取失败", "error");
  }
}

function createTextCard(value = "") {
  inputCount += 1;
  const wrapper = document.createElement("div");
  wrapper.className = "card";
  wrapper.innerHTML = `
    <div class="card-head">
      <strong>分析材料 ${inputCount}</strong>
      <button class="btn-ghost remove-btn" type="button">移除</button>
    </div>
    <label class="label" for="analysisFile${inputCount}">上传文件</label>
    <input id="analysisFile${inputCount}" class="file-picker analysis-file" type="file" accept=".pdf,.doc,.docx,.txt,.md,.markdown" />
    <span class="tip">支持 PDF、DOCX、TXT、MD。旧版 DOC 建议先转换格式。</span>
    <div class="file-meta">
      <span class="file-name">未选择文件</span>
      <span class="status">等待上传</span>
    </div>
    <label class="label" style="margin-top:14px;">文本内容</label>
    <textarea placeholder="上传文件后会自动填充。你也可以直接粘贴文本。">${value}</textarea>
  `;

  const fileInput = wrapper.querySelector(".analysis-file");
  const textArea = wrapper.querySelector("textarea");
  const nameNode = wrapper.querySelector(".file-name");
  const statusNode = wrapper.querySelector(".status");

  fileInput.addEventListener("change", async (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      nameNode.textContent = "未选择文件";
      updateStatus(statusNode, "等待上传");
      return;
    }

    nameNode.textContent = file.name;
    updateStatus(statusNode, "正在读取", "warn");
    try {
      const text = await extractTextFromFile(file);
      textArea.value = text;
      updateStatus(statusNode, "读取完成", "ok");
    } catch (error) {
      updateStatus(statusNode, error.message || "读取失败", "error");
    }
  });

  wrapper.querySelector(".remove-btn").addEventListener("click", () => {
    if (textInputs.children.length <= 2) {
      alert("至少保留两份分析材料，才能进行共性分析。");
      return;
    }
    wrapper.remove();
    refreshLabels();
  });

  textInputs.appendChild(wrapper);
}

function refreshLabels() {
  [...textInputs.children].forEach((card, index) => {
    card.querySelector("strong").textContent = `分析材料 ${index + 1}`;
    card.querySelector("textarea").placeholder = `上传文件后会自动填充。你也可以直接粘贴第 ${index + 1} 份文本。`;
  });
}

function updateLibraryNotice() {
  const hasPdf = typeof window.pdfjsLib !== "undefined";
  const hasDocx = typeof window.mammoth !== "undefined";
  if (hasPdf) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  if (hasPdf && hasDocx) {
    libraryNotice.textContent = "文件解析说明：当前已就绪，支持 TXT、MD、PDF、DOCX；旧版 DOC 建议先转换成 DOCX 或 PDF。";
  } else {
    libraryNotice.textContent = "文件解析说明：TXT、MD 仍可直接读取。如果当前环境无法加载浏览器解析组件，PDF 或 DOCX 可能无法读取。";
  }
}

function resetAnalysisPane() {
  analysisResult.innerHTML = `
    <div class="empty">
      <div>
        <strong>还没有分析结果</strong>
        先准备至少两份材料，再点击“开始分析”。
      </div>
    </div>
  `;
  commonalitySummary.value = "";
  lastAnalysis = null;
}

function setApiModeText() {
  apiModeLabel.textContent = useAiToggle.checked ? "当前模式：真实 AI" : "当前模式：本地快速模式";
}

function setBusy(button, text) {
  button.disabled = true;
  button.dataset.originalText = button.textContent;
  button.textContent = text;
}

function clearBusy(button) {
  button.disabled = false;
  if (button.dataset.originalText) {
    button.textContent = button.dataset.originalText;
  }
}

function parseAnalysisText(text) {
  const lines = text.split("\n").map((item) => item.trim()).filter(Boolean);
  const pick = (label) => {
    const line = lines.find((item) => item.startsWith(label));
    return line ? line.slice(label.length).trim() : "";
  };

  return {
    overall: pick("1. 总体共性") || pick("总体共性：") || text,
    tone: pick("3. 共同语气与重复表达") || pick("共同语气：") || "以模型输出为准",
    themes: pick("2. 核心共享主题") ? [{ label: pick("2. 核心共享主题"), explanation: "来自模型总结。", confidence: "高", evidence: [] }] : [],
    phrases: [],
    structures: pick("4. 结构模式") ? [{ label: pick("4. 结构模式"), hits: 0 }] : [],
    summaryText: text
  };
}

async function runAgent(mode, payload) {
  const response = await fetch("/api/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      mode,
      model: getSelectedModel(),
      platformPreset: getSelectedPreset(),
      payload
    })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "请求失败");
  }
  return data;
}

async function checkApiHealth() {
  try {
    updateStatus(apiStatus, "检查中", "warn");
    apiStatusText.textContent = "正在检查后端服务和 API Key 状态...";
    const response = await fetch("/api/health");
    const data = await response.json();
    lastApiHealth = data;

    if (!data.ok) {
      updateStatus(apiStatus, "不可用", "error");
      apiStatusText.textContent = data.message || "后端服务暂不可用。";
      return false;
    }

    updateStatus(apiStatus, data.hasApiKey ? "已连接" : "未配置 Key", data.hasApiKey ? "ok" : "warn");
    apiStatusText.textContent = data.message;
    return data.hasApiKey;
  } catch (error) {
    updateStatus(apiStatus, "检查失败", "error");
    apiStatusText.textContent = "当前看起来不是通过 `node server.js` 启动的，所以无法连接后端接口。";
    return false;
  }
}

function getAnalysisPayload() {
  return { texts: getTextValues() };
}

function getRewritePayload() {
  return {
    sourceText: sourceText.value.trim(),
    commonalitySummary: commonalitySummary.value.trim(),
    rewriteGoal: document.getElementById("rewriteGoal").value.trim(),
    targetTone: document.getElementById("targetTone").value.trim()
  };
}

function getCreatePayload() {
  return getCreateBrief();
}

async function analyzeWithAi() {
  const texts = getTextValues();
  if (texts.length < 2) {
    alert("请至少准备两份分析材料。");
    return;
  }

  const button = document.getElementById("analyzeBtn");
  setBusy(button, "AI 分析中...");
  try {
    const data = await runAgent("analysis", getAnalysisPayload());
    lastAnalysis = parseAnalysisText(data.outputText);
    commonalitySummary.value = data.outputText;
    analysisResult.innerHTML = `
      <div class="result-card" style="margin-top:0;">
        <h4>AI 分析结果</h4>
        <p style="white-space:pre-wrap;">${escapeHtml(data.outputText)}</p>
      </div>
    `;
  } finally {
    clearBusy(button);
  }
}

async function rewriteWithAi() {
  const payload = getRewritePayload();
  if (!payload.sourceText) {
    alert("请先输入或上传待改写内容。");
    return;
  }

  const button = document.getElementById("rewriteBtn");
  setBusy(button, "AI 改写中...");
  try {
    const data = await runAgent("rewrite", payload);
    rewriteResult.textContent = data.outputText;
  } finally {
    clearBusy(button);
  }
}

async function createWithAi() {
  const payload = getCreatePayload();
  if (!payload.topic && !payload.goal) {
    alert("请先填写主题 / 方向，或者内容目标。");
    return;
  }

  const button = document.getElementById("createBtn");
  setBusy(button, "AI 创作中...");
  try {
    const data = await runAgent("create", payload);
    createResult.textContent = data.outputText;
  } finally {
    clearBusy(button);
  }
}

function getDeployPrompt() {
  return [
    "部署这个网页程序的最简步骤：",
    "1. 在服务器或本地安装 Node.js 18+",
    "2. 配置环境变量 OPENAI_API_KEY=你的密钥",
    "3. 进入项目目录后执行 node server.js",
    "4. 打开浏览器访问 http://localhost:3000",
    "5. 如需给别人长期使用，可部署到 Railway、Render、Vercel 或你自己的云服务器"
  ].join("\n");
}

document.getElementById("addTextBtn").addEventListener("click", () => createTextCard());

document.getElementById("loadDemoBtn").addEventListener("click", () => {
  textInputs.innerHTML = "";
  inputCount = 0;
  demoTexts.forEach((text) => createTextCard(text));
  sourceText.value = "这套产品虽然容易上手，但如果在关键步骤里能给用户更多提醒和建议，整体使用体验会更完整，也更容易让团队建立信心。";
  document.getElementById("rewriteGoal").value = "更像统一的产品反馈总结";
  document.getElementById("targetTone").value = "清晰、克制、带建议";
  document.getElementById("createTopic").value = "儿童积木";
  document.getElementById("createAudience").value = "3-6 岁孩子家长";
  document.getElementById("createGoal").value = "种草";
  document.getElementById("createPlatform").value = "小红书";
  document.getElementById("createTone").value = "真实、亲切、有经验感";
  document.getElementById("createLength").value = "120 字左右";
  document.getElementById("createPoints").value = "安全材质\n开发专注力\n亲子互动\n收纳方便";
  document.getElementById("createNotes").value = "不要太硬的广告感，开头自然一点。";
  rewriteFileName.textContent = "当前为示例文本";
  updateStatus(rewriteFileStatus, "无需读取");
});

document.getElementById("clearAnalysisBtn").addEventListener("click", () => {
  textInputs.innerHTML = "";
  inputCount = 0;
  createTextCard();
  createTextCard();
  resetAnalysisPane();
});

document.getElementById("analyzeBtn").addEventListener("click", async () => {
  if (useAiToggle.checked) {
    try {
      await analyzeWithAi();
    } catch (error) {
      alert(error.message || "AI 分析失败，已保留当前输入。");
    }
    return;
  }

  const texts = getTextValues();
  if (texts.length < 2) {
    alert("请至少准备两份分析材料。");
    return;
  }
  const result = analyzeTexts(texts);
  lastAnalysis = result;
  renderAnalysis(result);
  commonalitySummary.value = result.summaryText;
});

document.getElementById("copyAnalysisBtn").addEventListener("click", () => {
  const text = commonalitySummary.value.trim() || (lastAnalysis ? lastAnalysis.summaryText : "");
  if (!text) {
    alert("目前还没有可复制的分析摘要。");
    return;
  }
  copyText(text);
});

document.getElementById("fillAnalysisBtn").addEventListener("click", () => {
  if (!lastAnalysis) {
    alert("请先完成一次分析。");
    return;
  }
  commonalitySummary.value = lastAnalysis.summaryText;
});

document.getElementById("rewriteBtn").addEventListener("click", async () => {
  if (useAiToggle.checked) {
    try {
      await rewriteWithAi();
    } catch (error) {
      alert(error.message || "AI 改写失败，已保留当前输入。");
    }
    return;
  }

  const payload = getRewritePayload();
  if (!payload.sourceText) {
    alert("请先输入或上传待改写内容。");
    return;
  }
  rewriteResult.textContent = rewriteText(payload.sourceText, payload.commonalitySummary, payload.rewriteGoal, payload.targetTone);
});

document.getElementById("copyRewriteBtn").addEventListener("click", () => {
  const text = rewriteResult.textContent.trim();
  if (!text || text.startsWith("改写结果会显示在这里")) {
    alert("目前还没有可复制的改写结果。");
    return;
  }
  copyText(text);
});

document.getElementById("createBtn").addEventListener("click", async () => {
  if (useAiToggle.checked) {
    try {
      await createWithAi();
    } catch (error) {
      alert(error.message || "AI 创作失败，已保留当前输入。");
    }
    return;
  }

  createResult.textContent = createFromDirection(getCreateBrief());
});

document.getElementById("loadCreateDemoBtn").addEventListener("click", () => {
  document.getElementById("createTopic").value = "儿童积木";
  document.getElementById("createAudience").value = "3-6 岁孩子家长";
  document.getElementById("createGoal").value = "种草";
  document.getElementById("createPlatform").value = "小红书";
  document.getElementById("createTone").value = "真实、轻松、有陪伴感";
  document.getElementById("createLength").value = "120 字左右";
  document.getElementById("createPoints").value = "安全材质\n开发专注力\n玩完好收纳\n亲子陪伴";
  document.getElementById("createNotes").value = "不要太夸张，像真实宝妈分享。";
  createResult.textContent = createFromDirection(getCreateBrief());
});

document.getElementById("copyCreateBtn").addEventListener("click", () => {
  const text = createResult.textContent.trim();
  if (!text || text.startsWith("创作结果会显示在这里")) {
    alert("目前还没有可复制的创作结果。");
    return;
  }
  copyText(text);
});

document.getElementById("buildPromptBtn").addEventListener("click", () => {
  const mode = document.getElementById("promptMode").value;
  promptResult.textContent = buildPrompt(mode);
});

document.getElementById("copyPromptBtn").addEventListener("click", () => {
  const text = promptResult.textContent.trim();
  if (!text || text === "提示词会显示在这里。") {
    alert("目前还没有可复制的提示词。");
    return;
  }
  copyText(text);
});

document.getElementById("clearPromptBtn").addEventListener("click", () => {
  promptResult.textContent = "提示词会显示在这里。";
});

document.getElementById("checkApiBtn").addEventListener("click", async () => {
  await checkApiHealth();
});

document.getElementById("copyDeployPromptBtn").addEventListener("click", () => {
  copyText(getDeployPrompt());
});

document.getElementById("fillWechatPresetBtn").addEventListener("click", () => {
  platformPreset.value = "公众号";
  document.getElementById("createPlatform").value = "公众号";
  document.getElementById("targetTone").value = document.getElementById("targetTone").value.trim() || "完整、可信、适合发布";
});

useAiToggle.addEventListener("change", () => {
  setApiModeText();
});

rewriteFile.addEventListener("change", async (event) => {
  const file = event.target.files && event.target.files[0];
  await handleRewriteFile(file);
});

document.getElementById("clearRewriteFileBtn").addEventListener("click", () => {
  rewriteFile.value = "";
  handleRewriteFile(null);
});

updateLibraryNotice();
createTextCard();
createTextCard();
resetAnalysisPane();
setApiModeText();
checkApiHealth();
