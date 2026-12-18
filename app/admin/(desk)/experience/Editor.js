"use client";
import SectionEditor from "../../_components/SectionEditor";
import Field from "../../_components/Field";
import ListEditor from "../../_components/ListEditor";
import { newId } from "../../_components/newId";

export default function Editor({ initialData }) {
  return (
    <SectionEditor
      section="experience"
      title="experience"
      description="Jobs and internships on the about page."
      initialData={initialData}
    >
      {(data, patch, errors) => (
        <ListEditor
          items={data.jobs}
          onChange={(jobs) => patch({ jobs })}
          createItem={() => ({
            id: newId(),
            role: "",
            company: "",
            location: "",
            start: "",
            end: "",
          })}
          addLabel="add job"
          itemTitle={(item, i) => item.company || `Job ${i + 1}`}
          renderItem={(item, update, i) => (
            <>
              <Field
                label="role"
                value={item.role}
                onChange={(v) => update({ role: v })}
                error={errors[`jobs.${i}.role`]}
              />
              <Field
                label="company"
                value={item.company}
                onChange={(v) => update({ company: v })}
                error={errors[`jobs.${i}.company`]}
              />
              <Field
                label="location"
                value={item.location}
                onChange={(v) => update({ location: v })}
              />
              <div className="grid grid-cols-2 gap-4">
                <Field
                  label="start"
                  value={item.start}
                  onChange={(v) => update({ start: v })}
                />
                <Field
                  label="end"
                  value={item.end}
                  onChange={(v) => update({ end: v })}
                />
              </div>
            </>
          )}
        />
      )}
    </SectionEditor>
  );
}
