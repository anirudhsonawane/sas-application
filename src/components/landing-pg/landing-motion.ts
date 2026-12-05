/** Synchronise the hero entrance with the original live-preview preloader.
 * No element is hidden before the intro begins, so a failed animation cannot
 * leave the homepage blank. The preview is the same mounted React tree.
 */
export function initializeLandingMotion(container: HTMLElement): () => void {
  const page = container.querySelector<HTMLElement>(".landing-page");
  if (!page) return () => {};
  const html = document.documentElement;
  const sync = () => {
    if (html.classList.contains("is-loading")) {
      if (html.classList.contains("is-live-preview")) {
        page.classList.add("landing-motion-visible");
      } else {
        page.classList.remove("landing-motion-visible");
      }
    } else {
      page.classList.add("landing-motion-visible");
    }
  };
  const observer = new MutationObserver(sync);
  observer.observe(html, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("intro:complete", sync);
  sync();
  return () => {
    observer.disconnect();
    window.removeEventListener("intro:complete", sync);
    page.classList.remove("landing-motion-visible");
  };
}
