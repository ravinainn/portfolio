"use client";
import SectionEditor from "../../_components/SectionEditor";
import Field from "../../_components/Field";
import ListEditor from "../../_components/ListEditor";
import { newId } from "../../_components/newId";

export default function Editor({ initialData }) {
  return (
    <SectionEditor
      section="education"
      title="education"
      description="Schools and degrees on the about page."
      initialData={initialData}
    >
      {(data, patch, errors) => (
        <ListEditor
          items={data.items}
          onChange={(items) => patch({ items })}
          createItem={() => ({
            id: newId(),
            school: "",
            location: "",
            course: "",
            marks: "",
            batch: "",
          })}
          addLabel="add school"
          itemTitle={(item, i) => item.school || `School ${i + 1}`}
          renderItem={(item, update, i) => (
            <>
              <Field
                label="school"
                value={item.school}
                onChange={(v) => update({ school: v })}
                error={errors[`items.${i}.school`]}
              />
              <Field
                label="location"
                value={item.location}
                onChange={(v) => update({ location: v })}
              />
              <Field
                label="course"
                value={item.course}
                onChange={(v) => update({ course: v })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="marks"
                  value={item.marks}
                  onChange={(v) => update({ marks: v })}
                />
                <Field
                  label="batch"
                  value={item.batch}
                  onChange={(v) => update({ batch: v })}
                />
              </div>
            </>
          )}
        />
      )}
    </SectionEditor>
  );
}
