export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so catalogue text can never close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}
