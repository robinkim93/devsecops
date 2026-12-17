import { Home } from "@components/home";
import { metadataFor } from "@lib/i18n";

export const metadata = metadataFor("en", "title");

export default function Page() {
  return <Home lang="en" />;
}
