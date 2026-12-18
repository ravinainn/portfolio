"use client";
import SectionEditor from "../../_components/SectionEditor";
import Field from "../../_components/Field";

export default function Editor({ initialData }) {
  return (
    <SectionEditor
      section="hero"
      title="hero"
      description="Headline and badge on the work page. The button shows only if both text and link are set."
      initialData={initialData}
    >
      {(data, patch, errors) => (
        <>
          <Field
            label="headline"
            multiline
            value={data.headline}
            onChange={(v) => patch({ headline: v })}
            error={errors.headline}
          />
          <Field
            label="badge"
            value={data.badge}
            onChange={(v) => patch({ badge: v })}
          />
          <Field
            label="cta text"
            value={data.ctaText}
            onChange={(v) => patch({ ctaText: v })}
          />
          <Field
            label="cta link"
            value={data.ctaHref}
            onChange={(v) => patch({ ctaHref: v })}
          />
        </>
      )}
    </SectionEditor>
  );
}
