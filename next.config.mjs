/** @type {import('next').NextConfig} */
// The Sufra showcase app (public/showcase/index.html) is the website: serve it at "/"
// and send the older Next.js screens there too.
const OLD = ["pos", "kitchen", "floor", "guest", "owner", "guardian", "inventory", "menu-import", "insights", "admin", "signup"];

const nextConfig = {
  reactStrictMode: true,
  // Dish photos are resized, converted to WebP/AVIF and cached on Vercel's CDN.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "www.themealdb.com", pathname: "/images/**" },
      { protocol: "https", hostname: "www.thecocktaildb.com", pathname: "/images/**" },
    ],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/showcase/index.html" }] };
  },
  async redirects() {
    return [
      ...OLD.map((p) => ({ source: `/${p}`, destination: "/", permanent: false })),
      { source: "/showcase", destination: "/", permanent: false },
    ];
  },
};
export default nextConfig;
