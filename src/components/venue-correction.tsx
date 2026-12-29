"use client";
import { useState } from "react";
export function VenueCorrection({ slug }: { slug: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [reference, confirm] = useState("");
  if (reference)
    return (
      <div role="status" className="border-l-4 border-current p-5 bg-white">
        <h2 className="font-semibold">Sent for review</h2>
        <p>
          Keep this reference for enquiries about the correction.{" "}
          <strong>{reference}</strong>
        </p>
        <p>
          Our email provider accepted the message. The listing has not changed.
        </p>
      </div>
    );
  return (
    <form
      className="space-y-4 bg-white p-5"
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        const values = Object.fromEntries(new FormData(event.currentTarget));
        setPending(true);
        setError("");
        try {
          const response = await fetch("/api/venue-corrections", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug, ...values }),
          });
          const data = await response.json();
          if (response.ok && data.reference) confirm(data.reference);
          else
            setError(
              data.error ||
                "Could not confirm delivery. Please use the email option.",
            );
        } catch {
          setError("Could not confirm delivery. Your entries are still here.");
        } finally {
          setPending(false);
        }
      }}
    >
      <h2 className="text-xl font-semibold">Send a correction for review</h2>
      <p>
        Leave out names and personal information. Access Stamp receives your
        report by email through Resend.{" "}
        <a className="underline" href="/legal/privacy">
          Privacy and retention
        </a>
      </p>
      <label className="block">
        Feature or measurement
        <input
          required
          name="feature"
          className="form-input block w-full p-3"
          maxLength={100}
        />
      </label>
      <label className="block">
        Date checked
        <input
          required
          name="checked"
          type="date"
          className="form-input block w-full p-3"
        />
      </label>
      <label className="block">
        What needs correcting?
        <textarea
          name="change"
          required
          maxLength={1500}
          rows={4}
          className="form-input block w-full p-3"
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button
        className="bg-[var(--color-brand)] text-white p-3 font-semibold"
        disabled={pending}
      >
        {pending ? "Sending…" : "Send for review"}
      </button>
    </form>
  );
}
