import "@fontsource/instrument-sans/latin-400.css";
import "@fontsource/instrument-sans/latin-600.css";
import "@fontsource/instrument-sans/latin-700.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/readex-pro/arabic-400.css";
import "@fontsource/readex-pro/arabic-600.css";
import "./base.css";
import "./style.css";
import { boot, gsap, reduced, lang, onLang } from "./core.js";
import fxScramble from "./fx/scramble.js";

boot();

const $ = (s) => document.querySelector(s), $$ = (s) => document.querySelectorAll(s);
const T = {
  en: {
    ask: ["Hi, do you have the linen abaya in size 38?", "I ordered on Sunday. When will it arrive?", "The colour is not what I expected. Can I swap it?"],
    draft: [
      ["Hi Noura, yes, size 38 is in stock in sand and black. Shall I hold one for you until tonight?", "Yes Noura, we have 38 in sand and black. Which one should I keep aside?"],
      ["Hi Fahad, your parcel left this morning and should reach you tomorrow between 2 and 6.", "Fahad, it is on the way. Expect it tomorrow afternoon; the driver will call first."],
      ["Of course, Layan. I have asked Sara from our team to arrange the swap with you today.", "No problem, Layan. A teammate will message you shortly to set up the exchange."],
    ],
    tone: ["Hi Mariam! Your order is packed and leaves today. Enjoy it!", "Dear Mariam, your order has been prepared and will be dispatched today.", "Mariam, your order ships today."],
    sent: "Sent (demo)",
  },
  ar: {
    ask: ["السلام عليكم، عندكم العباية الكتان مقاس ٣٨؟", "طلبت يوم الأحد، متى يوصل؟", "اللون غير اللي توقعته، أقدر أبدله؟"],
    draft: [
      ["هلا نورة، إيه متوفر مقاس ٣٨ بالرملي والأسود. أحجز لك وحدة لين الليلة؟", "أكيد يا نورة، عندنا ٣٨ رملي وأسود. أي لون أحط لك على جنب؟"],
      ["هلا فهد، طلبك طلع اليوم الصبح ويوصلك باكر بين ٢ و٦.", "فهد، الطلب في الطريق. يوصلك باكر العصر والمندوب بيتصل قبلها."],
      ["أكيد يا ليان. طلبت من سارة في الفريق ترتب معك الاستبدال اليوم.", "ولا يهمك يا ليان، زميلتنا بتراسلك الحين لترتيب التبديل."],
    ],
    tone: ["هلا مريم! طلبك جاهز ويطلع اليوم، بالعافية عليك.", "عزيزتنا مريم، تم تجهيز طلبكم وسيُشحن اليوم.", "مريم، طلبك يُشحن اليوم."],
    sent: "تم الإرسال (تجريبي)",
  },
};

let thread = 0, variant = 0, tone = 0, timer;
function type() {
  const t = T[lang()], out = $(".msg.out"), text = t.draft[thread][variant];
  clearInterval(timer);
  $(".msg.in").textContent = t.ask[thread];
  $(".sent").textContent = "";
  $("[data-send]").disabled = false;
  $(".app").classList.remove("done");
  if (reduced) return (out.textContent = text);
  // Screen readers get the finished sentence once, not every letter.
  out.setAttribute("aria-label", text);
  const words = text.split(" ");
  let n = 0;
  out.textContent = "";
  timer = setInterval(() => {
    out.textContent = words.slice(0, ++n).join(" ");
    if (n >= words.length) clearInterval(timer);
  }, 55);
}
const press = (list, on) => list.forEach((b) => b.setAttribute("aria-pressed", b === on));
$$("[data-thread]").forEach((b) => b.addEventListener("click", () => { thread = +b.dataset.thread; variant = 0; press($$("[data-thread]"), b); type(); }));
$("[data-again]").addEventListener("click", () => { variant = 1 - variant; type(); });
$("[data-send]").addEventListener("click", (e) => { e.currentTarget.disabled = true; $(".sent").textContent = T[lang()].sent; $(".app").classList.add("done"); });

const showTone = () => ($("#tone-out").textContent = T[lang()].tone[tone]);
$$("[data-tone]").forEach((b) => b.addEventListener("click", () => { tone = +b.dataset.tone; press($$("[data-tone]"), b); showTone(); }));
$$("[data-bill]").forEach((b) => b.addEventListener("click", () => {
  press($$("[data-bill]"), b);
  $$(".cost b").forEach((el) => (el.textContent = el.dataset[b.dataset.bill]));
}));

type(); showTone();
document.fonts.ready.then(() => fxScramble("[data-scramble]", { duration: 1300 }));
onLang(() => { type(); showTone(); });

if (!reduced) {
  gsap.from(".hero > p, .hero .actions", { opacity: 0, y: 16, duration: 0.8, delay: 0.35, stagger: 0.1, ease: "power3.out" });
  gsap.from(".app", { y: 80, rotateX: 14, transformPerspective: 1200, transformOrigin: "50% 0", duration: 1.4, delay: 0.25, ease: "expo.out" });
}
// The routing pulses run for five seconds when the diagram comes into view, then rest.
const flow = $(".flow svg");
let rest;
flow.pauseAnimations();
if (!reduced) {
  const run = () => { flow.unpauseAnimations(); clearTimeout(rest); rest = setTimeout(() => flow.pauseAnimations(), 5200); };
  new IntersectionObserver((e) => e[0].isIntersecting && run(), { threshold: 0.5 }).observe(flow);
  flow.addEventListener("pointerenter", run);
}
