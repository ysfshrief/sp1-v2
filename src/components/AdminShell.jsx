import React from "react";
import { ConsoleShell } from "./ConsoleShell.jsx";

// Thin wrapper preserved for existing admin pages.
export function AdminShell(props) {
  return <ConsoleShell role="admin" {...props} />;
}
