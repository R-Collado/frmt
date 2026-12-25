"use client";

import { useState } from "react";
import styles from "./Footer.module.css";

export function Newsletter() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <form className={styles.newsletter} aria-labelledby="newsletter-title"
      onSubmit={event => {
        event.preventDefault();
        setSubmitted(true);
      }}>
      <svg className={styles.envelope} viewBox="0 0 15 9" aria-hidden="true"
        fill="currentColor" shapeRendering="crispEdges">
        <path fillRule="evenodd" d="M0 0h15v9H0zM1 1v7h13V1z" />
        <path className={styles.flap} d="M1 1h2v1H1zm2 1h2v1H3zm2 1h1v1H5zm1 1h3v1H6zm3-1h1v1H9zm1-1h2v1h-2zm2-1h2v1h-2z" />
      </svg>
      <h2 id="newsletter-title">Stay in<br />the loop.</h2>
      <p>New objects, restocks and<br />occasional notes from frmt.</p>
      <div className={styles.field}>
        <input type="email" autoComplete="email" required aria-label="Email address"
          placeholder="Email address" />
        <button type="submit" aria-label="Subscribe to the newsletter">
          <span data-frame>
            <svg viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M1 10h25M17 1l9 9-9 9" />
            </svg>
          </span>
        </button>
      </div>
      <output>{submitted && "Newsletter sign-up isn’t available yet."}</output>
    </form>
  );
}
