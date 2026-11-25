// Prefixes root-relative links and image sources in content (.md/.mdx) with the
// site base, because Astro only applies `base` to its own generated URLs, not to
// hand-written "/edge/..." links. Used when DOCS_BASE is set (see astro.config.mjs).
const ATTRS = new Set(['href', 'src', 'poster']);

export default function rehypeBase({ base }) {
  const prefix = base.replace(/\/$/, '');
  const fix = value =>
    typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    value !== prefix &&
    !value.startsWith(prefix + '/')
      ? prefix + value
      : value;

  function walk(node) {
    if (node.type === 'element' && node.properties) {
      for (const name of ATTRS) {
        if (name in node.properties) node.properties[name] = fix(node.properties[name]);
      }
    } else if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
      for (const attr of node.attributes ?? []) {
        if (attr.type === 'mdxJsxAttribute' && ATTRS.has(attr.name)) attr.value = fix(attr.value);
      }
    }
    for (const child of node.children ?? []) walk(child);
  }

  return tree => walk(tree);
}
