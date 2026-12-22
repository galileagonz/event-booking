// "export" genera un sitio estático (carpeta out/) para Cloudflare Pages o GitHub Pages.
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
