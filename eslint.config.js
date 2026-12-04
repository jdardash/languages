// Flat config. Baseline is the recommended rule set; it passes on the current
// code without edits. The vendored marked.min.js is not ours to lint.
import js from "@eslint/js";

const browser = {
  window: "readonly", document: "readonly", navigator: "readonly",
  localStorage: "readonly", sessionStorage: "readonly", location: "readonly",
  history: "readonly", console: "readonly", fetch: "readonly", URL: "readonly",
  URLSearchParams: "readonly", Blob: "readonly", FileReader: "readonly",
  Audio: "readonly", Option: "readonly", CSS: "readonly", Image: "readonly", Event: "readonly", CustomEvent: "readonly",
  AbortController: "readonly", Intl: "readonly", crypto: "readonly",
  performance: "readonly", requestAnimationFrame: "readonly",
  cancelAnimationFrame: "readonly", setTimeout: "readonly", clearTimeout: "readonly",
  setInterval: "readonly", clearInterval: "readonly", alert: "readonly",
  confirm: "readonly", prompt: "readonly", structuredClone: "readonly",
  MediaRecorder: "readonly", AudioContext: "readonly", FormData: "readonly",
  TextDecoder: "readonly", TextEncoder: "readonly", atob: "readonly", btoa: "readonly",
  getComputedStyle: "readonly", matchMedia: "readonly", marked: "readonly",
  DOMParser: "readonly", Notification: "readonly", queueMicrotask: "readonly",
  speechSynthesis: "readonly", SpeechSynthesisUtterance: "readonly",
  caches: "readonly", self: "readonly", clients: "readonly",
};

const node = {
  process: "readonly", console: "readonly", Buffer: "readonly", URL: "readonly",
  setTimeout: "readonly", clearTimeout: "readonly", setInterval: "readonly",
  clearInterval: "readonly", structuredClone: "readonly", globalThis: "readonly",
  fetch: "readonly", AbortController: "readonly", TextDecoder: "readonly",
  TextEncoder: "readonly", queueMicrotask: "readonly",
};

export default [
  {
    ignores: [
      "node_modules/**",
      "docs/js/vendor/**",
      "graphify-out/**",
      "Sentence Islands/**",
      ".superpowers/**",
    ],
  },
  js.configs.recommended,
  {
    files: ["**/*.js"],
    languageOptions: { ecmaVersion: 2022, sourceType: "module", globals: browser },
  },
  {
    files: ["tests/**/*.js", "eslint.config.js"],
    languageOptions: { globals: node },
  },
];
