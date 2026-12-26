import type { NextConfig } from "next";

// Static export: `npm run build` writes plain HTML/CSS/JS to the `out/` folder,
// which Nginx (or any web server) can serve directly.
// To run it as a Node app with `npm start` / PM2 instead, remove the
// `output` line below and build again.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
