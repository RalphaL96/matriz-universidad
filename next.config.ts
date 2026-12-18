import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // AR Quick Look (iPhone) necesita el tipo correcto para abrir los modelos de la maqueta
  async headers() {
    return [{ source: "/ar/usdz/:archivo*", headers: [{ key: "Content-Type", value: "model/vnd.usdz+zip" }] }];
  },
};

export default nextConfig;
