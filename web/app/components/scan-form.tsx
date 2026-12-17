"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createScan } from "@lib/api";
import { href, messages, type Lang } from "@lib/i18n";
import { ErrorMessage } from "@components/error";
import { Field, SubmitButton } from "@components/field";

export const ScanForm: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = messages[lang].form;
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const { scan_id } = await createScan(url.trim(), lang);
      router.push(`${href(lang, "/result")}?id=${encodeURIComponent(scan_id)}`);
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  };

  return (
    <form
      className="flex w-full flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <Field
        id="url"
        label={t.label}
        inputMode="url"
        placeholder={t.placeholder}
        required
        value={url}
        onChange={(e) => setUrl(e.target.value)}
      />
      <SubmitButton loading={loading}>{loading ? t.loading : t.submit}</SubmitButton>
      {error ? <ErrorMessage message={error} /> : null}
    </form>
  );
};
