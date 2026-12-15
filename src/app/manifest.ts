import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Batter Together — Growing Up in the Kitchen",
    short_name: "Batter Together",
    description:
      "Margot & Jo’s interactive family digital cookbook with Story Mode and Kitchen Mode.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6EE",
    theme_color: "#C84B4B",
  };
}
