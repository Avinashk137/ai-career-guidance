/**
 * CareerGuide AI — Floating Chatbot Widget
 * Self-contained: injects its own HTML and CSS.
 * Include on any page with: <script src="chatbot-widget.js"></script>
 */

(function () {
  "use strict";

  // ── Configuration ──
  const API_URL = "/chat";

  const QUICK_SUGGESTIONS = [
    "What are the best courses after 10th?",
    "How to prepare for EAMCET?",
    "Top engineering colleges in AP?",
    "Government job preparation tips",
    "Scholarships for rural students",
    "Career options in AI & ML",
  ];

  // ── State ──
  let isOpen = false;
  let isLoading = false;
  let conversationHistory = [];

  // ── Inject CSS ──
  const style = document.createElement("style");
  style.textContent = `
    /* ═══════════════════════════════════════
       CHATBOT WIDGET — Core Styles
       ═══════════════════════════════════════ */

    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

    /* Floating Toggle Button */
    .cg-chat-toggle {
      position: fixed;
      bottom: 28px;
      right: 28px;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      border: none;
      cursor: pointer;
      z-index: 99999;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #4361ee, #7209b7);
      box-shadow:
        0 6px 24px rgba(67, 97, 238, 0.45),
        0 0 0 0 rgba(67, 97, 238, 0.4);
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
      animation: cg-pulse-ring 2.5s ease-in-out infinite;
    }

    .cg-chat-toggle:hover {
      transform: scale(1.1);
      box-shadow: 0 8px 30px rgba(67, 97, 238, 0.55);
    }

    .cg-chat-toggle svg {
      width: 30px;
      height: 30px;
      fill: white;
      transition: transform 0.3s ease;
    }

    .cg-chat-toggle.cg-open svg.cg-icon-chat {
      display: none;
    }

    .cg-chat-toggle.cg-open svg.cg-icon-close {
      display: block;
    }

    .cg-chat-toggle:not(.cg-open) svg.cg-icon-chat {
      display: block;
    }

    .cg-chat-toggle:not(.cg-open) svg.cg-icon-close {
      display: none;
    }

    @keyframes cg-pulse-ring {
      0% { box-shadow: 0 6px 24px rgba(67,97,238,0.45), 0 0 0 0 rgba(67,97,238,0.35); }
      50% { box-shadow: 0 6px 24px rgba(67,97,238,0.45), 0 0 0 14px rgba(67,97,238,0); }
      100% { box-shadow: 0 6px 24px rgba(67,97,238,0.45), 0 0 0 0 rgba(67,97,238,0); }
    }

    .cg-chat-toggle.cg-open {
      animation: none;
      background: linear-gradient(135deg, #ef233c, #d90429);
      box-shadow: 0 6px 24px rgba(239, 35, 60, 0.4);
    }

    /* Notification Badge */
    .cg-badge {
      position: absolute;
      top: -2px;
      right: -2px;
      width: 20px;
      height: 20px;
      background: #ef233c;
      border-radius: 50%;
      border: 2.5px solid white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
      font-weight: 700;
      color: white;
      font-family: 'Inter', sans-serif;
      animation: cg-badge-bounce 0.5s ease;
    }

    .cg-badge.cg-hidden {
      display: none;
    }

    @keyframes cg-badge-bounce {
      0% { transform: scale(0); }
      60% { transform: scale(1.3); }
      100% { transform: scale(1); }
    }

    /* ─── Chat Panel ─── */
    .cg-chat-panel {
      position: fixed;
      bottom: 104px;
      right: 28px;
      width: 400px;
      height: 580px;
      max-height: calc(100vh - 140px);
      border-radius: 20px;
      overflow: hidden;
      z-index: 99998;
      display: flex;
      flex-direction: column;
      font-family: 'Inter', sans-serif;

      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.35);
      box-shadow:
        0 20px 60px rgba(0, 0, 0, 0.18),
        0 0 0 1px rgba(0, 0, 0, 0.04);

      /* Animation */
      opacity: 0;
      transform: translateY(20px) scale(0.95);
      pointer-events: none;
      transition: opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1),
                  transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .cg-chat-panel.cg-visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    /* ─── Header ─── */
    .cg-chat-header {
      background: linear-gradient(135deg, #0d1b2a 0%, #1b2d4a 50%, #4361ee 100%);
      color: white;
      padding: 18px 20px;
      display: flex;
      align-items: center;
      gap: 14px;
      flex-shrink: 0;
    }

    .cg-chat-avatar {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      background: linear-gradient(135deg, #4cc9f0, #4361ee);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(76, 201, 240, 0.3);
    }

    .cg-chat-avatar svg {
      width: 24px;
      height: 24px;
      fill: white;
    }

    .cg-header-info {
      flex: 1;
    }

    .cg-header-title {
      font-size: 16px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.2px;
    }

    .cg-header-status {
      font-size: 12px;
      opacity: 0.8;
      margin: 2px 0 0 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .cg-status-dot {
      width: 7px;
      height: 7px;
      background: #2ecc71;
      border-radius: 50%;
      display: inline-block;
      animation: cg-dot-pulse 2s ease-in-out infinite;
    }

    @keyframes cg-dot-pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    .cg-header-close {
      background: rgba(255,255,255,0.15);
      border: none;
      color: white;
      width: 34px;
      height: 34px;
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }

    .cg-header-close:hover {
      background: rgba(255,255,255,0.25);
    }

    .cg-header-close svg {
      width: 18px;
      height: 18px;
      fill: white;
    }

    /* ─── Messages Area ─── */
    .cg-chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px 16px 10px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      scroll-behavior: smooth;
      background: linear-gradient(180deg, #f8faff 0%, #f0f4ff 100%);
    }

    .cg-chat-messages::-webkit-scrollbar {
      width: 5px;
    }

    .cg-chat-messages::-webkit-scrollbar-thumb {
      background: rgba(67, 97, 238, 0.2);
      border-radius: 10px;
    }

    /* ─── Message Bubbles ─── */
    .cg-msg {
      display: flex;
      gap: 10px;
      max-width: 88%;
      animation: cg-msg-in 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes cg-msg-in {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .cg-msg.cg-user {
      align-self: flex-end;
      flex-direction: row-reverse;
    }

    .cg-msg.cg-ai {
      align-self: flex-start;
    }

    .cg-msg-avatar {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 14px;
      margin-top: 2px;
    }

    .cg-msg.cg-ai .cg-msg-avatar {
      background: linear-gradient(135deg, #4cc9f0, #4361ee);
    }

    .cg-msg.cg-user .cg-msg-avatar {
      background: linear-gradient(135deg, #6c757d, #495057);
    }

    .cg-msg-avatar svg {
      width: 17px;
      height: 17px;
      fill: white;
    }

    .cg-msg-bubble {
      padding: 12px 16px;
      border-radius: 16px;
      font-size: 14px;
      line-height: 1.6;
      position: relative;
    }

    .cg-msg.cg-ai .cg-msg-bubble {
      background: white;
      color: #1a1a2e;
      border-bottom-left-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
    }

    .cg-msg.cg-user .cg-msg-bubble {
      background: linear-gradient(135deg, #4361ee, #3a56d4);
      color: white;
      border-bottom-right-radius: 4px;
      box-shadow: 0 2px 12px rgba(67, 97, 238, 0.25);
    }

    /* Markdown inside AI bubbles */
    .cg-msg.cg-ai .cg-msg-bubble strong,
    .cg-msg.cg-ai .cg-msg-bubble b {
      color: #0d1b2a;
      font-weight: 700;
    }

    .cg-msg.cg-ai .cg-msg-bubble ul,
    .cg-msg.cg-ai .cg-msg-bubble ol {
      margin: 8px 0;
      padding-left: 18px;
    }

    .cg-msg.cg-ai .cg-msg-bubble li {
      margin-bottom: 4px;
    }

    .cg-msg.cg-ai .cg-msg-bubble p {
      margin: 0 0 8px 0;
    }

    .cg-msg.cg-ai .cg-msg-bubble p:last-child {
      margin-bottom: 0;
    }

    .cg-msg.cg-ai .cg-msg-bubble a {
      color: #4361ee;
      text-decoration: underline;
    }

    .cg-msg-time {
      font-size: 10px;
      color: #adb5bd;
      margin-top: 4px;
      padding: 0 4px;
    }

    .cg-msg.cg-user .cg-msg-time {
      text-align: right;
    }

    /* ─── Typing Indicator ─── */
    .cg-typing {
      display: flex;
      gap: 10px;
      align-self: flex-start;
      max-width: 88%;
      animation: cg-msg-in 0.3s ease;
    }

    .cg-typing-dots {
      background: white;
      padding: 14px 20px;
      border-radius: 16px;
      border-bottom-left-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      display: flex;
      gap: 5px;
      align-items: center;
    }

    .cg-typing-dot {
      width: 8px;
      height: 8px;
      background: #4361ee;
      border-radius: 50%;
      animation: cg-typing-bounce 1.4s ease-in-out infinite;
    }

    .cg-typing-dot:nth-child(2) {
      animation-delay: 0.16s;
    }

    .cg-typing-dot:nth-child(3) {
      animation-delay: 0.32s;
    }

    @keyframes cg-typing-bounce {
      0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
      30% { transform: translateY(-8px); opacity: 1; }
    }

    /* ─── Welcome Message ─── */
    .cg-welcome {
      text-align: center;
      padding: 10px 10px 0;
      animation: cg-msg-in 0.5s ease;
    }

    .cg-welcome-emoji {
      font-size: 40px;
      margin-bottom: 8px;
    }

    .cg-welcome-title {
      font-size: 17px;
      font-weight: 700;
      color: #0d1b2a;
      margin: 0 0 6px;
    }

    .cg-welcome-text {
      font-size: 13px;
      color: #6c757d;
      line-height: 1.5;
      margin: 0;
    }

    /* ─── Quick Suggestion Chips ─── */
    .cg-suggestions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      padding: 14px 16px;
      justify-content: center;
      animation: cg-msg-in 0.5s ease 0.15s both;
    }

    .cg-chip {
      background: white;
      border: 1.5px solid #e0e7ff;
      color: #4361ee;
      padding: 8px 14px;
      border-radius: 20px;
      font-size: 12.5px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.25s ease;
      font-family: 'Inter', sans-serif;
      line-height: 1.3;
    }

    .cg-chip:hover {
      background: #4361ee;
      color: white;
      border-color: #4361ee;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(67, 97, 238, 0.3);
    }

    /* ─── Input Area ─── */
    .cg-chat-input-area {
      padding: 14px 16px 16px;
      background: white;
      border-top: 1px solid rgba(0,0,0,0.06);
      display: flex;
      gap: 10px;
      align-items: flex-end;
      flex-shrink: 0;
    }

    .cg-chat-input {
      flex: 1;
      border: 1.5px solid #e0e7ff;
      border-radius: 14px;
      padding: 12px 16px;
      font-size: 14px;
      font-family: 'Inter', sans-serif;
      resize: none;
      outline: none;
      max-height: 100px;
      min-height: 44px;
      line-height: 1.4;
      transition: border-color 0.2s, box-shadow 0.2s;
      color: #1a1a2e;
      background: #f8faff;
    }

    .cg-chat-input::placeholder {
      color: #adb5bd;
    }

    .cg-chat-input:focus {
      border-color: #4361ee;
      box-shadow: 0 0 0 3px rgba(67, 97, 238, 0.1);
      background: white;
    }

    .cg-send-btn {
      width: 44px;
      height: 44px;
      border-radius: 14px;
      border: none;
      background: linear-gradient(135deg, #4361ee, #7209b7);
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s, box-shadow 0.2s, opacity 0.2s;
      flex-shrink: 0;
      box-shadow: 0 4px 12px rgba(67, 97, 238, 0.3);
    }

    .cg-send-btn:hover {
      transform: scale(1.08);
      box-shadow: 0 6px 16px rgba(67, 97, 238, 0.4);
    }

    .cg-send-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
    }

    .cg-send-btn svg {
      width: 20px;
      height: 20px;
      fill: white;
    }

    /* ─── Powered By Footer ─── */
    .cg-powered {
      text-align: center;
      padding: 6px;
      font-size: 10px;
      color: #adb5bd;
      background: white;
      font-family: 'Inter', sans-serif;
      border-top: 1px solid rgba(0,0,0,0.03);
    }

    .cg-powered span {
      color: #4361ee;
      font-weight: 600;
    }

    /* ─── Mobile Responsive ─── */
    @media (max-width: 480px) {
      .cg-chat-panel {
        right: 0;
        bottom: 0;
        width: 100%;
        height: 100%;
        max-height: 100vh;
        border-radius: 0;
      }

      .cg-chat-toggle {
        bottom: 20px;
        right: 20px;
        width: 56px;
        height: 56px;
      }

      .cg-chat-toggle svg {
        width: 26px;
        height: 26px;
      }
    }
  `;
  document.head.appendChild(style);

  // ── Inject HTML ──
  const widgetHTML = `
    <!-- Floating Toggle Button -->
    <button class="cg-chat-toggle" id="cgChatToggle" aria-label="Open AI Chatbot">
      <svg class="cg-icon-chat" viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/><path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/></svg>
      <svg class="cg-icon-close" viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
      <div class="cg-badge" id="cgBadge">1</div>
    </button>

    <!-- Chat Panel -->
    <div class="cg-chat-panel" id="cgChatPanel">

      <!-- Header -->
      <div class="cg-chat-header">
        <div class="cg-chat-avatar">
          <svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1.07A7.001 7.001 0 0 1 8 18H7a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h-1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2zm-1 10a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm6 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm-7 4v2h4v-2h-4z"/></svg>
        </div>
        <div class="cg-header-info">
          <p class="cg-header-title">CareerGuide AI</p>
          <p class="cg-header-status">
            <span class="cg-status-dot"></span>
            Online — Ask me anything!
          </p>
        </div>
        <button class="cg-header-close" id="cgChatClose" aria-label="Close chat">
          <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>
        </button>
      </div>

      <!-- Messages -->
      <div class="cg-chat-messages" id="cgMessages">
        <div class="cg-welcome">
          <div class="cg-welcome-emoji">🎓</div>
          <p class="cg-welcome-title">Namaste! I'm your AI Career Counselor</p>
          <p class="cg-welcome-text">Ask me about courses, colleges, exams, scholarships, or career paths — in English or Telugu!</p>
        </div>
        <div class="cg-suggestions" id="cgSuggestions"></div>
      </div>

      <!-- Input Area -->
      <div class="cg-chat-input-area">
        <textarea
          class="cg-chat-input"
          id="cgInput"
          placeholder="Type your career question..."
          rows="1"
        ></textarea>
        <button class="cg-send-btn" id="cgSendBtn" aria-label="Send message">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>

      <div class="cg-powered">Powered by <span>Gemini AI</span> ✨</div>
    </div>
  `;

  const container = document.createElement("div");
  container.id = "cgChatWidget";
  container.innerHTML = widgetHTML;
  document.body.appendChild(container);

  // ── Elements ──
  const toggle = document.getElementById("cgChatToggle");
  const panel = document.getElementById("cgChatPanel");
  const closeBtn = document.getElementById("cgChatClose");
  const messages = document.getElementById("cgMessages");
  const input = document.getElementById("cgInput");
  const sendBtn = document.getElementById("cgSendBtn");
  const suggestions = document.getElementById("cgSuggestions");
  const badge = document.getElementById("cgBadge");

  // ── Render Suggestions ──
  QUICK_SUGGESTIONS.forEach((text) => {
    const chip = document.createElement("button");
    chip.className = "cg-chip";
    chip.textContent = text;
    chip.addEventListener("click", () => {
      sendMessage(text);
    });
    suggestions.appendChild(chip);
  });

  // ── Toggle Panel ──
  function toggleChat() {
    isOpen = !isOpen;
    toggle.classList.toggle("cg-open", isOpen);
    panel.classList.toggle("cg-visible", isOpen);

    if (isOpen) {
      badge.classList.add("cg-hidden");
      setTimeout(() => input.focus(), 400);
    }
  }

  toggle.addEventListener("click", toggleChat);
  closeBtn.addEventListener("click", toggleChat);

  // ── Auto-resize Textarea ──
  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 100) + "px";
  });

  // ── Send on Enter (Shift+Enter for new line) ──
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.value.trim()) {
        sendMessage(input.value.trim());
      }
    }
  });

  sendBtn.addEventListener("click", () => {
    if (!isLoading && input.value.trim()) {
      sendMessage(input.value.trim());
    }
  });

  // ── Time Formatter ──
  function getTime() {
    return new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  // ── Simple Markdown Renderer ──
  function renderMarkdown(text) {
    // Escape HTML first
    let html = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    // Bold: **text** or __text__
    html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/__(.+?)__/g, "<strong>$1</strong>");

    // Italic: *text* or _text_
    html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>");

    // Inline code: `code`
    html = html.replace(/`(.+?)`/g, '<code style="background:#f0f0f0;padding:1px 5px;border-radius:4px;font-size:13px;">$1</code>');

    // Links: [text](url)
    html = html.replace(
      /\[(.+?)\]\((https?:\/\/.+?)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>'
    );

    // Process lines for lists and paragraphs
    const lines = html.split("\n");
    let result = "";
    let inUL = false;
    let inOL = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Unordered list item
      const ulMatch = line.match(/^[-*]\s+(.+)/);
      // Ordered list item
      const olMatch = line.match(/^(\d+)\.\s+(.+)/);

      if (ulMatch) {
        if (!inUL) { result += "<ul>"; inUL = true; }
        if (inOL) { result += "</ol>"; inOL = false; }
        result += `<li>${ulMatch[1]}</li>`;
      } else if (olMatch) {
        if (!inOL) { result += "<ol>"; inOL = true; }
        if (inUL) { result += "</ul>"; inUL = false; }
        result += `<li>${olMatch[2]}</li>`;
      } else {
        if (inUL) { result += "</ul>"; inUL = false; }
        if (inOL) { result += "</ol>"; inOL = false; }

        if (line === "") {
          // Empty line — add break
          result += "";
        } else {
          result += `<p>${line}</p>`;
        }
      }
    }

    if (inUL) result += "</ul>";
    if (inOL) result += "</ol>";

    return result;
  }

  // ── Add Message to Chat ──
  function addMessage(role, text) {
    // Remove welcome + suggestions on first message
    const welcome = messages.querySelector(".cg-welcome");
    const suggestionsEl = messages.querySelector(".cg-suggestions");
    if (welcome) welcome.remove();
    if (suggestionsEl) suggestionsEl.remove();

    const msgDiv = document.createElement("div");
    msgDiv.className = `cg-msg cg-${role}`;

    const avatarSVG =
      role === "ai"
        ? '<svg viewBox="0 0 24 24"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1.07A7.001 7.001 0 0 1 8 18H7a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h-1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2zm-1 10a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm6 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm-7 4v2h4v-2h-4z"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';

    const bubbleContent =
      role === "ai" ? renderMarkdown(text) : `<p>${text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`;

    msgDiv.innerHTML = `
      <div class="cg-msg-avatar">${avatarSVG}</div>
      <div>
        <div class="cg-msg-bubble">${bubbleContent}</div>
        <div class="cg-msg-time">${getTime()}</div>
      </div>
    `;

    messages.appendChild(msgDiv);
    
    if (role === "user") {
      scrollToBottom();
    } else {
      requestAnimationFrame(() => {
        // Scroll so the top of the AI's message is visible
        msgDiv.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  // ── Typing Indicator ──
  function showTyping() {
    const typing = document.createElement("div");
    typing.className = "cg-typing";
    typing.id = "cgTyping";
    typing.innerHTML = `
      <div class="cg-msg-avatar" style="background:linear-gradient(135deg,#4cc9f0,#4361ee);">
        <svg viewBox="0 0 24 24" style="width:17px;height:17px;fill:white;"><path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1.07A7.001 7.001 0 0 1 8 18H7a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h-1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2zm-1 10a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm6 0a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm-7 4v2h4v-2h-4z"/></svg>
      </div>
      <div class="cg-typing-dots">
        <span class="cg-typing-dot"></span>
        <span class="cg-typing-dot"></span>
        <span class="cg-typing-dot"></span>
      </div>
    `;
    messages.appendChild(typing);
    scrollToBottom();
  }

  function hideTyping() {
    const typing = document.getElementById("cgTyping");
    if (typing) typing.remove();
  }

  function scrollToBottom() {
    requestAnimationFrame(() => {
      messages.scrollTop = messages.scrollHeight;
    });
  }

  // ── Send Message ──
  async function sendMessage(text) {
    if (isLoading) return;

    // Add user message to UI
    addMessage("user", text);

    // Clear input
    input.value = "";
    input.style.height = "auto";

    // Show typing
    isLoading = true;
    sendBtn.disabled = true;
    showTyping();

    // Add to history
    conversationHistory.push({
      role: "user",
      text: text,
    });

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          history: conversationHistory.slice(0, -1), // Send previous history, not the current message
        }),
      });

      const data = await response.json();

      hideTyping();
      addMessage("ai", data.reply);

      // Add AI response to history
      conversationHistory.push({
        role: "model",
        text: data.reply,
      });

    } catch (error) {
      hideTyping();
      addMessage(
        "ai",
        "I'm having trouble connecting to the server. Please make sure the backend is running on port 5000 and try again! 🔧"
      );
    }

    isLoading = false;
    sendBtn.disabled = false;
    input.focus();
  }

  // ── Close on Escape ──
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) {
      toggleChat();
    }
  });

})();
