"use client";

export function Rating({ value, onChange }: { value: number; onChange?: (value: number) => void }) {
  return (
    <div className="row" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          className="button secondary"
          style={{ minHeight: 32, padding: "0 9px", color: star <= value ? "var(--amber)" : "var(--muted)" }}
          key={star}
          onClick={() => onChange?.(star)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
