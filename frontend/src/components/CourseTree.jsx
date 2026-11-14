import { useState } from "react";

/** Cây học liệu 3 tầng (Khóa > Chương > Chuyên đề). Bấm chuyên đề để mở. */
export default function CourseTree({ tree, selectedId, onSelect }) {
  const [open, setOpen] = useState({});
  const toggle = (key) => setOpen((o) => ({ ...o, [key]: !o[key] }));

  return (
    <ul className="space-y-1 text-sm">
      {tree.map((course) => (
        <li key={course.id}>
          <button className="w-full rounded px-2 py-1 text-left font-semibold hover:bg-slate-100" onClick={() => toggle(course.id)}>
            {open[course.id] ? "▾" : "▸"} {course.name}
          </button>
          {open[course.id] && (
            <ul className="ml-3 border-l pl-2">
              {course.chapters.map((ch) => (
                <li key={ch.id}>
                  <button className="w-full rounded px-2 py-1 text-left hover:bg-slate-100" onClick={() => toggle(ch.id)}>
                    {open[ch.id] ? "▾" : "▸"} {ch.name}
                  </button>
                  {open[ch.id] && (
                    <ul className="ml-3 border-l pl-2">
                      {ch.topics.map((t) => (
                        <li key={t.id}>
                          <button
                            className={`w-full rounded px-2 py-1 text-left ${selectedId === t.id ? "bg-slate-900 text-white" : "hover:bg-slate-100"}`}
                            onClick={() => onSelect(t.id)}
                          >
                            <span className="font-mono text-xs opacity-70">{t.id}</span> {t.name}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
