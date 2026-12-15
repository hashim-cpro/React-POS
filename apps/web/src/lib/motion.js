import { gsap } from "gsap";

export const prefersStillness = () => {
  const motion = document.documentElement.dataset.motion;
  return motion === "off" || (motion !== "on" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
};

export const setMotionSpeed = (speed) => gsap.globalTimeline.timeScale(Number(speed) || 1);

export { gsap };
