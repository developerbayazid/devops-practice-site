import type { NextConfig } from "next";

// A normal Next.js app: `npm run build`, then `npm start` serves it on
// port 3000. On EC2, PM2 keeps it running and Nginx sits in front.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"] },
    },
  },
};

export default nextConfig;
