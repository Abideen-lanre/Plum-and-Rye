"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import Art from "./Art";

// Bakery WhatsApp number: international format, no plus or leading zero (e.g. "2348031234567").
// While empty, the page shows the message instead of opening WhatsApp.
const WA_NUMBER = "";
const OPEN = 9, CLOSE = 20; // 9am to 8pm, every day

const MENU = {
  "Pastries": [["Butter croissant", 1800, "Flaky, baked each morning", "#d98f5a"], ["Cinnamon roll", 2200, "Warm, with cream-cheese glaze", "#a8553b"], ["Meat pie", 1500, "Beef, potato and pepper", "#c9a15a"], ["Almond twist", 2000, "Toasted almonds, sugar crust", "#b9794a"]],
  "Coffee and drinks": [["Latte", 2800, "Double shot, steamed milk", "#7b4a2d"], ["Cold brew", 3200, "Steeped 16 hours", "#4b2e22"], ["Iced zobo", 1800, "Hibiscus, ginger, pineapple", "#a3223f"], ["Masala tea", 2000, "Spiced, with milk", "#9a6b3b"]],
  "Slices": [["Carrot cake slice", 3500, "Cream cheese frosting", "#d08a3c"], ["Red velvet slice", 3800, "Vanilla buttercream", "#a0183a"], ["Lemon drizzle slice", 3200, "Bright and moist", "#d9c04a"]],
};
const EMO = { "Butter croissant": "🥐", "Cinnamon roll": "🍥", "Meat pie": "🥧", "Almond twist": "🥨", "Latte": "☕", "Cold brew": "🧊", "Iced zobo": "🍹", "Masala tea": "🫖", "Carrot cake slice": "🥕", "Red velvet slice": "🍰", "Lemon drizzle slice": "🍋" };
const TILES = [["Croissants", "🥐", "#b5174b"], ["Cake counter", "🎂", "#4a2750"], ["Morning coffee", "☕", "#d98f5a"], ["Pistachio tarts", "🥧", "#6b8f5a"], ["Cinnamon rolls", "🍥", "#a8553b"], ["Slice of the day", "🍰", "#7b4a2d"]];
const DAYS = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
const SLOTS = ["As soon as possible"];
for (let h = OPEN; h < CLOSE; h++) for (const m of ["00", "30"]) SLOTS.push(`Today at ${h % 12 || 12}:${m}${h < 12 ? "am" : "pm"}`);

const fmt = (n) => "₦" + n.toLocaleString("en-NG");
const price = (n) => Object.values(MENU).flat().find((i) => i[0] === n)?.[1] ?? 0;

// Fades and lifts its children in when they scroll into view
const Reveal = ({ children, delay = 0, ...rest }) => (
  <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1], delay }} {...rest}>{children}</motion.div>
);

// Open or closed, using Abuja time (set after mount to avoid a hydration mismatch)
function useOpenStatus() {
  const [s, setS] = useState(null);
  useEffect(() => {
    const tick = () => {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "numeric", minute: "numeric", weekday: "short", hour12: false }).formatToParts(new Date());
      const o = Object.fromEntries(parts.map((p) => [p.type, p.value]));
      const mins = (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10);
      setS({ open: mins >= OPEN * 60 && mins < CLOSE * 60, day: o.weekday });
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);
  return s;
}

function toggleTheme(e) {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  const flip = () => { root.dataset.theme = dark ? "light" : "dark"; };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return flip();
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(flip).ready.then(() =>
    root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }));
}

export default function Home() {
  const status = useOpenStatus();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 20 });
  const [tab, setTab] = useState(Object.keys(MENU)[0]);
  const [cart, setCart] = useState({});
  const [who, setWho] = useState("");
  const [slot, setSlot] = useState(SLOTS[0]);
  const [orderMsg, setOrderMsg] = useState("");
  const [cake, setCake] = useState({ size: "Small (serves 8–10)", flavor: "Vanilla", date: "", note: "" });
  const [cakeMsg, setCakeMsg] = useState("");

  const lines = Object.entries(cart).filter(([, q]) => q > 0);
  const total = lines.reduce((sum, [n, q]) => sum + q * price(n), 0);
  const change = (n, d) => { setOrderMsg(""); setCart((c) => ({ ...c, [n]: Math.max(0, (c[n] || 0) + d) })); };

  // Opens WhatsApp when a number is set, otherwise shows the message so you can see it working
  const handOff = (text, show) => {
    if (WA_NUMBER) window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    else show("Demo mode: on the live site this opens WhatsApp with this message.\n\n" + text);
  };
  const sendOrder = () => {
    if (!lines.length) return setOrderMsg("Add at least one item first.");
    handOff(`Hi Plum & Rye, I’d like to order:\n${lines.map(([n, q]) => `• ${q} × ${n}`).join("\n")}\nTotal (estimate): ${fmt(total)}\nPickup: ${slot}\nName: ${who.trim() || "(not given)"}`, setOrderMsg);
  };
  const sendCake = (e) => {
    e.preventDefault();
    handOff(`Hi Plum & Rye, I’d like a cake quote:\nSize: ${cake.size}\nFlavour: ${cake.flavor}\nDate needed: ${cake.date || "(not given)"}\nMessage or design: ${cake.note.trim() || "(none)"}`, setCakeMsg);
  };
  const setC = (k) => (e) => setCake({ ...cake, [k]: e.target.value });
  const Preview = ({ text }) => (
    <AnimatePresence>
      {text && (
        <motion.div className="preview" role="status" style={{ display: "block" }} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{text}</motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <motion.div className="progress" style={{ scaleX: progress }} />
      <header>
        <div className="wrap bar">
          <a className="logo" href="#top">Plum &amp; Rye</a>
          <nav aria-label="Main"><a href="#order">Menu</a><a href="#cakes">Cakes</a><a href="#gallery">Gallery</a><a href="#visit">Visit</a></nav>
          <span className={"pill" + (status && !status.open ? " closed" : "")} aria-live="polite">
            <span className="dot" />{status ? (status.open ? "Open now · until 8pm" : "Closed · opens 9am") : "Checking hours…"}
          </span>
          <button className="ghost theme" onClick={toggleTheme} aria-label="Switch colour theme">◐</button>
        </div>
      </header>

      <main id="top">
        <div className="wrap hero">
          <div>
            <h1><span>Baked at dawn.</span><span>Boxed by noon.</span></h1>
            <p className="lede">Pastries, coffee and celebration cakes from our oven to your table. Build your order below and send it straight to us on WhatsApp.</p>
            <div className="row">
              <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} className="btn" href="#order">Build your order</motion.a>
              <motion.a whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }} className="btn ghost" style={{ background: "transparent", color: "var(--ink)", border: "1px solid var(--line)" }} href="#cakes">Order a cake</motion.a>
            </div>
          </div>
          <Art />
        </div>
        <div className="marquee" aria-hidden="true">
          <div>{[0, 1].flatMap((k) => ["Butter croissants", "✦", "Cold brew", "✦", "Custom cakes", "✦", "Baked at dawn", "✦"].map((t, i) => <span key={k + "-" + i}>{t}</span>))}</div>
        </div>

        <section id="order"><div className="wrap">
          <Reveal>
            <h2>Menu and order</h2>
            <p className="sub">Pick what you want, choose a pickup time, and we’ll confirm the price and payment on WhatsApp.</p>
            <div className="tabs" role="tablist">
              {Object.keys(MENU).map((k) => <button key={k} className="tab" role="tab" aria-selected={k === tab} onClick={() => setTab(k)}>{k}</button>)}
            </div>
          </Reveal>
          <Reveal className="order">
            <AnimatePresence mode="wait">
              <motion.div key={tab} className="items" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
                {MENU[tab].map(([n, p, d, c]) => (
                  <div className="item" key={n}>
                    <div className="thumb" style={{ background: `linear-gradient(135deg,${c},#2b1b2e)` }}>{EMO[n] || "🍰"}</div>
                    <div>
                      <h3>{n}</h3><p>{d}</p>
                      <div className="qty">
                        <button className="ghost" onClick={() => change(n, -1)} aria-label={`Remove one ${n}`}>−</button>
                        <output>{cart[n] || 0}</output>
                        <button className="ghost" onClick={() => change(n, 1)} aria-label={`Add one ${n}`}>+</button>
                      </div>
                    </div>
                    <div className="price">{fmt(p)}</div>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
            <aside className="cart" aria-label="Your order">
              <h3>Your order</h3>
              <ul className="lines">
                <AnimatePresence initial={false}>
                  {lines.map(([n, q]) => (
                    <motion.li key={n} layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}>
                      <span>{q} × {n}</span><span>{fmt(q * price(n))}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
                {!lines.length && <li style={{ color: "var(--muted)" }}>Nothing yet. Add an item to start.</li>}
              </ul>
              <div className="total"><span>Estimated total</span>
                <motion.span key={total} style={{ display: "inline-block" }} initial={{ scale: 1.25 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 14 }}>{fmt(total)}</motion.span>
              </div>
              <label htmlFor="cname">Your name</label>
              <input id="cname" autoComplete="name" placeholder="e.g. Amina" value={who} onChange={(e) => setWho(e.target.value)} />
              <label htmlFor="ctime">Pickup time</label>
              <select id="ctime" value={slot} onChange={(e) => setSlot(e.target.value)}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select>
              <p style={{ margin: "14px 0 0" }}><motion.button whileTap={{ scale: 0.97 }} style={{ width: "100%" }} onClick={sendOrder}>Send on WhatsApp</motion.button></p>
              <Preview text={orderMsg} />
              <p className="note">Prices are estimates; we confirm the final amount on WhatsApp.</p>
            </aside>
          </Reveal>
        </div></section>

        <section id="cakes"><div className="wrap"><Reveal>
          <div className="cakes">
            <div>
              <h2>Custom cakes</h2>
              <p className="sub">Birthdays, weddings, naming ceremonies. Tell us what you have in mind and we’ll reply with a quote and a design.</p>
              <p className="sub" style={{ margin: 0 }}>Please order at least 3 days ahead.</p>
            </div>
            <form onSubmit={sendCake}>
              <label htmlFor="csize">Size</label>
              <select id="csize" value={cake.size} onChange={setC("size")}><option>Small (serves 8–10)</option><option>Medium (serves 15–20)</option><option>Large (serves 30+)</option></select>
              <label htmlFor="cflavor">Flavour</label>
              <select id="cflavor" value={cake.flavor} onChange={setC("flavor")}><option>Vanilla</option><option>Red velvet</option><option>Carrot</option><option>Chocolate</option></select>
              <label htmlFor="cdate">Date needed</label>
              <input type="date" id="cdate" value={cake.date} onChange={setC("date")} />
              <label htmlFor="cnote">Message or design idea</label>
              <textarea id="cnote" rows={3} placeholder="e.g. Happy 30th, Tola! Gold and white." value={cake.note} onChange={setC("note")} />
              <p style={{ margin: "14px 0 0" }}><motion.button whileTap={{ scale: 0.97 }} style={{ width: "100%" }} type="submit">Request a quote on WhatsApp</motion.button></p>
              <Preview text={cakeMsg} />
            </form>
          </div>
        </Reveal></div></section>

        <section id="gallery"><div className="wrap">
          <Reveal><h2>From the counter</h2><p className="sub">Placeholder colours. On the live site these are the bakery’s own photos.</p></Reveal>
          <div className="grid">
            {TILES.map(([label, emoji, c], i) => (
              <motion.div key={label} className="tile" data-e={emoji} style={{ background: `linear-gradient(150deg,${c},#2b1b2e)` }}
                initial={{ opacity: 0, y: 24, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: (i % 3) * 0.09 }}>{label}</motion.div>
            ))}
          </div>
        </div></section>

        <section id="visit"><div className="wrap"><Reveal>
          <h2>Visit us</h2>
          <div className="visit">
            <div>
              <p className="sub">12 Example Street, Wuse 2, Abuja (placeholder address)</p>
              <table className="hours"><tbody>
                {Object.entries(DAYS).map(([k, v]) => <tr key={k} className={status?.day === k ? "today" : ""}><td>{v}</td><td style={{ textAlign: "right" }}>9am – 8pm</td></tr>)}
              </tbody></table>
            </div>
            <div className="map">Map goes here.<br />Embed the real location on the live site.</div>
          </div>
        </Reveal></div></section>
      </main>
      <footer><div className="wrap">Concept project by Alabi.Dev. Plum &amp; Rye is a made-up business and all content is placeholder.</div></footer>
    </>
  );
}
