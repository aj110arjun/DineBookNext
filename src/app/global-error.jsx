"use client";

import "./globalStyles.js";
import { ScreenRecovery } from "../components/AppExperience.jsx";

/** Last-resort boundary for failures in the root layout itself. */
export default function GlobalError() {
  return (
    <html lang="en" data-theme="light">
      <body>
        <ScreenRecovery />
      </body>
    </html>
  );
}
