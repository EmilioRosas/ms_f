import { defineConfig, loadEnv, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

// El proxy evita configurar CORS en desarrollo: el navegador solo habla con
// localhost:3000. El token va directo al Authorization Server y las APIs
// pasan por el API Gateway, que las enruta a los microservicios vía Eureka.
// Se quita el header Origin para que Spring no trate la petición como cross-origin.
const target = (url: string): ProxyOptions => ({
  target: url,
  changeOrigin: true,
  configure: (proxy) => {
    proxy.on('proxyReq', (req) => req.removeHeader('origin'));
  },
});

export default defineConfig(({ mode }) => {
  // Mismas variables que usa el login; si el gateway corre en otro puerto
  // (GATEWAY_PORT en el compose del backend), basta con VITE_GATEWAY_URL.
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react()],
    server: {
      port: 3000,
      strictPort: true,
      proxy: {
        '/oauth2/token': target(env.VITE_AUTH_SERVER_URL || 'http://localhost:9000'), // Authorization Server
        '/api': target(env.VITE_GATEWAY_URL || 'http://localhost:8080'),              // Gateway → todos los microservicios
      },
    },
  };
});
