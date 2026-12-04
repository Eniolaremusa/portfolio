/** Renamed with the name intro, so a flag left by the old intro does not hide the new one. */
export const PAGE_INTRO_SESSION_KEY = "portfolio-name-intro-seen";
export const PAGE_INTRO_HTML_CLASS = "page-intro-active";

/** Home page only, once per session (every load with `everyLoad`, for development, or with `?intro`). Runs in <head> before first paint — must stay synchronous (no defer/async). */
export function getPageIntroBlockingScript({ everyLoad = false } = {}): string {
  // `/?intro` always shows it, so it can be checked on the live site.
  const seen = everyLoad ? "" : `if(!/[?&]intro\\b/.test(location.search)&&sessionStorage.getItem("${PAGE_INTRO_SESSION_KEY}"))return;`;
  return `(function(){try{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(location.pathname!=="/")return;${seen}document.documentElement.classList.add("${PAGE_INTRO_HTML_CLASS}");}catch(e){}})();`;
}

export function clearPageIntroClass(): void {
  document.documentElement.classList.remove(PAGE_INTRO_HTML_CLASS);
}
