"use client";
import SectionEditor from "../../_components/SectionEditor";
import Field from "../../_components/Field";
import ListEditor from "../../_components/ListEditor";
import { newId } from "../../_components/newId";

export default function Editor({ initialData }) {
  return (
    <SectionEditor
      section="skills"
      title="skills"
      description="Skill groups on the about page."
      initialData={initialData}
    >
      {(data, patch, errors) => (
        <ListEditor
          items={data.groups}
          onChange={(groups) => patch({ groups })}
          createItem={() => ({ id: newId(), domain: "", skills: "" })}
          addLabel="add group"
          itemTitle={(item, i) => item.domain || `Group ${i + 1}`}
          renderItem={(item, update, i) => (
            <>
              <Field
                label="domain"
                value={item.domain}
                onChange={(v) => update({ domain: v })}
                error={errors[`groups.${i}.domain`]}
              />
              <Field
                label="skills"
                multiline
                value={item.skills}
                onChange={(v) => update({ skills: v })}
                hint="Comma separated, shown as written."
              />
            </>
          )}
        />
      )}
    </SectionEditor>
  );
}
