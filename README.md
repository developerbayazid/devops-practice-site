# DevOps Practice Site

A landing page built with Next.js and GSAP. It has no database, no API and
no tracking. It exists to be deployed again and again while practising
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
npm run build      # builds the app into .next/
npm start          # serves it on http://localhost:3000
```

Set the version shown on the page before a build:

```bash
NEXT_PUBLIC_APP_VERSION=v2 NEXT_PUBLIC_DEPLOY_TARGET=ec2-pm2 npm run build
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
cd ~
git clone git@github.com:developerbayazid/devops-practice-site.git
cd devops-practice-site
npm ci
NEXT_PUBLIC_APP_VERSION=v1 npm run build
```

Clone it into your home folder as your normal user, not with `sudo`. Later
updates are a `git pull` inside the folder (see "Update after git pull" below). Never share the private key (`~/.ssh/github_deploy`); only the
`.pub` file goes to GitHub. To cut the server off, delete the deploy key on
GitHub.

### 4. Run it with PM2

PM2 keeps the app running on port 3000, restarts it if it crashes, and starts
it again after a reboot.

```bash
sudo npm install -g pm2
cd ~/devops-practice-site
pm2 start npm --name devops-practice-site -- start
pm2 status                       # should show "online"
curl -I http://localhost:3000    # should answer 200

pm2 save
pm2 startup                      # run the command it prints, then pm2 save again
```

Useful later: `pm2 logs devops-practice-site`, `pm2 restart devops-practice-site`.

(If you installed Node with nvm, install PM2 without `sudo`: `npm install -g pm2`.)

### 5. Put Nginx in front

Nginx listens on port 80 (and 443 after HTTPS) and passes every request to the
app on `localhost:3000`. Port 3000 is never opened to the internet.

`/etc/nginx/sites-available/devops-practice-site`:

```nginx
server {
    listen 80;
    server_name _;            # later: your-domain.com www.your-domain.com

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/devops-practice-site /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Open `http://<EC2 public IP>`. You should see the site.

### Update after git pull

```bash
cd ~/devops-practice-site
git pull
npm ci
NEXT_PUBLIC_APP_VERSION=v2 npm run build
pm2 restart devops-practice-site
```

Reload the page. If the version and build time changed, the new deploy is live.

### HTTPS (SSL) with Certbot

You need a domain for this. Certbot gets a free Let's Encrypt certificate and
sets up HTTPS in Nginx for you.

1. **Give the instance a fixed IP.** In EC2, allocate an **Elastic IP** and
   associate it with the instance, so the address doesn't change on restart.
2. **Point the domain at it.** Add an **A record** for `your-domain.com` (and
   `www` if you want it) with the Elastic IP, in Route 53 or wherever your DNS
   is. Check with `dig +short your-domain.com`.
3. **Open the ports.** The instance's security group must allow **80** and
   **443** from anywhere (and the UFW rules below, if you turn UFW on).
4. **Set the domain in Nginx.** In `/etc/nginx/sites-available/devops-practice-site`
   change `server_name _;` to:

   ```nginx
   server_name your-domain.com www.your-domain.com;
   ```

   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

5. **Install Certbot** (the way the Certbot project recommends, with snap):

   ```bash
   sudo snap install --classic certbot
   sudo ln -sf /snap/bin/certbot /usr/bin/certbot
   ```

   (Or with apt: `sudo apt install -y certbot python3-certbot-nginx`.)

6. **Get the certificate and turn on HTTPS:**

   ```bash
   sudo certbot --nginx -d your-domain.com -d www.your-domain.com
   ```

   Enter your email, accept the terms, and Certbot edits the Nginx config,
   adding HTTPS and a redirect from HTTP to HTTPS.

7. **Check auto-renewal.** Certificates last 90 days and renew on their own:

   ```bash
   sudo certbot renew --dry-run
   systemctl list-timers | grep -i certbot
   ```

Open `https://your-domain.com` to see the lock icon.

### Firewall with UFW

The **AWS security group** is the outer firewall, in front of the instance.
**UFW** is a second firewall on the server itself. Use both: open only what
you need in each.

> **Careful:** if you connect with SSH, allow SSH **before** you enable UFW,
> or you will lock yourself out. If you only use **Session Manager**, you
> don't need SSH open at all (Session Manager doesn't use port 22).

```bash
sudo ufw status                  # usually "inactive" on a new server

sudo ufw default deny incoming   # block everything coming in...
sudo ufw default allow outgoing  # ...but let the server reach out

sudo ufw allow OpenSSH           # port 22 (skip if you use only Session Manager)
sudo ufw allow 'Nginx Full'      # ports 80 and 443
# Don't open port 3000: Nginx reaches the app on localhost.

sudo ufw enable
sudo ufw status verbose
```

Changing rules later:

```bash
sudo ufw status numbered         # list rules with numbers
sudo ufw delete 3                # delete rule number 3
sudo ufw delete allow 'Nginx HTTP'   # or delete by name
sudo ufw disable                 # turn the firewall off
```

Matching security group rules: **80** and **443** from `0.0.0.0/0`, and **22**
only from your own IP (or not at all with Session Manager).

## Other ways to deploy

### Docker

```bash
docker build -t devops-practice-site --build-arg NEXT_PUBLIC_APP_VERSION=v2 .
docker run -d --name practice -p 80:3000 devops-practice-site
```

The image builds with Node 26 and runs the app with `next start` on port 3000.

### Vercel

Import the repo in Vercel (framework: Next.js). Set `NEXT_PUBLIC_APP_VERSION`
under Project Settings → Environment Variables. Every push to `main` deploys.

## Project layout

```
app/
  layout.tsx       page shell, metadata, theme script
  page.tsx         the landing page and its sections
  globals.css      all styles, light and dark theme
components/        interactive parts (topic filter, pipeline, roadmap,
                   deploy tabs, theme toggle, GSAP motion, architecture diagram)
lib/topics.ts      the topic list, easy to edit
next.config.ts     Next.js settings
Dockerfile         Node build + Next.js server image
```
