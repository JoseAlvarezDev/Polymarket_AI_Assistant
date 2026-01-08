<div align="center">
  <img src="public/logo.png" alt="Polymarket AI Logo" width="120" />
  <h1>Polymarket AI Assistant</h1>
  <p>
    <strong>Your Intelligent Analyst for Prediction Markets</strong>
  </p>
  <p>
    <a href="https://josealvarezdev.github.io/Polymarket-AI/">Live Demo</a> •
    <a href="#features">Features</a> •
    <a href="#installation">Installation</a> •
    <a href="#privacy">Privacy</a>
  </p>
  
  ![Version](https://img.shields.io/badge/version-1.2.0-blue.svg)
  ![License](https://img.shields.io/badge/license-MIT-green.svg)
  ![PWA](https://img.shields.io/badge/PWA-Ready-purple.svg)
  ![AI](https://img.shields.io/badge/AI-Multi--Model-orange.svg)
</div>

---

**Polymarket AI Assistant** is a cutting-edge Progressive Web App (PWA) designed to provide real-time analysis, probability calculation, and educational support for Polymarket prediction markets.

Built with a **"Local-First"** philosophy, this application runs entirely in your browser, connecting directly to your preferred AI models (DeepSeek, OpenAI, Claude, or local LLMs via Ollama) without intermediate servers storing your data.

## 🚀 Key Features

### 🧠 Universal Multi-Model Support
You are not tied to a single provider. Configure your own API Key or local endpoint:
- **Cloud**: OpenAI (GPT-4), Anthropic (Claude 3.5), Google (Gemini), DeepSeek V3, xAI (Grok).
- **Local / Private**: Connect with **Ollama**, **LMStudio**, or **LocalAI** running on your own machine.
- **Custom**: Support for any OpenAI-compatible API (OpenRouter, Together AI, Perplexity).

### 📊 Real-Time Market Data
- Direct synchronization with the Polymarket API.
- Analysis of current probabilities, volume, and trends.
- Smart proxy to handle CORS issues (Vite Proxy in Dev, AllOrigins in Prod).

### 📱 Native Experience (PWA)
- **Installable**: Add the app to your home screen on iOS and Android.
- **Offline-First**: The interface loads instantly even without a connection thanks to advanced Service Workers.
- **Responsive Design**: Adaptive "Glassmorphism" interface that works on mobile, tablets, and desktop.

### 🔒 Total Privacy
- **Zero Tracking**: We do not use tracking cookies or invasive analytics.
- **Local Storage**: Your API keys and chat history are stored **exclusively** in your browser (`localStorage`).
- **Open Source**: Full transparency on how your data is handled.

## 🛠️ Technologies

- **Core**: HTML5, Vanilla JavaScript (ES Modules), CSS3 Variables.
- **Build Tool**: [Vite](https://vitejs.dev/) (for ultra-fast development).
- **Styles**: Custom CSS with Glassmorphism design and animations.
- **Security**: Markdown sanitization against XSS, secure client-side secret management.

## ⚡ Installation and Usage

### Prerequisites
- Node.js 18+ installed.

### Steps
1.  **Clone the repository**
    ```bash
    git clone https://github.com/JoseAlvarezDev/Polymarket-AI.git
    cd Polymarket-AI
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Start development server**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:5173`.

4.  **Build for production**
    ```bash
    npm run build
    ```

## ⚙️ API Configuration
To use the AI, you need to configure your own keys:
1.  Open the application and click on the **Settings** icon in the sidebar.
2.  Enter your API Key for the desired provider (e.g., DeepSeek key).
3.  For **Ollama/Local**: Ensure your local server allows CORS (`OLLAMA_ORIGINS="*" ollama serve`).

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ✍️ Author

**Jose Alvarez Dev**
- 🌐 [GitHub Profile](https://github.com/JoseAlvarezDev)
- 💼 Web Development & AI Integration Specialist.

---
<div align="center">
  <br>
  <p>
    <sub>Crafted with precision by</sub><br>
    <h3>✨ Jose Alvarez Dev ✨</h3>
    <i>Empowering decentralized intelligence.</i>
  </p>
  <p>
    <a href="https://github.com/JoseAlvarezDev">GitHub</a> • 
    <a href="mailto:josealvarezdeveloper@gmail.com">Contact</a>
  </p>
  <sub>© 2026 Polymarket AI Assistant. All Rights Reserved.</sub>
</div>
