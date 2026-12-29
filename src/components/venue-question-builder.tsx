"use client";

import { useId, useRef, useState } from "react";

const questions = {
  "Step-free entry":
    "Hi, I’d love to visit. Is there a step-free route from the pavement to a table? If there’s a ramp, do I need to ask for it when I arrive?",
  "A quieter table":
    "Is there a quieter table away from the speakers, kitchen and bright lights? When is the room usually quietest?",
  "Space in the toilet":
    "Could you send a photo of the toilet from the doorway, showing the space on both sides? What’s the clear width of the open door?",
  "Hearing support":
    "Do you have a hearing loop, and where does it work? Could you check it before my visit and tell me who to ask on arrival?",
};
export type Topic = keyof typeof questions;
const topics = Object.keys(questions) as Topic[];

export function VenueQuestionBuilder({
  initial = "Step-free entry",
}: {
  initial?: Topic;
}) {
  const [topic, select] = useState(initial);
  const [drafts, update] = useState(questions);
  const [editing, edit] = useState(false);
  const [status, announce] = useState("");
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const draft = drafts[topic];
  function focusText(selectAll = false) {
    edit(true);
    requestAnimationFrame(() => {
      area.current?.focus();
      if (selectAll) area.current?.select();
    });
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      announce("Copied. Paste this into your message to the venue.");
    } catch {
      focusText(true);
      announce("Copy the selected text using your device’s copy command.");
    }
  }
  return (
    <section className="question-sheet" aria-labelledby={id} id="questions">
      <div className="field-wrap question-layout">
        <div>
          <h2 id={id}>
            What do you
            <br /> want to ask?
          </h2>
          <div role="group" aria-label="Message topic">
            {topics.map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={topic === label}
                aria-controls={id + "-draft"}
                onClick={() => {
                  select(label);
                  edit(false);
                  announce(label + " draft ready.");
                }}
              >
                {label}
                <span aria-hidden="true">
                  {topic === label ? "Selected" : "+"}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="question-draft" id={id + "-draft"}>
          <div className="draft-caption">
            <strong>To the venue</strong>
            <span>Draft</span>
          </div>
          {editing ? (
            <textarea
              ref={area}
              rows={6}
              aria-label={"Edit message about " + topic}
              value={draft}
              onChange={(e) => {
                update({ ...drafts, [topic]: e.target.value });
                announce("");
              }}
            />
          ) : (
            <p>{draft}</p>
          )}
          <div className="field-actions">
            <button type="button" disabled={!draft.trim()} onClick={copy}>
              Copy message
            </button>
            <button
              type="button"
              onClick={() => (editing ? edit(false) : focusText())}
            >
              {editing ? "Done editing" : "Edit text"}
            </button>
          </div>
          <small role="status">
            {status || "Nothing is sent. Your edits stay on this page."}
          </small>
        </div>
      </div>
    </section>
  );
}
