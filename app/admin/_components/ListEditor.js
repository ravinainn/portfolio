"use client";

// Generic add / remove / reorder list.
// renderItem(item, update) where update(patch) merges fields into the item.
export default function ListEditor({
  items,
  onChange,
  renderItem,
  createItem,
  addLabel = "add item",
  itemTitle = (item, i) => `Item ${i + 1}`,
}) {
  const update = (index, patch) =>
    onChange(items.map((it, i) => (i === index ? { ...it, ...patch } : it)));

  const remove = (index) => onChange(items.filter((_, i) => i !== index));

  const move = (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const btn =
    "text-xs border border-gray-300 rounded-sm px-2 py-1 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="flex flex-col gap-4">
      {items.map((item, index) => (
        <div
          key={item.id || index}
          className="border border-gray-300 rounded-sm p-4 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase">
              {itemTitle(item, index)}
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                className={btn}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                up
              </button>
              <button
                type="button"
                className={btn}
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
              >
                down
              </button>
              <button
                type="button"
                className={`${btn} text-red-600`}
                onClick={() => remove(index)}
              >
                remove
              </button>
            </div>
          </div>
          {renderItem(item, (patch) => update(index, patch), index)}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, createItem()])}
        className="text-sm w-fit font-semibold border border-gray-300 rounded-3xl px-6 py-2 hover:bg-gray-100"
      >
        + {addLabel}
      </button>
    </div>
  );
}
