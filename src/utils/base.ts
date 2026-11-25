// Site base path (DOCS_BASE, e.g. "/docu" for the Edge offline docs behind the
// device proxy). Empty string when the site is served from the root.
// Works in frontmatter and in bundled client <script>s (Vite replaces BASE_URL).
export const BASE: string = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix a root-relative path ("/edge") with the base. */
export function withBase(path: string): string {
  return BASE + path;
}

/** Remove the base from a pathname ("/docu/de/edge" -> "/de/edge"). */
export function stripBase(pathname: string): string {
  if (BASE && (pathname === BASE || pathname.startsWith(BASE + '/'))) {
    return pathname.slice(BASE.length) || '/';
  }
  return pathname;
}
