/** @type {import('next').NextConfig} */
// The Sufra showcase app (public/showcase/index.html) is the website: serve it at "/"
// and send the older Next.js screens there too.
const OLD = ["pos", "kitchen", "floor", "guest", "owner", "guardian", "inventory", "menu-import", "insights", "admin", "signup"];

const nextConfig = {
  reactStrictMode: true,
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
