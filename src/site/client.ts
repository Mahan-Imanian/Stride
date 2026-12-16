import "../fonts.css";
import "../index.css";

const el = document.querySelector<HTMLElement>("[data-player]");

if (el) {
  const start = () => import("./Player").then((m) => m.mount(el));
  const idle = () =>
    "requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2000 }) : start();
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    idle();
  });
  io.observe(el);
}
