import "./App.scss";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Header from "/src/components/home/header/header.jsx"
import Home from "./pages/Home.jsx";
import ListOfSubjects from "./pages/listOfSubjects.jsx";
import PersonalAccount from "./pages/PersonalAccount.jsx";
import { ThemeProvider } from "./components/ui/themeContext/themeContext.jsx";

const AppContent = () => {
  const location = useLocation();
  
  // Определяем тему по маршруту
  const isLightTheme = location.pathname === "/listOfSubjects";
  
  return (
    <ThemeProvider>
      <Header theme={isLightTheme ? "light" : "dark"} />
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/listOfSubjects" element={<ListOfSubjects />} />
        <Route path="PersonalAccount" element={<PersonalAccount/>} />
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
