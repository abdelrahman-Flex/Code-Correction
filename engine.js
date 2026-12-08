(function (global) {
  "use strict";

  const LANGUAGE_NAMES = {
    auto: "اكتشاف تلقائي",
    python: "Python",
    javascript: "JavaScript",
    typescript: "TypeScript",
    html: "HTML",
    css: "CSS",
    cpp: "C++",
    c: "C",
    csharp: "C#",
    java: "Java",
    php: "PHP",
    sql: "SQL",
    json: "JSON",
    go: "Go",
    rust: "Rust",
    swift: "Swift",
    kotlin: "Kotlin",
    dart: "Dart",
    ruby: "Ruby",
    bash: "Bash / Shell",
    powershell: "PowerShell",
    r: "R",
    lua: "Lua",
    perl: "Perl",
    scala: "Scala",
    yaml: "YAML",
    xml: "XML",
    other: "عام"
  };

  const FILE_EXTENSIONS = {
    python: "py",
    javascript: "js",
    typescript: "ts",
    html: "html",
    css: "css",
    cpp: "cpp",
    c: "c",
    csharp: "cs",
    java: "java",
    php: "php",
    sql: "sql",
    json: "json",
    go: "go",
    rust: "rs",
    swift: "swift",
    kotlin: "kt",
    dart: "dart",
    ruby: "rb",
    bash: "sh",
    powershell: "ps1",
    r: "r",
    lua: "lua",
    perl: "pl",
    scala: "scala",
    yaml: "yaml",
    xml: "xml",
    other: "txt"
  };

  function addIssue(issues, type, message, line) {
    issues.push({ type, message, line: line || null });
  }

  function detectLanguage(code) {
    const src = code.trim();
    if (!src) return "other";

    // JSON check (including broken JSON with unquoted keys, comments, or Python literals)
    if (
      /^[\[{]/.test(src) &&
      /[\]}]$/.test(src) &&
      /(["']?[a-zA-Z_][\w-]*["']?)\s*:/.test(src) &&
      !/\b(function|const|let|var|class|def|public|private|return|if|for|while)\b|=>|;/.test(src)
    ) {
      return "json";
    }

    // PHP
    if (/<\?php|\$[a-zA-Z_]\w*\s*=|echo\s+["'$]/i.test(src) && !/^#!\s*\/.*bash/m.test(src)) {
      return "php";
    }

    // HTML / XML
    if (/<!doctype\s+html|<html|<div|<p[\s>]|<span|<h[1-6]|<button|<img|<script|<style|<body|<head/i.test(src)) {
      return "html";
    }
    if (/^<\?xml|<[a-zA-Z_][\w:-]*[^>]*>[\s\S]*<\/[a-zA-Z_][\w:-]*>$/.test(src)) {
      return "xml";
    }

    // SQL (including common typos like SELCET / FORM)
    if (
      /^\s*(SELECT|SELCET|SLECT|INSERT\s+INTO|INSRET|UPDATE\s+\w+|UPADTE|DELETE\s+FROM|DELET|CREATE\s+TABLE|ALTER\s+TABLE|DROP\s+TABLE)\b/im.test(
        src
      )
    ) {
      return "sql";
    }

    // C++ / C
    if (
      /#include\s*<(iostream|vector|string|algorithm|map|cmath)|std::|cout\s*<<|cin\s*>>|using\s+namespace\s+std/m.test(
        src
      )
    ) {
      return "cpp";
    }
    if (/#include\s*<stdio\.h>|#include\s*<stdlib\.h>|printf\s*\(|scanf\s*\(/m.test(src)) {
      return "c";
    }

    // C#
    if (/using\s+System\b|Console\.Write(Line)?\s*\(|namespace\s+[\w.]+\s*\{/m.test(src)) {
      return "csharp";
    }

    // Java
    if (/public\s+class\s+\w+|System\.out\.print(ln)?\s*\(|public\s+static\s+void\s+main/m.test(src)) {
      return "java";
    }

    // Rust
    if (/\bfn\s+main\s*\(|\blet\s+mut\s+|\bprintln!\s*\(|\bimpl\s+\w+/m.test(src)) {
      return "rust";
    }

    // Go
    if (/^\s*package\s+\w+|\bfunc\s+\w+\s*\(.*\)\s*(\w+|\([^)]+\))?\s*\{|\bfmt\.Print/m.test(src)) {
      return "go";
    }

    // Python
    if (/\bdef\s+\w+\s*\(|\belif\b|\bfrom\s+\w+\s+import\b|\bpritn\b|\bprint\s*\(|range\s*\(len\(/m.test(src) && !/[;{}]\s*$/m.test(src)) {
      return "python";
    }

    // TypeScript
    if (/\binterface\s+\w+\s*\{|\btype\s+\w+\s*=|:\s*(string|number|boolean|any|void|unknown)\b/m.test(src)) {
      return "typescript";
    }

    // JavaScript
    if (
      /\b(const|let|var|function|fucntion|funtion|async|await)\b|=>|console\.log|document\.getElementById|fetch\s*\(/m.test(
        src
      )
    ) {
      return "javascript";
    }

    // CSS
    if (/[.#a-zA-Z*][\w\-.\s#:>,]*\{[^}]*[a-z-]+\s*:?\s*[^;{}]+;?/m.test(src) && !/\b(function|def|class|if|for|while)\b/.test(src)) {
      return "css";
    }

    // Dart
    if (/\bvoid\s+main\s*\(\)|Widget\s+build\s*\(|import\s+'package:/m.test(src)) {
      return "dart";
    }

    // Kotlin
    if (/\bfun\s+main\s*\(|\bval\s+\w+\s*=|\bvar\s+\w+\s*:/m.test(src)) {
      return "kotlin";
    }

    // Swift
    if (/\bimport\s+Foundation|\bguard\s+let\b|\bfunc\s+\w+\s*\(.*\)\s*->/m.test(src)) {
      return "swift";
    }

    // Ruby
    if (/^\s*def\s+\w+[\s\S]*^\s*end\s*$/m.test(src) || /\bputs\s+["']/.test(src)) {
      return "ruby";
    }

    // Bash / PowerShell
    if (/^#!\s*\/.*(bash|sh)|^\s*(if\s+\[\[?|fi\b|echo\s+["'$])/m.test(src)) {
      return "bash";
    }
    if (/\$\w+\s*=|Write-Host|Get-ChildItem|ForEach-Object/i.test(src)) {
      return "powershell";
    }

    // YAML
    if (/^[a-zA-Z_][\w-]*:\s*($|\S+)/m.test(src) && !/[{};]/.test(src)) {
      return "yaml";
    }

    return "other";
  }

  // Universal sanitizer for invisible characters & smart quotes pasted from docs/chat
  function normalizeHiddenChars(code, issues) {
    let fixed = code.replace(/\r\n/g, "\n");
    if (/[“”‘’]/.test(fixed)) {
      fixed = fixed.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
      addIssue(issues, "fix", "تحويل علامات التنصيص الذكية (“ ” ‘ ') إلى علامات تنصيص برمجية قياسية.");
    }
    if (/[\u200B-\u200D\uFEFF\u00A0]/.test(fixed)) {
      fixed = fixed.replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\u00A0/g, " ");
      addIssue(issues, "fix", "إزالة محارف مخفية أو مسافات غير قياسية قد تسبب أخطاء ترجمة.");
    }
    return fixed;
  }

  // Split a single line into codePart and trailing inline comment outside strings
  function splitInlineComment(line, lang) {
    const hashComments = new Set(["python", "ruby", "bash", "powershell", "yaml", "perl", "r"]);
    const dashComments = lang === "sql" || lang === "lua";
    const slashComments = !hashComments.has(lang) && lang !== "python";

    let inS = false;
    let inD = false;
    let inB = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      const next = line[i + 1];
      if (inS) {
        if (ch === "\\") { i++; continue; }
        if (ch === "'") inS = false;
      } else if (inD) {
        if (ch === "\\") { i++; continue; }
        if (ch === '"') inD = false;
      } else if (inB) {
        if (ch === "\\") { i++; continue; }
        if (ch === "`") inB = false;
      } else {
        if (ch === "'") inS = true;
        else if (ch === '"') inD = true;
        else if (ch === "`" && ["javascript", "typescript", "go", "bash", "other"].includes(lang)) inB = true;
        else if (slashComments && ch === "/" && next === "/") return [line.slice(0, i), line.slice(i)];
        else if (hashComments.has(lang) && ch === "#") return [line.slice(0, i), line.slice(i)];
        else if (dashComments && ch === "-" && next === "-") return [line.slice(0, i), line.slice(i)];
      }
    }
    return [line, ""];
  }

  // Fix single-line unclosed or mismatched quotes & missing ')' on common calls/statements
  function fixSingleLineQuotesAndParens(line, lang, lineNum, issues) {
    const trimmed = line.trim();
    if (!trimmed) return line;
    const isComment =
      trimmed.startsWith("//") ||
      trimmed.startsWith("#") ||
      trimmed.startsWith("/*") ||
      trimmed.startsWith("*") ||
      trimmed.startsWith("--");
    if (isComment) return line;

    // Skip Python triple-quoted lines or JS template literals
    if (/"""|'''|`/.test(line)) return line;

    const [rawCodePart, commentPart] = splitInlineComment(line, lang);
    let codePart = rawCodePart;

    // Count unescaped quotes on codePart
    let inS = false;
    let inD = false;
    for (let i = 0; i < codePart.length; i++) {
      const ch = codePart[i];
      if (ch === "\\") { i++; continue; }
      if (ch === '"' && !inS) inD = !inD;
      else if (ch === "'" && !inD) inS = !inS;
    }

    if (inD) {
      // Check for mismatched closing quote like "hello') or "hello'
      if (/'(\s*[\),;]?\s*)$/.test(codePart)) {
        codePart = codePart.replace(/'(\s*[\),;]?\s*)$/, '"$1');
        addIssue(issues, "fix", 'تصحيح عدم تطابق علامة التنصيص (بدأت بـ " وانتهت بـ \').', lineNum);
      } else {
        if (/(\s*\)\s*;?\s*)$/.test(codePart)) {
          codePart = codePart.replace(/(\s*\)\s*;?\s*)$/, '"$1');
        } else if (/(\s*;?\s*)$/.test(codePart)) {
          codePart = codePart.replace(/(\s*;?\s*)$/, '"$1');
        } else {
          codePart += '"';
        }
        addIssue(issues, "fix", 'إغلاق علامة التنصيص المزدوجة (") الناقصة.', lineNum);
      }
    } else if (inS && lang !== "html" && lang !== "xml") {
      if (/"(\s*[\),;]?\s*)$/.test(codePart)) {
        codePart = codePart.replace(/"(\s*[\),;]?\s*)$/, "'$1");
        addIssue(issues, "fix", "تصحيح عدم تطابق علامة التنصيص (بدأت بـ ' وانتهت بـ \").", lineNum);
      } else {
        if (/(\s*\)\s*;?\s*)$/.test(codePart)) {
          codePart = codePart.replace(/(\s*\)\s*;?\s*)$/, "'$1");
        } else if (/(\s*;?\s*)$/.test(codePart)) {
          codePart = codePart.replace(/(\s*;?\s*)$/, "'$1");
        } else {
          codePart += "'";
        }
        addIssue(issues, "fix", "إغلاق علامة التنصيص المفردة (') الناقصة.", lineNum);
      }
    }

    // Check unclosed '(' on a single complete line
    let parenBal = 0;
    inS = false;
    inD = false;
    for (let i = 0; i < codePart.length; i++) {
      const ch = codePart[i];
      if (ch === "\\") { i++; continue; }
      if (ch === '"' && !inS) inD = !inD;
      else if (ch === "'" && !inD) inS = !inS;
      else if (!inS && !inD) {
        if (ch === "(") parenBal++;
        else if (ch === ")") parenBal--;
      }
    }

    const codeTrim = codePart.trim();
    if (parenBal === 1 && !/,\s*$/.test(codeTrim) && !/[({\[]\s*$/.test(codeTrim)) {
      if (/\s*\{\s*$/.test(codePart)) {
        codePart = codePart.replace(/\s*\{\s*$/, ") {");
        addIssue(issues, "fix", "إغلاق القوس ')' الناقص قبل '{'.", lineNum);
      } else if (/;\s*$/.test(codePart)) {
        codePart = codePart.replace(/;\s*$/, ");");
        addIssue(issues, "fix", "إغلاق القوس ')' الناقص قبل الفاصلة المنقوطة.", lineNum);
      } else if (lang === "python" && /:\s*$/.test(codePart)) {
        codePart = codePart.replace(/:\s*$/, "):");
        addIssue(issues, "fix", "إغلاق القوس ')' الناقص قبل ':'.", lineNum);
      } else if (!/^\s*(if|for|while|def|function|func|fn)\b/.test(codeTrim) || /^(print|console\.log|System\.out|echo|printf|println)\b/.test(codeTrim)) {
        codePart = codePart.replace(/(\s*)$/, ")$1");
        addIssue(issues, "fix", "إغلاق القوس ')' الناقص في نهاية السطر.", lineNum);
      }
    }

    return codePart + commentPart;
  }

  // Collect declared variables, functions, params, and imports so real variables are never mistaken for unquoted strings
  function collectDeclaredIdentifiers(code) {
    const declared = new Set([
      "true", "false", "True", "False", "null", "None", "undefined", "NaN", "Infinity",
      "self", "this", "super", "console", "document", "window", "Math", "JSON", "Array",
      "Object", "String", "Number", "Boolean", "Date", "Promise", "fetch", "len", "range",
      "int", "str", "float", "list", "dict", "set", "tuple", "bool", "input", "print",
      "endl", "cin", "cout", "std", "args", "argv", "argc", "nullptr", "err", "error",
      "res", "req", "response", "data", "result", "item", "value", "index", "i", "j", "k",
      "Math", "System", "Console", "fmt", "os", "sys", "re", "math", "time", "random"
    ]);

    const patterns = [
      /\b(?:let|const|var|val|int|double|float|char|bool|boolean|string|String|auto|long|short)\s+([a-zA-Z_$][\w$]*)/g,
      /\b(?:def|function|func|fn|fun|class|struct|interface|enum)\s+([a-zA-Z_$][\w$]*)/g,
      /^\s*\$?([a-zA-Z_]\w*)\s*=(?!=)/gm,
      /\bfor\s+(?:\(?\s*(?:let|const|var|int|auto)?\s*)?([a-zA-Z_]\w*)\s+(?:in|of|:)/g,
      /\bimport\s+(?:\{([^}]+)\}|([a-zA-Z_$][\w$]*))/g,
      /\bfrom\s+[\w.]+\s+import\s+([^\n]+)/g
    ];

    for (const re of patterns) {
      let m;
      while ((m = re.exec(code)) !== null) {
        const raw = (m[1] || m[2] || "").trim();
        for (const part of raw.split(/[\s,]+/)) {
          const clean = part.replace(/[^a-zA-Z0-9_$]/g, "");
          if (clean) declared.add(clean);
        }
      }
    }

    // Function parameters
    const fnParams = [...code.matchAll(/\b(?:def|function|func|fn|fun)\s+\w+\s*\(([^)]*)\)/g)];
    for (const m of fnParams) {
      for (const p of m[1].split(",")) {
        const name = p.trim().split(/[:=\s]/).pop() || p.trim().split(/[:=\s]/)[0];
        const clean = name.replace(/[^a-zA-Z0-9_$]/g, "");
        if (clean) declared.add(clean);
      }
    }

    return declared;
  }

  // Fix unquoted strings (e.g. string name = Ahmed; or print(Hello World) or name = Ahmed)
  function fixUnquotedStrings(code, lang, issues) {
    if (["html", "xml", "css", "json", "sql", "yaml"].includes(lang)) return code;

    const declared = collectDeclaredIdentifiers(code);
    const lines = code.split("\n");

    const updated = lines.map((rawLine, idx) => {
      const lineNum = idx + 1;
      const [rawCodePart, commentPart] = splitInlineComment(rawLine, lang);
      let line = rawCodePart;
      const trimmed = line.trim();
      if (!trimmed || /^(\/\/|#|\/\*|\*|--|<|\{|})/.test(trimmed)) return rawLine;

      // 1. Explicit typed string variable assigned an unquoted value:
      // e.g. string name = Ahmed; / String s = hello world; / let s: string = test; / string x = 123;
      const typedStrRe = /^(\s*(?:(?:let|const|var)\s+[a-zA-Z_$][\w$]*\s*:\s*string|[Ss]tring\s+[a-zA-Z_$][\w$]*)\s*=\s*)([^;\n]+?)(\s*;?\s*)$/;
      const typedMatch = line.match(typedStrRe);
      if (typedMatch) {
        const rhs = typedMatch[2].trim();
        const isAlreadyQuoted = /^["'`].*["'`]$/.test(rhs);
        const isExprOrCall = /[().+\[\]?]/.test(rhs) || /^new\s+/.test(rhs);
        if (!isAlreadyQuoted && !isExprOrCall && !declared.has(rhs)) {
          line = `${typedMatch[1]}"${rhs}"${typedMatch[3]}`;
          addIssue(issues, "fix", `المتغير النصي أُسندت له قيمة بدون علامات تنصيص ("${rhs}")؛ تم تحويلها إلى string.`, lineNum);
          return line + commentPart;
        }
      }

      // 2. Output call with unquoted text: print(hello world), console.log(مرحبا), System.out.println(hello)
      const printRe = /^(\s*(?:print|console\.log|System\.out\.print(?:ln)?|Console\.Write(?:Line)?|println|printf)\s*\(\s*)([^()]+?)(\s*\)\s*;?\s*)$/;
      const printMatch = line.match(printRe);
      if (printMatch) {
        const arg = printMatch[2].trim();
        const isQuoted = /^["'`]/.test(arg) || /["'`]$/.test(arg);
        const isNumeric = /^-?\d+(\.\d+)?$/.test(arg);
        const isExpr = /[+\-*/%<>!=&|?:,\[\]{}]/.test(arg) || /\w+\s*\(/.test(arg);
        const hasArabic = /[\u0600-\u06FF]/.test(arg);
        const hasSpace = /\s+/.test(arg);

        if (!isQuoted && !isNumeric && !isExpr) {
          if (hasSpace || hasArabic || (/^[a-zA-Z_]\w*$/.test(arg) && arg.length >= 2 && !/^[A-Z0-9_]+$/.test(arg) && !declared.has(arg))) {
            line = `${printMatch[1]}"${arg}"${printMatch[3]}`;
            addIssue(issues, "fix", `تم وضع علامات تنصيص حول النص '${arg}' حتى لا يُعامل كمتغير غير معرّف.`, lineNum);
            return line + commentPart;
          }
        }
      }

      // 3. Untyped assignment with unquoted text: name = Ahmed Ali / name = أحمد / name = Ahmed
      const assignRe = /^(\s*(?:(?:let|const|var|val)\s+)?\$?[a-zA-Z_]\w*\s*=\s*)([^;=\n]+?)(\s*;?\s*)$/;
      const assignMatch = line.match(assignRe);
      if (assignMatch && !/^\s*(?:if|elif|while|for|return)\b/.test(trimmed)) {
        const rhs = assignMatch[2].trim();
        const isQuoted = /^["'`]/.test(rhs) || /["'`]$/.test(rhs);
        const isNumeric = /^-?\d+(\.\d+)?$/.test(rhs);
        const isCollectionOrExpr = /^[\[{(]/.test(rhs) || /[+\-*/%<>!=&|?:.\[\]{}()]/.test(rhs) || /^(?:new|await|typeof|not)\s+/.test(rhs);
        const hasArabic = /[\u0600-\u06FF]/.test(rhs);
        const hasSpace = /\s+/.test(rhs);

        if (!isQuoted && !isNumeric && !isCollectionOrExpr) {
          if (hasSpace || hasArabic || (/^[a-zA-Z_]\w*$/.test(rhs) && rhs.length >= 2 && !/^[A-Z0-9_]+$/.test(rhs) && !declared.has(rhs))) {
            line = `${assignMatch[1]}"${rhs}"${assignMatch[3]}`;
            addIssue(issues, "fix", `القيمة '${rhs}' كانت بدون علامات تنصيص وتُعامل كمتغير؛ تم تحويلها إلى نص "${rhs}".`, lineNum);
            return line + commentPart;
          }
        }
      }

      return rawLine;
    });

    return updated.join("\n");
  }

  // Universal token-aware bracket & quote checker
  function analyzeBracketsAndQuotes(code, lang) {
    const issues = [];
    const stack = [];
    const pairs = { "(": ")", "[": "]", "{": "}" };
    const closing = { ")": "(", "]": "[", "}": "{" };
    const hashComments = new Set(["python", "ruby", "bash", "powershell", "yaml", "perl", "r"]);
    const dashComments = lang === "sql" || lang === "lua";
    const slashComments = !hashComments.has(lang) && lang !== "python";

    let line = 1;
    let inSingle = false;
    let inDouble = false;
    let inBacktick = false;
    let inLineComment = false;
    let inBlockComment = false;
    let quoteStartLine = 1;

    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      const next = code[i + 1];

      if (ch === "\n") {
        if (inSingle && lang !== "python" && lang !== "javascript" && lang !== "typescript" && lang !== "php") {
          addIssue(issues, "err", "نص غير مغلق بعلامة (') في هذا السطر.", quoteStartLine);
          inSingle = false;
        }
        if (inDouble && lang !== "python") {
          addIssue(issues, "err", 'نص غير مغلق بعلامة (") في هذا السطر.', quoteStartLine);
          inDouble = false;
        }
        inLineComment = false;
        line++;
        continue;
      }

      if (inLineComment) continue;
      if (inBlockComment) {
        if (ch === "*" && next === "/") { inBlockComment = false; i++; }
        continue;
      }
      if (inSingle) {
        if (ch === "\\") { i++; continue; }
        if (ch === "'") inSingle = false;
        continue;
      }
      if (inDouble) {
        if (ch === "\\") { i++; continue; }
        if (ch === '"') inDouble = false;
        continue;
      }
      if (inBacktick) {
        if (ch === "\\") { i++; continue; }
        if (ch === "`") inBacktick = false;
        continue;
      }

      if (slashComments && ch === "/" && next === "/") { inLineComment = true; i++; continue; }
      if (slashComments && ch === "/" && next === "*") { inBlockComment = true; i++; continue; }
      if (hashComments.has(lang) && ch === "#") { inLineComment = true; continue; }
      if (dashComments && ch === "-" && next === "-") { inLineComment = true; i++; continue; }

      if (ch === "'") { inSingle = true; quoteStartLine = line; continue; }
      if (ch === '"') { inDouble = true; quoteStartLine = line; continue; }
      if (ch === "`" && ["javascript", "typescript", "go", "bash", "other"].includes(lang)) {
        inBacktick = true; quoteStartLine = line; continue;
      }

      if (pairs[ch]) {
        stack.push({ ch, line });
      } else if (closing[ch]) {
        const expectedOpen = closing[ch];
        if (stack.length === 0) {
          addIssue(issues, "err", `قوس إغلاق زائد '${ch}' بدون قوس فتح مقابل.`, line);
        } else {
          const top = stack[stack.length - 1];
          if (top.ch !== expectedOpen) {
            addIssue(
              issues,
              "err",
              `تعارض أقواس: فُتح '${top.ch}' في السطر ${top.line} وأُغلق بـ '${ch}' في السطر ${line}.`,
              line
            );
          } else {
            stack.pop();
          }
        }
      }
    }

    if (inBlockComment) addIssue(issues, "err", "تعليق متعدد الأسطر /* غير مغلق بنهاية */.", line);
    if (inSingle || inDouble || inBacktick) {
      addIssue(issues, "err", "يوجد نص (String) مفتوح لم يتم إغلاقه حتى نهاية الكود.", quoteStartLine);
    }

    const unclosed = [...stack];
    for (const item of unclosed) {
      addIssue(issues, "err", `قوس '${item.ch}' مفتوح في السطر ${item.line} ولم يتم إغلاقه.`, item.line);
    }

    return { issues, unclosedStack: unclosed, pairs };
  }

  // Token-aware JSON repair (never corrupts single quotes inside double-quoted strings)
  function fixJSON(code, mode, issues) {
    let fixed = code.trim();
    try {
      const parsed = JSON.parse(fixed);
      const formatted = JSON.stringify(parsed, null, 2);
      if (mode === "optimize" && formatted !== fixed) {
        addIssue(issues, "fix", "تم تنسيق JSON وترتيب المسافات بشكل قياسي.");
        return formatted;
      }
      return code;
    } catch (_) {
      // 1. Strip whole-line // comments and /* */ block comments outside strings
      let out = "";
      let inD = false;
      let inS = false;
      for (let i = 0; i < fixed.length; i++) {
        const ch = fixed[i];
        const next = fixed[i + 1];
        if (inD) {
          out += ch;
          if (ch === "\\" && i + 1 < fixed.length) { out += fixed[++i]; continue; }
          if (ch === '"') inD = false;
        } else if (inS) {
          if (ch === "\\" && i + 1 < fixed.length) {
            const esc = fixed[++i];
            out += esc === "'" ? "'" : "\\" + esc;
            continue;
          }
          if (ch === "'") { out += '"'; inS = false; }
          else if (ch === '"') { out += '\\"'; }
          else { out += ch; }
        } else {
          if (ch === "/" && next === "/") {
            while (i < fixed.length && fixed[i] !== "\n") i++;
            out += "\n";
          } else if (ch === "/" && next === "*") {
            i += 2;
            while (i < fixed.length && !(fixed[i] === "*" && fixed[i + 1] === "/")) i++;
            i++;
          } else if (ch === '"') {
            inD = true;
            out += ch;
          } else if (ch === "'") {
            inS = true;
            out += '"';
          } else {
            out += ch;
          }
        }
      }

      let repaired = out
        .replace(/\bTrue\b/g, "true")
        .replace(/\bFalse\b/g, "false")
        .replace(/\bNone\b/g, "null")
        .replace(/([{,]\s*)([a-zA-Z_$][\w$-]*)(\s*:)/g, '$1"$2"$3')
        .replace(/,\s*([}\]])/g, "$1");

      // Balance missing closing braces/brackets if needed
      const struct = analyzeBracketsAndQuotes(repaired, "json");
      if (struct.unclosedStack.length > 0 && struct.unclosedStack.length <= 4) {
        const tail = [...struct.unclosedStack].reverse().map((x) => struct.pairs[x.ch]).join("");
        repaired = repaired.trimEnd() + "\n" + tail;
      }

      if (repaired !== fixed) {
        addIssue(issues, "fix", "تم إصلاح أخطاء JSON (علامات التنصيص، المفاتيح غير المقتبسة، الفواصل الزائدة، أو التعليقات).");
      }

      try {
        const parsed = JSON.parse(repaired);
        addIssue(issues, "fix", "تم التحقق من صحة JSON وتنسيقه بنجاح.");
        return JSON.stringify(parsed, null, 2);
      } catch (err2) {
        addIssue(issues, "err", "لا يزال هناك خطأ في صيغة JSON: " + err2.message);
        return repaired;
      }
    }
  }

  function fixPython(code, mode, issues) {
    let lines = code.split("\n");
    let hasTabs = false;

    lines = lines.map((rawLine, idx) => {
      let line = rawLine;
      const lineNum = idx + 1;

      if (/^\t+/.test(line)) {
        hasTabs = true;
        line = line.replace(/\t/g, "    ");
      }

      line = fixSingleLineQuotesAndParens(line, "python", lineNum, issues);

      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;

      // Common typos
      if (/^(\s*)pritn\b/.test(line)) {
        line = line.replace(/^(\s*)pritn\b/, "$1print");
        addIssue(issues, "fix", "تصحيح خطأ إملائي: pritn إلى print.", lineNum);
      }
      if (/^(\s*)retrun\b/.test(line)) {
        line = line.replace(/^(\s*)retrun\b/, "$1return");
        addIssue(issues, "fix", "تصحيح خطأ إملائي: retrun إلى return.", lineNum);
      }
      if (/^(\s*)improt\b/.test(line)) {
        line = line.replace(/^(\s*)improt\b/, "$1import");
        addIssue(issues, "fix", "تصحيح خطأ إملائي: improt إلى import.", lineNum);
      }

      // JS/C habits in Python: else if -> elif, ++ / --, true/false/null, trailing ;
      if (/^\s*else\s+if\b/.test(line)) {
        line = line.replace(/^(\s*)else\s+if\b/, "$1elif");
        addIssue(issues, "fix", "في Python تُكتب 'else if' بصيغة 'elif'.", lineNum);
      }
      if (/^(\s*)([a-zA-Z_]\w*)\s*\+\+\s*;?\s*$/.test(line)) {
        line = line.replace(/^(\s*)([a-zA-Z_]\w*)\s*\+\+\s*;?\s*$/, "$1$2 += 1");
        addIssue(issues, "fix", "في Python لا يوجد عامل ++؛ تم تحويله إلى += 1.", lineNum);
      }
      if (/^(\s*)([a-zA-Z_]\w*)\s*--\s*;?\s*$/.test(line)) {
        line = line.replace(/^(\s*)([a-zA-Z_]\w*)\s*--\s*;?\s*$/, "$1$2 -= 1");
        addIssue(issues, "fix", "في Python لا يوجد عامل --؛ تم تحويله إلى -= 1.", lineNum);
      }
      if (/\b(true|false|null)\b/.test(line) && !/["'][^"']*\b(true|false|null)\b[^"']*["']/.test(line)) {
        line = line.replace(/\btrue\b/g, "True").replace(/\bfalse\b/g, "False").replace(/\bnull\b/g, "None");
        addIssue(issues, "fix", "تحويل true/false/null إلى صيغة Python الصحيحة (True/False/None).", lineNum);
      }
      if (/;\s*$/.test(trimmed)) {
        line = line.replace(/;\s*$/, "");
        addIssue(issues, "fix", "إزالة الفاصلة المنقوطة (;) غير الضرورية في نهاية السطر.", lineNum);
      }

      // Python 2 print -> print()
      const py2Print = line.match(/^(\s*)print\s+(?!\()(.+)$/);
      if (py2Print) {
        line = `${py2Print[1]}print(${py2Print[2].trim()})`;
        addIssue(issues, "fix", "تحويل print من صيغة Python 2 إلى Python 3: print(...).", lineNum);
      }

      // Assignment inside if/elif/while
      const condAssign = line.match(/^(\s*(?:if|elif|while)\s+[^:=<>!]+?[a-zA-Z0-9_\]\)])\s*=\s*([^=].*)$/);
      if (condAssign) {
        line = `${condAssign[1]} == ${condAssign[2]}`;
        addIssue(issues, "fix", "استخدام (=) للتعيين داخل الشرط بدلاً من (==) للمقارنة.", lineNum);
      }

      // == None / != None
      if (/[!=]=\s*None\b/.test(line)) {
        line = line.replace(/==\s*None\b/g, "is None").replace(/!=\s*None\b/g, "is not None");
        addIssue(issues, "fix", "يفضّل في Python استخدام 'is None' / 'is not None'.", lineNum);
      }

      // Missing colon at end of block header (supports type hints -> Type)
      if (/^\s*(def|class|if|elif|else|for|while|try|except|finally|with)\b/.test(line)) {
        const codePart = line.split("#")[0].trimEnd();
        const commentPart = line.includes("#") ? " #" + line.split("#").slice(1).join("#") : "";
        if (!codePart.endsWith(":") && !codePart.endsWith("\\")) {
          const opens = (codePart.match(/\(/g) || []).length;
          const closes = (codePart.match(/\)/g) || []).length;
          if (opens <= closes) {
            line = codePart + ":" + commentPart;
            addIssue(issues, "fix", "إضافة النقطتين (:) المفقودة في نهاية جملة التحكم/الدالة.", lineNum);
          }
        }
      }

      // range(len(x) + 1)
      if (/range\(\s*len\((\w+)\)\s*\+\s*1\s*\)/.test(line)) {
        line = line.replace(/range\(\s*len\((\w+)\)\s*\+\s*1\s*\)/g, "range(len($1))");
        addIssue(issues, "fix", "إصلاح تجاوز حدود القائمة (IndexError) بحذف (+ 1) من range(len(...)).", lineNum);
      }

      // "text" + var -> f"text{var}" (in return, print, or assignments)
      if (/"([^"]+)"\s*\+\s*([a-zA-Z_]\w*)(?!\s*\+)/.test(line)) {
        line = line.replace(/"([^"]+)"\s*\+\s*([a-zA-Z_]\w*)/g, 'f"$1{$2}"');
        addIssue(issues, "fix", "إصلاح خطأ TypeError المحتمل بتحويل دمج النص والمتغير إلى f-string.", lineNum);
      }

      // Bare except
      if (/^\s*except\s*:/.test(line)) {
        line = line.replace(/^(\s*)except\s*:/, "$1except Exception as e:");
        addIssue(issues, "warn", "تجنب 'except:' بدون تحديد نوع الاستثناء؛ تم تعديلها إلى 'except Exception as e:'.", lineNum);
      }

      // Mutable default argument
      const mutMatch = line.match(/^(\s*def\s+\w+\s*\([^)]*?)(\w+)\s*=\s*(\[\]|\{\})([^)]*:)/);
      if (mutMatch) {
        const param = mutMatch[2];
        const emptyVal = mutMatch[3];
        const indent = (line.match(/^(\s*)/) || ["", ""])[1] + "    ";
        line = `${mutMatch[1]}${param}=None${mutMatch[4]}\n${indent}if ${param} is None:\n${indent}    ${param} = ${emptyVal}`;
        addIssue(issues, "fix", `إصلاح القيمة الافتراضية المتغيرة (${param}=${emptyVal}) في الدالة لتفادي مشاركة البيانات.`, lineNum);
      }

      return line;
    });

    if (hasTabs) {
      addIssue(issues, "fix", "توحيد المسافات البادئة (تحويل Tab إلى 4 مسافات).");
    }

    // Check missing indentation after block header ending with ':'
    for (let i = 0; i < lines.length - 1; i++) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (/^(def|class|if|elif|else|for|while|try|except|finally|with)\b.*:\s*(#.*)?$/.test(curTrim)) {
        const curIndent = (cur.match(/^(\s*)/) || ["", ""])[1].length;
        let nextIdx = i + 1;
        while (nextIdx < lines.length && !lines[nextIdx].trim()) nextIdx++;
        if (nextIdx < lines.length) {
          const nextLine = lines[nextIdx];
          const nextTrim = nextLine.trim();
          const nextIndent = (nextLine.match(/^(\s*)/) || ["", ""])[1].length;
          if (
            nextIndent <= curIndent &&
            !/^(elif|else|except|finally)\b/.test(nextTrim) &&
            !nextTrim.startsWith("#")
          ) {
            lines[nextIdx] = " ".repeat(curIndent + 4) + nextTrim;
            addIssue(issues, "fix", "إصلاح خطأ المسافة البادئة (IndentationError) بعد النقطتين (:).", nextIdx + 1);
          }
        }
      }
    }

    let fixed = lines.join("\n");

    // Division by len(v) without empty guard
    const divLen = fixed.match(/\/\s*len\((\w+)\)/);
    if (divLen) {
      const v = divLen[1];
      if (!new RegExp(`if\\s+not\\s+${v}|len\\(${v}\\)\\s*==\\s*0|len\\(${v}\\)\\s*>\\s*0`).test(fixed)) {
        const defRe = new RegExp(`(def\\s+\\w+\\([^)]*\\b${v}\\b[^)]*\\)(?:\\s*->\\s*[^:]+)?:\\s*\\n)([ \\t]*)`);
        if (defRe.test(fixed)) {
          fixed = fixed.replace(defRe, `$1$2if not ${v}:\n$2    return 0\n$2`);
          addIssue(issues, "fix", `إضافة حماية ضد القسمة على صفر (ZeroDivisionError) عند تمرير قائمة '${v}' فارغة.`);
        } else {
          addIssue(issues, "warn", `تحذير: توجد قسمة على len(${v}) بدون التحقق من أن '${v}' ليست فارغة.`);
        }
      }
    }

    if (mode === "optimize") {
      fixed = fixed.replace(/[ \t]+$/gm, "");
    }
    return fixed;
  }

  function fixJavaScript(code, isTS, mode, issues) {
    let lines = code.split("\n");
    let insideAsync = /\basync\s+(function|\(|[a-zA-Z_]\w*\s*=>)/.test(code);

    // If await is used inside a non-async function, mark that function async
    if (/\bawait\b/.test(code) && !insideAsync && /\bfunction\s+\w*\s*\(/.test(code)) {
      lines = lines.map((line, idx) => {
        if (/^(\s*)(export\s+)?function\s+/.test(line) && !/\basync\b/.test(line)) {
          addIssue(issues, "fix", "إضافة async قبل function لأن الدالة تستخدم await بداخلها.", idx + 1);
          insideAsync = true;
          return line.replace(/^(\s*)(export\s+)?function\s+/, "$1$2async function ");
        }
        return line;
      });
    }

    lines = lines.map((rawLine, idx) => {
      let line = rawLine;
      const lineNum = idx + 1;
      line = fixSingleLineQuotesAndParens(line, isTS ? "typescript" : "javascript", lineNum, issues);

      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*")) return line;

      // Common typos
      const typos = [
        [/\bconsole\.log[eg]\s*\(/g, "console.log(", "تصحيح خطأ إملائي في console.log."],
        [/\bconsol\.log\s*\(/g, "console.log(", "تصحيح خطأ إملائي: consol.log إلى console.log."],
        [/\bdocumnet\b/g, "document", "تصحيح خطأ إملائي: documnet إلى document."],
        [/\bwindwo\b/g, "window", "تصحيح خطأ إملائي: windwo إلى window."],
        [/\bfu(?:cn|nt)ion\b/g, "function", "تصحيح خطأ إملائي في كلمة function."],
        [/\bretrun\b/g, "return", "تصحيح خطأ إملائي: retrun إلى return."],
        [/\bcosnt\b|\bconts\b/g, "const", "تصحيح خطأ إملائي في كلمة const."],
        [/\.length\s*\(\s*\)/g, ".length", "في JavaScript خاصية length ليست دالة؛ تم حذف الأقواس ()."],
        [/['"]undifined['"]/g, "'undefined'", "تصحيح خطأ إملائي: 'undifined' إلى 'undefined'."]
      ];
      for (const [re, rep, msg] of typos) {
        if (re.test(line)) {
          line = line.replace(re, rep);
          addIssue(issues, "fix", msg, lineNum);
        }
      }

      // Missing parentheses around if/while condition: if x > 5 { -> if (x > 5) {
      const noParenIf = line.match(/^(\s*(?:if|while)\s+)([^(][^{]+?)(\s*\{\s*)$/);
      if (noParenIf) {
        line = `${noParenIf[1]}(${noParenIf[2].trim()})${noParenIf[3]}`;
        addIssue(issues, "fix", "إضافة الأقواس () الناقصة حول شرط if/while.", lineNum);
      }

      // Assignment inside if/while
      if (/\b(?:if|while)\s*\([^=<>!()]*?[a-zA-Z0-9_\]\)]\s*=\s*(?![=>])/.test(line)) {
        line = line.replace(/(\b(?:if|while)\s*\([^=<>!()]*?[a-zA-Z0-9_\]\)])\s*=\s*(?![=>])/g, "$1 === ");
        addIssue(issues, "fix", "استخدام عامل التعيين (=) داخل الشرط بدلاً من المقارنة (===).", lineNum);
      }

      // Missing await on fetch / .json() / .text()
      if (/\bfetch\s*\(/.test(line) && !/\bawait\s+fetch\s*\(/.test(line) && !/\.then\s*\(/.test(line)) {
        if (insideAsync) {
          line = line.replace(/\bfetch\s*\(/g, "await fetch(");
          addIssue(issues, "fix", "إضافة await المفقودة قبل fetch().", lineNum);
        } else {
          addIssue(issues, "warn", "استدعاء fetch() يرجع Promise وقد يحتاج await داخل دالة async.", lineNum);
        }
      }
      if (/=\s*([a-zA-Z_$][\w$.]*\.(?:json|text)\s*\(\s*\))/.test(line) && !/\bawait\b/.test(line)) {
        if (insideAsync) {
          line = line.replace(/=\s*([a-zA-Z_$][\w$.]*\.(?:json|text)\s*\(\s*\))/, "= await $1");
          addIssue(issues, "fix", "إضافة await المفقودة قبل .json() / .text().", lineNum);
        }
      }

      // Loose equality
      if (/([^=!<>])==([^=])/.test(line) && !/==\s*(null|undefined)\b/.test(line)) {
        line = line.replace(/([^=!<>])==([^=])/g, "$1===$2");
        addIssue(issues, "fix", "تحديث المقارنة الضعيفة (==) إلى مقارنة صارمة (===).", lineNum);
      }
      if (/([^!])!=([^=])/.test(line) && !/!=\s*(null|undefined)\b/.test(line)) {
        line = line.replace(/([^!])!=([^=])/g, "$1!==$2");
        addIssue(issues, "fix", "تحديث (!=) إلى (!==) لتجنب أخطاء تحويل الأنواع.", lineNum);
      }

      if (mode === "optimize") {
        if (/^\s*var\s+/.test(line)) {
          line = line.replace(/^(\s*)var\s+/, "$1let ");
          addIssue(issues, "fix", "استبدال 'var' بـ 'let' لتجنب مشاكل النطاق (Scope).", lineNum);
        }
        if (/\bnew\s+Array\s*\(\s*\)/.test(line)) {
          line = line.replace(/\bnew\s+Array\s*\(\s*\)/g, "[]");
          addIssue(issues, "fix", "استبدال new Array() بـ [].", lineNum);
        }
      }

      return line;
    });

    let fixed = lines.join("\n");

    // Detect const reassignment -> change const to let
    const constVars = [...fixed.matchAll(/\bconst\s+([a-zA-Z_$][\w$]*)\s*=/g)];
    for (const m of constVars) {
      const varName = m[1];
      const reassignRe = new RegExp(`(^|\\n)[ \\t]*${varName}\\s*(?:[+\\-*/]?=|\\+\\+|--)`);
      if (reassignRe.test(fixed)) {
        fixed = fixed.replace(new RegExp(`\\bconst\\s+${varName}\\b`), `let ${varName}`);
        addIssue(issues, "fix", `المتغير '${varName}' أعيد تعيين قيمته لاحقاً؛ تم تغيير const إلى let لتفادي TypeError.`);
      }
    }

    // Validate JS syntax without executing
    if (!isTS) {
      try {
        const testable = fixed
          .replace(/^\s*import\s+[\s\S]*?;?\s*$/gm, "")
          .replace(/^\s*export\s+(default\s+)?/gm, "");
        new Function(testable);
      } catch (err) {
        if (err instanceof SyntaxError) {
          addIssue(issues, "err", "خطأ نحوي (SyntaxError) مكتشف بواسطة محرك JavaScript: " + err.message);
        }
      }
    }

    if (mode === "optimize") {
      fixed = fixed.replace(/[ \t]+$/gm, "");
    }
    return fixed;
  }

  function fixHTML(code, mode, issues) {
    let fixed = code;
    const voidTags = new Set([
      "area", "base", "br", "col", "embed", "hr", "img", "input",
      "link", "meta", "param", "source", "track", "wbr"
    ]);

    // Unclosed duplicate inline/block tags like <p>text<p> or <p><b>text</b><p>
    const dupOpenRe = /<(p|h[1-6]|div|span|li|a|button|strong|em|label|title)\b([^>]*)>((?:(?!<\1\b|<\/\1>)[\s\S])*?)<\1>/gi;
    if (dupOpenRe.test(fixed)) {
      fixed = fixed.replace(dupOpenRe, "<$1$2>$3</$1>");
      addIssue(issues, "fix", "إصلاح وسوم مفتوحة مرتين بدون إغلاق (مثل <p>...<p>).");
    }

    // Img without alt
    if (/<img\b(?![^>]*\balt=)[^>]*>/i.test(fixed)) {
      fixed = fixed.replace(/<img\b(?![^>]*\balt=)([^>]*)>/gi, '<img$1 alt="">');
      addIssue(issues, "fix", 'إضافة سمة alt="" المفقودة لعناصر <img>.');
    }

    // Cross-check getElementById with existing IDs
    const scriptIdMatches = [...fixed.matchAll(/getElementById\s*\(\s*['"]([^'"]+)['"]\s*\)/g)];
    for (const m of scriptIdMatches) {
      const targetId = m[1];
      if (!new RegExp(`id\\s*=\\s*['"]${targetId}['"]`).test(fixed)) {
        addIssue(issues, "warn", `الكود يبحث عن العنصر #${targetId} عبر getElementById ولكن لا يوجد عنصر يحمل id="${targetId}" في HTML.`);
      }
    }

    // Tag stack balance check (ignoring script/style/comments)
    const stripped = fixed
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<!--[\s\S]*?-->/g, "");

    const tagStack = [];
    const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*\/?>/g;
    let match;
    while ((match = tagRe.exec(stripped)) !== null) {
      const full = match[0];
      const tag = match[1].toLowerCase();
      if (voidTags.has(tag) || full.endsWith("/>")) continue;
      if (full.startsWith("</")) {
        if (tagStack.length && tagStack[tagStack.length - 1] === tag) {
          tagStack.pop();
        } else if (tagStack.includes(tag)) {
          while (tagStack.length && tagStack[tagStack.length - 1] !== tag) {
            const unclosed = tagStack.pop();
            addIssue(issues, "err", `الوسم <${unclosed}> غير مغلق قبل </${tag}>.`);
          }
          tagStack.pop();
        } else {
          addIssue(issues, "err", `وسم إغلاق زائد </${tag}> بدون وسم فتح.`);
        }
      } else {
        tagStack.push(tag);
      }
    }

    while (tagStack.length > 0) {
      const missingTag = tagStack.pop();
      fixed += `\n</${missingTag}>`;
      addIssue(issues, "fix", `إضافة وسم الإغلاق المفقود </${missingTag}> في نهاية المستند.`);
    }

    if (mode === "optimize") {
      fixed = fixed.replace(/[ \t]+$/gm, "");
    }
    return fixed;
  }

  function fixCSS(code, mode, issues) {
    let lines = code.split("\n");
    const pxProps = /^(?:width|height|min-width|max-width|min-height|max-height|font-size|margin(?:-\w+)?|padding(?:-\w+)?|border-radius|gap|top|left|right|bottom)$/i;

    lines = lines.map((rawLine, idx) => {
      let line = rawLine;
      const lineNum = idx + 1;
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("/*") || trimmed.startsWith("*")) return line;

      // Missing colon: "color red;" -> "color: red;"
      const missingColon = trimmed.match(/^([a-z-]+)\s+([^:;{}]+);?$/i);
      if (missingColon && !trimmed.includes("{") && !trimmed.includes("}") && !trimmed.startsWith("@")) {
        const indent = (line.match(/^(\s*)/) || ["", ""])[1];
        line = `${indent}${missingColon[1]}: ${missingColon[2].trim()};`;
        addIssue(issues, "fix", `إضافة النقطتين (:) المفقودة في خاصية '${missingColon[1]}'.`, lineNum);
      }

      // Missing px unit on nonzero numeric lengths
      const propMatch = line.trim().match(/^([a-z-]+)\s*:\s*([1-9]\d*(?:\.\d+)?)\s*;?$/i);
      if (propMatch && pxProps.test(propMatch[1])) {
        const indent = (line.match(/^(\s*)/) || ["", ""])[1];
        line = `${indent}${propMatch[1]}: ${propMatch[2]}px;`;
        addIssue(issues, "fix", `إضافة وحدة px المفقودة للقيمة الرقمية في '${propMatch[1]}'.`, lineNum);
      }

      // Missing semicolon
      if (/^[a-z-]+\s*:\s*[^;{}]+$/i.test(line.trim()) && !line.trim().endsWith(",")) {
        line = line.replace(/\s*$/, ";");
        addIssue(issues, "fix", "إضافة الفاصلة المنقوطة (;) المفقودة في نهاية خاصية CSS.", lineNum);
      }

      if (mode === "optimize" && /\b0px\b/.test(line)) {
        line = line.replace(/\b0px\b/g, "0");
        addIssue(issues, "fix", "تبسيط القيمة 0px إلى 0.", lineNum);
      }
      return line;
    });
    return lines.join("\n");
  }

  function fixCStyle(code, lang, mode, issues) {
    let lines = code.split("\n");

    lines = lines.map((rawLine, idx) => {
      let line = rawLine;
      const lineNum = idx + 1;
      line = fixSingleLineQuotesAndParens(line, lang, lineNum, issues);

      const trimmed = line.trim();
      if (
        !trimmed ||
        trimmed.startsWith("//") ||
        trimmed.startsWith("#") ||
        trimmed.startsWith("/*") ||
        trimmed.startsWith("*") ||
        trimmed.startsWith("@") ||
        trimmed === "<?php" ||
        trimmed === "?>"
      ) {
        return line;
      }

      // C/C++ void main() -> int main()
      if ((lang === "c" || lang === "cpp") && /^\s*void\s+main\s*\(/.test(line)) {
        line = line.replace(/\bvoid\s+main\s*\(/, "int main(");
        addIssue(issues, "fix", "تحويل void main() إلى int main() حسب المعيار القياسي.", lineNum);
      }

      // General missing semicolon detection for statements
      const alreadyEndsClean = /[;{},:\\]$/.test(trimmed);
      const isControlHeader = /^(?:if|else\s+if|else|for|while|switch|case|default|try|catch|finally|class|struct|interface|enum|namespace|public\s+class|private\s+class)\b/.test(trimmed);
      const isFuncDef = /^(?:public|private|protected|static|virtual|inline|async|override|\s)*(?:void|int|double|float|char|bool|boolean|string|String|auto|long|short)\s+[a-zA-Z_]\w*\s*\([^;]*\)\s*$/.test(trimmed);
      const nextLineTrim = (lines[idx + 1] || "").trim();
      const nextStartsBlockOrChain = nextLineTrim.startsWith("{") || nextLineTrim.startsWith(".") || /^[+\-*/&|?]/.test(nextLineTrim);

      if (!alreadyEndsClean && !isControlHeader && !isFuncDef && !nextStartsBlockOrChain) {
        const looksLikeStatement =
          /^(?:return|break|continue|throw|delete|echo|using|import|package|cout|cin|printf|scanf|System\.out|Console\.Write)\b/.test(trimmed) ||
          /=/.test(trimmed) ||
          /\+\+$|--$|\)$/.test(trimmed);
        if (looksLikeStatement) {
          line = line.replace(/\s*$/, ";");
          addIssue(issues, "fix", "إضافة الفاصلة المنقوطة (;) المفقودة في نهاية السطر.", lineNum);
        }
      }

      // Assignment inside if/while
      if (/\b(?:if|while)\s*\([^=<>!()]*?[a-zA-Z0-9_\]\)]\s*=\s*(?![=>])/.test(line)) {
        line = line.replace(/(\b(?:if|while)\s*\([^=<>!()]*?[a-zA-Z0-9_\]\)])\s*=\s*(?![=>])/g, "$1 == ");
        addIssue(issues, "fix", "تصحيح عامل التعيين (=) داخل الشرط إلى (==).", lineNum);
      }

      // C/C++ unsafe gets()
      if ((lang === "c" || lang === "cpp") && /\bgets\s*\(/.test(line)) {
        addIssue(issues, "warn", "الدالة gets() غير آمنة وتسبب Buffer Overflow؛ استخدم fgets() بدلاً منها.", lineNum);
      }

      // Java string == (either side)
      if (lang === "java" && /([a-zA-Z_]\w*)\s*==\s*"([^"]*)"/.test(line)) {
        line = line.replace(/([a-zA-Z_]\w*)\s*==\s*"([^"]*)"/g, '$1.equals("$2")');
        addIssue(issues, "fix", 'في Java يجب مقارنة النصوص باستخدام .equals() بدلاً من ==.', lineNum);
      } else if (lang === "java" && /"([^"]*)"\s*==\s*([a-zA-Z_]\w*)/.test(line)) {
        line = line.replace(/"([^"]*)"\s*==\s*([a-zA-Z_]\w*)/g, '"$1".equals($2)');
        addIssue(issues, "fix", 'في Java يجب مقارنة النصوص باستخدام .equals() بدلاً من ==.', lineNum);
      }

      // C string ==
      if (lang === "c" && /([a-zA-Z_]\w*)\s*==\s*"([^"]*)"/.test(line)) {
        line = line.replace(/([a-zA-Z_]\w*)\s*==\s*"([^"]*)"/g, 'strcmp($1, "$2") == 0');
        addIssue(issues, "fix", 'في لغة C يجب مقارنة النصوص باستخدام strcmp() بدلاً من ==.', lineNum);
      }

      return line;
    });

    let fixed = lines.join("\n");

    if (lang === "cpp") {
      const arrMatch = fixed.match(/\[(\d+)\]/);
      if (arrMatch) {
        const size = arrMatch[1];
        const loopRe = new RegExp(`(for\\s*\\([^;]*;\\s*\\w+\\s*)<=\\s*${size}\\b`);
        if (loopRe.test(fixed)) {
          fixed = fixed.replace(loopRe, `$1< ${size}`);
          addIssue(issues, "fix", `إصلاح تجاوز حدود المصفوفة (Out-of-Bounds) بتغيير <= ${size} إلى < ${size}.`);
        }
      }

      const newMatch = fixed.match(/(\w+)\s*=\s*new\s+\w+/);
      if (newMatch && !new RegExp(`\\bdelete(?:\\[\\])?\\s+${newMatch[1]}\\b`).test(fixed)) {
        const varName = newMatch[1];
        if (/return\s+0\s*;/.test(fixed)) {
          fixed = fixed.replace(/([ \t]*)(return\s+0\s*;)/, `$1delete ${varName};\n$1$2`);
          addIssue(issues, "fix", `إضافة delete ${varName}; لمنع تسرب الذاكرة (Memory Leak).`);
        } else {
          addIssue(issues, "warn", `تحذير تسرب ذاكرة: تم حجز '${varName}' بـ new بدون تحريره بـ delete.`);
        }
      }

      const headersToAdd = [];
      if (/\b(cout|cin|endl)\b/.test(fixed) && !/#include\s*<iostream>/.test(fixed)) headersToAdd.push("#include <iostream>");
      if (/\b(?:std::)?string\b/.test(fixed) && !/#include\s*<string>/.test(fixed)) headersToAdd.push("#include <string>");
      if (/\bvector\s*</.test(fixed) && !/#include\s*<vector>/.test(fixed)) headersToAdd.push("#include <vector>");
      if (/\b(sqrt|pow|abs|floor|ceil)\s*\(/.test(fixed) && !/#include\s*<cmath>/.test(fixed)) headersToAdd.push("#include <cmath>");
      if (headersToAdd.length) {
        fixed = headersToAdd.join("\n") + "\n" + fixed;
        addIssue(issues, "fix", `إضافة المكتبات المفقودة: ${headersToAdd.join("، ")}.`);
      }
    }

    if (lang === "c") {
      if (/\b(printf|scanf)\s*\(/.test(fixed) && !/#include\s*<stdio\.h>/.test(fixed)) {
        fixed = "#include <stdio.h>\n" + fixed;
        addIssue(issues, "fix", "إضافة #include <stdio.h> المطلوبة لدوال printf / scanf.");
      }
    }

    if (lang === "php") {
      if (!/<\?php/.test(fixed)) {
        fixed = "<?php\n" + fixed;
        addIssue(issues, "fix", "إضافة وسم البداية <?php المفقود.");
      }
      if (/\bmysql_(connect|query|select_db)\s*\(/.test(fixed)) {
        addIssue(issues, "warn", "دوال mysql_* محذوفة من PHP الحديثة؛ استخدم PDO أو mysqli.");
      }
    }

    if (mode === "optimize") {
      fixed = fixed.replace(/[ \t]+$/gm, "");
    }
    return fixed;
  }

  function fixSQL(code, mode, issues) {
    let fixed = code;

    // Fix common SQL keyword typos
    const sqlTypos = [
      [/\b(SELCET|SLECT|SELCT)\b/gi, "SELECT", "تصحيح خطأ إملائي في SELECT."],
      [/\bFORM\b/gi, "FROM", "تصحيح خطأ إملائي: FORM إلى FROM."],
      [/\b(WHRE|WERE|WEHRE)\b/gi, "WHERE", "تصحيح خطأ إملائي في WHERE."],
      [/\bUPADTE\b/gi, "UPDATE", "تصحيح خطأ إملائي: UPADTE إلى UPDATE."],
      [/\bDELET\b/gi, "DELETE", "تصحيح خطأ إملائي: DELET إلى DELETE."],
      [/\bINSRET\b/gi, "INSERT", "تصحيح خطأ إملائي: INSRET إلى INSERT."],
      [/\bGROPU\s+BY\b/gi, "GROUP BY", "تصحيح خطأ إملائي: GROPU BY إلى GROUP BY."],
      [/\bODRER\s+BY\b/gi, "ORDER BY", "تصحيح خطأ إملائي: ODRER BY إلى ORDER BY."]
    ];
    for (const [re, rep, msg] of sqlTypos) {
      if (re.test(fixed)) {
        fixed = fixed.replace(re, rep);
        addIssue(issues, "fix", msg);
      }
    }

    const keywords = [
      "select", "distinct", "from", "where", "insert into", "values",
      "update", "set", "delete from", "create table", "alter table",
      "drop table", "inner join", "left join", "right join", "join",
      "on", "group by", "having", "order by", "limit", "and", "or", "as",
      "is null", "is not null", "in", "not in", "like", "between"
    ];

    if (/=\s*NULL\b/i.test(fixed)) {
      fixed = fixed.replace(/!=\s*NULL\b|<>\s*NULL\b/gi, "IS NOT NULL").replace(/=\s*NULL\b/gi, "IS NULL");
      addIssue(issues, "fix", "في SQL يجب استخدام IS NULL / IS NOT NULL بدلاً من = NULL.");
    }

    if (/^\s*(DELETE\s+FROM|UPDATE\s+\w+)\b(?![\s\S]*\bWHERE\b)/im.test(fixed)) {
      addIssue(issues, "warn", "تحذير خطير: جملة DELETE أو UPDATE لا تحتوي على شرط WHERE وقد تعدّل أو تحذف كل الصفوف!");
    }

    const trimmed = fixed.trimEnd();
    if (trimmed && !trimmed.endsWith(";")) {
      fixed = trimmed + ";";
      addIssue(issues, "fix", "إضافة الفاصلة المنقوطة (;) في نهاية استعلام SQL.");
    }

    if (mode === "optimize" || mode === "fix") {
      const before = fixed;
      for (const kw of keywords) {
        fixed = fixed.replace(new RegExp(`\\b${kw}\\b`, "gi"), kw.toUpperCase());
      }
      if (fixed !== before) {
        addIssue(issues, "info", "توحيد الكلمات المحجوزة في SQL بأحرف كبيرة (UPPERCASE).");
      }
    }

    return fixed;
  }

  function fixOtherLanguages(code, lang, mode, issues) {
    let lines = code.split("\n");
    if (lang !== "yaml") {
      lines = lines.map((line, idx) => fixSingleLineQuotesAndParens(line, lang, idx + 1, issues));
    }
    let fixed = lines.join("\n");

    if (lang === "bash") {
      if (!/^#!/.test(fixed)) {
        addIssue(issues, "info", "يُفضل إضافة #!/usr/bin/env bash في أول سطر من السكربت.");
      }
      if (/\[[^\]\s]|[^\s\[]\]/.test(fixed)) {
        fixed = fixed.replace(/\[\s*([^\[\]]+?)\s*\]/g, "[ $1 ]");
        addIssue(issues, "fix", "إضافة المسافات الإلزامية داخل أقواس الشرط [ ... ] في Bash.");
      }
      if (/\brm\s+-rf\s+\$\w+/.test(fixed)) {
        addIssue(issues, "warn", 'تحذير أمان: استخدام rm -rf مع متغير بدون علامات تنصيص أو فحص قد يحذف ملفات خطيرة!');
      }
    } else if (lang === "rust") {
      // Check immutable let reassignment
      const letVars = [...fixed.matchAll(/\blet\s+([a-zA-Z_]\w*)\s*=/g)];
      for (const m of letVars) {
        const v = m[1];
        if (new RegExp(`(^|\\n)[ \\t]*${v}\\s*[+\\-*/]?=`).test(fixed)) {
          fixed = fixed.replace(new RegExp(`\\blet\\s+${v}\\b`), `let mut ${v}`);
          addIssue(issues, "fix", `في Rust المتغيرات ثابتة افتراضياً؛ تمت إضافة mut للمتغير '${v}' لإعادة تعيينه.`);
        }
      }
      if (/\bunwrap\s*\(\s*\)/.test(fixed)) {
        addIssue(issues, "warn", "استخدام .unwrap() قد يسبب توقف البرنامج (panic)؛ فكّر في استخدام match أو عامل ?.");
      }
    } else if (lang === "go") {
      if (/\bfmt\.\w+/.test(fixed) && !/"fmt"/.test(fixed)) {
        addIssue(issues, "warn", 'استخدام fmt بدون استيراد حزمة "fmt".');
      }
      if (!/^\s*package\s+\w+/m.test(fixed)) {
        fixed = "package main\n\n" + fixed;
        addIssue(issues, "fix", "إضافة package main المفقودة في ملف Go.");
      }
    } else if (lang === "dart") {
      fixed = fixed.replace(/^(\s*(?:print\s*\(.*\)|(?:var|final|const|int|double|String|bool)\s+[^;\n]+|return\b[^;\n]+))$/gm, (m) => {
        if (m.trim().endsWith(";") || m.trim().endsWith("{")) return m;
        addIssue(issues, "fix", "إضافة الفاصلة المنقوطة (;) المفقودة في Dart.");
        return m + ";";
      });
    }

    if (mode === "optimize") {
      fixed = fixed.replace(/[ \t]+$/gm, "");
    }
    return fixed;
  }

  function buildExplanation(code, lang) {
    const lines = code.split("\n");
    const nonEmpty = lines.filter((l) => l.trim().length > 0).length;
    const funcs = [];
    const classes = [];
    const imports = [];
    let loops = 0;
    let conditionals = 0;

    for (const line of lines) {
      const t = line.trim();
      if (/^(import |from |#include|using |require\(|package )/.test(t)) imports.push(t);
      const fm = t.match(/^(?:async\s+)?(?:def|function|func|fn|fun)\s+([a-zA-Z_]\w*)/);
      if (fm) funcs.push(fm[1]);
      const cm = t.match(/^(?:public\s+|export\s+)?class\s+([a-zA-Z_]\w*)/);
      if (cm) classes.push(cm[1]);
      if (/\b(for|while|do|foreach|\.map|\.forEach)\b/.test(t)) loops++;
      if (/\b(if|elif|else if|switch|match|case)\b/.test(t)) conditionals++;
    }

    const notes = [];
    addIssue(notes, "info", `اللغة المكتشفة: ${LANGUAGE_NAMES[lang] || lang} (${nonEmpty} سطر فعلي من أصل ${lines.length}).`);
    if (imports.length) addIssue(notes, "info", `المكتبات/الاستيرادات (${imports.length}): ${imports.slice(0, 4).join(" | ")}`);
    if (classes.length) addIssue(notes, "info", `الكلاسات (Classes): ${classes.join("، ")}`);
    if (funcs.length) addIssue(notes, "info", `الدوال المعرّفة (${funcs.length}): ${funcs.join("، ")}`);
    if (loops || conditionals) {
      addIssue(notes, "info", `التدفق المنطقي: يحتوي الكود على ${conditionals} جملة شرطية و ${loops} حلقة تكرار.`);
    }
    if (/\basync\b|\bawait\b|Promise|fetch\(/.test(code)) {
      addIssue(notes, "info", "يستخدم الكود عمليات غير متزامنة (Async / Promises).");
    }
    return notes;
  }

  function analyzeLocally(rawCode, selectedLang, mode) {
    const issues = [];
    const normalized = normalizeHiddenChars(rawCode, issues);
    const lang = selectedLang === "auto" ? detectLanguage(normalized) : selectedLang;
    const code = mode === "explain" ? normalized : fixUnquotedStrings(normalized, lang, issues);
    let fixed = code;

    if (mode === "explain") {
      const explainNotes = buildExplanation(code, lang);
      const struct = analyzeBracketsAndQuotes(code, lang);
      return {
        language: lang,
        languageLabel: LANGUAGE_NAMES[lang] || lang,
        status: struct.issues.length ? "warn" : "ok",
        summary: struct.issues.length
          ? `تم تحليل وشرح الكود (${struct.issues.length} ملاحظة هيكلية)`
          : "تم شرح بنية الكود بنجاح",
        issues: [...explainNotes, ...issues, ...struct.issues],
        fixedCode: code,
        source: "local"
      };
    }

    if (lang === "json") {
      fixed = fixJSON(code, mode, issues);
    } else if (lang === "python") {
      fixed = fixPython(code, mode, issues);
    } else if (lang === "javascript" || lang === "typescript") {
      fixed = fixJavaScript(code, lang === "typescript", mode, issues);
    } else if (lang === "html" || lang === "xml") {
      fixed = fixHTML(code, mode, issues);
    } else if (lang === "css") {
      fixed = fixCSS(code, mode, issues);
    } else if (["c", "cpp", "java", "csharp", "php"].includes(lang)) {
      fixed = fixCStyle(code, lang, mode, issues);
    } else if (lang === "sql") {
      fixed = fixSQL(code, mode, issues);
    } else {
      fixed = fixOtherLanguages(code, lang, mode, issues);
    }

    // Universal bracket/quote balance check & EOF auto-close
    if (lang !== "html" && lang !== "xml" && lang !== "json") {
      const struct = analyzeBracketsAndQuotes(fixed, lang);
      if (struct.unclosedStack.length > 0 && struct.unclosedStack.length <= 4) {
        const closingChars = [...struct.unclosedStack]
          .reverse()
          .map((item) => struct.pairs[item.ch])
          .join("");
        fixed = fixed.trimEnd() + "\n" + closingChars;
        addIssue(issues, "fix", `إغلاق الأقواس المفتوحة تلقائياً (${closingChars}) في نهاية الكود.`);
        // Re-check after auto-closing
        const afterStruct = analyzeBracketsAndQuotes(fixed, lang);
        for (const sIssue of afterStruct.issues) issues.push(sIssue);
      } else {
        for (const sIssue of struct.issues) issues.push(sIssue);
      }
    }

    const fixCount = issues.filter((i) => i.type === "fix").length;
    const errCount = issues.filter((i) => i.type === "err").length;
    const warnCount = issues.filter((i) => i.type === "warn").length;

    let status = "ok";
    let summary = "الكود سليم ولا توجد أخطاء واضحة.";
    if (errCount > 0 && fixCount === 0) {
      status = "error";
      summary = `تم اكتشاف ${errCount} خطأ يحتاج لمراجعتك (يمكنك تفعيل AI من الأعلى للأخطاء المنطقية المعقدة).`;
    } else if (fixCount > 0) {
      status = "fixed";
      summary =
        `تم تصحيح ${fixCount} مشكلة تلقائياً` +
        (errCount + warnCount > 0 ? ` (مع ${errCount + warnCount} ملاحظة إضافية)` : ".");
    } else if (warnCount > 0) {
      status = "warn";
      summary = `الكود يعمل ولكن توجد ${warnCount} ملاحظة للتحسين والأمان.`;
    }

    return {
      language: lang,
      languageLabel: LANGUAGE_NAMES[lang] || lang,
      status,
      summary,
      issues,
      fixedCode: fixed,
      source: "local"
    };
  }

  function computeDiff(oldStr, newStr) {
    const a = oldStr.replace(/\r\n/g, "\n").split("\n");
    const b = newStr.replace(/\r\n/g, "\n").split("\n");
    const m = a.length;
    const n = b.length;

    if (m * n > 250000) {
      return [
        ...a.map((text) => ({ type: "del", text })),
        ...b.map((text) => ({ type: "add", text }))
      ];
    }

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    const diff = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        diff.push({ type: "ctx", text: a[i] });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        diff.push({ type: "del", text: a[i] });
        i++;
      } else {
        diff.push({ type: "add", text: b[j] });
        j++;
      }
    }
    while (i < m) diff.push({ type: "del", text: a[i++] });
    while (j < n) diff.push({ type: "add", text: b[j++] });
    return diff;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Lightweight safe syntax highlighter (makes strings, keywords, numbers, comments visually distinct)
  function highlightCode(code) {
    const keywords = new Set([
      "def", "class", "if", "elif", "else", "for", "while", "return", "import", "from", "as",
      "try", "except", "finally", "with", "in", "is", "not", "and", "or", "pass", "break", "continue",
      "function", "const", "let", "var", "async", "await", "export", "default", "new", "typeof",
      "switch", "case", "throw", "catch", "interface", "type", "enum", "struct", "impl", "fn",
      "mut", "pub", "func", "package", "using", "namespace", "public", "private", "protected",
      "static", "void", "int", "double", "float", "char", "bool", "boolean", "string", "String",
      "auto", "echo", "include", "true", "false", "True", "False", "null", "None", "undefined",
      "SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "JOIN",
      "ON", "GROUP", "BY", "ORDER", "LIMIT", "AND", "OR", "AS", "IS", "NULL", "NOT"
    ]);

    let out = "";
    let i = 0;
    const len = code.length;

    while (i < len) {
      const ch = code[i];
      const next = code[i + 1];

      // Line comments // or # or --
      if ((ch === "/" && next === "/") || ch === "#" || (ch === "-" && next === "-")) {
        let end = code.indexOf("\n", i);
        if (end === -1) end = len;
        out += `<span class="hl-cmt">${escapeHtml(code.slice(i, end))}</span>`;
        i = end;
        continue;
      }

      // Block comment /* ... */
      if (ch === "/" && next === "*") {
        let end = code.indexOf("*/", i + 2);
        end = end === -1 ? len : end + 2;
        out += `<span class="hl-cmt">${escapeHtml(code.slice(i, end))}</span>`;
        i = end;
        continue;
      }

      // Strings ", ', `
      if (ch === '"' || ch === "'" || ch === "`") {
        const quote = ch;
        let j = i + 1;
        while (j < len) {
          if (code[j] === "\\") { j += 2; continue; }
          if (code[j] === quote) { j++; break; }
          if (code[j] === "\n" && quote !== "`") break;
          j++;
        }
        out += `<span class="hl-str">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Numbers
      if (/[0-9]/.test(ch) && (i === 0 || !/[a-zA-Z_$]/.test(code[i - 1]))) {
        let j = i + 1;
        while (j < len && /[0-9.]/.test(code[j])) j++;
        out += `<span class="hl-num">${escapeHtml(code.slice(i, j))}</span>`;
        i = j;
        continue;
      }

      // Identifiers / Keywords
      if (/[a-zA-Z_$]/.test(ch)) {
        let j = i + 1;
        while (j < len && /[a-zA-Z0-9_$]/.test(code[j])) j++;
        const word = code.slice(i, j);
        if (keywords.has(word)) {
          out += `<span class="hl-kw">${escapeHtml(word)}</span>`;
        } else {
          out += escapeHtml(word);
        }
        i = j;
        continue;
      }

      out += escapeHtml(ch);
      i++;
    }

    return out;
  }

  global.CodeFixerEngine = {
    LANGUAGE_NAMES,
    FILE_EXTENSIONS,
    detectLanguage,
    analyzeLocally,
    computeDiff,
    highlightCode
  };
})(window);
