<div align="center">
  <img src="public/logo.png" alt="Polymarket AI Logo" width="120" />
  <h1>Polymarket AI Assistant</h1>
  <p>
    <strong>Tu Analista Inteligente para Mercados de Predicción</strong>
  </p>
  <p>
    <a href="https://josealvarezdev.github.io/Polymarket-AI/">Demo en Vivo</a> •
    <a href="#características">Características</a> •
    <a href="#instalación">Instalación</a> •
    <a href="#privacidad">Privacidad</a>
  </p>
  
  ![Version](https://img.shields.io/badge/version-1.2.0-blue.svg)
  ![License](https://img.shields.io/badge/license-MIT-green.svg)
  ![PWA](https://img.shields.io/badge/PWA-Ready-purple.svg)
  ![AI](https://img.shields.io/badge/AI-Multi--Model-orange.svg)
</div>

---

**Polymarket AI Assistant** es una aplicación web progresiva (PWA) de vanguardia diseñada para proporcionar análisis en tiempo real, cálculo de probabilidades y soporte educativo sobre los mercados de predicción de Polymarket.

Construida con una filosofía **"Local-First"**, esta aplicación se ejecuta completamente en tu navegador, conectando directamente con tus modelos de IA preferidos (DeepSeek, OpenAI, Claude o LLMs locales vía Ollama) sin servidores intermedios que almacenen tus datos.

## 🚀 Características Principales

### 🧠 Soporte Multi-Modelo Universal
No estás atado a un solo proveedor. Configura tu propia API Key o endpoint local:
- **Nube**: OpenAI (GPT-4), Anthropic (Claude 3.5), Google (Gemini), DeepSeek V3, xAI (Grok).
- **Local / Privado**: Conecta con **Ollama**, **LMStudio** o **LocalAI** corriendo en tu propia máquina.
- **Custom**: Soporte para cualquier API compatible con OpenAI (OpenRouter, Together AI, Perplexity).

### 📊 Datos de Mercado en Tiempo Real
- Sincronización directa con la API de Polymarket.
- Análisis de probabilidades, volumen y tendencias actuales.
- Proxy inteligente para evitar bloqueos CORS (Vite Proxy en Dev, AllOrigins en Prod).

### 📱 Experiencia Nativa (PWA)
- **Instalable**: Añade la app a tu pantalla de inicio en iOS y Android.
- **Offline-First**: La interfaz carga instantáneamente incluso sin conexión gracias a Service Workers avanzados.
- **Diseño Responsive**: Interfaz adaptativa "Glassmorphism" que funciona en móviles, tablets y escritorio.

### 🔒 Privacidad Total
- **Cero Tracking**: No utilizamos cookies de rastreo ni analytics invasivos.
- **Local Storage**: Tus claves de API y tu historial de chat se guardan **exclusivamente** en tu navegador (`localStorage`).
- **Código Abierto**: Transparencia total sobre cómo se manejan tus datos.

## 🛠️ Tecnologías

- **Core**: HTML5, Vanilla JavaScript (ES Modules), CSS3 Variables.
- **Build Tool**: [Vite](https://vitejs.dev/) (para un desarrollo ultrarrápido).
- **Estilos**: CSS personalizado con diseño Glassmorphism y animaciones.
- **Seguridad**: Sanitización de Markdown contra XSS, gestión segura de secretos en cliente.

## ⚡ Instalación y Uso

### Prerrequisitos
- Node.js 18+ instalado.

### Pasos
1.  **Clonar el repositorio**
    ```bash
    git clone https://github.com/JoseAlvarezDev/Polymarket-AI.git
    cd Polymarket-AI
    ```

2.  **Instalar dependencias**
    ```bash
    npm install
    ```

3.  **Iniciar servidor de desarrollo**
    ```bash
    npm run dev
    ```
    La aplicación estará disponible en `http://localhost:5173`.

4.  **Construir para producción**
    ```bash
    npm run build
    ```

## ⚙️ Configuración de API
Para usar la IA, necesitas configurar tus propias claves:
1.  Abre la aplicación y haz clic en el icono de **Configuración** en la barra lateral.
2.  Ingresa tu API Key del proveedor deseado (ej. DeepSeek key).
3.  Para **Ollama/Local**: Asegúrate de que tu servidor local permita CORS (`OLLAMA_ORIGINS="*" ollama serve`).

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## ✍️ Autor

**Jose Alvarez Dev**
- 🌐 [GitHub Profile](https://github.com/JoseAlvarezDev)
- 💼 Especialista en Desarrollo Web & Integración de IA.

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
