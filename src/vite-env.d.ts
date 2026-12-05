/// <reference types="vite/client" />

interface Window {
  __loaderFallback?: ReturnType<typeof window.setTimeout>;
  __introFallbackTriggered?: boolean;
  previewReady?: boolean;
}
