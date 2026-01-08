import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        proxy: {
            // Proxy requests from /api/polymarket to the real API
            '/api/polymarket': {
                target: 'https://gamma-api.polymarket.com',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api\/polymarket/, ''),
                secure: true
            }
        }
    }
});
