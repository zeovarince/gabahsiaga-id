import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "GABAHSIAGA-ID · Koordinasi Pengeringan Gabah",
    short_name: "GabahSiaga",
    description: "Koordinasi pengeringan gabah berbasis risiko untuk petani dan pengelola pengering.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#f1f7f1",
    theme_color: "#123d2b",
    categories: ["agriculture", "productivity"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
