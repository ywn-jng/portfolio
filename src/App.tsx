import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useLayoutEffect, useRef } from "react";
import Header from "./components/Header";
import Home from "./pages/Home";
import Project from "./pages/Project";
import Process from "./pages/Process";
import About from "./pages/About";

export default function App() {
  const location = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="site-shell">
      <Header />
      <div className="site-scroll" ref={scrollRef}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Navigate to="/" replace />} />
          <Route path="/info" element={<About />} />
          <Route path="/:slug/process" element={<Process />} />
          <Route path="/:slug" element={<Project />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
    </div>
  );
}
