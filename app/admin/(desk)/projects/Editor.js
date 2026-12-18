"use client";
import SectionEditor from "../../_components/SectionEditor";
import Field from "../../_components/Field";
import ListEditor from "../../_components/ListEditor";
import ImageUpload from "../../_components/ImageUpload";
import { newId } from "../../_components/newId";

export default function Editor({ initialData }) {
  return (
    <SectionEditor
      section="projects"
      title="projects"
      description="Cards on the work page, shown in this order."
      initialData={initialData}
    >
      {(data, patch, errors) => (
        <ListEditor
          items={data.items}
          onChange={(items) => patch({ items })}
          createItem={() => ({
            id: newId(),
            title: "",
            description: "",
            url: "",
            imageUrl: "",
            alt: "",
          })}
          addLabel="add project"
          itemTitle={(item, i) => item.title || `Project ${i + 1}`}
          renderItem={(item, update, i) => (
            <>
              <Field
                label="title"
                value={item.title}
                onChange={(v) => update({ title: v })}
                error={errors[`items.${i}.title`]}
              />
              <Field
                label="description"
                value={item.description}
                onChange={(v) => update({ description: v })}
              />
              <Field
                label="project url"
                value={item.url}
                onChange={(v) => update({ url: v })}
                error={errors[`items.${i}.url`]}
              />
              <ImageUpload
                value={item.imageUrl}
                onChange={(v) => update({ imageUrl: v })}
              />
              <Field
                label="image alt text"
                value={item.alt}
                onChange={(v) => update({ alt: v })}
              />
            </>
          )}
        />
      )}
    </SectionEditor>
  );
}
