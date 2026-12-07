import { useState } from "react";

/*
 * Edit and Delete buttons for one record (admin only).
 * Delete asks "Yes, delete / Cancel" before it removes anything.
 */
export default function AdminActions({ onEdit, onDelete }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="hero-actions">
        <button
          className="button"
          type="button"
          onClick={async () => {
            await onDelete();
            setConfirming(false);
          }}
        >
          Yes, delete
        </button>
        <button className="button button-ghost" type="button" onClick={() => setConfirming(false)}>
          Cancel
        </button>
      </div>
    );
  }
  return (
    <div className="hero-actions">
      <button className="button button-ghost" type="button" onClick={onEdit}>
        Edit
      </button>
      <button className="button button-ghost" type="button" onClick={() => setConfirming(true)}>
        Delete
      </button>
    </div>
  );
}
