import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ModalProvider } from './providers/modalProvider.jsx'
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import './global.scss'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom';
import { InputStoreProvider } from './context/InputStoreContext.jsx';

createRoot(document.getElementById('root')).render(
    <ThemeProvider>
        <BrowserRouter>
            <AuthProvider>
                <InputStoreProvider>
                    <ModalProvider>
                        <App />
                    </ModalProvider>
                </InputStoreProvider>
            </AuthProvider>
        </BrowserRouter>
    </ThemeProvider>
)
