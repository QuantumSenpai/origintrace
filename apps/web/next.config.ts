import type { NextConfig } from "next";
import { resolve } from "node:path";

const nextConfig: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: resolve(process.cwd(), "../.."),
};

export default nextConfig;
