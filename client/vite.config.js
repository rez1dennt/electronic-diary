import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
	plugins: [
    react({
    babel: {
      plugins: ['babel-plugin-react-compiler'],
    }
  })],
	server: {
		host: '0.0.0.0', // Разрешить доступ с других устройств
		port: 5173, // или ваш порт
		allowedHosts: [
			'dolores-subtransparent-unrobustly.ngrok-free.dev',
			'localhost',
			'127.0.0.1'
		],
		proxy: {
			'/api': {
				target: 'http://localhost:3001', // ваш backend сервер
				changeOrigin: true,
				secure: false,
				rewrite: (path) => path.replace(/^\/api/, '/api')
			}
		}
	}
})