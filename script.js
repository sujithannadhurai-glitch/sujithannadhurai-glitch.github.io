const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
}

try {
  if (localStorage.getItem("portfolio-theme") === "dark") setTheme("dark");
} catch (error) {
  console.warn("Theme preference could not be read:", error);
}

themeToggle.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch (error) {
    console.warn("Theme preference could not be saved:", error);
  }
});

if (!reducedMotion) {
  const intro = document.querySelector(".intro");
  const introWord = document.querySelector("#intro-word");
  const greetings = ["Hello", "வணக்கம்", "Hola", "Bonjour", "Namaste"];
  let greetingIndex = 0;
  intro.hidden = false;
  document.body.classList.add("intro-active");
  const timer = window.setInterval(() => {
    greetingIndex += 1;
    if (greetingIndex < greetings.length) introWord.textContent = greetings[greetingIndex];
    else window.clearInterval(timer);
  }, 400);
  window.setTimeout(() => {
    intro.classList.add("done");
    document.body.classList.remove("intro-active");
    window.setTimeout(() => { intro.hidden = true; }, 800);
  }, 2200);

  const hero = document.querySelector(".hero");
  const title = document.querySelector(".cursor-type");
  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = hero.getBoundingClientRect();
    title.style.transform = `translateX(${((event.clientX - bounds.left) / bounds.width - 0.5) * 8}px)`;
  });
  hero.addEventListener("pointerleave", () => { title.style.transform = ""; });

  const focusItems = ["OmniStudio", "Salesforce Flow", "Data modelling", "Security & sharing", "Agentforce", "Data Cloud"];
  const focusText = document.querySelector("#focus-text");
  let focusIndex = 0;
  window.setInterval(() => {
    focusIndex = (focusIndex + 1) % focusItems.length;
    focusText.textContent = focusItems[focusIndex];
  }, 2600);
}

if ("IntersectionObserver" in window && !reducedMotion) {
  root.classList.add("js");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("visible");
      entry.target.querySelectorAll(".stat").forEach((stat) => {
        const target = Number(stat.dataset.value);
        const start = performance.now();
        const animate = (now) => {
          const progress = Math.min((now - start) / 900, 1);
          stat.textContent = Math.round(target * (1 - (1 - progress) ** 3));
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
}

document.querySelector("#year").textContent = new Date().getFullYear();
