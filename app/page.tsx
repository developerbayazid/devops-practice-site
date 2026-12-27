import BuildAge from "@/components/BuildAge";
import DeployWays from "@/components/DeployWays";
import Architecture3D from "@/components/Architecture3D";
import BackToTop from "@/components/BackToTop";
import Journey from "@/components/Journey";
import Logo from "@/components/Logo";
import Motion from "@/components/Motion";
import NavLinks from "@/components/NavLinks";
import Pipeline from "@/components/Pipeline";
import Roadmap from "@/components/Roadmap";
import ThemeToggle from "@/components/ThemeToggle";
import Topics from "@/components/Topics";
import { btn } from "@/lib/ui";

const footerLink =
  "font-semibold text-ink underline-offset-4 hover:text-accent hover:underline";

// These values are read at build time and baked into the static HTML.
// Change NEXT_PUBLIC_APP_VERSION before a build to see a new deploy go live.
const version = process.env.NEXT_PUBLIC_APP_VERSION || "v1";
const target = process.env.NEXT_PUBLIC_DEPLOY_TARGET || "not set";
const builtAtIso = new Date().toISOString();
const builtAt = builtAtIso.replace("T", " ").slice(0, 16) + " UTC";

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
    a: "So that nothing gets in the way of the practice. There is no database or API to set up, so every run is about the deployment itself.",
  },
  {
    q: "How do I know my new deploy is live?",
    a: "Set NEXT_PUBLIC_APP_VERSION before you build, for example v2. If the version and build time on this page change, the new deploy is the one being served.",
  },
  {
    q: "How does it run on a server?",
    a: "It is a normal Next.js app. Build it, then npm start serves it on port 3000. On EC2, PM2 keeps it running and Nginx sits in front on ports 80 and 443.",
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

// What to check after every EC2 deploy (PM2 + Nginx), in order.
const checks: { title: string; text: string; command?: string }[] = [
  { title: "The app is running", text: "On the server: PM2 lists the app as online.", command: "pm2 status" },
  { title: "It answers locally", text: "On the server: the app replies on port 3000.", command: "curl -I http://localhost:3000" },
  { title: "Nginx config is valid", text: "On the server: test the config before you trust a reload.", command: "sudo nginx -t" },
  {
    title: "It answers from outside",
    text: "From your own computer, not the server, so the network and firewall are tested too. Before HTTPS is set up, use http://YOUR_SERVER_IP instead.",
    command: "curl -I https://your-domain.com",
  },
  {
    title: "The new version is live",
    text: "Reload this page in your browser and check that the version and build time at the top changed.",
  },
];

function SectionHead({
  title,
  lead,
  className = "md:grid-cols-[1.2fr_1fr]",
}: {
  title: string;
  lead?: string;
  className?: string;
}) {
  return (
    <div className={`mb-10 grid items-end gap-x-10 gap-y-4 ${className}`}>
      <h2>{title}</h2>
      {lead && <p className="max-w-[30em] text-lead text-muted">{lead}</p>}
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Motion />
      <a
        className="absolute -top-16 left-4 z-40 rounded-lg bg-btn px-3.5 py-2 text-btn-text focus:top-3"
        href="#topics"
      >
        Skip to topics
      </a>
      {/* A floating glass bar: always dark, so it reads over any section. */}
      <header className="sticky top-0 z-30 h-20 px-3 pt-3 sm:px-gutter">
        <div className="field relative mx-auto flex h-15 max-w-[1180px] items-center gap-2 rounded-full border border-white/10 bg-[rgb(17_15_48/0.8)]! pr-2.5 pl-5 shadow-lift backdrop-blur-xl">
          <Logo />
          <a
            className="mr-1 flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 text-small font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink max-sm:hidden"
            href="#build"
            title="The version this server is serving"
          >
            <span className="relative flex size-2" aria-hidden="true">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent-2 opacity-75" />
              <span className="relative size-2 rounded-full bg-accent-2" />
            </span>
            {version} live
          </a>
          <NavLinks />
          <ThemeToggle />
          <div
            className="scroll-progress pointer-events-none absolute inset-x-7 -bottom-px h-0.5 origin-left [transform:scaleX(0)] rounded-full bg-linear-to-r from-violet to-cyan"
            aria-hidden="true"
          />
        </div>
      </header>

      <main id="top">
        <section className="field glow -mt-20 pt-[calc(5rem+clamp(2rem,4vw,3.5rem))] pb-10">
          <div className="wrap">
            <div className="grid items-end gap-5 md:grid-cols-[1.4fr_1fr] md:gap-10">
              <h1>
                <span className="-mb-[0.18em] block overflow-hidden pb-[0.18em]">
                  <span className="block animate-line-up">One small site.</span>
                </span>
                <span className="-mb-[0.18em] block overflow-hidden pb-[0.18em]">
                  <span className="block animate-line-up bg-linear-to-r from-[#a18bff] to-cyan bg-clip-text pb-[0.1em] text-transparent [animation-delay:0.12s]">
                    Deployed again and again.
                  </span>
                </span>
              </h1>
              <div>
                <p className="mb-6 max-w-[34em] text-lead text-muted">
                  This page is what you deploy while you learn DevOps. Put it on
                  EC2 behind Nginx, run it with PM2 or in Docker, add a load
                  balancer. Then change the version and ship it again.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a className={`magnetic max-sm:w-full ${btn.primary}`} href="#journey">
                    See how a request travels
                  </a>
                  <a className={`magnetic max-sm:w-full ${btn.ghost}`} href="#topics">
                    Browse the topics
                  </a>
                </div>
              </div>
            </div>
            <div className="hero-art mt-2">
              <Architecture3D id="hero" interactive />
              <p className="mt-2 flex items-center justify-end gap-2 text-small text-muted">
                <span className="size-2.5 rounded-full bg-accent" aria-hidden="true" />
                request
                <span className="ml-4 size-2.5 rounded-full bg-accent-2" aria-hidden="true" />
                response
              </p>
            </div>
            {/* What this server is serving right now. */}
            <div className="mt-6" id="build">
              <dl className="grid grid-cols-2 gap-px border-y border-line-strong bg-line-strong md:grid-cols-[1fr_1.6fr_1fr_2.2fr]">
                {[
                  ["Version", version],
                  ["Built at", builtAt],
                  ["Target", target],
                  ["Your time", <BuildAge key="age" builtAtIso={builtAtIso} />],
                ].map(([label, value]) => (
                  <div key={String(label)} className="min-w-0 bg-bg p-4">
                    <dt className="text-small text-muted">{label}</dt>
                    <dd className="font-display text-lead font-[650] break-words tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-small text-muted">
                If the version and build time changed, your latest deploy is
                live.
              </p>
            </div>
          </div>
        </section>

        <section id="purpose" className="wrap pt-section">
          <SectionHead
            title="A real website to deploy to the cloud, for practice."
            lead="It was built for one purpose: to be deployed again and again on cloud servers while learning DevOps. No backend, no database, so every practice run is about the deployment itself."
          />
          {/* A real sequence, so it is numbered and joined by a line. */}
          <ol className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
            {steps.map((s, i) => (
              <li className="step border-t-3 border-line-strong pt-4 first:border-accent" key={s.title}>
                <span className="mb-3 block font-display text-h2 leading-none font-[750] text-accent">
                  {i + 1}
                </span>
                <h3>{s.title}</h3>
                <p className="mt-1.5 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="journey" className="wrap pt-section">
          <SectionHead
            title="From your browser to EC2 and back."
            lead="Scroll, or pick a step, to follow one request through the cloud setup you will practise."
          />
          <Journey />
        </section>

        <section id="pipeline" className="field mt-section py-section">
          <div className="wrap">
            <SectionHead
              title="A deploy pipeline, one stage at a time."
              lead="It runs once as it comes into view. Run it again, or click a stage to see its command."
            />
            <Pipeline />
          </div>
        </section>

        <section id="topics" className="wrap pt-section">
          <SectionHead
            title="The DevOps ground this site covers."
            lead="Filter by area, then open a card for a practice idea."
          />
          <Topics />
        </section>

        <section id="learn" className="wrap pt-section">
          <SectionHead
            title="Guides to practise with."
            lead="Free resources for anyone who wants to practise DevOps and AWS alongside this site."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {resources.map((r) => (
              <a
                key={r.href}
                className="learn-card group flex flex-col gap-3 rounded-field bg-linear-to-br from-violet to-[#3a1fc4] p-[clamp(1.5rem,4vw,3rem)] text-white transition-shadow even:from-cyan even:to-[#5cf2b5] even:text-[#08112a] hover:shadow-lift"
                href={r.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="text-small font-semibold">{r.kind}</span>
                <span className="font-display text-h2 leading-[1.05] font-bold tracking-[-0.03em]">
                  {r.title}
                </span>
                <span className="max-w-[26em] text-lead">{r.text}</span>
                <span className="mt-auto pt-6 font-semibold break-all underline underline-offset-4">
                  {r.label}
                  <span
                    className="ml-1.5 inline-block transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </span>
              </a>
            ))}
          </div>
        </section>

        <section id="roadmap" className="wrap pt-section">
          <SectionHead title="A path from first server to running it well." />
          <Roadmap />
        </section>

        <section id="deploy" className="wrap pt-section">
          <SectionHead title="Four ways to put it online." />
          <DeployWays />
        </section>

        <section id="checklist" className="wrap pt-section">
          <SectionHead
            title="After every EC2 deploy, check these."
            lead="Five quick checks for the EC2 setup with PM2 and Nginx. Docker and Vercel deploys need different checks."
          />
          <ol className="grid gap-4 md:grid-cols-2">
            {checks.map((c, i) => (
              <li
                key={c.title}
                className="flex gap-4 rounded-2xl border border-line-strong bg-surface p-5"
              >
                <span className="font-display text-lead leading-none font-[750] text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3>{c.title}</h3>
                  <p className="mt-1 text-muted">{c.text}</p>
                  {c.command && (
                    <code className="mt-3 block overflow-x-auto rounded-xl bg-terminal px-4 py-2.5 font-mono text-small whitespace-nowrap text-terminal-text">
                      $ {c.command}
                    </code>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="wrap grid items-start gap-x-10 pt-section md:grid-cols-[0.7fr_1.3fr]">
          <div className="md:sticky md:top-24">
            <SectionHead title="Questions you might have." className="" />
          </div>
          <div className="border-t-2 border-ink">
            {faqs.map((f) => (
              <details className="faq-item group border-b border-line-strong" key={f.q}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-lead font-semibold hover:text-accent [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span
                    className="relative size-4 flex-none before:absolute before:inset-x-0 before:top-[7px] before:h-0.5 before:bg-current after:absolute after:inset-x-0 after:top-[7px] after:h-0.5 after:rotate-90 after:bg-current after:transition-transform group-open:after:rotate-0"
                    aria-hidden="true"
                  />
                </summary>
                <p className="max-w-[40em] pb-6 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="field mt-section">
        <div className="wrap flex flex-wrap justify-between gap-4 py-10 text-muted">
          <span>
            Built by{" "}
            <a className={footerLink} href="https://bayazid.xyz" target="_blank" rel="noopener noreferrer">
              Bayazid Hasan
            </a>
          </span>
          <span className="flex flex-wrap gap-6">
            <a className={footerLink} href="https://developerbayazid.github.io/devops-aws/" target="_blank" rel="noopener noreferrer">
              Docs
            </a>
            <a className={footerLink} href="https://devops-aws-handbooks.vercel.app/" target="_blank" rel="noopener noreferrer">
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
