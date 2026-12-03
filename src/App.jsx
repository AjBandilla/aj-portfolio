import { useEffect, useState } from "react";
import "./extras.css";
import {
  profile,
  stats,
  about,
  services,
  process,
  projectTypes,
  skills,
  experience,
  projects,
  education,
  whyMe,
} from "./data.js";

const NAV = [
  ["work", "Work"],
  ["services", "Services"],
  ["experience", "Experience"],
  ["stack", "Stack"],
  ["about", "About"],
  ["contact", "Contact"],
];

const SECTION_IDS = ["hero", ...NAV.map(([id]) => id)];

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [ids]);
  return active;
}

function useReveal() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const els = document.querySelectorAll(".reveal");
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}

// Live Philippine time, shown in the header like a shift clock.
function useManilaTime() {
  const fmt = () =>
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Manila",
    }).format(new Date());
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const t = setInterval(() => setTime(fmt()), 15000);
    return () => clearInterval(t);
  }, []);
  return time;
}

// Counts this visit (once per browser session) and loads the live counters.
// Visits are always counted in the background, even while the panel is hidden.
function useLiveStats() {
  const [live, setLive] = useState({ ready: false });
  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("aj-visit") === "1";
    } catch {
      /* storage blocked: treat as a new visit */
    }
    fetch("/api/stats", { method: seen ? "GET" : "POST" })
      .then((r) => r.json())
      .then((d) => {
        if (!d.ready) return;
        setLive(d);
        try {
          sessionStorage.setItem("aj-visit", "1");
        } catch {
          /* ignore */
        }
      })
      .catch(() => {});
  }, []);
  return live;
}

// The counter panel is HIDDEN by default for visitors.
// Open /?stats=1 once to show it in this browser session; /?stats=0 hides it again.
function useShowStats() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get("stats");
      if (q === "1") sessionStorage.setItem("aj-stats", "1");
      if (q === "0") sessionStorage.removeItem("aj-stats");
      setShow(sessionStorage.getItem("aj-stats") === "1");
    } catch {
      /* storage blocked: stay hidden */
    }
  }, []);
  return show;
}

// ---------------------------------------------------------------
// Hand-drawn doodles. Original SVG line art drawn for this site.
// Purely decorative, so they are hidden from screen readers.
// ---------------------------------------------------------------
const rad = (d) => (d * Math.PI) / 180;
const arc = (cx, cy, r, a0, a1) => {
  const p = (a) =>
    `${(cx + r * Math.cos(rad(a))).toFixed(1)} ${(cy + r * Math.sin(rad(a))).toFixed(1)}`;
  return `M${p(a0)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`;
};
const PRINT_RINGS = [
  [10, 188, 352],
  [18, 184, 356],
  [26, 180, 360],
  [34, 178, 362],
  [42, 182, 358],
];
const PRINT_LOOPS = [
  [7, 20, 160],
  [15, 14, 166],
  [23, 8, 172],
  [31, 4, 176],
];
const GEAR = (() => {
  const n = 8;
  const pts = [];
  for (let k = 0; k < n; k++) {
    const a = (k * 2 * Math.PI) / n;
    const w = Math.sin(k * 12.9898) * 1.4;
    [
      [26, -0.3],
      [35 + w, -0.17],
      [35 + w, 0.17],
      [26, 0.3],
    ].forEach(([r, o]) =>
      pts.push(
        `${(50 + r * Math.cos(a + o)).toFixed(1)} ${(50 + r * Math.sin(a + o)).toFixed(1)}`,
      ),
    );
  }
  return `M${pts.join(" L")} Z`;
})();

function Doodle({ name, className = "" }) {
  const svg = (children, view = "0 0 100 100", extra = "") => (
    <svg
      className={`doodle ${extra} ${className}`}
      viewBox={view}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
  switch (name) {
    case "fingerprint":
      return svg(
        <>
          {PRINT_RINGS.map(([r, a, b]) => (
            <path key={`t${r}`} d={arc(50, 54, r, a, b)} />
          ))}
          {PRINT_LOOPS.map(([r, a, b]) => (
            <path key={`l${r}`} d={arc(50, 54, r, a, b)} />
          ))}
          <path d="M50 44 V64" strokeDasharray="2 5" />
        </>,
      );
    case "gear":
      return svg(
        <>
          <path d={GEAR} className="fill-h" />
          <circle cx="50" cy="50" r="11" className="fill-c" />
          <path d="M44 50 L48.5 54.5 L57 45.5" />
        </>,
        "0 0 100 100",
        "d-spin",
      );
    case "pencil":
      return svg(
        <>
          <path d="M18 82 L28 56 L72 12 L88 28 L44 72 Z" className="fill-h" />
          <path d="M18 82 L28 56 L44 72 Z" className="fill-c" />
          <path d="M64 20 L80 36" />
          <path d="M26 62 L38 74" />
          <path d="M52 88 C62 80 70 92 82 84 C88 80 92 84 94 82" />
        </>,
      );
    case "clock":
      return svg(
        <>
          <circle cx="50" cy="52" r="34" className="fill-c" />
          <path d="M50 52 V30" />
          <path d="M50 52 L66 60" />
          <path d="M50 22 V26 M80 52 H76 M50 82 V78 M20 52 H24" />
          <path d="M30 14 C22 14 16 20 16 28" className="fill-o" />
          <path d="M70 14 C78 14 84 20 84 28" />
        </>,
        "0 0 100 100",
        "d-bob",
      );
    case "code":
      return svg(
        <>
          <rect x="8" y="22" width="84" height="58" rx="6" className="fill-c" />
          <path d="M8 38 H92" />
          <circle cx="18" cy="30" r="2" className="fill-o" />
          <circle cx="27" cy="30" r="2" className="fill-h" />
          <path d="M34 52 L22 60 L34 68" />
          <path d="M66 52 L78 60 L66 68" />
          <path d="M55 48 L45 72" />
        </>,
      );
    case "coffee":
      return svg(
        <>
          <path
            d="M22 42 H68 V62 C68 76 58 86 45 86 C32 86 22 76 22 62 Z"
            className="fill-h"
          />
          <path d="M68 48 C86 46 86 68 66 68" />
          <path d="M34 32 C28 24 40 20 34 10" />
          <path d="M52 32 C46 24 58 20 52 10" />
          <path d="M32 58 C36 64 44 66 50 64" />
        </>,
        "0 0 100 100",
        "d-bob",
      );
    case "plane":
      return svg(
        <>
          <path d="M12 46 L90 14 L66 86 L46 60 Z" className="fill-c" />
          <path d="M46 60 L90 14" />
          <path d="M46 60 L44 82 L56 70" className="fill-o" />
          <path
            d="M8 82 C16 72 24 88 32 76 C36 70 40 74 42 72"
            strokeDasharray="1 6"
          />
        </>,
        "0 0 100 100",
        "d-bob",
      );
    case "spark":
      return svg(
        <path
          d="M50 8 L57 42 L92 50 L57 58 L50 92 L43 58 L8 50 L43 42 Z"
          className="fill-h"
        />,
      );
    default:
      return null;
  }
}

function Header() {
  const active = useActiveSection(SECTION_IDS);
  const time = useManilaTime();
  const [open, setOpen] = useState(false);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="header">
      <div className="container header-inner">
        <a href="#hero" className="brand">
          <span className="brand-mark">AJ</span>
          <span className="brand-name">Ariel John Bandilla</span>
        </a>
        <button
          className="menu-btn"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
        <nav className={`nav ${open ? "open" : ""}`}>
          {NAV.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={active === id ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="clock mono" title="Local time in the Philippines">
          <span className="led" /> PH {time}
        </div>
      </div>
    </header>
  );
}

function SocialLinks() {
  const links = [
    profile.github && ["GitHub", profile.github],
    profile.linkedin && ["LinkedIn", profile.linkedin],
  ].filter(Boolean);
  if (links.length === 0) return null;
  return (
    <div className="social">
      {links.map(([label, href]) => (
        <a key={label} href={href} target="_blank" rel="noreferrer">
          {label} ↗
        </a>
      ))}
    </div>
  );
}

// Three real data flows from the projects. Dots travel along each link.
const LANES = [
  {
    nodes: [
      ["Scanners", "SecuGen · ZKTeco"],
      ["Attendance", "Real-time"],
      ["Finance", "Payroll reports"],
    ],
  },
  {
    nodes: [
      ["Recruitment", "300+ apps/day"],
      ["HRIS", "Master list"],
      ["Head office", "Auto reports"],
    ],
  },
  {
    nodes: [
      ["Staff", "Supply requests"],
      ["Inventory", "Stock + consigned"],
      ["Clients", "Auto reports"],
    ],
  },
];

const NODE_W = 140;
const NODE_H = 60;
const GAP = 50;
const LANE_STEP = 100;

function SystemMap() {
  return (
    <div className="map-card" aria-label="Diagram of how my systems connect">
      <div className="map-bar mono">
        <span>
          <span className="led" /> system-map
        </span>
        <span>3 flows · live</span>
      </div>
      <svg viewBox="0 0 520 280" role="img" aria-hidden="true">
        {LANES.map((lane, li) => {
          const y = 8 + li * LANE_STEP;
          return (
            <g key={li}>
              {lane.nodes.map(([title, sub], ni) => {
                const x = ni * (NODE_W + GAP);
                return (
                  <g key={title}>
                    <rect
                      className="node"
                      x={x}
                      y={y}
                      width={NODE_W}
                      height={NODE_H}
                      rx="4"
                    />
                    <text className="node-t" x={x + 12} y={y + 26}>
                      {title}
                    </text>
                    <text className="node-s" x={x + 12} y={y + 45}>
                      {sub}
                    </text>
                    {ni < lane.nodes.length - 1 && (
                      <g>
                        <line
                          className="link"
                          x1={x + NODE_W}
                          y1={y + NODE_H / 2}
                          x2={x + NODE_W + GAP}
                          y2={y + NODE_H / 2}
                        />
                        <circle
                          className="dot-move"
                          cx={x + NODE_W}
                          cy={y + NODE_H / 2}
                          r="4"
                          style={{ animationDelay: `${(li + ni) * 0.45}s` }}
                        />
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Hero() {
  return (
    <section id="hero" className="hero">
      <div className="container hero-grid">
        <div>
          <p className="status mono">
            <span className="led" /> Open to full-time roles · Freelance
            projects welcome
          </p>
          <h1>
            I build the software that keeps a{" "}
            <span className="mark">business</span> running.
          </h1>
          <p className="lead">{profile.tagline}</p>
          <div className="cta">
            <a className="btn primary" href="#contact">
              Hire me
            </a>
            <a className="btn ghost" href="#work">
              See the systems
            </a>
            {profile.resume && (
              <a
                className="btn ghost"
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
              >
                Resume
              </a>
            )}
          </div>
          <SocialLinks />
        </div>
        <div className="map-wrap">
          <SystemMap />
          <span className="sticker" aria-hidden="true">
            <Doodle name="fingerprint" />
          </span>
          <Doodle name="spark" className="spark spark-a" />
          <Doodle name="spark" className="spark spark-b" />
        </div>
      </div>
      <div className="container stats">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <strong>{s.value}</strong>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Section({ id, label, title, hidden, doodle, children }) {
  return (
    <section id={id} className="section" hidden={hidden}>
      <div className="container reveal">
        {doodle && <Doodle name={doodle} className="section-doodle" />}
        <p className="kicker mono">{label}</p>
        <h2 className="section-title">{title}</h2>
        {children}
      </div>
    </section>
  );
}

function Work() {
  return (
    <Section
      id="work"
      label="01 / work orders"
      title="Systems I've shipped"
      doodle="gear"
    >
      <div className="projects-grid">
        {projects.map((p, i) => (
          <article
            className={`card project ${i === 0 ? "feature" : ""}`}
            key={p.id}
          >
            <div className="wo-head mono">
              <span>{p.id}</span>
              <span className="pill">
                <span className="led" /> In production
                {p.year ? ` · ${p.year}` : ""}
              </span>
            </div>
            <h3>{p.name}</h3>
            <p className="hook">{p.hook}</p>
            <p className="muted">{p.desc}</p>
            {p.shot && (
              <img
                className="shot"
                src={p.shot}
                alt={`${p.name} screenshot`}
                loading="lazy"
              />
            )}
            {p.case && (
              <dl className="case">
                <div>
                  <dt className="mono">Goal</dt>
                  <dd>{p.case.goal}</dd>
                </div>
                <div>
                  <dt className="mono">Built</dt>
                  <dd>{p.case.built}</dd>
                </div>
                <div>
                  <dt className="mono">Outcome</dt>
                  <dd>{p.case.outcome}</dd>
                </div>
              </dl>
            )}
            <ul className="bullets">
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            {p.link && (
              <a
                className="project-link mono"
                href={p.link}
                target="_blank"
                rel="noreferrer"
              >
                Visit {new URL(p.link).hostname} ↗
              </a>
            )}
            <div className="chips">
              {p.stack.map((s) => (
                <span className="chip" key={s}>
                  {s}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Services() {
  return (
    <Section
      id="services"
      doodle="pencil"
      label="02 / for clients"
      title="What I can build for your business"
    >
      <div className="services-grid">
        {services.map((s) => (
          <div className="card service" key={s.code}>
            <span className="code mono">{s.code}</span>
            <h3>{s.title}</h3>
            <p className="muted">{s.text}</p>
            <ul className="bullets">
              {s.examples.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <ol className="process">
        {process.map(([step, text], i) => (
          <li key={step}>
            <span className="mono">0{i + 1}</span>
            <strong>{step}</strong>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

function Experience() {
  return (
    <Section
      id="experience"
      label="03 / log"
      title="Where I've worked"
      doodle="clock"
    >
      <div className="timeline">
        {experience.map((job) => (
          <article className="job card" key={job.company}>
            <div className="job-head">
              <div>
                <h3>{job.role}</h3>
                <p className="muted">
                  {job.company} · {job.place}
                </p>
              </div>
              <span className="period mono">{job.period}</span>
            </div>
            <ul className="bullets">
              {job.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  );
}

function Stack() {
  return (
    <Section
      id="stack"
      label="04 / toolbox"
      title="Tools I work with"
      doodle="code"
    >
      <div className="skills-grid">
        {skills.map((g) => (
          <div className="card" key={g.group}>
            <h3>{g.group}</h3>
            <div className="chips">
              {g.items.map((i) => (
                <span className="chip" key={i}>
                  {i}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function About() {
  return (
    <Section
      id="about"
      label="05 / about"
      title="Who's behind the systems"
      doodle="coffee"
    >
      <div className="about-grid">
        <div className="prose">
          {about.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="muted small mono">Based in {profile.location}</p>
        </div>
        <div className="stack-col">
          <div className="card">
            <div className="job-head">
              <div>
                <h3>{education.degree}</h3>
                <p className="muted">
                  {education.school} · {education.place}
                </p>
              </div>
              <span className="period mono">{education.year}</span>
            </div>
            <p className="gwa">
              GWA <strong>{education.gwa}</strong>{" "}
              <span className="muted small">{education.gwaNote}</span>
            </p>
          </div>
          <div className="card">
            <h3>Why work with me</h3>
            <ul className="bullets">
              {whyMe.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}

// Floating side panel on the right edge. Only rendered when useShowStats() is true
// (visit /?stats=1). Starts collapsed as a slim tab; click to expand.
function FloatingStats({ live }) {
  const [open, setOpen] = useState(false);
  if (!live.ready) return null;

  const rows = [
    ["Visits", live.visits],
    ["Messages", live.projects],
    ["Job offers", live.jobs],
  ];

  if (!open) {
    return (
      <button
        type="button"
        className="float-tab mono"
        onClick={() => setOpen(true)}
        aria-label="Show live counters"
      >
        <span className="led" />
        <strong>{(live.visits ?? 0).toLocaleString()}</strong>
        <span className="float-tab-label">visits</span>
      </button>
    );
  }

  return (
    <aside className="float-stats" aria-label="Live site counters">
      <div className="float-head mono">
        <span>
          <span className="led" /> live
        </span>
        <button
          type="button"
          className="float-close"
          onClick={() => setOpen(false)}
          aria-label="Hide live counters"
        >
          ×
        </button>
      </div>
      <ul className="float-rows">
        {rows.map(([label, value]) => (
          <li key={label}>
            <strong>{(value ?? 0).toLocaleString()}</strong>
            <span className="mono">{label}</span>
          </li>
        ))}
      </ul>
      <p className="float-note mono">Updates automatically</p>
    </aside>
  );
}

const EMPTY_FORM = { name: "", email: "", message: "", company: "" };

// Sends the message to /api/contact (a Vercel serverless function).
// "company" is a hidden honeypot field: real people never fill it in.
function Contact() {
  const [type, setType] = useState(projectTypes[0]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, type }),
      });
      if (!res.ok) throw new Error("Request failed");
      setStatus("sent");
      setForm(EMPTY_FORM);
    } catch {
      setStatus("error");
    }
  }

  // Arrow keys move between the project types, like a real radio group.
  function onTypeKey(e) {
    const i = projectTypes.indexOf(type);
    let next = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      next = (i + 1) % projectTypes.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = (i - 1 + projectTypes.length) % projectTypes.length;
    else return;
    e.preventDefault();
    setType(projectTypes[next]);
    e.currentTarget.querySelectorAll("button")[next]?.focus();
  }

  return (
    <section id="contact" className="section contact">
      <div className="container reveal">
        <Doodle name="plane" className="section-doodle" />
        <p className="kicker mono">06 / contact · open a work order</p>
        <h2 className="section-title">Let's work together</h2>
        <p className="lead">
          Hiring, or have something that needs building? Tell me what it is and
          I'll reply with questions or a quote.
        </p>
        <form className="order card" onSubmit={onSubmit}>
          <p className="mono label">1 · What's this about?</p>
          <div
            className="types"
            role="radiogroup"
            aria-label="Project type"
            onKeyDown={onTypeKey}
          >
            {projectTypes.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={type === t}
                tabIndex={type === t ? 0 : -1}
                className={`type ${type === t ? "on" : ""}`}
                onClick={() => setType(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <p className="mono label">2 · Who are you?</p>
          <div className="fields">
            <input
              type="text"
              name="name"
              placeholder="Your name"
              autoComplete="name"
              required
              maxLength={100}
              value={form.name}
              onChange={set("name")}
              aria-label="Your name"
            />
            <input
              type="email"
              name="email"
              placeholder="Your email"
              autoComplete="email"
              required
              maxLength={200}
              value={form.email}
              onChange={set("email")}
              aria-label="Your email"
            />
          </div>

          <p className="mono label">3 · What should it do?</p>
          <textarea
            name="message"
            rows={5}
            required
            minLength={10}
            maxLength={3000}
            value={form.message}
            onChange={set("message")}
            aria-label="Your message"
            placeholder="e.g. We're hiring a Laravel and React developer, or we track attendance on paper and want fingerprint scanners connected to payroll."
          />

          <input
            className="hp"
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={form.company}
            onChange={set("company")}
          />

          <button
            className="btn primary"
            type="submit"
            disabled={status === "sending"}
          >
            {status === "sending" ? "Sending…" : "Send message →"}
          </button>

          <div aria-live="polite">
            {status === "sent" && (
              <p className="notice ok" role="status">
                Message sent. I'll reply to your email soon.
              </p>
            )}
            {status === "error" && (
              <p className="notice err" role="alert">
                Something went wrong sending that. Please email{" "}
                <a className="ul" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>{" "}
                instead.
              </p>
            )}
          </div>

          <p className="muted small">
            Prefer email or a call?{" "}
            <a className="ul" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>{" "}
            ·{" "}
            <a className="ul" href={`tel:${profile.phoneHref}`}>
              {profile.phone}
            </a>
          </p>
        </form>
        <SocialLinks />
      </div>
    </section>
  );
}

export default function App() {
  useReveal();
  const live = useLiveStats();
  const showStats = useShowStats();
  return (
    <>
      <Header />
      {showStats && <FloatingStats live={live} />}
      <main>
        <Hero />
        <div className="hazard" aria-hidden="true" />
        <Work />
        <Services />
        <Experience />
        <Stack />
        <About />
        <Contact />
      </main>
      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} {profile.name} · Built with React
        </div>
      </footer>
    </>
  );
}
