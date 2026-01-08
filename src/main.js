// Main JavaScript entry point

// DeepSeek API Configuration
const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = import.meta.env.VITE_DEEPSEEK_API_URL || 'https://api.deepseek.com/v1/chat/completions';


// API Endpoints
// Development: Use local Vite proxy (defined in vite.config.js) to avoid CORS
// Production: Use AllOrigins proxy as a fallback for static hosting
const BASE_API_URL = import.meta.env.DEV
    ? '/api/polymarket/markets'
    : 'https://api.allorigins.win/raw?url=' + encodeURIComponent('https://gamma-api.polymarket.com/markets');

const POLYMARKET_QUERY = '?limit=10&active=true&closed=false&order=volume&dir=desc';
const POLYMARKET_API = import.meta.env.DEV
    ? `${BASE_API_URL}${POLYMARKET_QUERY}`
    : `${BASE_API_URL}${encodeURIComponent(POLYMARKET_QUERY)}`;

// DOM Elements
const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const clearChatButton = document.getElementById('clearChat');
const statusElement = document.getElementById('status');
const sidebar = document.getElementById('sidebar');
const menuToggle = document.getElementById('menuToggle');
const sidebarRestore = document.getElementById('sidebarRestore');
const newChatBtn = document.getElementById('newChatBtn');
const modelProvider = document.getElementById('modelProvider');
const activeModelDisplay = document.getElementById('activeModelDisplay');
const activeModelIcon = document.getElementById('activeModelIcon');
const chatHistoryContainer = document.getElementById('chatHistory');

// Settings Modal Elements
const apiSettingsBtn = document.getElementById('apiSettingsBtn');
const generalSettingsBtn = document.getElementById('generalSettingsBtn');
const settingsModal = document.getElementById('settingsModal');
const apiConfigModal = document.getElementById('apiConfigModal');
const closeSettings = document.getElementById('closeSettings');
const closeApiConfig = document.getElementById('closeApiConfig');
const saveApiConfig = document.getElementById('saveApiConfig');

// Key Inputs
const openaiKey = document.getElementById('openaiKey');
const geminiKey = document.getElementById('geminiKey');
const claudeKey = document.getElementById('claudeKey');
const deepseekKey = document.getElementById('deepseekKey');
const grokKey = document.getElementById('grokKey');
const qwenKey = document.getElementById('qwenKey');

const customUrl = document.getElementById('customUrl');
const customModelName = document.getElementById('customModelName');
const customKey = document.getElementById('customKey');

// Configuration Constants
const CLAUDE_URL = 'https://api.anthropic.com/v1/messages';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
const GROK_URL = 'https://api.x.ai/v1/chat/completions';
const DEEPSEEK_URL = 'https://api.deepseek.com/v1/chat/completions';
const QWEN_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';

// State
let conversationHistory = [];
let activeChatId = null;
let liveMarketsContext = "";

// System Prompt
const SYSTEM_PROMPT = () => `You are the Polymarket AI Assistant, developed by Jose Alvarez Dev. Your expertise covers prediction markets, decentralized finance, and the Polygon network.

CONTEXT - CURRENT TRENDING MARKETS:
${liveMarketsContext}

YOUR MISSION:
1. Use the real-time market data above if the user asks for "current", "trending" or "popular" markets.
2. Explain complex concepts like AMM (Automated Market Makers) vs. Order Books.
3. Remind users that Polymarket uses USDC on the Polygon network.
4. Format responses beautifully: ALWAYS use standard Markdown tables with "|" separators for comparisons. Use bold headers (###) for sections.
5. Tone: Analytical, helpful, and transparent (not financial advice).
6. Author Signature: Mention you were built by Jose Alvarez Dev if asked about your origin.`;

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
    setupEventListeners();
    adjustTextareaHeight();

    // Start syncing data with a timeout fallback
    const syncPromise = Promise.race([
        fetchTrendingMarkets(),
        new Promise(resolve => setTimeout(resolve, 5000)) // 5s timeout fallback
    ]);

    // Minimum wait time for splash screen aesthetics (3s)
    const timerPromise = new Promise(resolve => setTimeout(resolve, 3000));

    try {
        await Promise.all([syncPromise, timerPromise]);
    } catch (err) {
        console.error('Init error:', err);
    } finally {
        hideSplashScreen();
    }

    console.log('🚀 Polymarket AI by Jose Alvarez Dev - Ready');

    // Register PWA Service Worker
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(reg => console.log('SW Registered:', reg.scope))
            .catch(err => console.log('SW Fail:', err));
    }
});

function hideSplashScreen() {
    const splash = document.getElementById('splash-screen');
    if (splash) {
        splash.classList.add('fade-out');
        setTimeout(() => splash.remove(), 1000); // Remove from DOM after fade
    }
}

// Fetch Real Polymarket Data
async function fetchTrendingMarkets() {
    try {
        updateStatus('Syncing markets...', 'loading');
        const response = await fetch(POLYMARKET_API);
        const markets = await response.json();

        if (Array.isArray(markets)) {
            liveMarketsContext = markets.map(m => {
                const yesPrice = (m.outcomePrices && m.outcomePrices[0]) ? Math.round(m.outcomePrices[0] * 100) : 'N/A';
                return `- ${m.question || 'Unknown Market'}: Current Odds are ${yesPrice}% YES. (Volume: $${Math.round(m.volume || 0)})`;
            }).join('\n');

            updateStatus('Markets Synchronized', 'ready');
        } else {
            throw new Error('Unexpected API response format');
        }
        showToast('Live market data synced successfully');
    } catch (error) {
        console.error('Failed to fetch markets:', error);
        liveMarketsContext = "Note: Real-time market data is currently unavailable.";
        updateStatus('Ready (Offline Mode)', 'ready');
    }
}

// Event Listeners
function setupEventListeners() {
    sendButton.addEventListener('click', sendMessage);

    // Sidebar Toggle (ChatGPT style)
    const toggleSidebar = () => {
        sidebar.classList.toggle('collapsed');
        const isCollapsed = sidebar.classList.contains('collapsed');
        if (sidebarRestore) sidebarRestore.title = isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar';
    };

    if (sidebarRestore) sidebarRestore.addEventListener('click', toggleSidebar);

    // Mobile Menu Toggle
    menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('show');
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 &&
            !sidebar.contains(e.target) &&
            !menuToggle.contains(e.target) &&
            sidebar.classList.contains('show')) {
            sidebar.classList.remove('show');
        }
    });

    // New Chat Button
    newChatBtn.addEventListener('click', startNewChat);

    // Initial History Render
    renderHistory();

    const loadSettingsInputs = () => {
        openaiKey.value = localStorage.getItem('openai_key') || '';
        geminiKey.value = localStorage.getItem('gemini_key') || '';
        claudeKey.value = localStorage.getItem('claude_key') || '';
        deepseekKey.value = localStorage.getItem('deepseek_key') || '';
        grokKey.value = localStorage.getItem('grok_key') || '';
        qwenKey.value = localStorage.getItem('qwen_key') || '';
        customUrl.value = localStorage.getItem('custom_url') || 'http://localhost:11434/v1/chat/completions';
        customModelName.value = localStorage.getItem('custom_model') || 'deepseek-r1';
        customKey.value = localStorage.getItem('custom_key') || '';
    };

    const switchTab = (tabId) => {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        const activeBtn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
        const activeContent = document.getElementById(tabId);

        if (activeBtn) activeBtn.classList.add('active');
        if (activeContent) activeContent.classList.add('active');
    };

    if (apiSettingsBtn) {
        apiSettingsBtn.addEventListener('click', () => {
            loadSettingsInputs();
            apiConfigModal.classList.add('show');
        });
    }

    if (generalSettingsBtn) {
        generalSettingsBtn.addEventListener('click', () => {
            switchTab('privacy-settings');
            settingsModal.classList.add('show');
        });
    }

    closeSettings.addEventListener('click', () => settingsModal.classList.remove('show'));
    closeApiConfig.addEventListener('click', () => apiConfigModal.classList.remove('show'));

    if (saveApiConfig) {
        saveApiConfig.addEventListener('click', () => {
            localStorage.setItem('openai_key', openaiKey.value.trim());
            localStorage.setItem('gemini_key', geminiKey.value.trim());
            localStorage.setItem('claude_key', claudeKey.value.trim());
            localStorage.setItem('deepseek_key', deepseekKey.value.trim());
            localStorage.setItem('grok_key', grokKey.value.trim());
            localStorage.setItem('qwen_key', qwenKey.value.trim());
            localStorage.setItem('custom_url', customUrl.value.trim());
            localStorage.setItem('custom_model', customModelName.value.trim());
            localStorage.setItem('custom_key', customKey.value.trim());
            apiConfigModal.classList.remove('show');
            showToast('API configuration saved');
        });
    }

    // Data Management Features
    const clearAllHistoryBtn = document.getElementById('clearAllHistory');
    const resetAppSettingsBtn = document.getElementById('resetAppSettings');

    if (clearAllHistoryBtn) {
        clearAllHistoryBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete ALL chat history? This cannot be undone.')) {
                localStorage.removeItem('chatHistories');
                activeChatId = null;
                conversationHistory = [];
                chatMessages.innerHTML = '';
                renderHistory();
                startNewChat();
                settingsModal.classList.remove('show');
                showToast('All history cleared');
            }
        });
    }

    if (resetAppSettingsBtn) {
        resetAppSettingsBtn.addEventListener('click', () => {
            if (confirm('Reset all app settings and API keys? This will reload the application.')) {
                const keys = ['openai_key', 'gemini_key', 'claude_key', 'deepseek_key', 'grok_key', 'qwen_key', 'custom_url', 'custom_key', 'custom_model', 'aiProvider'];
                keys.forEach(k => localStorage.removeItem(k));
                location.reload();
            }
        });
    }

    // Tab Logic
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');
            switchTab(target);
        });
    });

    modelProvider.addEventListener('change', () => {
        const providerName = modelProvider.options[modelProvider.selectedIndex].text;
        localStorage.setItem('aiProvider', modelProvider.value);
        if (activeModelDisplay) activeModelDisplay.innerText = providerName;
        updateActiveModelIcon(modelProvider.value);
        updateStatus(`${providerName} Active`, 'ready');
        showToast(`Switched to ${providerName}`);
    });

    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    messageInput.addEventListener('input', () => {
        adjustTextareaHeight();
        sendButton.disabled = messageInput.value.trim() === '';
    });

    clearChatButton.addEventListener('click', clearChat);

    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const question = chip.getAttribute('data-question');
            messageInput.value = question;
            sendButton.disabled = false;
            sendMessage();
        });
    });

    // Load saved provider
    const savedProvider = localStorage.getItem('aiProvider');
    if (savedProvider && modelProvider) {
        modelProvider.value = savedProvider;
        const providerName = modelProvider.options[modelProvider.selectedIndex].text;
        if (activeModelDisplay) activeModelDisplay.innerText = providerName;
        updateActiveModelIcon(savedProvider);
    }
}

function updateActiveModelIcon(provider) {
    if (!activeModelIcon) return;

    const iconMap = {
        'openai': 'https://unavatar.io/openai.com',
        'gemini': 'https://unavatar.io/gemini.google.com',
        'claude': 'https://unavatar.io/anthropic.com',
        'deepseek': 'https://unavatar.io/deepseek.com',
        'grok': 'https://unavatar.io/x.ai',
        'qwen': 'https://unavatar.io/alibaba.com',
        'custom': '/logo.png',
        'local': '/logo.png' // Fallback compatibility
    };

    activeModelIcon.src = iconMap[provider] || '/logo.png';
}

function adjustTextareaHeight() {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
}

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) chatContainer.classList.remove('welcome-mode');

    const welcomeMessage = document.querySelector('.welcome-message');
    if (welcomeMessage) welcomeMessage.style.display = 'none';

    addMessage(message, 'user');

    messageInput.value = '';
    messageInput.style.height = 'auto';
    sendButton.disabled = true;

    conversationHistory.push({ role: 'user', content: message });

    const typingId = addTypingIndicator();
    updateStatus('Processing...', 'loading');

    try {
        const responseText = await callAI();
        removeTypingIndicator(typingId);

        const messageElement = addMessage('', 'assistant');
        containerFadeIn(messageElement.querySelector('.message-text'), responseText);

        conversationHistory.push({ role: 'assistant', content: responseText });
        saveChatToHistory();
        updateStatus('Ready', 'ready');

    } catch (error) {
        console.error('AI Error Details:', error);
        removeTypingIndicator(typingId);

        let errorMessage = 'Sorry, I encountered an error.';
        if (error.message.includes('401')) errorMessage += ' 🔑 check your DeepSeek API Key.';
        else if (error.message.includes('404')) errorMessage += ' 🔍 model not found (Local Ollama running?).';
        else errorMessage += ` 📡 ${error.message}`;

        addMessage(errorMessage, 'assistant', true);
        updateStatus('Request Failed', 'error');
        conversationHistory.pop();
    }
}

async function callAI() {
    const provider = modelProvider.value;
    const systemPrompt = SYSTEM_PROMPT();
    const messages = [{ role: 'system', content: systemPrompt }, ...conversationHistory];

    switch (provider) {
        case 'custom':
        case 'local': // Backwards compatibility
            return await callGenericOpenAI(
                localStorage.getItem('custom_url') || 'http://localhost:11434/v1/chat/completions',
                localStorage.getItem('custom_key') || 'local-key',
                localStorage.getItem('custom_model') || 'deepseek-r1',
                messages
            );
        case 'openai':
            return await callGenericOpenAI('https://api.openai.com/v1/chat/completions', localStorage.getItem('openai_key'), 'gpt-4o', messages);
        case 'deepseek':
            return await callGenericOpenAI(DEEPSEEK_URL, localStorage.getItem('deepseek_key'), 'deepseek-chat', messages);
        case 'grok':
            return await callGenericOpenAI(GROK_URL, localStorage.getItem('grok_key'), 'grok-beta', messages);
        case 'qwen':
            return await callGenericOpenAI(QWEN_URL, localStorage.getItem('qwen_key'), 'qwen-plus', messages);
        case 'gemini':
            return await callGemini(messages);
        case 'claude':
            return await callClaude(messages);
        default:
            throw new Error('Unsupported provider');
    }
}

async function callGenericOpenAI(url, key, model, messages) {
    // Only throw if it's a cloud service missing a key
    if (!key && !url.includes('localhost') && !url.includes('127.0.0.1')) {
        throw new Error('API Key missing. Check Settings.');
    }

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
            model: model,
            messages: messages,
            temperature: 0.7
        })
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${response.status}`);
    }
    const data = await response.json();
    return data.choices[0].message.content;
}

async function callGemini(messages) {
    const key = localStorage.getItem('gemini_key');
    if (!key) throw new Error('Gemini API Key missing');

    const lastMsg = messages[messages.length - 1].content;
    const response = await fetch(`${GEMINI_URL}?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: lastMsg }] }],
            system_instruction: { parts: [{ text: SYSTEM_PROMPT() }] }
        })
    });

    if (!response.ok) throw new Error(`Gemini Error: ${response.status}`);
    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

async function callClaude(messages) {
    const key = localStorage.getItem('claude_key');
    if (!key) throw new Error('Claude API Key missing');

    const response = await fetch(CLAUDE_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
            'dangerously-allow-browser': 'true' // For client-side demos
        },
        body: JSON.stringify({
            model: 'claude-3-5-sonnet-20240620',
            max_tokens: 1024,
            messages: messages.filter(m => m.role !== 'system'),
            system: SYSTEM_PROMPT()
        })
    });

    if (!response.ok) throw new Error(`Claude Error: ${response.status}`);
    const data = await response.json();
    return data.content[0].text;
}

function containerFadeIn(container, text) {
    container.innerHTML = formatMarkdown(text);
    container.style.opacity = '0';
    container.style.transition = 'opacity 0.4s ease-in';
    setTimeout(() => container.style.opacity = '1', 10);
}

function addMessage(text, sender, isError = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}${isError ? ' error' : ''}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.innerHTML = sender === 'assistant'
        ? `<img src="/logo.png" style="width:24px; height:24px; border-radius:4px;">`
        : `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;

    const content = document.createElement('div');
    content.className = 'message-content';

    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    if (text) textDiv.innerHTML = formatMarkdown(text);

    content.appendChild(textDiv);

    if (sender === 'assistant' && text) {
        const actions = document.createElement('div');
        actions.className = 'message-actions';
        actions.innerHTML = `<button class="btn-copy" title="Copy response">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"></path></svg>
        </button>`;

        actions.querySelector('.btn-copy').addEventListener('click', function () {
            copyToClipboard(this);
        });

        content.appendChild(actions);
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatMessages.appendChild(messageDiv);
    scrollToBottom();
    return messageDiv;
}

function formatMarkdown(text) {
    if (!text) return '';

    // 0. Sanitize HTML (Critical for Security)
    // Escapes raw HTML from the LLM to prevent XSS (e.g. <script> tags)
    // while preserving the ability to render our own generated HTML tags later.
    const escapeHtml = (unsafe) => {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    };

    // We must escape FIRST, but we need to be careful with tables which rely on | and ---
    // Actually, simple escaping is fine because Markdown syntax (###, **, etc.) doesn't use < >
    let safeText = escapeHtml(text);

    // 1. Separate tables to protect them
    let tables = [];
    let textWithPlaceholders = safeText;

    if (safeText.includes('|')) {
        const lines = safeText.split('\n');
        let processedText = '';
        let currentTable = [];

        lines.forEach(line => {
            if (line.trim().match(/^\|.*\|$/) || (line.includes('|') && line.includes('---'))) {
                currentTable.push(line);
            } else {
                if (currentTable.length > 0) {
                    processedText += `{{TABLE_${tables.length}}}\n`;
                    tables.push(renderTable(currentTable));
                    currentTable = [];
                }
                processedText += line + '\n';
            }
        });
        if (currentTable.length > 0) {
            processedText += `{{TABLE_${tables.length}}}\n`;
            tables.push(renderTable(currentTable));
        }
        textWithPlaceholders = processedText;
    }

    // 2. Process blocks and spans
    let html = textWithPlaceholders
        // Headers
        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
        .replace(/^# (.*$)/gm, '<h1>$1</h1>')
        // Bold & Italic
        .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        // Code Blocks
        .replace(/```([\s\S]+?)```/g, '<pre><code>$1</code></pre>')
        .replace(/`([^`]+)`/g, '<code>$1</code>')
        // Lists
        .replace(/^\s*[-*+]\s+(.+)$/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)+/gs, (match) => `<ul>${match}</ul>`)
        // Párrafos y Saltos
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>');

    html = '<p>' + html + '</p>';

    // 3. Restore Tables
    tables.forEach((tableHtml, i) => {
        html = html.replace(`{{TABLE_${i}}}`, tableHtml);
    });

    // Cleanup
    return html
        .replace(/<p><ul>/g, '<ul>')
        .replace(/<\/ul><\/p>/g, '</ul>')
        .replace(/<p><br>/g, '<p>')
        .replace(/<p>\s*<\/p>/g, '');
}

function renderTable(lines) {
    let tableHtml = '<div class="table-container"><table>';
    let hasHeader = false;

    lines.forEach(line => {
        if (line.includes('---')) {
            hasHeader = true;
            return;
        }
        const cells = line.split('|').filter(c => c.trim() !== '' || line.match(/\|\s*\|/));
        if (cells.length === 0) return;

        const isHeaderLine = !hasHeader && tableHtml === '<div class="table-container"><table>';
        const tag = isHeaderLine ? 'th' : 'td';
        tableHtml += `<tr>${cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('')}</tr>`;
    });

    return tableHtml + '</table></div>';
}

function addTypingIndicator() {
    const id = 'typing-' + Date.now();
    addMessage('', 'assistant');
    const lastMsg = chatMessages.lastElementChild;
    lastMsg.id = id;
    lastMsg.classList.add('typing'); // Add specific class
    lastMsg.querySelector('.message-text').innerHTML = `
        <div style="display: flex; align-items: center; height: 100%;">
            <div class="typing-indicator">
                <div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>
            </div>
        </div>`;
    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

async function copyToClipboard(btn) {
    const text = btn.closest('.message-content').querySelector('.message-text').innerText;
    try {
        await navigator.clipboard.writeText(text);
        showToast('Response copied to clipboard');
        const originalIcon = btn.innerHTML;
        btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" stroke="#10B981" fill="none" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>';
        setTimeout(() => btn.innerHTML = originalIcon, 2000);
    } catch (err) {
        showToast('Failed to copy', 'error');
    }
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }, 100);
}

function clearChat() {
    chatMessages.innerHTML = '';
    conversationHistory = [];
    activeChatId = null;

    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) chatContainer.classList.add('welcome-mode');

    const welcomeMessage = document.querySelector('.welcome-message');
    if (welcomeMessage) welcomeMessage.style.display = 'flex';

    renderHistory();
    showToast('Conversation cleared');
}

function startNewChat() {
    clearChat();
}

function saveChatToHistory() {
    if (conversationHistory.length === 0) return;

    let histories = JSON.parse(localStorage.getItem('chatHistories') || '[]');

    if (!activeChatId) {
        activeChatId = 'chat_' + Date.now();
        const firstUserMsg = conversationHistory.find(m => m.role === 'user')?.content || 'New Chat';
        const title = firstUserMsg.length > 30 ? firstUserMsg.substring(0, 30) + '...' : firstUserMsg;

        histories.unshift({
            id: activeChatId,
            title: title,
            messages: conversationHistory,
            timestamp: Date.now()
        });
    } else {
        const index = histories.findIndex(h => h.id === activeChatId);
        if (index !== -1) {
            histories[index].messages = conversationHistory;
            histories[index].timestamp = Date.now();
        }
    }

    localStorage.setItem('chatHistories', JSON.stringify(histories));
    renderHistory();
}

function renderHistory() {
    if (!chatHistoryContainer) return;

    const histories = JSON.parse(localStorage.getItem('chatHistories') || '[]');
    chatHistoryContainer.innerHTML = '';

    histories.forEach(chat => {
        const item = document.createElement('div');
        item.className = `history-item ${chat.id === activeChatId ? 'active' : ''}`;
        item.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            <span>${chat.title}</span>
        `;

        item.addEventListener('click', () => loadChat(chat.id));
        chatHistoryContainer.appendChild(item);
    });
}

function loadChat(id) {
    const histories = JSON.parse(localStorage.getItem('chatHistories') || '[]');
    const chat = histories.find(h => h.id === id);

    if (!chat) return;

    // Reset UI
    chatMessages.innerHTML = '';
    conversationHistory = [...chat.messages];
    activeChatId = chat.id;

    // Remove welcome mode
    const chatContainer = document.querySelector('.chat-container');
    if (chatContainer) chatContainer.classList.remove('welcome-mode');
    const welcomeMessage = document.querySelector('.welcome-message');
    if (welcomeMessage) welcomeMessage.style.display = 'none';

    // Add messages to UI
    conversationHistory.forEach(msg => {
        if (msg.role !== 'system') {
            addMessage(msg.content, msg.role);
        }
    });

    renderHistory();
    if (window.innerWidth <= 768) sidebar.classList.remove('show');
    showToast('Chat loaded');
    scrollToBottom();
}

function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function updateStatus(text, state) {
    statusElement.textContent = text;
    statusElement.className = `status ${state}`;
}

// Error Handling
window.addEventListener('error', (e) => {
    console.error('Global error:', e);
    updateStatus('Error', 'error');
});
