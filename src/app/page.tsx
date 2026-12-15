import { CookbookHome } from "@/components/cookbook/cookbook-home";
import { SiteHeader } from "@/components/cookbook/site-header";
import { getCookbook } from "@/lib/cookbook";

export default function HomePage() {
  const cookbook = getCookbook();
  return (
    <>
      <SiteHeader />
      <CookbookHome cookbook={cookbook} />
    </>
  );
}
