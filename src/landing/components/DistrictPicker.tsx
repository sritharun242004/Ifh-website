"use client";

import { useMemo, useRef, useState } from "react";
import { config } from "@/landing/config";
import { searchDistricts } from "@/landing/lib/geo";

/**
 * District field for both forms: a button that opens a bottom sheet with every Tamil Nadu
 * district. Type to narrow the list (Enter picks the top match); with an empty search the
 * launch districts come first, then all districts A–Z.
 */
export function DistrictPicker({
  id,
  label,
  placeholder,
  sheetTitle,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  sheetTitle: string;
  value: string;
  error?: string;
  onChange: (district: string) => void;
}) {
  const sheet = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");

  const query = q.trim().toLowerCase();
  const matches = useMemo(() => searchDistricts(query), [query]);

  const open = () => {
    setQ("");
    sheet.current?.showModal();
    // Desktop: start typing straight away. Phones: don't pop the keyboard over the list.
    if (matchMedia("(pointer: fine)").matches) requestAnimationFrame(() => search.current?.focus());
  };
  const pick = (d: string) => {
    onChange(d);
    sheet.current?.close();
    document.getElementById(id)?.focus();
  };

  const option = (d: string) => (
    <button key={d} type="button" role="radio" aria-checked={value === d} className="sheet-option" onClick={() => pick(d)}>
      {d}
      {value === d && <Check />}
    </button>
  );

  return (
    <div className="field">
      <span className="label" id={`${id}-label`}>
        {label}
      </span>
      <button
        type="button"
        id={id}
        className={`select-btn${value ? "" : " is-empty"}${error ? " is-invalid" : ""}`}
        aria-labelledby={`${id}-label ${id}`}
        aria-haspopup="dialog"
        aria-describedby={error ? `${id}-err` : undefined}
        onClick={open}
      >
        <span>{value || placeholder}</span>
        <Chevron />
      </button>
      {error && (
        <p className="err" id={`${id}-err`}>
          {error}
        </p>
      )}

      <dialog
        ref={sheet}
        className="sheet sheet-tall"
        aria-labelledby={`${id}-title`}
        onClick={(e) => e.target === e.currentTarget && sheet.current?.close()}
      >
        <div className="sheet-inner">
          <span className="sheet-grip" aria-hidden="true" />
          <p className="sheet-title" id={`${id}-title`}>
            {sheetTitle}
          </p>
          <label className="sheet-search">
            <SearchIcon />
            <input
              ref={search}
              type="search"
              inputMode="search"
              autoComplete="off"
              enterKeyHint="done"
              placeholder="Type your district"
              aria-label="Search districts"
              aria-controls={`${id}-list`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (matches[0]) pick(matches[0]);
                }
              }}
            />
          </label>
          <div className="sheet-scroll" id={`${id}-list`} role="radiogroup" aria-labelledby={`${id}-title`}>
            {query ? (
              matches.length ? (
                <div className="sheet-options">{matches.map(option)}</div>
              ) : (
                <p className="sheet-empty">No district matches &ldquo;{q.trim()}&rdquo;. Check the spelling.</p>
              )
            ) : (
              <>
                <p className="sheet-group">Where we&rsquo;re starting</p>
                <div className="sheet-options">{config.launchDistricts.map(option)}</div>
                <p className="sheet-group">All districts</p>
                <div className="sheet-options">{config.districts.map(option)}</div>
              </>
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5 10 17l9-10" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}
