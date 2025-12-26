import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ModalProvider } from './providers/modalProvider.jsx'
import { ThemeProvider } from "./context/ThemeContext.jsx";
import './global.scss'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
    <ThemeProvider>
        <ModalProvider>
            <App />
        </ModalProvider>
    </ThemeProvider>
)
