import { useEffect } from "react";

const aliases = { learning: "profile", activities: "education" };

export default function usePortfolioScroll(mode, setActiveSection, progressRef, gaugeRef) {
  useEffect(() => {
    const sections = [...document.querySelectorAll("section[id]")];
    const nav = document.getElementById("navbar");
    let frame = 0;
    function update() {
      frame = 0;
      const root = document.documentElement;
      const distance = root.scrollHeight - window.innerHeight;
      const percent = distance > 0 ? Math.min(100, Math.max(0, window.scrollY / distance * 100)) : 0;
      if (progressRef.current) progressRef.current.style.width = `${percent}%`;
      // The speedometer uses the same actual scroll position, without re-rendering App.
      if (gaugeRef.current) {
        const gauge = gaugeRef.current;
        const rounded = Math.round(percent);
        gauge.style.setProperty("--gauge-percent", String(percent));
        gauge.style.setProperty("--gauge-angle", `${-125 + percent * 2.5}deg`);
        gauge.querySelector("[data-gauge-value]").textContent = `${rounded}%`;
        gauge.setAttribute("aria-label", `Page progress: ${rounded} percent. Activate three times for a hidden detail.`);
      }
      if (nav) root.style.setProperty("--nav-height", `${nav.offsetHeight}px`);

      const checkLine = Math.max((nav?.offsetHeight || 64) + 8, window.innerHeight * 0.4);
      let current = "header";
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= checkLine) current = aliases[section.id] || section.id;
      }
      // Short final sections cannot always cross the check line.
      if (distance > 0 && window.scrollY >= distance - 8) current = "contact";
      setActiveSection(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const reveals = document.querySelectorAll(".section, .skill, .project, .timeline-card, .education-card, .activity-card");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let observer;
    if (!("IntersectionObserver" in window) || reduced) {
      reveals.forEach((el) => el.classList.add("reveal-visible"));
    } else {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0 });
      reveals.forEach((el) => observer.observe(el));
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resize = "ResizeObserver" in window ? new ResizeObserver(schedule) : null;
    resize?.observe(document.body);
    if (nav) resize?.observe(nav);
    update();
    // Changing mode adds/removes the lab. Rebind observers without resetting scroll.
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize?.disconnect();
      observer?.disconnect();
    };
  }, [mode, setActiveSection, progressRef, gaugeRef]);
}

