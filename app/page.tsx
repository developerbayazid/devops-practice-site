import BuildAge from "@/components/BuildAge";
import DeployWays from "@/components/DeployWays";
import HeroSceneLazy from "@/components/HeroSceneLazy";
import Logo from "@/components/Logo";
import Motion from "@/components/Motion";
import Pipeline from "@/components/Pipeline";
import Roadmap from "@/components/Roadmap";
import ThemeToggle from "@/components/ThemeToggle";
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
            <a href="#pipeline">Pipeline</a>
            <a href="#topics">Topics</a>
            <a href="#roadmap">Roadmap</a>
            <a href="#deploy">Deploy</a>
            <a href="#faq">FAQ</a>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-scene-wrap">
            <HeroSceneLazy />
          </div>
          <div className="wrap hero-inner">
            <span className="badge reveal">
              <span className="pulse" aria-hidden="true" />
              Live · {version}
            </span>
            <h1 className="reveal d1">
              Ship it, break it,
              <br />
              <span className="soft">ship it again.</span>
            </h1>
            <p className="lead reveal d2">
              A small, clean landing page that exists only to be deployed. Use
              it to practise servers, networking, pipelines and containers on
              real infrastructure.
            </p>
            <div className="actions reveal d3">
              <a className="btn primary" href="#topics">
                Explore the topics
              </a>
              <a className="btn ghost" href="#pipeline">
                Run the pipeline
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
        </section>

        <section id="purpose" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">What this site is for</p>
            <h2>One site, many deployments.</h2>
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

        <section id="pipeline" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">Try it</p>
            <h2>A deploy pipeline, one stage at a time.</h2>
            <p className="section-lead">
              Run it, or click a stage to see the command behind it.
            </p>
          </div>
          <div className="gsap-in">
            <Pipeline />
          </div>
        </section>

        <section id="topics" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">Practice topics</p>
            <h2>The DevOps ground this site covers.</h2>
            <p className="section-lead">
              Filter by area, then open a card for a practice idea.
            </p>
          </div>
          <Topics />
        </section>

        <section id="roadmap" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">Learning roadmap</p>
            <h2>A path from first server to running it well.</h2>
          </div>
          <Roadmap />
        </section>

        <section id="deploy" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">How this site gets deployed</p>
            <h2>Four ways to put it online.</h2>
          </div>
          <DeployWays />
        </section>

        <section id="faq" className="section wrap">
          <div className="section-head gsap-in">
            <p className="kicker">FAQ</p>
            <h2>Questions you might have.</h2>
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
            <p className="kicker">Deploy info</p>
            <h2>Is your new deploy the one being served?</h2>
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
          <span>DevOps Practice Site · {version} · no tracking</span>
        </div>
      </footer>
    </>
  );
}
