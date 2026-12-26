// These values are read at build time and baked into the static HTML.
// Change NEXT_PUBLIC_APP_VERSION before a build to see a new deploy go live.
const version = process.env.NEXT_PUBLIC_APP_VERSION || "v1";
const target = process.env.NEXT_PUBLIC_DEPLOY_TARGET || "not set";
const builtAt =
  new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

const topics = [
  { tag: "01", name: "Linux", text: "Users, permissions, services and the shell." },
  { tag: "02", name: "Git & GitHub", text: "Branches, pull requests and team workflows." },
  { tag: "03", name: "CI/CD", text: "Build, test and deploy on every push." },
  { tag: "04", name: "Docker", text: "Images, containers and registries." },
  { tag: "05", name: "Kubernetes", text: "Pods, deployments and services at scale." },
  { tag: "06", name: "Terraform", text: "Infrastructure written as code." },
  { tag: "07", name: "AWS EC2", text: "Launch, connect to and size a server." },
  { tag: "08", name: "VPC & networking", text: "Subnets, routes and security groups." },
  { tag: "09", name: "Nginx", text: "Static hosting and reverse proxying." },
  { tag: "10", name: "PM2", text: "Keep a Node app running and restart it." },
  { tag: "11", name: "Monitoring & logs", text: "Metrics, alerts and log files." },
  { tag: "12", name: "Security & IAM", text: "Least privilege, keys and HTTPS." },
];

const steps = [
  { title: "Clone", text: "Pull the repo onto the server." },
  { title: "Build", text: "Install and run the build." },
  { title: "Serve", text: "Put it behind Nginx or PM2." },
  { title: "Repeat", text: "Change the version, deploy again." },
];

export default function Home() {
  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a className="logo" href="#top">
            <span className="logo-mark" aria-hidden="true" />
            DevOps Practice
          </a>
          <nav className="links" aria-label="Sections">
            <a href="#purpose">Purpose</a>
            <a href="#topics">Topics</a>
            <a href="#deploy">Deploy info</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero wrap">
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
            A small, clean landing page that exists only to be deployed. Use it
            to practise servers, networking, pipelines and containers on real
            infrastructure.
          </p>
          <div className="actions reveal d3">
            <a className="btn primary" href="#topics">
              See the topics
            </a>
            <a className="btn ghost" href="#deploy">
              Check this deploy
            </a>
          </div>
        </section>

        <section id="purpose" className="section wrap">
          <div className="section-head">
            <p className="kicker">What this site is for</p>
            <h2>One site, many deployments.</h2>
          </div>
          <ol className="steps">
            {steps.map((s, i) => (
              <li className="step scroll-in" key={s.title}>
                <span className="step-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="topics" className="section wrap">
          <div className="section-head">
            <p className="kicker">Practice topics</p>
            <h2>The DevOps ground this site covers.</h2>
          </div>
          <div className="grid">
            {topics.map((t) => (
              <article className="card scroll-in" key={t.name}>
                <span className="card-tag">{t.tag}</span>
                <h3>{t.name}</h3>
                <p>{t.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="deploy" className="section wrap">
          <div className="section-head">
            <p className="kicker">Deploy info</p>
            <h2>Is your new deploy the one being served?</h2>
          </div>
          <div className="info scroll-in">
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
          </div>
          <p className="hint">
            If the version and build time changed, your latest deploy is live.
          </p>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <span>DevOps Practice Site</span>
          <span>Static Next.js · no backend · no tracking</span>
        </div>
      </footer>
    </>
  );
}
