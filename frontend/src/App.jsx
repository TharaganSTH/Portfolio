import { useState, useEffect, useRef } from "react";
import "./App.css";
import "./styles/portrait-reveal.css";
import "./styles/developer-mode.css";

import Navbar from "./components/Navbar";
import Header from "./components/Header";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Experience from "./components/Experience";
import Education from "./components/Education";
import Activities from "./components/Activities";
import CareerProfile from "./components/CareerProfile";
import CurrentlyLearning from "./components/CurrentlyLearning";
import EngineeringLab from "./components/EngineeringLab";
import ModeTransition from "./components/ModeTransition";
import usePortfolioMode from "./hooks/usePortfolioMode";
import usePortfolioScroll from "./hooks/usePortfolioScroll";

function App() {
  const [activeSection, setActiveSection] = useState("header");
  const [loading, setLoading] = useState(() =>
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const progressRef = useRef(null);
  const { mode, transition, switchMode } = usePortfolioMode();
  const developer = mode === "developer";

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  usePortfolioScroll(mode, setActiveSection, progressRef);

  return (
    <>
      {loading && (
        <div id="opening-loader">
          <div className="loader-content">
            <p>— Portfolio —</p>
            <h1>Tharagan Sivanesathurai</h1>
            <span>Software Engineer</span>
          </div>
        </div>
      )}
      <div id="scroll-progress" ref={progressRef} aria-hidden="true" />
      <div className="portfolio-content" inert={Boolean(transition) || loading}>
        <Navbar activeSection={activeSection} mode={mode} onSwitch={switchMode} />
        <main>
          <Header mode={mode} ready={!loading && !transition} onSwitch={switchMode} />
          <CareerProfile />
          <CurrentlyLearning />
          <Skills mode={mode} />
          <Projects mode={mode} />
          <Experience mode={mode} />
          <Education />
          <Activities />
          {developer && <EngineeringLab />}
          <Contact />
        </main>
        <Footer />
      </div>
      <ModeTransition transition={transition} />
    </>
  );
}

export default App;
