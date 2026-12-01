"use client";

import { useState, type CSSProperties } from "react";
import { EventArrow } from "@/components/events/EventCard";

// The digest has no mailing list behind it yet, so a valid address is not
// sent anywhere: the form says sign-ups are on their way instead. Connect it
// to the club's mailing service here once there is one.
export function DigestSignup() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <form
      className="utc-news-digest"
      style={{ "--i": 6 } as CSSProperties}
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
      }}
    >
      <h2>
        Get the UTC<span className="hero-underscore" aria-hidden="true" /> digest
      </h2>
      <p className="utc-news-digest-note" aria-live="polite">
        {submitted
          ? "Sign-ups open soon. The first issue lands right here on the News page."
          : "Events, projects and everything UOWD Tech Club, once a week."}
      </p>
      <label className="sr-only" htmlFor="utc-news-digest-email">
        Email address
      </label>
      <input
        id="utc-news-digest-email"
        type="email"
        name="email"
        required
        autoComplete="email"
        placeholder="Enter your email"
        onChange={() => setSubmitted(false)}
      />
      <button type="submit">
        Subscribe <EventArrow />
      </button>
    </form>
  );
}
