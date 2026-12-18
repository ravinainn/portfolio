"use client";
import SectionEditor from "../../_components/SectionEditor";
import Field from "../../_components/Field";

export default function Editor({ initialData }) {
  return (
    <SectionEditor
      section="connect"
      title="connect"
      description="Contact heading, email and resume link on the about page."
      initialData={initialData}
    >
      {(data, patch, errors) => (
        <>
          <Field
            label="heading"
            value={data.heading}
            onChange={(v) => patch({ heading: v })}
            error={errors.heading}
          />
          <Field
            label="email"
            type="email"
            value={data.email}
            onChange={(v) => patch({ email: v })}
            error={errors.email}
          />
          <Field
            label="resume url"
            value={data.resumeUrl}
            onChange={(v) => patch({ resumeUrl: v })}
          />
        </>
      )}
    </SectionEditor>
  );
}
