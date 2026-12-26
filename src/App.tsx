import { useEffect, useRef, useState } from "react";
import { content, featured, works, services, process, about, contact } from "./content";
import avatarHero from "./assets/avatar-hero.webp";
import forumImg from "./assets/projects/forum.webp";
import academyImg from "./assets/projects/academy.webp";
import lojaImg from "./assets/projects/loja.webp";
import tainaImg from "./assets/projects/taina.webp";

const projectImages: Record<string, string> = {
  forum: forumImg,
  academy: academyImg,
  loja: lojaImg,
  taina: tainaImg,
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

import kitImg from "./assets/works/kit.webp";
import sheetsImg from "./assets/works/sheets.webp";
import lillyImg from "./assets/works/lilly.webp";
import nullsyncImg from "./assets/works/nullsync.webp";
import mockupsImg from "./assets/works/mockups.webp";

const workImages: Record<string, string> = {
  kit: kitImg,
  sheets: sheetsImg,
  lilly: lillyImg,
  nullsync: nullsyncImg,
  mockups: mockupsImg,
};

function usePointer() {
  const [p, setP] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setP({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return p;
}

function AvatarHero({ px, py }: { px: number; py: number }) {
  return (
    <div
      className="avatar-wrap"
      style={{ transform: `translate(${px * 12}px, ${py * 5}px) rotate(${px * 0.7}deg)` }}
    >
      <img src={avatarHero} alt="Avatar 3D da NULLYSH segurando um celular" className="avatar-img" />
      <div className="phone-text" aria-hidden="true">
        {content.hero.phoneLines.map((line) => (
          <span key={line}>{line}</span>
        ))}
        <span className="phone-caret" />
      </div>
    </div>
  );
}


function FeaturedProjects() {
  const sectionRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(() => {
    const demo = new URLSearchParams(window.location.search).get("demo");
    return demo ? clamp01(parseFloat(demo)) : 0;
  });

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        setProgress(clamp01(-rect.top / Math.max(total, 1)));
      });
    };
    const demoParam = new URLSearchParams(window.location.search).get("demo");
    if (demoParam) {
      document.body.classList.add("demo");
      return;
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const p = progress;
  const zoom = clamp01(p / 0.45);
  const phoneScale = 0.58 + zoom * zoom * 2.1;
  const phoneOpacity = 1 - clamp01((p - 0.42) / 0.13);
  const headerOpacity = 1 - clamp01(p / 0.3);

  return (
    <section id="projetos" className="featured" ref={sectionRef}>
      <div className="featured-sticky">
        <div className="featured-header" style={{ opacity: headerOpacity }}>
          <span className="eyebrow">{featured.eyebrow}</span>
          <h2>
            {featured.title} <em>{featured.titleAccent}</em>
          </h2>
          <span className="scroll-hint">{featured.hint} ↓</span>
        </div>

        <div
          className="zoom-phone"
          style={{
            transform: `translate(-50%, -50%) scale(${phoneScale})`,
            opacity: phoneOpacity,
            pointerEvents: phoneOpacity > 0.05 ? "auto" : "none",
          }}
          aria-hidden="true"
        >
          <div className="zoom-screen">
            {featured.projects.map((project) => (
              <img key={project.key} src={projectImages[project.key]} alt="" />
            ))}
          </div>
        </div>

        <div className="project-grid">
          {featured.projects.map((project, i) => {
            const local = clamp01((p - (0.5 + i * 0.09)) / 0.13);
            return (
              <article
                key={project.key}
                className="project-card"
                style={{
                  opacity: local,
                  transform: `translateY(${(1 - local) * 80}px) rotate(${(1 - local) * (i % 2 ? 2.5 : -2.5)}deg)`,
                }}
              >
                <div className="project-media">
                  <img src={projectImages[project.key]} alt={project.title} />
                  <span className="project-index">{project.index}</span>
                  <span className="project-status">{project.status}</span>
                </div>
                <span className="project-tag">{project.tag}</span>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}


function MoreWorks() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const demoMode = new URLSearchParams(window.location.search).get("demo");
    if (demoMode === "works") document.body.classList.add("demo-works");
    if (demoMode === "services") document.body.classList.add("demo-services");
    if (new URLSearchParams(window.location.search).has("demo")) {
      grid.classList.add("in-view");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          grid.classList.add("in-view");
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(grid);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="mais-trabalhos" className="works">
      <div className="works-header">
        <div>
          <span className="eyebrow">{works.eyebrow}</span>
          <h2>
            {works.title} <em>{works.titleAccent}</em>
          </h2>
        </div>
        <span className="works-count">({String(works.items.length).padStart(2, "0")})</span>
      </div>
      <div className="works-grid" ref={gridRef}>
        {works.items.map((item, i) => (
          <article key={item.key} className="work-card" style={{ transitionDelay: `${i * 90}ms` }}>
            <div className={`work-media${workImages[item.key] ? "" : " work-media-text"}`}>
              {workImages[item.key] ? (
                <img src={workImages[item.key]} alt={item.title} loading="lazy" />
              ) : (
                <span className="work-bigword">
                  {item.title}
                  <em>para advogados</em>
                </span>
              )}
              <span className="work-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="work-meta">
              <h3>{item.title}</h3>
              <span className="project-tag">{item.tag}</span>
              <p>{item.note}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}


function Services() {
  const [open, setOpen] = useState(0);
  return (
    <section id="servicos" className="services">
      <div className="works-header">
        <div>
          <span className="eyebrow">{services.eyebrow}</span>
          <h2>
            {services.title} <em>{services.titleAccent}</em>
          </h2>
        </div>
        <span className="works-count">({String(services.items.length).padStart(2, "0")})</span>
      </div>
      <div className="service-list">
        {services.items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.title} className={`service-row${isOpen ? " open" : ""}`}>
              <button
                type="button"
                className="service-head"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
              >
                <span className="service-index">{String(i + 1).padStart(2, "0")}</span>
                <span className="service-title">{item.title}</span>
                <span className="service-toggle" aria-hidden="true">{isOpen ? "−" : "+"}</span>
              </button>
              <div className="service-body">
                <div className="service-inner">
                  <p>{item.description}</p>
                  <div className="service-tags">
                    {item.deliverables.map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>
                  <a className="service-cta" href="#contato">
                    {services.cta} ↗
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}


function Process() {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const demo = new URLSearchParams(window.location.search).get("demo");
    if (demo === "process") document.body.classList.add("demo-process");
    if (demo === "about") document.body.classList.add("demo-about");
    if (demo === "contact") document.body.classList.add("demo-contact");
    const steps = Array.from(list.querySelectorAll(".process-step"));
    if (demo) {
      steps.forEach((step) => step.classList.add("in-view"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="processo" className="process">
      <div className="process-side">
        <span className="eyebrow">{process.eyebrow}</span>
        <h2>
          {process.title} <em>{process.titleAccent}</em>
        </h2>
        <p>{process.intro}</p>
      </div>
      <ol className="process-list" ref={listRef}>
        {process.steps.map((step, i) => (
          <li key={step.title} className="process-step">
            <span className="process-number">{String(i + 1).padStart(2, "0")}</span>
            <div className="process-text">
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <span className="process-meta">{step.meta}</span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}


function About() {
  return (
    <section id="sobre" className="about">
      <div className="works-header">
        <div>
          <span className="eyebrow">{about.eyebrow}</span>
          <h2>
            {about.title} <em>{about.titleAccent}</em>
          </h2>
        </div>
      </div>
      <div className="about-grid">
        <figure className="about-portrait">
          <img src={avatarHero} alt="Avatar 3D da NULLYSH segurando um celular" loading="lazy" />
          <figcaption>
            <span>nullysh®</span>
            <span>Academy · Forum · Loja · TAINÁ</span>
          </figcaption>
        </figure>
        <div className="about-text">
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
          ))}
          <div className="about-ecosystem">
            {about.ecosystem.map((name) => (
              <span key={name}>{name}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="about-stats">
        {about.stats.map((stat) => (
          <div key={stat.label} className="about-stat">
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}


function Contact() {
  return (
    <section id="contato" className="contact">
      <span className="eyebrow">{contact.eyebrow}</span>
      <h2>
        {contact.title} <em>{contact.titleAccent}</em>
      </h2>
      <p>{contact.text}</p>
      <div className="contact-actions">
        <a className="contact-primary" href={contact.primary.href} target="_blank" rel="noreferrer">
          {contact.primary.label} ↗
        </a>
        <a className="contact-secondary" href={contact.secondary.href} target="_blank" rel="noreferrer">
          {contact.secondary.label} ↗
        </a>
      </div>
      <div className="contact-channels">
        {contact.channels.map((channel) => (
          <a key={channel.label} href={channel.href} target="_blank" rel="noreferrer">
            <span>{channel.label}</span>
            <strong>{channel.value}</strong>
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <span className="footer-brand">nullysh®</span>
        <nav>
          {content.nav.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a className="footer-top-link" href="#topo">
          Voltar ao topo ↑
        </a>
      </div>
      <div className="footer-bottom">
        <span>© 2026 NULLYSH</span>
        <span>{contact.footerNote}</span>
      </div>
    </footer>
  );
}

export default function App() {
  const [light, setLight] = useState(false);
  const pointer = usePointer();
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
  }, [light]);


  return (
    <div className="page" id="topo">
      <header className="nav">
        <a className="brand" href="#top">{content.brand}</a>
        <nav>
          {content.nav.map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
          <button className="theme-btn" onClick={() => setLight((v) => !v)}>
            {light ? "Escuro" : "Claro"}
          </button>
        </nav>
      </header>

      <section className="hero" id="top" ref={heroRef}>
        <div className="hero-grid" aria-hidden="true" />
        <h1 className="hero-title">
          <span className="hero-left">{content.hero.left}</span>
          <span className="hero-right">
            somos a <strong>{content.hero.right}</strong>
          </span>
        </h1>

        <AvatarHero px={pointer.x} py={pointer.y} />

        <div className="hero-cursor" aria-hidden="true">
          <svg viewBox="0 0 100 100"><path d="M18 8 L82 52 L52 58 L68 90 L50 98 L34 66 L14 84 Z" fill="#A4FF38" stroke="#0a0a0a" strokeWidth="4" strokeLinejoin="round" /></svg>
        </div>
        <div className="hero-code" aria-hidden="true">{"</>"}</div>

        <div className="hero-bottom-left">
          <p>{content.hero.bottomLeftTitle}</p>
          <p className="muted">{content.hero.bottomLeftSub}</p>
        </div>
        <a className="hero-cta" href="#projetos">{content.hero.cta}</a>
      </section>

      <FeaturedProjects />
      <MoreWorks />
      <Services />
      <Process />
      <About />
      <Contact />
      <Footer />

      {content.parts.map((part) => (
        <section key={part.id} id={part.id} className="part">
          <span className="part-tag">{part.part}</span>
          <h2>{part.title}</h2>
          <p>{part.note}</p>
        </section>
      ))}
    </div>
  );
}
