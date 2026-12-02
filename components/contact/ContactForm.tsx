"use client";

import { useActionState } from "react";
import { sendContactMessage, type ContactState } from "./actions";
import { CONTACT_TOPICS, DEFAULT_TOPIC } from "./contactContent";

const INITIAL: ContactState = { status: "idle" };

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, INITIAL);
  const values = state.status === "error" ? state.values : undefined;

  return (
    // The key remounts the fields with the returned values after an error.
    <form key={values ? JSON.stringify(values) : state.status} action={action} className="utc-contact-form">
      <label className="utc-contact-field">
        <span>Name</span>
        <input name="name" type="text" autoComplete="name" required maxLength={120} defaultValue={values?.name} />
      </label>
      <label className="utc-contact-field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required maxLength={200} defaultValue={values?.email} />
      </label>
      <label className="utc-contact-field">
        <span>Topic</span>
        <select name="topic" defaultValue={values?.topic ?? DEFAULT_TOPIC}>
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic}>{topic}</option>
          ))}
        </select>
      </label>
      <label className="utc-contact-field">
        <span>Message</span>
        <textarea name="message" rows={3} required maxLength={5000} defaultValue={values?.message} />
      </label>

      <button type="submit" className="utc-contact-submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 12h17M13 5l7 7-7 7" />
        </svg>
      </button>

      <p className="utc-contact-status" role="status" aria-live="polite">
        {state.status === "sent" && "Thanks — we'll get back to you soon."}
        {state.status === "error" && state.message}
      </p>
    </form>
  );
}
