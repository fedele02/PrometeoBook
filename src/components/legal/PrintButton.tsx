"use client";

/** Prints the page (the terms are the durable copy the guest can keep). */
export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-line mt-8 print:hidden">
      {label}
    </button>
  );
}
