# DevOps Practice Site

A static landing page built with Next.js, GSAP and Three.js. It has no
backend, no database and no tracking. It exists to be deployed again and again while practising
DevOps and AWS (EC2, Nginx, PM2, VPC, CI/CD, Docker and more).

The page shows a **version** and **build time**, so you can tell when a new
deploy is live.

## Requirements

- Node.js 26 (the newest release, and also the current LTS, see `.nvmrc`)
- npm

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build      # writes the static site to out/
npm run serve      # optional: preview out/ on http://localhost:3000
```

Set the version shown on the page before a build:

```bash
NEXT_PUBLIC_APP_VERSION=v2 NEXT_PUBLIC_DEPLOY_TARGET=ec2-nginx npm run build
```

Or copy `.env.example` to `.env.production` and edit it.

## Deploy on an Ubuntu EC2 instance

These steps start **after** your EC2 instance is running and you can connect
to it (SSH or Session Manager). Its security group should allow port 80, and
443 if you'll add HTTPS.

### 1. Install Node, Git and Nginx

```bash
sudo apt update
sudo apt install -y git nginx
curl -fsSL https://deb.nodesource.com/setup_26.x | sudo -E bash -
sudo apt install -y nodejs
node -v
```

If that script isn't available yet, use nvm instead:
`curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash`, then `nvm install 26`.

### 2. Give the server access to this private repo (deploy key)

The repo is private, so the server needs its own SSH key. A **deploy key**
works for this one repo only and can be read-only, which is safer than using
your personal key or a token.

On the EC2 instance:

```bash
# 1. Make a key just for this repo (no passphrase, so pulls work unattended)
ssh-keygen -t ed25519 -C "ec2-deploy-key" -f ~/.ssh/github_deploy -N ""

# 2. Print the public key and copy all of it
cat ~/.ssh/github_deploy.pub
```

On GitHub: open this repo → **Settings** → **Deploy keys** → **Add deploy key**.
Give it a title (for example `ec2-practice`), paste the public key, leave
**Allow write access** off, and save.

Back on the EC2 instance, tell SSH to use that key for GitHub:

```bash
cat >> ~/.ssh/config <<'CONF'
Host github.com
  HostName github.com
  User git
  IdentityFile ~/.ssh/github_deploy
  IdentitiesOnly yes
CONF
chmod 600 ~/.ssh/config

# Test it. Type "yes" the first time. It should say you've authenticated.
ssh -T git@github.com
```

### 3. Clone and build

```bash
git clone git@github.com:developerbayazid/devops-practice-site.git
cd devops-practice-site
npm ci
NEXT_PUBLIC_APP_VERSION=v1 npm run build
```

Later updates are just `git pull` inside the folder (see "Deploy a new
version" below). Never share the private key (`~/.ssh/github_deploy`); only the
`.pub` file goes to GitHub. To cut the server off, delete the deploy key on
GitHub.

### Option A: static files behind Nginx (default)

```bash
sudo mkdir -p /var/www/devops-practice-site
sudo cp -r out/* /var/www/devops-practice-site/
```

`/etc/nginx/sites-available/devops-practice-site`:

```nginx
server {
    listen 80;
    server_name _;            # or your domain
    root /var/www/devops-practice-site;
    index index.html;

    location / {
        try_files $uri $uri/ $uri.html =404;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/devops-practice-site /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Open `http://<EC2 public IP>`.

### Option B: Node server with PM2 + Nginx reverse proxy

1. In `next.config.ts`, remove the line `output: "export",` and build again:

   ```bash
   npm run build
   ```

2. Run it with PM2:

   ```bash
   sudo npm install -g pm2
   pm2 start npm --name devops-practice-site -- start   # listens on port 3000
   pm2 save
   pm2 startup        # run the command it prints, so it starts after reboot
   ```

3. Nginx config:

   ```nginx
   server {
       listen 80;
       server_name _;

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

### Deploy a new version

```bash
cd devops-practice-site
git pull
npm ci
NEXT_PUBLIC_APP_VERSION=v2 npm run build
# Option A: sudo cp -r out/* /var/www/devops-practice-site/
# Option B: pm2 restart devops-practice-site
```

Reload the page. If the version and build time changed, the new deploy is live.

### Optional: HTTPS with a domain

When you have a domain, point an A record (for example in Route 53) at the
instance's public IP, set `server_name your-domain.com;` in the Nginx config,
then:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
sudo certbot renew --dry-run   # checks that auto-renewal works
```

Certbot gets a free certificate, adds HTTPS to Nginx and can redirect HTTP to
HTTPS. It renews on its own.

### Option C: Docker

```bash
docker build -t devops-practice-site --build-arg NEXT_PUBLIC_APP_VERSION=v2 .
docker run -d --name practice -p 80:80 devops-practice-site
```

The image builds with Node 26 and serves `out/` with Nginx.

### Option D: Vercel

Import the repo in Vercel (framework: Next.js). Set `NEXT_PUBLIC_APP_VERSION`
under Project Settings → Environment Variables. Every push to `main` deploys.

## Project layout

```
app/
  layout.tsx       page shell, metadata, theme script
  page.tsx         the landing page and its sections
  globals.css      all styles, light and dark theme
components/        interactive parts (topic filter, pipeline, roadmap,
                   deploy tabs, theme toggle, GSAP motion, Three.js scene)
lib/topics.ts      the topic list, easy to edit
next.config.ts     static export settings
Dockerfile         Node build + Nginx image
```
