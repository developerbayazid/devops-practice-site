import BuildAge from "@/components/BuildAge";
import DeployWays from "@/components/DeployWays";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import BackToTop from "@/components/BackToTop";
import Journey from "@/components/Journey";
import Logo from "@/components/Logo";
import Motion from "@/components/Motion";
import Pipeline from "@/components/Pipeline";
import Roadmap from "@/components/Roadmap";
import ThemeToggle from "@/components/ThemeToggle";
import Ticker from "@/components/Ticker";
import Topics from "@/components/Topics";
import { groups, topics } from "@/lib/topics";

// These values are read at build time and baked into the static HTML.
// Change NEXT_PUBLIC_APP_VERSION before a build to see a new deploy go live.
const version = process.env.NEXT_PUBLIC_APP_VERSION || "v1";
const target = process.env.NEXT_PUBLIC_DEPLOY_TARGET || "not set";
const builtAtIso = new Date().toISOString();
const builtAt = builtAtIso.replace("T", " ").slice(0, 16) + " UTC";

const stats = [
  { to: topics.length, label: "Topics" },
  { to: groups.length - 1, label: "Areas" },
  { to: 4, label: "Ways to deploy" },
  { to: 0, label: "Backends" },
];

const steps = [
  { title: "Clone", text: "Pull the repo onto the server." },
  { title: "Build", text: "Install and run the build." },
  { title: "Serve", text: "Put it behind Nginx, PM2 or Docker." },
  { title: "Repeat", text: "Change the version, deploy again." },
];

const resources = [
  {
    kind: "Written guides",
    title: "DevOps & AWS Docs",
    text: "Free step-by-step guides for AWS and DevOps, from first server to pipelines.",
    href: "https://developerbayazid.github.io/devops-aws/",
    label: "developerbayazid.github.io/devops-aws",
  },
  {
    kind: "Interactive",
    title: "Interactive Handbook",
    text: "Lessons and labs with animated diagrams, a cheat sheet and a learning path.",
    href: "https://devops-aws-handbooks.vercel.app/",
    label: "devops-aws-handbooks.vercel.app",
  },
];

const faqs = [
  {
    q: "Why does this site have no backend?",
    a: "So that nothing gets in the way of the practice. It is plain HTML, CSS and JavaScript after the build, which any server, container or CDN can host.",
  },
  {
    q: "How do I know my new deploy is live?",
    a: "Set NEXT_PUBLIC_APP_VERSION before you build, for example v2. If the version and build time on this page change, the new deploy is the one being served.",
  },
  {
    q: "Static files or a Node server?",
    a: "By default it builds static files into out/ for Nginx, S3 or Docker. To practise PM2, remove output: \"export\" from next.config.ts and run it with next start.",
  },
  {
    q: "Which Node version do I need?",
    a: "Node 26, which is the newest release and also the current long-term support version.",
  },
  {
    q: "The repo is private. How does a server clone it?",
    a: "Create an SSH key on the server, add its public key to the repo under Settings → Deploy keys, then clone with the git@github.com address.",
  },
  {
    q: "Does it track visitors?",
    a: "No. There is no analytics, no cookies and no calls to other services. Your theme and roadmap progress stay in your own browser.",
  },
];

export default function Home() {
  return (
    <>
      <Motion />
      <a className="skip" href="#topics">
        Skip to topics
      </a>
      <header className="nav">
        <div className="wrap nav-inner">
          <Logo />
          <nav className="links" aria-label="Sections">
            <a href="#journey">How it works</a>
            <a href="#pipeline">Pipeline</a>
            <a href="#topics">Topics</a>
            <a href="#learn">Learn</a>
            <a href="#deploy">Deploy</a>
            <a href="#faq">FAQ</a>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="eyebrow reveal">
                <span className="eyebrow-dot" aria-hidden="true" />
                DevOps practice site · {version}
              </p>
              <h1 className="reveal d1">
                One small site.
                <br />
                <span className="h1-second">Deployed again and again.</span>
              </h1>
              <p className="lead reveal d2">
                This page is what you deploy while you learn DevOps. Put it on
                EC2 behind Nginx, run it with PM2 or in Docker, add a load
                balancer. Then change the version and ship it again.
              </p>
              <div className="actions reveal d3">
                <a className="btn primary magnetic" href="#journey">
                  See how a request travels
                  <span className="arrow" aria-hidden="true">→</span>
                </a>
                <a className="btn ghost magnetic" href="#topics">
                  Browse the topics
                </a>
              </div>
              <dl className="stats reveal d3">
                {stats.map((s) => (
                  <div key={s.label}>
                    <dt>{s.label}</dt>
                    <dd className="count" data-to={s.to}>
                      {s.to}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="hero-art reveal d2">
              <ArchitectureDiagram id="hero" animate interactive />
              <p className="art-caption">
                <span className="legend req" aria-hidden="true" /> request
                <span className="legend res" aria-hidden="true" /> response
              </p>
            </div>
          </div>
        </section>

        <Ticker />

        <section id="purpose" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">01 · Why this site exists</p>
            <h2>A real website to deploy to the cloud, for practice.</h2>
            <p className="section-lead">
              It was built for one purpose: to be deployed again and again on
              cloud servers while learning DevOps. No backend, no database, so
              every practice run is about the deployment itself.
            </p>
            <span className="rule" aria-hidden="true" />
          </div>
          <ol className="steps">
            {steps.map((s, i) => (
              <li className="step gsap-in" key={s.title}>
                <span className="step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="journey" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">02 · How a request travels</p>
            <h2>From your browser to EC2 and back.</h2>
            <p className="section-lead">
              Scroll, or pick a step, to follow one request through the cloud
              setup you will practise.
            </p>
            <span className="rule" aria-hidden="true" />
          </div>
          <Journey />
        </section>

        <section id="pipeline" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">03 · Deploy pipeline</p>
            <h2>A deploy pipeline, one stage at a time.</h2>
            <p className="section-lead">
              It runs once as it comes into view. Run it again, or click a stage to see its command.
            </p>
            <span className="rule" aria-hidden="true" />
          </div>
          <div className="gsap-in">
            <Pipeline />
          </div>
        </section>

        <section id="topics" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">04 · Practice topics</p>
            <h2>The DevOps ground this site covers.</h2>
            <p className="section-lead">
              Filter by area, then open a card for a practice idea.
            </p>
            <span className="rule" aria-hidden="true" />
          </div>
          <Topics />
        </section>

        <section id="learn" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">05 · Learn and practice</p>
            <h2>Guides to practise with.</h2>
            <p className="section-lead">
              Free resources for anyone who wants to practise DevOps and AWS
              alongside this site.
            </p>
            <span className="rule" aria-hidden="true" />
          </div>
          <div className="learn">
            {resources.map((r) => (
              <a
                key={r.href}
                className="learn-card gsap-in"
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="learn-kind">{r.kind}</span>
                <span className="learn-title">{r.title}</span>
                <span className="learn-text">{r.text}</span>
                <span className="learn-url">
                  {r.label}
                  <span className="learn-arrow" aria-hidden="true">
                    ↗
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>

        <section id="roadmap" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">06 · Learning roadmap</p>
            <h2>A path from first server to running it well.</h2>
            <span className="rule" aria-hidden="true" />
          </div>
          <Roadmap />
        </section>

        <section id="deploy" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">07 · How this site gets deployed</p>
            <h2>Four ways to put it online.</h2>
            <span className="rule" aria-hidden="true" />
          </div>
          <DeployWays />
        </section>

        <section id="faq" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">08 · FAQ</p>
            <h2>Questions you might have.</h2>
            <span className="rule" aria-hidden="true" />
          </div>
          <div className="faq">
            {faqs.map((f) => (
              <details className="faq-item gsap-in" key={f.q}>
                <summary>
                  {f.q}
                  <span className="faq-icon" aria-hidden="true" />
                </summary>
                <div className="faq-answer">
                  <p>{f.a}</p>
                </div>
              </details>
            ))}
          </div>
        </section>

        <section id="build" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">09 · Deploy info</p>
            <h2>Is your new deploy the one being served?</h2>
            <span className="rule" aria-hidden="true" />
          </div>
          <div className="info gsap-in">
            <div>
              <span className="label">Version</span>
              <span className="value">{version}</span>
            </div>
            <div>
              <span className="label">Built at</span>
              <span className="value">{builtAt}</span>
            </div>
            <div>
              <span className="label">Target</span>
              <span className="value">{target}</span>
            </div>
            <div>
              <span className="label">Your time</span>
              <BuildAge builtAtIso={builtAtIso} />
            </div>
          </div>
          <p className="hint">
            If the version and build time changed, your latest deploy is live.
          </p>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <span>
            Built by{" "}
            <a
              className="footer-link"
              href="https://bayazid.xyz"
              target="_blank"
              rel="noopener noreferrer"
            >
              Bayazid Hasan
            </a>
          </span>
          <span className="footer-links">
            <a
              className="footer-link"
              href="https://developerbayazid.github.io/devops-aws/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Docs
            </a>
            <a
              className="footer-link"
              href="https://devops-aws-handbooks.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Interactive Handbook
            </a>
          </span>
          <span>Built for cloud deployment practice · {version}</span>
        </div>
      </footer>
      <BackToTop />
    </>
  );
}
