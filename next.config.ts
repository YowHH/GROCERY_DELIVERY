import type { NextConfig } from "next";

const allowedDevOrigins = ['172.27.193.13', '192.168.31.88', '10.16.188.185', '10.217.172.13', '10.16.155.220', '10.10.184.78', 
  '10.16.245.85', '962vj2191iv1.vicp.fun', '4b5cb45cfc95d7.app.lhr.life' ]

const nextConfig: NextConfig = {
  allowedDevOrigins,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    proxyClientMaxBodySize: 25 * 1024 * 1024,
  },
  images: {
        unoptimized: true,
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'lh3.googleusercontent.com',
                pathname: '/**',
            },
            {hostname: "res.cloudinary.com"}
        ],
    },
};

export default nextConfig;