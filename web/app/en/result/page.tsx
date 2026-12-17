import { ResultPage } from "@components/result-view";
import { metadataFor } from "@lib/i18n";

export const metadata = metadataFor("en", "result");

export default function Page() {
  return <ResultPage lang="en" />;
}
