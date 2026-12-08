/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Lets a scratch `--dev` instance compile into its own folder without touching
  // the production build that the local server is serving.
  distDir: process.env.PORTFOLIO_DIST_DIR || ".next",
  async headers() {
    return [
      {
        source: "/assets/home/optimized-v1/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ]
  },
}

export default nextConfig
