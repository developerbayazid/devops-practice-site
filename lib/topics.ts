// Topic data, shared by the page (server) and the topic grid (client).

export type Group =
  | "Linux"
  | "AWS"
  | "Containers"
  | "CI/CD"
  | "IaC"
  | "Observability"
  | "Security";

export type Topic = {
  name: string;
  group: Group;
  text: string;
  idea: string;
};

export const topics: Topic[] = [
  { name: "Linux", group: "Linux", text: "Users, permissions, services and the shell.", idea: "Create a deploy user, give it sudo, and turn off password SSH login." },
  { name: "Bash scripting", group: "Linux", text: "Automate the commands you type every day.", idea: "Write a deploy.sh that pulls, builds and copies the site in one go." },
  { name: "Networking & DNS", group: "Linux", text: "IPs, ports, DNS records and how a request travels.", idea: "Trace a request to this site with dig, curl -v and ss -tlnp." },
  { name: "Nginx", group: "Linux", text: "Static hosting and reverse proxying.", idea: "Put Nginx in front of the app on port 3000, then add gzip and cache headers." },
  { name: "PM2", group: "Linux", text: "Keep a Node app running and restart it.", idea: "Run the site with next start under PM2 and make it survive a reboot." },
  { name: "EC2", group: "AWS", text: "Launch, connect to and size a server.", idea: "Launch a small Ubuntu instance, install Node 26 and serve this site on port 80." },
  { name: "VPC", group: "AWS", text: "Subnets, route tables and security groups.", idea: "Build a VPC with one public subnet and allow only ports 22, 80 and 443." },
  { name: "S3", group: "AWS", text: "Object storage, also for static websites.", idea: "Create a bucket, upload a few images and serve them on this page." },
  { name: "CloudFront", group: "AWS", text: "A CDN in front of S3 or a server.", idea: "Put CloudFront in front of the S3 bucket and lock the bucket to it." },
  { name: "Route 53", group: "AWS", text: "Domains and DNS records on AWS.", idea: "Point a subdomain at your server with an A record and test it with dig." },
  { name: "Load balancers", group: "AWS", text: "Spread traffic across healthy servers.", idea: "Put two servers behind an Application Load Balancer with a health check." },
  { name: "Auto Scaling", group: "AWS", text: "Add and remove servers with demand.", idea: "Create a launch template and a group that keeps two instances running." },
  { name: "RDS", group: "AWS", text: "Managed databases like PostgreSQL.", idea: "Create a small PostgreSQL instance in a private subnet and connect from EC2." },
  { name: "Lambda", group: "AWS", text: "Run code without managing servers.", idea: "Write a function that checks this site every five minutes and logs the status." },
  { name: "ECS & EKS", group: "AWS", text: "Run containers on AWS.", idea: "Run this site's Docker image as an ECS service on Fargate." },
  { name: "Docker", group: "Containers", text: "Images, containers and registries.", idea: "Write a Dockerfile for this site, build the image and run it on port 80." },
  { name: "Docker Compose", group: "Containers", text: "Run several containers together.", idea: "Run the site next to a reverse proxy container with one compose file." },
  { name: "Kubernetes", group: "Containers", text: "Pods, deployments and services at scale.", idea: "Run the image as a Deployment with two replicas behind a Service." },
  { name: "Helm", group: "Containers", text: "Package Kubernetes apps as charts.", idea: "Turn the Deployment and Service into a chart with the version as a value." },
  { name: "Git & GitHub", group: "CI/CD", text: "Branches, pull requests and team workflows.", idea: "Add a deploy key to this repo and clone it on the server over SSH." },
  { name: "GitHub Actions", group: "CI/CD", text: "Workflows that run on every push.", idea: "Build and type-check the site on every push to main." },
  { name: "Jenkins", group: "CI/CD", text: "A self-hosted automation server.", idea: "Run Jenkins in Docker and add a pipeline that builds this repo." },
  { name: "Argo CD & GitOps", group: "CI/CD", text: "Git as the source of truth for deploys.", idea: "Let Argo CD sync your Helm chart from Git into a cluster." },
  { name: "Terraform", group: "IaC", text: "Infrastructure written as code.", idea: "Create the EC2 instance and its security group from code, then destroy it." },
  { name: "Ansible", group: "IaC", text: "Configure many servers the same way.", idea: "Write a playbook that installs Node 26, Nginx and this site." },
  { name: "Prometheus", group: "Observability", text: "Collect and query metrics.", idea: "Scrape node_exporter on your server and query CPU use." },
  { name: "Grafana", group: "Observability", text: "Dashboards and alerts.", idea: "Build a dashboard for CPU, memory and Nginx requests." },
  { name: "Logs: ELK & Loki", group: "Observability", text: "Search logs from every server in one place.", idea: "Ship the Nginx access log to Loki and filter 404s in Grafana." },
  { name: "CloudWatch", group: "Observability", text: "Metrics, logs and alarms on AWS.", idea: "Create an alarm that emails you when CPU stays above 80%." },
  { name: "SRE & incidents", group: "Observability", text: "Uptime goals, on-call and postmortems.", idea: "Break the site on purpose, fix it, and write a one-page postmortem." },
  { name: "IAM", group: "Security", text: "Users, roles and least privilege.", idea: "Give the server an IAM role that can read one S3 bucket and nothing else." },
  { name: "Secrets management", group: "Security", text: "Keep keys and passwords out of code.", idea: "Store a value in Secrets Manager and read it from the server with its role." },
  { name: "HTTPS & certificates", group: "Security", text: "TLS for every site you deploy.", idea: "Add a free certificate with Certbot and redirect HTTP to HTTPS." },
];

export const groups: ("All" | Group)[] = [
  "All",
  "Linux",
  "AWS",
  "Containers",
  "CI/CD",
  "IaC",
  "Observability",
  "Security",
];
