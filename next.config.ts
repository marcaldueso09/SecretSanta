import type { NextConfig } from "next";

const config: NextConfig = {
  // Always put <title>/<meta> in <head>, never streamed into <body> (some browsers show them as text).
  htmlLimitedBots: /.*/,
};
export default config;
