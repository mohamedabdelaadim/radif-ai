/* Text scramble: letters cycle through random characters, then lock in. Original code, no dependencies.
   fxScramble("h2", { duration: 1100, chars: "ABC…", trigger: "view" | "hover" })
   For plain-text elements only. Screen readers get the real text. Arabic fades in whole (letters must stay joined).
   Reduced motion or no JS: the text as written. */
function fxScramble(targets, opts) {
  const o = Object.assign({ duration: 1100, chars: "ABCDEFGHJKLMNPRSTUVWXYZ0123456789", trigger: "view" }, opts);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const el of typeof targets === "string" ? document.querySelectorAll(targets) : targets) {
    const text = el.textContent, arabic = /[؀-ۿ]/.test(text);
    let busy = false;
    const run = () => {
      if (busy) return;
      busy = true;
      if (arabic) {
        el.animate([{ opacity: 0, filter: "blur(8px)" }, { opacity: 1, filter: "blur(0)" }], { duration: o.duration, easing: "ease-out" }).onfinish = () => (busy = false);
        return;
      }
      el.style.minHeight = el.offsetHeight + "px";
      el.setAttribute("aria-label", text);
      let t0 = null, last = 0;
      const frame = (t) => {
        t0 ??= t;
        const p = Math.min(1, (t - t0) / o.duration);
        if (t - last > 45 || p === 1) {
          last = t;
          const locked = Math.floor(p * text.length);
          el.textContent = [...text].map((ch, i) => (i < locked || /\s|[.,:;'!?&-]/.test(ch) ? ch : o.chars[(Math.random() * o.chars.length) | 0])).join("");
        }
        if (p < 1) requestAnimationFrame(frame);
        else { el.textContent = text; el.style.minHeight = ""; busy = false; }
      };
      requestAnimationFrame(frame);
    };
    if (o.trigger === "hover") { el.addEventListener("pointerenter", run); el.addEventListener("click", run); }
    else new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); run(); } }, { threshold: 0.6 }).observe(el);
  }
}

export default fxScramble;
