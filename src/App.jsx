import "./App.scss";
import {BrowserRouter as Router, Routes, Route} from "react-router-dom";
import Hero from "./components/home/hero/hero.jsx"
import Grades from "./components/home/grades/grades.jsx"
import HomeFooter from "./components/home/HomeFooter/HomeFooter.jsx";
import HomeWork from "./components/home/HomeWork/HomeWork.jsx";
import Notifications from "./components/home/notifications/notifications.jsx";


const App = () => {
  return (
  <>
  <div className="App">
    <Router>
      <Hero/>
      <Grades/>
      <HomeWork/>
      <Notifications/>
      <HomeFooter/>
	    <Routes>
        <Route/>
        <Route/>
	      <Route/>
      </Routes>
    </Router>
  </div>
  </>
  )
}

export default App