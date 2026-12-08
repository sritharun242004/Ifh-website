"use client";
import { useState } from "react";
import { Trash2 } from "lucide-react";

/**
 * "Delete record" at the foot of a details panel. Two steps: the button asks, the second button
 * deletes. Permanent, so the question names the person and says it can't be undone.
 */
export default function DeleteRecord({ name, onDelete }: { name: string; onDelete: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const confirm = async () => {
    setBusy(true);
    setErr("");
    try {
      await onDelete();
    } catch (e) {
      setErr(`Couldn't delete: ${(e as Error).message}. Try again.`);
      setBusy(false);
    }
  };

  return (
    <div className="dangerZone">
      {!asking ? (
        <button type="button" className="btn small danger" onClick={() => setAsking(true)}>
          <Trash2 size={14} /> Delete record
        </button>
      ) : (
        <div role="alertdialog" aria-labelledby="delQ" className="dangerAsk">
          <p id="delQ">
            Delete <b>{name}</b> permanently? This can&rsquo;t be undone.
          </p>
          <div className="dangerBtns">
            <button type="button" className="btn small" onClick={() => setAsking(false)} disabled={busy} autoFocus>
              Cancel
            </button>
            <button type="button" className="btn small danger solid" onClick={confirm} disabled={busy}>
              <Trash2 size={14} /> {busy ? "Deleting…" : "Delete"}
            </button>
          </div>
        </div>
      )}
      {err && <p className="admin__err" style={{ padding: "8px 0 0" }}>{err}</p>}
    </div>
  );
}
