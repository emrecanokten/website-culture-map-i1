import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: [
    '@visx/geo',
    '@visx/zoom',
    '@visx/shape',
    '@visx/scale',
    '@visx/axis',
    '@visx/tooltip',
    '@visx/group',
    '@visx/responsive',
    '@visx/glyph',
    'topojson-client',
    'world-atlas',
  ],
};

export default nextConfig;
