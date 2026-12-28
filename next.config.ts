import type { NextConfig } from "next";

const { pathname } = new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");

const config: NextConfig = {
  basePath: pathname.replace(/\/$/, ""),
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { globalNotFound: true },
};

export default config;
