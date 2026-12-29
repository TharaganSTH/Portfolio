import { useEffect } from "react";

const aliases = { learning: "profile", activities: "education" };

export default function usePortfolioScroll(mode, setActiveSection, progressRef) {
  useEffect(() => {
    const sections = [...document.querySelectorAll("section[id]")];
    const nav = document.getElementById("navbar");
    let frame = 0;
    function update() {
      frame = 0;
      const root = document.documentElement;
      const distance = root.scrollHeight - window.innerHeight;
      const percent = distance > 0 ? Math.min(100, Math.max(0, window.scrollY / distance * 100)) : 0;
      // The speedometer uses the same actual scroll position, without re-rendering App.
      // One progress reference now points to the floating control for the current mode.
      if (progressRef.current) {
        const progress = progressRef.current;
        const rounded = Math.round(percent);
        progress.style.setProperty("--gauge-percent", String(percent));
        progress.style.setProperty("--gauge-angle", `${-125 + percent * 2.5}deg`);
        const value = progress.querySelector("[data-gauge-value]");
        if (value) value.textContent = `${rounded}%`;
        const action = mode === "developer"
          ? "Activate three times for a hidden detail."
          : "Back to top.";
        const control = progress.querySelector("[data-gauge-action]") ?? progress;
        control.setAttribute("aria-label", `${rounded}% page progress. ${action}`);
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
    // Focus must not land on an invisible card while keyboard users navigate.
    function revealFocused(event) {
      for (const el of reveals) {
        if (el.contains(event.target)) {
          el.classList.add("reveal-visible");
          observer?.unobserve(el);
        }
      }
    }
    document.addEventListener("focusin", revealFocused);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const resize = "ResizeObserver" in window ? new ResizeObserver(schedule) : null;
    resize?.observe(document.body);
    if (nav) resize?.observe(nav);
    update();
    // Changing mode adds/removes the lab. Rebind observers without resetting scroll.
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("focusin", revealFocused);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      resize?.disconnect();
      observer?.disconnect();
    };
  }, [mode, setActiveSection, progressRef]);
}

