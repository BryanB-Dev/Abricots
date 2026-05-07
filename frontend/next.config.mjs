import { dirname } from "path";
import { fileURLToPath } from "url";

const currentDirname = dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: currentDirname,
  },
};

export default nextConfig;
