import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import * as THREE from "three";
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


const demoParam = () => new URLSearchParams(window.location.search).get("demo");

function useScrollProgress(ref: React.RefObject<HTMLElement | null>, demoValue?: number) {
  const [progress, setProgress] = useState(demoValue ?? 0);
  useEffect(() => {
    if (demoValue !== undefined) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = el.offsetHeight - window.innerHeight;
        setProgress(clamp01(-rect.top / Math.max(total, 1)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [ref, demoValue]);
  return progress;
}

function ThreeNodes({ px, py }: { px: number; py: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  pointerRef.current = { x: px, y: py };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 9;

    const group = new THREE.Group();
    scene.add(group);
    const nodes: THREE.Mesh[] = [];
    const defs = [
      { pos: [-4.6, 1.9, -1], r: 0.85, color: 0xa4ff38 },
      { pos: [4.8, 2.3, -2], r: 0.62, color: 0xf4f2ec },
      { pos: [4.9, -2.4, -0.5], r: 0.95, color: 0x3d3d3d },
      { pos: [-5.1, -2.1, -2.5], r: 0.58, color: 0xa4ff38 },
      { pos: [0.4, 2.9, -3], r: 0.3, color: 0xf4f2ec },
      { pos: [-1.8, -2.8, -1.5], r: 0.28, color: 0xf4f2ec },
    ] as const;
    for (const d of defs) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(d.r, 48, 48),
        new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.25, metalness: 0.35 })
      );
      mesh.position.set(d.pos[0], d.pos[1], d.pos[2]);
      group.add(mesh);
      nodes.push(mesh);
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(
      defs.map((d) => new THREE.Vector3(d.pos[0], d.pos[1], d.pos[2]))
    );
    group.add(new THREE.LineLoop(lineGeo, new THREE.LineBasicMaterial({ color: 0xa4ff38, transparent: true, opacity: 0.35 })));
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.035, 16, 90),
      new THREE.MeshStandardMaterial({ color: 0xa4ff38, roughness: 0.3, metalness: 0.5 })
    );
    ring.position.set(2.6, 0.4, -1.2);
    group.add(ring);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 6);
    scene.add(key);
    const lime = new THREE.PointLight(0xa4ff38, 18, 20);
    lime.position.set(-5, -2, 3);
    scene.add(lime);

    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      const t = clock.getElapsedTime();
      nodes.forEach((node, i) => {
        node.position.y += Math.sin(t * 1.3 + i * 1.7) * 0.0016;
        node.rotation.y = t * (0.25 + i * 0.06);
      });
      ring.rotation.x = t * 0.7;
      ring.rotation.y = t * 0.45;
      group.rotation.y += (pointerRef.current.x * 0.28 - group.rotation.y) * 0.045;
      group.rotation.x += (-pointerRef.current.y * 0.18 - group.rotation.x) * 0.045;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="three-nodes" aria-hidden="true" />;
}

function CursorFollower() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;
    let x = -100, y = -100, tx = -100, ty = -100, raf = 0;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      const hot = (e.target as HTMLElement).closest("a, button");
      el.classList.toggle("hot", Boolean(hot));
    };
    const tick = () => {
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove);
    tick();
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);
  return <div ref={ref} className="cursor-follower" aria-hidden="true" />;
}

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
      style={{
        transform: `perspective(1100px) translate(${px * 16}px, ${py * 7}px) rotateY(${px * 11}deg) rotateX(${-py * 7}deg)`,
      }}
    >
      <img src={avatarHero} alt="Avatar 3D da NULLYSH segurando um celular" className="avatar-img" />
      <img
        src={avatarHero}
        alt=""
        aria-hidden="true"
        className="avatar-head"
        style={{ transform: `translate(${px * 13}px, ${py * 8}px) rotate(${px * 2.4}deg)` }}
      />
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
  const demo = demoParam();
  const demoValue = demo && !Number.isNaN(parseFloat(demo)) ? clamp01(parseFloat(demo)) : undefined;
  const progress = useScrollProgress(sectionRef, demoValue);

  useEffect(() => {
    if (demoValue !== undefined) document.body.classList.add("demo");
  }, [demoValue]);

  const p = progress;
  const fly = clamp01(p / 0.3);
  const panelFloat = clamp01((p - 0.3) / 0.7) * (featured.projects.length - 1);
  const headerOpacity = 1 - clamp01(p / 0.16);
  const flyImages = [
    ...featured.projects.map((project) => projectImages[project.key]),
    ...Object.values(workImages),
  ];
  const spots = [
    [-38, -26, 0.9], [34, -30, 0.7], [-30, 24, 0.75], [38, 20, 1],
    [-8, -36, 0.6], [12, 34, 0.65], [-46, 2, 0.55], [47, -6, 0.6],
    [-18, -12, 0.5], [20, 8, 0.55],
  ] as const;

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

        <div className="fly-field" aria-hidden="true" style={{ opacity: 1 - clamp01((p - 0.26) / 0.08) }}>
          {flyImages.map((src, i) => {
            const [x, y, depth] = spots[i % spots.length];
            const local = clamp01(fly * 1.25 - i * 0.035);
            const scale = 0.35 + local * local * 2.6 * depth;
            return (
              <img
                key={i}
                src={src}
                alt=""
                className="fly-card"
                style={{
                  left: `calc(50% + ${x + (x > 0 ? local * 16 : -local * 16)}vw)`,
                  top: `calc(50% + ${y}vh)`,
                  transform: `translate(-50%, -50%) scale(${scale}) rotate(${(i % 2 ? 1 : -1) * (4 - local * 3)}deg)`,
                  opacity: clamp01(local * 3) * (1 - clamp01((local - 0.82) / 0.18)),
                  zIndex: Math.round(depth * 10),
                }}
              />
            );
          })}
          <span
            className="fly-word"
            style={{
              opacity: clamp01((fly - 0.25) / 0.3) * (1 - clamp01((p - 0.24) / 0.06)),
              transform: `translate(-50%, -50%) scale(${0.8 + fly * 0.7})`,
            }}
          >
            Criamos produtos,
            <br />
            <em>sites e agentes de IA</em>
          </span>
        </div>

        {featured.projects.map((project, i) => {
          const offset = i - panelFloat;
          const visible = Math.abs(offset) < 1.15;
          return (
            <article
              key={project.key}
              className="project-panel"
              style={{
                transform: `translateX(${offset * 104}%) scale(${1 - Math.min(Math.abs(offset), 1) * 0.08}) rotateY(${offset * -7}deg)`,
                opacity: visible ? (1 - Math.min(Math.abs(offset), 1) * 0.55) * clamp01((p - 0.27) / 0.06) : 0,
                pointerEvents: Math.abs(offset) < 0.5 ? "auto" : "none",
                zIndex: 10 - Math.round(Math.abs(offset) * 2),
              }}
            >
              <div className="panel-head">
                <span className="project-index">{project.index}</span>
                <div>
                  <span className="project-tag">{project.tag}</span>
                  <h3>{project.title}</h3>
                </div>
                <span className="project-status">{project.status}</span>
              </div>
              <div className="panel-stage">
                <div className="browser-mock">
                  <div className="browser-bar" aria-hidden="true">
                    <span /><span /><span />
                    <em>{project.key}.nullysh.com</em>
                  </div>
                  <div className="browser-screen">
                    <img src={projectImages[project.key]} alt={project.title} className="panel-pan" />
                  </div>
                </div>
                <div className="phone-mock" aria-hidden="true">
                  <img src={projectImages[project.key]} alt="" className="panel-pan slow" />
                </div>
              </div>
              <div className="panel-foot">
                <p>{project.description}</p>
                <span className="panel-count">
                  {project.index} / {String(featured.projects.length).padStart(2, "0")}
                </span>
              </div>
            </article>
          );
        })}

        <div className="panel-dots" aria-hidden="true">
          {featured.projects.map((project, i) => (
            <span key={project.key} className={Math.round(panelFloat) === i && p > 0.3 ? "on" : ""} />
          ))}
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
      <div className="marquee-wrap" aria-hidden="true">
        {[0, 1].map((row) => (
          <div key={row} className={`marquee-row${row ? " reverse" : ""}`}>
            <div className="marquee-track">
              {[...works.items, ...works.items].map((item, i) =>
                workImages[item.key] ? (
                  <img key={`${item.key}-${i}`} src={workImages[item.key]} alt="" loading="lazy" />
                ) : (
                  <span key={`${item.key}-${i}`} className="marquee-word">{item.title}</span>
                )
              )}
            </div>
          </div>
        ))}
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


const serviceImages = [kitImg, forumImg, tainaImg, nullsyncImg, lillyImg, lojaImg];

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
                <span className="service-title">
                  {item.title.split(" ").slice(0, 1).join(" ")}{" "}
                  <img src={serviceImages[i]} alt="" className="service-chip" loading="lazy" />{" "}
                  {item.title.split(" ").slice(1).join(" ")}
                </span>
                <span className="service-price">sob consulta</span>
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
  const sectionRef = useRef<HTMLElement>(null);
  const demo = demoParam();
  const curveProgress = useScrollProgress(sectionRef, demo ? 1 : undefined);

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
    <section id="processo" className="process" ref={sectionRef}>
      <div className="process-side">
        <span className="eyebrow">{process.eyebrow}</span>
        <h2>
          {process.title} <em>{process.titleAccent}</em>
        </h2>
        <p>{process.intro}</p>
      </div>
      <svg className="process-curve" viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true">
        <path d="M8 0 C 90 90, 8 180, 55 270 S 95 450, 30 600" fill="none" pathLength={1}
          style={{ strokeDasharray: 1, strokeDashoffset: 1 - curveProgress }} />
      </svg>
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
      <img src={avatarHero} alt="" aria-hidden="true" className="contact-avatar" loading="lazy" />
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
      <div className="contact-giant" aria-hidden="true">nullysh®</div>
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
  const demo = demoParam();
  const heroDemo = demo?.startsWith("hero") ? clamp01(parseFloat(demo.slice(4)) || 0) : undefined;
  const heroProgress = useScrollProgress(heroRef, heroDemo);

  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
  }, [light]);

  useEffect(() => {
    if (demoParam()) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    let raf = 0;
    const tick = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onAnchor = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest('a[href^="#"]');
      if (!link) return;
      const id = link.getAttribute("href");
      if (id && id.length > 1 && document.querySelector(id)) {
        e.preventDefault();
        lenis.scrollTo(id, { offset: 0, duration: 1.6 });
      }
    };
    document.addEventListener("click", onAnchor);
    return () => {
      document.removeEventListener("click", onAnchor);
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);


  return (
    <div className="page" id="topo">
      <CursorFollower />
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

      <section className="hero-scroll" id="top" ref={heroRef}>
        <div className="hero-sticky">
          <ThreeNodes px={pointer.x} py={pointer.y} />
          <div className="hero-grid" aria-hidden="true" />
          <h1
            className="hero-title"
            style={{
              transform: `scale(${1 + heroProgress * 2.1}) translateY(${-heroProgress * 6}vh)`,
              opacity: 1 - clamp01(heroProgress / 0.55),
            }}
          >
            <span className="hero-left" style={{ transform: `translateX(${-pointer.x * 14}px)` }}>{content.hero.left}</span>
            <span className="hero-right" style={{ transform: `translateX(${pointer.x * 14}px)` }}>
              somos a <strong>{content.hero.right}</strong>
            </span>
          </h1>

          <div
            className="hero-zoom"
            style={{
              transform: `scale(${1 + heroProgress * heroProgress * 3.1}) translateY(${heroProgress * 13}vh)`,
              opacity: 1 - clamp01((heroProgress - 0.86) / 0.14),
            }}
          >
            <AvatarHero px={pointer.x} py={pointer.y} />
          </div>

          <div
            className="hero-cursor"
            aria-hidden="true"
            style={{
              transform: `translate(${-heroProgress * 26}vw, ${heroProgress * 18}vh) rotate(${-heroProgress * 40}deg) scale(${1 + heroProgress})`,
              opacity: 1 - clamp01(heroProgress / 0.5),
            }}
          >
            <svg viewBox="0 0 100 100"><path d="M18 8 L82 52 L52 58 L68 90 L50 98 L34 66 L14 84 Z" fill="#A4FF38" stroke="#0a0a0a" strokeWidth="4" strokeLinejoin="round" /></svg>
          </div>
          <div
            className="hero-code"
            aria-hidden="true"
            style={{
              transform: `translate(${heroProgress * 26}vw, ${-heroProgress * 14}vh) rotate(${heroProgress * 24}deg) scale(${1 + heroProgress})`,
              opacity: 1 - clamp01(heroProgress / 0.5),
            }}
          >
            {"</>"}
          </div>

          <div className="hero-bottom-left" style={{ opacity: 1 - clamp01(heroProgress / 0.3) }}>
            <p>{content.hero.bottomLeftTitle}</p>
            <p className="muted">{content.hero.bottomLeftSub}</p>
          </div>
          <a className="hero-cta" href="#projetos" style={{ opacity: 1 - clamp01(heroProgress / 0.3) }}>{content.hero.cta}</a>
          <span className="hero-scroll-hint" style={{ opacity: 1 - clamp01(heroProgress / 0.25) }}>
            role para entrar no celular ↓
          </span>
        </div>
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
