"use client";

import { useId } from "react";

/* Small field building blocks shared by the owner and tenant forms (same look as the rest). */

function Err({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p className="err" id={id}>
      {text}
    </p>
  ) : null;
}

/** One choice from a set of chips (radio group). `firstId` lets the form focus it on error. */
export function ChoiceChips<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
  firstId,
  wide = false,
  optional,
}: {
  label: string;
  options: readonly T[];
  value: T | "";
  onChange: (v: T) => void;
  error?: string;
  firstId?: string;
  wide?: boolean;
  optional?: string;
}) {
  const uid = useId();
  return (
    <fieldset className="field" aria-describedby={error ? `${uid}-err` : undefined}>
      <legend>
        {label}
        {optional && <span className="optional">{optional}</span>}
      </legend>
      <div className={`chips${wide ? " chips-wide" : ""}`}>
        {options.map((o, i) => (
          <label key={o} className="chip">
            <input
              id={i === 0 ? firstId : undefined}
              type="radio"
              name={uid}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
            />
            <span>{o}</span>
          </label>
        ))}
      </div>
      <Err id={`${uid}-err`} text={error} />
    </fieldset>
  );
}

/** Any number of choices from a set of chips (checkboxes). */
export function MultiChips<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
  optional,
}: {
  label: string;
  hint?: string;
  options: readonly T[];
  value: T[];
  onChange: (v: T[]) => void;
  optional?: string;
}) {
  return (
    <fieldset className="field">
      <legend>
        {label}
        {optional && <span className="optional">{optional}</span>}
      </legend>
      {hint && <p className="field-hint">{hint}</p>}
      <div className="chips chips-wide">
        {options.map((o) => (
          <label key={o} className="chip chip-multi">
            <input
              type="checkbox"
              value={o}
              checked={value.includes(o)}
              onChange={(e) => onChange(e.target.checked ? [...value, o] : value.filter((x) => x !== o))}
            />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Optional free-text box. */
export function NotesField({
  label,
  placeholder,
  value,
  onChange,
  optional,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  optional?: string;
}) {
  const uid = useId();
  return (
    <div className="field">
      <label htmlFor={uid}>
        {label}
        {optional && <span className="optional">{optional}</span>}
      </label>
      <textarea id={uid} rows={3} maxLength={500} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** Date picker shown under a "Specific date" choice. */
export function DateField({
  id,
  label,
  min,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  min: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div className="field field-sub">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="date"
        className={value ? "" : "is-empty"}
        min={min || undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-err` : undefined}
      />
      <Err id={`${id}-err`} text={error} />
    </div>
  );
}
