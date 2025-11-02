import "./App.scss";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { useState } from "react"; // ← добавьте импорт useState
import {AdminPanel} from "./pages/AdminPanel.jsx";
import Home from "./pages/Home.jsx";
import ListOfSubjects from "./pages/listOfSubjects.jsx";
import PersonalAccount from "./pages/PersonalAccount.jsx";
import { ThemeProvider } from "./components/ui/themeContext/themeContext.jsx";
import { Navigation } from "./components/ui/Navigation/Navigation.jsx";

const AppContent = () => {
  const location = useLocation();
  
  // Определяем тему по маршруту
  const isLightTheme = location.pathname === "/listOfSubjects";
  const currentTheme = isLightTheme ? "light" : "dark"; // ← определяем тему здесь
  
  return (
    <ThemeProvider>
      <Navigation/>
     
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/listOfSubjects" element={<ListOfSubjects />} />
          <Route path="/PersonalAccount" element={<PersonalAccount/>} />
          <Route path="/AdminPanel" element={<AdminPanel/>} />
        </Routes>
      
      
    </ThemeProvider>
  );
};

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;