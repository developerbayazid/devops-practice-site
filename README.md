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

## Deploy on Ubuntu EC2

Security group: allow port 22 (or use Session Manager) and port 80 (and 443 for HTTPS).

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

### 2. Get the code and build

The repo is private, so use a GitHub deploy key or a personal access token.

```bash
git clone git@github.com:developerbayazid/devops-practice-site.git
cd devops-practice-site
npm ci
NEXT_PUBLIC_APP_VERSION=v1 npm run build
```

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
