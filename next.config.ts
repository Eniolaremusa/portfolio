import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack(config, { dev }) {
    // DialKit's tuning panels are for development only. Production builds get a stand-in that
    // returns each control's default value, so none of DialKit ships to the live site.
    if (!dev) {
      config.resolve.alias = {
        ...config.resolve.alias,
        "dialkit/styles.css$": path.resolve(__dirname, "lib/dialkit-stub/styles.css"),
        dialkit$: path.resolve(__dirname, "lib/dialkit-stub/index.tsx"),
      };
    }
    return config;
  },
};

export default nextConfig;
