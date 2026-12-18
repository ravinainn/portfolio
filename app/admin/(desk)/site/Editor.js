"use client";
import SectionEditor from "../../_components/SectionEditor";
import Field from "../../_components/Field";
import ListEditor from "../../_components/ListEditor";

export default function Editor({ initialData }) {
  return (
    <SectionEditor
      section="site"
      title="site & navigation"
      description="Page title, description, brand, nav links and footer."
      initialData={initialData}
    >
      {(data, patch, errors) => (
        <>
          <Field
            label="title"
            value={data.title}
            onChange={(v) => patch({ title: v })}
            error={errors.title}
          />
          <Field
            label="description"
            multiline
            value={data.description}
            onChange={(v) => patch({ description: v })}
            error={errors.description}
          />
          <Field
            label="brand"
            value={data.brand}
            onChange={(v) => patch({ brand: v })}
            error={errors.brand}
          />
          <Field
            label="footer name"
            value={data.footerName}
            onChange={(v) => patch({ footerName: v })}
            error={errors.footerName}
          />
          <div className="flex flex-col gap-2">
            <h2 className="text-xs font-extrabold">NAV LINKS</h2>
            <ListEditor
              items={data.navLinks}
              onChange={(navLinks) => patch({ navLinks })}
              createItem={() => ({ label: "", href: "/" })}
              addLabel="add link"
              itemTitle={(item, i) => item.label || `Link ${i + 1}`}
              renderItem={(item, update, i) => (
                <>
                  <Field
                    label="label"
                    value={item.label}
                    onChange={(v) => update({ label: v })}
                    error={errors[`navLinks.${i}.label`]}
                  />
                  <Field
                    label="href"
                    value={item.href}
                    onChange={(v) => update({ href: v })}
                    error={errors[`navLinks.${i}.href`]}
                  />
                </>
              )}
            />
          </div>
        </>
      )}
    </SectionEditor>
  );
}
