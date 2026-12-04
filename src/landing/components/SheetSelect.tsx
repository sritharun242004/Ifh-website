"use client";

import { useId, useRef } from "react";

/**
 * A dropdown in the form's own style: a select-looking button that opens the bottom sheet
 * (the same pattern as the town picker). Options are a radiogroup; picking one closes the sheet.
 */
export function SheetSelect<T extends string>({
  label,
  sheetTitle,
  options,
  value,
  onChange,
  error,
  placeholder,
  optional,
  buttonId,
}: {
  label: string;
  sheetTitle: string;
  options: readonly T[];
  value: T | "";
  onChange: (v: T) => void;
  error?: string;
  /** Shown while nothing is picked (defaults to the sheet title). */
  placeholder?: string;
  /** "Optional" tag text next to the label. */
  optional?: string;
  /** Id for the button, so a form can focus it on error. */
  buttonId?: string;
}) {
  const uid = useId();
  const sheet = useRef<HTMLDialogElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <div className="field">
      <span className="label" id={`${uid}-label`}>
        {label}
        {optional && <span className="optional">{optional}</span>}
      </span>
      <button
        ref={btn}
        type="button"
        id={buttonId ?? `${uid}-btn`}
        className={`select-btn${value ? "" : " is-empty"}${error ? " is-invalid" : ""}`}
        aria-labelledby={`${uid}-label ${buttonId ?? `${uid}-btn`}`}
        aria-haspopup="dialog"
        aria-describedby={error ? `${uid}-err` : undefined}
        onClick={() => sheet.current?.showModal()}
      >
        <span>{value || placeholder || sheetTitle}</span>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {error && (
        <p className="err" id={`${uid}-err`}>
          {error}
        </p>
      )}
      <dialog
        ref={sheet}
        className="sheet"
        aria-labelledby={`${uid}-title`}
        onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
      >
        <div className="sheet-inner">
          <span className="sheet-grip" aria-hidden="true" />
          <p className="sheet-title" id={`${uid}-title`}>
            {sheetTitle}
          </p>
          <div className="sheet-options" role="radiogroup" aria-labelledby={`${uid}-title`}>
            {options.map((o) => (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={value === o}
                className="sheet-option"
                onClick={() => {
                  onChange(o);
                  sheet.current?.close();
                  btn.current?.focus();
                }}
              >
                {o}
                {value === o && (
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5 10 17l9-10" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
