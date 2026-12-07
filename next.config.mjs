/** @type {import('next').NextConfig} */
// The Next.js app is the website. The standalone showcase stays available at /showcase.
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [{ source: "/showcase", destination: "/showcase/index.html" }];
  },
};
export default nextConfig;
