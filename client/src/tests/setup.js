import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// React Router v6 prints "Future Flag Warning" notes about the next version
// in every test. They are not errors, so they are hidden to keep the output readable.
const originalWarn = console.warn;
vi.spyOn(console, "warn").mockImplementation((...args) => {
  if (String(args[0]).includes("React Router Future Flag Warning")) {
    return;
  }
  originalWarn(...args);
});

// After every test: remove the rendered page, forget the signed in user,
// and undo any fake fetch() so the next test starts clean.
afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.unstubAllGlobals();
});
