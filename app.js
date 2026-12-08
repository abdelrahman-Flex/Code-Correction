(function () {
  "use strict";

  const Engine = window.CodeFixerEngine;

  const SAMPLES = {
    python: `def calculate_average(numbers)
    total = 0
    for i in range(len(numbers) + 1):
        total += numbers[i]
    avg = total / len(numbers)
    return "المتوسط هو: " + avg

scores = [85, 90, 78, 92]
print calculate_average(scores)`,
    javascript: `function getUserData(userId) {
    const response = fetch('https://jsonplaceholder.typicode.com/users/' + userId);
    const data = response.json();
    if (data.id = 1) {
        console.loge("مرحباً يا " + data.name.toUpperCase());
    }
    return data;
}`,
    html: `<div class="card">
    <h2>بطاقة تعريفية</h2>
    <p>مطور واجهات أمامية<p>
    <img src="avatar.png">
    <button onclick="sayHello()">اضغط هنا</button>
</div>
<script>
    function sayHello() {
        const title = document.getElementById('card-title');
        title.style.color = 'blue';
    }
</script>`,
    cpp: `using namespace std;

int main() {
    int arr[5] = {10, 20, 30, 40, 50};
    int sum = 0;
    for (int i = 0; i <= 5; i++) {
        sum += arr[i];
    }
    int* ptr = new int(100);
    cout << "Sum: " << sum << endl
    return 0;
}`,
    java: `public class Main {
    public static void main(String[] args) {
        String role = "admin";
        if (role == "admin") {
            System.out.println("Welcome Admin")
        }
    }
}`,
    php: `$name = "أحمد"
if ($name = "أحمد") {
    echo "مرحباً بك"
}`,
    sql: `selcet id, name, email
form users
whre deleted_at = null
odrer by created_at desc`,
    json: `{
  // إعدادات المستخدم
  name: 'Ali',
  active: True,
  skills: ['JS', 'Python',],
}`
  };

  const DEFAULT_MODELS = {
    gemini: "gemini-2.5-flash",
    openai: "gpt-4o-mini",
    groq: "llama-3.3-70b-versatile",
    openrouter: "openai/gpt-4o-mini",
    ollama: "qwen2.5-coder:7b"
  };

  const EXT_TO_LANG = {
    py: "python", js: "javascript", mjs: "javascript", ts: "typescript", tsx: "typescript",
    jsx: "javascript", html: "html", htm: "html", css: "css", cpp: "cpp", cc: "cpp",
    hpp: "cpp", c: "c", h: "c", cs: "csharp", java: "java", php: "php", sql: "sql",
    json: "json", go: "go", rs: "rust", swift: "swift", kt: "kotlin", dart: "dart",
    rb: "ruby", sh: "bash", ps1: "powershell", r: "r", lua: "lua", pl: "perl",
    scala: "scala", yml: "yaml", yaml: "yaml", xml: "xml"
  };

  let currentMode = "fix";
  let lastResult = null;
  let lastOriginal = "";
  let showDiff = false;
  let aiConfig = loadAIConfig();

  // DOM Elements
  const codeInput = document.getElementById("code-input");
  const lineNumbers = document.getElementById("line-numbers");
  const inputLinesBadge = document.getElementById("input-lines-badge");
  const resultCountBadge = document.getElementById("result-count-badge");
  const langSelect = document.getElementById("lang-select");
  const analyzeBtn = document.getElementById("analyze-btn");
  const outputBody = document.getElementById("output-body");
  const detectedBadge = document.getElementById("detected-badge");
  const diffToggle = document.getElementById("diff-toggle");
  const applyBtn = document.getElementById("apply-btn");
  const downloadBtn = document.getElementById("download-btn");
  const copyBtn = document.getElementById("copy-btn");
  const pasteBtn = document.getElementById("paste-btn");
  const clearBtn = document.getElementById("clear-btn");
  const fileInput = document.getElementById("file-input");
  const themeToggle = document.getElementById("theme-toggle");

  // Single-Card Tab Elements
  const tabCodeBtn = document.getElementById("tab-code-btn");
  const tabResultBtn = document.getElementById("tab-result-btn");
  const tabCodePanel = document.getElementById("tab-code");
  const tabResultPanel = document.getElementById("tab-result");
  const codeActions = document.getElementById("code-actions");
  const resultActions = document.getElementById("result-actions");

  // Modal Elements
  const aiModal = document.getElementById("ai-modal");
  const aiSettingsBtn = document.getElementById("ai-settings-btn");
  const closeModalBtn = document.getElementById("close-modal");
  const aiProvider = document.getElementById("ai-provider");
  const aiKey = document.getElementById("ai-key");
  const aiModel = document.getElementById("ai-model");
  const aiUrl = document.getElementById("ai-url");
  const aiKeyField = document.getElementById("ai-key-field");
  const aiModelField = document.getElementById("ai-model-field");
  const aiUrlField = document.getElementById("ai-url-field");
  const saveAiBtn = document.getElementById("save-ai-btn");
  const resetAiBtn = document.getElementById("reset-ai-btn");
  const engineDot = document.getElementById("engine-dot");
  const engineLabel = document.getElementById("engine-label");
  const toastEl = document.getElementById("toast");

  function switchTab(tabName) {
    const isCode = tabName === "code";
    tabCodeBtn.classList.toggle("active", isCode);
    tabResultBtn.classList.toggle("active", !isCode);
    tabCodePanel.classList.toggle("active", isCode);
    tabResultPanel.classList.toggle("active", !isCode);
    codeActions.style.display = isCode ? "flex" : "none";
    resultActions.style.display = isCode ? "none" : "flex";
    if (isCode) codeInput.focus();
  }

  tabCodeBtn.addEventListener("click", () => switchTab("code"));
  tabResultBtn.addEventListener("click", () => switchTab("result"));

  function loadAIConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem("codefixer_ai") || "null");
      if (saved && saved.provider) return saved;
    } catch (_) {}
    return { provider: "local", key: "", model: "", url: "http://localhost:11434/api/chat" };
  }

  function saveAIConfig(cfg) {
    aiConfig = cfg;
    localStorage.setItem("codefixer_ai", JSON.stringify(cfg));
    updateEngineIndicator();
  }

  function updateEngineIndicator() {
    if (aiConfig.provider === "local") {
      engineDot.classList.remove("ai");
      engineLabel.textContent = "محلي (بدون نت)";
    } else {
      engineDot.classList.add("ai");
      engineLabel.textContent = `AI: ${aiConfig.provider.toUpperCase()}`;
    }
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function updateLineNumbers() {
    const val = codeInput.value;
    const count = val ? val.split("\n").length : 1;
    let nums = "";
    for (let i = 1; i <= count; i++) nums += i + (i < count ? "\n" : "");
    lineNumbers.textContent = nums;
    inputLinesBadge.textContent = val.trim() ? `${count} سطر` : "0 سطر";
  }

  codeInput.addEventListener("scroll", () => {
    lineNumbers.scrollTop = codeInput.scrollTop;
  });

  codeInput.addEventListener("input", updateLineNumbers);

  codeInput.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const start = codeInput.selectionStart;
      const end = codeInput.selectionEnd;
      codeInput.value = codeInput.value.substring(0, start) + "    " + codeInput.value.substring(end);
      codeInput.selectionStart = codeInput.selectionEnd = start + 4;
      updateLineNumbers();
    } else if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      runAnalysis();
    }
  });

  document.querySelectorAll(".mode-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentMode = btn.dataset.mode;
      document.querySelectorAll(".mode-tab").forEach((b) => b.classList.toggle("active", b === btn));
      const labels = {
        fix: "صحّح الكود",
        optimize: "حسّن ونسّق الكود",
        explain: "اشرح الكود"
      };
      analyzeBtn.querySelector("span").textContent = labels[currentMode];
    });
  });

  document.querySelectorAll(".sample-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const lang = chip.dataset.sample;
      codeInput.value = SAMPLES[lang] || "";
      langSelect.value = lang;
      updateLineNumbers();
      runAnalysis();
    });
  });

  pasteBtn.addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        codeInput.value = text;
        updateLineNumbers();
        showToast("تم لصق الكود");
      }
    } catch (_) {
      showToast("استخدم Ctrl+V للصق داخل المحرر");
      codeInput.focus();
    }
  });

  clearBtn.addEventListener("click", () => {
    codeInput.value = "";
    updateLineNumbers();
    codeInput.focus();
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (EXT_TO_LANG[ext]) langSelect.value = EXT_TO_LANG[ext];
    const reader = new FileReader();
    reader.onload = () => {
      codeInput.value = String(reader.result || "");
      updateLineNumbers();
      showToast(`تم تحميل ${file.name}`);
    };
    reader.readAsText(file);
    fileInput.value = "";
  });

  function initTheme() {
    const saved = localStorage.getItem("codefixer_theme");
    if (saved === "light") {
      document.documentElement.classList.add("light");
      themeToggle.textContent = "🌙";
    }
  }
  themeToggle.addEventListener("click", () => {
    const isLight = document.documentElement.classList.toggle("light");
    localStorage.setItem("codefixer_theme", isLight ? "light" : "dark");
    themeToggle.textContent = isLight ? "🌙" : "☀️";
  });

  copyBtn.addEventListener("click", async () => {
    if (!lastResult) return;
    try {
      await navigator.clipboard.writeText(lastResult.fixedCode);
      showToast("تم نسخ الكود المصحح");
    } catch (_) {
      showToast("تعذر النسخ التلقائي");
    }
  });

  applyBtn.addEventListener("click", () => {
    if (!lastResult) return;
    codeInput.value = lastResult.fixedCode;
    updateLineNumbers();
    switchTab("code");
    showToast("تم تطبيق الكود المصحح في المحرر");
  });

  downloadBtn.addEventListener("click", () => {
    if (!lastResult) return;
    const ext = Engine.FILE_EXTENSIONS[lastResult.language] || "txt";
    const blob = new Blob([lastResult.fixedCode], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `fixed-code.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  });

  diffToggle.addEventListener("click", () => {
    showDiff = !showDiff;
    diffToggle.classList.toggle("active", showDiff);
    if (lastResult) renderResult(lastResult);
  });

  function syncModalFields() {
    const p = aiProvider.value;
    aiKeyField.style.display = p !== "local" && p !== "ollama" ? "block" : "none";
    aiModelField.style.display = p !== "local" ? "block" : "none";
    aiUrlField.style.display = p === "ollama" ? "block" : "none";
    if (p !== "local" && !aiModel.value) {
      aiModel.placeholder = DEFAULT_MODELS[p] || "";
    }
  }

  aiProvider.addEventListener("change", () => {
    aiModel.value = DEFAULT_MODELS[aiProvider.value] || "";
    syncModalFields();
  });

  aiSettingsBtn.addEventListener("click", () => {
    aiProvider.value = aiConfig.provider || "local";
    aiKey.value = aiConfig.key || "";
    aiModel.value = aiConfig.model || DEFAULT_MODELS[aiProvider.value] || "";
    aiUrl.value = aiConfig.url || "http://localhost:11434/api/chat";
    syncModalFields();
    aiModal.classList.add("open");
  });

  closeModalBtn.addEventListener("click", () => aiModal.classList.remove("open"));
  aiModal.addEventListener("click", (e) => {
    if (e.target === aiModal) aiModal.classList.remove("open");
  });

  resetAiBtn.addEventListener("click", () => {
    saveAIConfig({ provider: "local", key: "", model: "", url: "http://localhost:11434/api/chat" });
    aiModal.classList.remove("open");
    showToast("تم التبديل إلى المحرك المحلي");
  });

  saveAiBtn.addEventListener("click", () => {
    const provider = aiProvider.value;
    if (provider !== "local" && provider !== "ollama" && !aiKey.value.trim()) {
      showToast("يرجى إدخال مفتاح API أو اختيار المحرك المحلي");
      return;
    }
    saveAIConfig({
      provider,
      key: aiKey.value.trim(),
      model: aiModel.value.trim() || DEFAULT_MODELS[provider] || "",
      url: aiUrl.value.trim() || "http://localhost:11434/api/chat"
    });
    aiModal.classList.remove("open");
    showToast("تم حفظ الإعدادات");
  });

  async function analyzeWithAI(code, selectedLang, mode) {
    const langHint = selectedLang === "auto" ? "auto-detect the programming language" : selectedLang;
    const modePrompt =
      mode === "fix"
        ? "Find and fix all syntax, runtime, security, and logic bugs."
        : mode === "optimize"
        ? "Fix any bugs, optimize performance/readability, and format the code cleanly."
        : "Explain what the code does in clear Arabic and list any potential issues without altering logic unnecessarily.";

    const systemPrompt = `You are an expert software engineer. ${modePrompt}
Language: ${langHint}.
Reply ONLY with valid JSON matching this schema (no markdown fences):
{
  "language": "lowercase language id e.g. python, javascript, cpp, java, rust, etc.",
  "languageLabel": "Display Name e.g. Python",
  "summary": "Short 1-sentence summary in Arabic",
  "issues": [
    { "type": "fix|err|warn|info", "line": 1, "message": "Clear Arabic explanation" }
  ],
  "fixedCode": "The complete corrected/formatted code"
}`;

    const p = aiConfig.provider;
    const model = aiConfig.model || DEFAULT_MODELS[p];
    let rawText = "";

    if (p === "gemini") {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(aiConfig.key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\n\nCode:\n${code}` }] }],
            generationConfig: { responseMimeType: "application/json" }
          })
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    } else if (p === "ollama") {
      const res = await fetch(aiConfig.url || "http://localhost:11434/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          stream: false,
          format: "json",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: code }
          ]
        })
      });
      if (!res.ok) throw new Error(`Ollama HTTP ${res.status}`);
      const data = await res.json();
      rawText = data.message?.content || "";
    } else {
      const endpoints = {
        openai: "https://api.openai.com/v1/chat/completions",
        groq: "https://api.groq.com/openai/v1/chat/completions",
        openrouter: "https://openrouter.ai/api/v1/chat/completions"
      };
      const res = await fetch(endpoints[p], {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${aiConfig.key}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: code }
          ],
          temperature: 0.1
        })
      });
      if (!res.ok) throw new Error(`${p} HTTP ${res.status}`);
      const data = await res.json();
      rawText = data.choices?.[0]?.message?.content || "";
    }

    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned);
    return {
      language: parsed.language || "other",
      languageLabel: parsed.languageLabel || parsed.language || "AI",
      status: parsed.issues?.some((i) => i.type === "err") ? "warn" : "fixed",
      summary: parsed.summary || "تم التحليل عبر الذكاء الاصطناعي",
      issues: Array.isArray(parsed.issues) ? parsed.issues : [],
      fixedCode: typeof parsed.fixedCode === "string" ? parsed.fixedCode : code,
      source: p
    };
  }

  function renderResult(res) {
    detectedBadge.textContent = res.languageLabel;
    resultCountBadge.textContent = String(res.issues.length);

    const hasCode = Boolean(res.fixedCode);
    copyBtn.disabled = !hasCode;
    applyBtn.disabled = !hasCode;
    downloadBtn.disabled = !hasCode;
    diffToggle.disabled = !hasCode || lastOriginal === res.fixedCode;

    const tagMap = {
      fix: { cls: "fix", text: "تم الإصلاح" },
      err: { cls: "err", text: "خطأ" },
      warn: { cls: "warn", text: "تنبيه" },
      info: { cls: "info", text: "معلومة" }
    };

    const issuesHtml =
      res.issues.length > 0
        ? `<ul class="issues-list">
            ${res.issues
              .map((issue) => {
                const t = tagMap[issue.type] || tagMap.info;
                const lineBadge = issue.line ? `<span class="badge">سطر ${issue.line}</span>` : "";
                return `<li class="issue-item">
                  <span class="issue-tag ${t.cls}">${t.text}</span>
                  <div style="flex:1">${escapeHtml(issue.message)}</div>
                  ${lineBadge}
                </li>`;
              })
              .join("")}
          </ul>`
        : "";

    let codeBlockHtml = "";
    if (showDiff && lastOriginal !== res.fixedCode) {
      const diff = Engine.computeDiff(lastOriginal, res.fixedCode);
      const diffContent = diff
        .map((d) => {
          const prefix = d.type === "add" ? "+ " : d.type === "del" ? "- " : "  ";
          return `<span class="diff-line ${d.type}">${escapeHtml(prefix + d.text)}</span>`;
        })
        .join("");
      codeBlockHtml = `<div class="code-result-wrap"><pre class="code-result">${diffContent}</pre></div>`;
    } else if (currentMode !== "explain" || res.fixedCode !== lastOriginal) {
      const highlighted = Engine.highlightCode ? Engine.highlightCode(res.fixedCode) : escapeHtml(res.fixedCode);
      codeBlockHtml = `<div class="code-result-wrap"><pre class="code-result"><code>${highlighted}</code></pre></div>`;
    }

    outputBody.innerHTML = `
      <div class="summary-banner ${res.status}">
        <span>${escapeHtml(res.summary)}</span>
        <span class="badge">${res.source === "local" ? "محلي" : res.source.toUpperCase()}</span>
      </div>
      ${issuesHtml ? `<div><p class="section-label">التفاصيل والملاحظات</p>${issuesHtml}</div>` : ""}
      ${codeBlockHtml ? `<div><p class="section-label">${showDiff ? "الفروقات (Diff)" : "الكود النهائي"}</p>${codeBlockHtml}</div>` : ""}
    `;
  }

  async function runAnalysis() {
    const raw = codeInput.value;
    if (!raw.trim()) {
      switchTab("code");
      showToast("أدخل الكود أولاً");
      codeInput.focus();
      return;
    }

    lastOriginal = raw;
    showDiff = false;
    diffToggle.classList.remove("active");

    if (aiConfig.provider !== "local") {
      analyzeBtn.disabled = true;
      const oldText = analyzeBtn.querySelector("span").textContent;
      analyzeBtn.querySelector("span").textContent = "جاري الفحص...";
      try {
        lastResult = await analyzeWithAI(raw, langSelect.value, currentMode);
        renderResult(lastResult);
        switchTab("result");
        return;
      } catch (err) {
        showToast("تعذر الاتصال بـ AI، تم التحويل للمحرك المحلي");
        console.warn("AI fallback:", err);
      } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.querySelector("span").textContent = oldText;
      }
    }

    lastResult = Engine.analyzeLocally(raw, langSelect.value, currentMode);
    renderResult(lastResult);
    switchTab("result");
  }

  analyzeBtn.addEventListener("click", runAnalysis);

  initTheme();
  updateEngineIndicator();
  updateLineNumbers();
})();
