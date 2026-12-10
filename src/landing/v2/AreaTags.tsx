"use client";

import { useState } from "react";
import { X } from "lucide-react";

const MAX_TAGS = 5;

/**
 * Further location preferences inside the chosen district, typed as tags
 * ("Courtallam Road", "Varkala Palam side", "ITI side"). Enter or comma adds one.
 * The value is the tags joined with ", " so it saves into the same `area` field.
 */
export function AreaTags({
  id,
  label,
  hint,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: string;
  error?: string;
  onChange: (joined: string) => void;
}) {
  const tags = value ? value.split(", ").filter(Boolean) : [];
  const [draft, setDraft] = useState("");

  const commit = (raw: string) => {
    const t = raw.trim().replace(/\s+/g, " ").replace(/,+$/, "");
    if (t.length < 2 || tags.some((x) => x.toLowerCase() === t.toLowerCase()) || tags.length >= MAX_TAGS) return;
    const next = [...tags, t.slice(0, 40)];
    if (next.join(", ").length > 120) return;
    onChange(next.join(", "));
    setDraft("");
  };
  const remove = (t: string) => onChange(tags.filter((x) => x !== t).join(", "));

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={`v2-tags${error ? " is-invalid" : ""}`}>
        {tags.map((t) => (
          <span key={t} className="v2-tag">
            {t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => remove(t)}>
              <X size={14} strokeWidth={2.6} />
            </button>
          </span>
        ))}
        {tags.length < MAX_TAGS && (
          <input
            id={id}
            type="text"
            enterKeyHint="enter"
            autoComplete="off"
            placeholder={tags.length ? "Add another area" : "Eg. Courtallam Road"}
            value={draft}
            aria-invalid={!!error}
            aria-describedby={`${id}-hint${error ? ` ${id}-err` : ""}`}
            onChange={(e) => {
              const v = e.target.value;
              if (v.endsWith(",")) commit(v);
              else setDraft(v);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commit(draft);
              } else if (e.key === "Backspace" && !draft && tags.length) {
                remove(tags[tags.length - 1]);
              }
            }}
            onBlur={() => draft && commit(draft)}
          />
        )}
      </div>
      <p className="hint" id={`${id}-hint`}>
        {hint}
      </p>
      {error && (
        <p className="err" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  );
}
