import { gsap, prefersStillness } from "../../lib/motion";

const INTRO_MS = 760;
const SLOW_LOAD_MS = 300;
const GROW_ORIGIN = "84% 36%";

const splashElement = () => document.getElementById("ou-splash");
const appElement = () => document.getElementById("root");
const parts = (splash) => ({ mark: splash.querySelector(".sp-markwrap"), word: splash.querySelector(".sp-word") });

const hide = (splash) => {
  splash.style.display = "none";
  splash.classList.remove("is-in", "is-waiting");
};

const playOutro = (splash, app) => {
  const { mark, word } = parts(splash);
  splash.classList.remove("is-waiting");
  if (prefersStillness() || splash.dataset.quiet !== undefined) {
    return gsap.to(splash, { opacity: 0, duration: 0.2, onComplete: () => hide(splash) });
  }
  return gsap
    .timeline({ onComplete: () => hide(splash) })
    .to(word, { y: 8, opacity: 0, duration: 0.18, ease: "power2.in" }, 0)
    .to(mark, { scale: 16, duration: 0.6, ease: "expo.in", transformOrigin: GROW_ORIGIN }, 0.04)
    .to(splash, { opacity: 0, duration: 0.26, ease: "power1.out" }, 0.4)
    .fromTo(app, { scale: 0.985, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: "power2.out", clearProps: "transform,opacity" }, 0.36);
};

export const splashOut = () => {
  const splash = splashElement();
  if (!splash || splash.style.display === "none") return;
  const elapsed = performance.now() - (window.__ouSplashStart ?? 0);
  const quiet = splash.dataset.quiet !== undefined;
  if (quiet && elapsed < SLOW_LOAD_MS) {
    clearTimeout(window.__ouSplashReveal);
    hide(splash);
    return;
  }
  window.setTimeout(() => playOutro(splash, appElement()), quiet ? 0 : Math.max(0, INTRO_MS - elapsed));
};

export const splashClose = () =>
  new Promise((resolve) => {
    const splash = splashElement();
    const app = appElement();
    if (!splash) return resolve();
    const { mark, word } = parts(splash);
    delete splash.dataset.quiet;
    splash.style.display = "";
    splash.style.visibility = "";
    if (prefersStillness()) {
      gsap.set(splash, { opacity: 1 });
      return resolve();
    }
    gsap
      .timeline({ onComplete: resolve })
      .to(app, { scale: 0.985, opacity: 0, duration: 0.24, ease: "power2.in" }, 0)
      .fromTo(splash, { opacity: 0 }, { opacity: 1, duration: 0.22 }, 0.06)
      .fromTo(mark, { scale: 16, transformOrigin: GROW_ORIGIN }, { scale: 1, duration: 0.55, ease: "expo.out" }, 0.06)
      .fromTo(word, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3, ease: "power2.out" }, 0.4);
  });
