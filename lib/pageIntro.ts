export const PAGE_INTRO_SESSION_KEY = "portfolio-session-intro-seen";
export const PAGE_INTRO_HTML_CLASS = "page-intro-active";

/** Home page only, once per session (every load with `everyLoad`, for development). Runs in <head> before first paint — must stay synchronous (no defer/async). */
export function getPageIntroBlockingScript({ everyLoad = false } = {}): string {
  const seen = everyLoad ? "" : `if(sessionStorage.getItem("${PAGE_INTRO_SESSION_KEY}"))return;`;
  return `(function(){try{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(location.pathname!=="/")return;${seen}document.documentElement.classList.add("${PAGE_INTRO_HTML_CLASS}");}catch(e){}})();`;
}

export function clearPageIntroClass(): void {
  document.documentElement.classList.remove(PAGE_INTRO_HTML_CLASS);
}
