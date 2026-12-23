import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest { return { name: "FEEL PARFUMS", short_name: "FEEL", start_url: "/", display: "browser", background_color: "#f7f4ee", theme_color: "#171717", icons: [192, 512].map((s) => ({ src: `/brand/icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })) }; }
