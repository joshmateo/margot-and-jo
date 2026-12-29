import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Batter Together — Growing Up in the Kitchen",
    short_name: "Batter Together",
    description:
      "Christine Chang & Margot Mateo’s interactive family digital cookbook with Story Mode and Kitchen Mode.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#D0E8EF",
  };
}
