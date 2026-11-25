#!/usr/bin/env node
// Reduces the content tree to a single product for single-product builds
// (e.g. an offline Edge documentation image).
//
// Usage: node scripts/filter-product.js <product>
//
// - removes all other products' content (EN + DE) and the multi-product landing page
// - turns links into removed products into plain text, so no dead links remain
//
// Destructive on purpose: run it only on a throwaway copy (the Docker build stage).

import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { join, resolve } from 'path';
import { fileURLToPath } from 'url';

export const PRODUCTS = ['edge', 'companion', 'hub', 'deepview'];

export function stripProductLinks(text, removed) {
  const re = new RegExp(`\\[([^\\]]+)\\]\\((?:/de)?/(?:${removed.join('|')})(?:[/#?][^)]*)?\\)`, 'g');
  return text.replace(re, '$1');
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]);
}

export function filterProduct(product, docsDir) {
  if (!PRODUCTS.includes(product)) {
    throw new Error(`Unknown product "${product}" (expected one of: ${PRODUCTS.join(', ')})`);
  }
  const removed = PRODUCTS.filter(p => p !== product);

  for (const base of [docsDir, join(docsDir, 'de')]) {
    for (const p of removed) rmSync(join(base, p), { recursive: true, force: true });
    for (const f of ['index.mdx', 'index.md']) rmSync(join(base, f), { force: true });
  }

  for (const file of walk(docsDir).filter(f => /\.mdx?$/.test(f))) {
    const before = readFileSync(file, 'utf-8');
    const after = stripProductLinks(before, removed);
    if (after !== before) writeFileSync(file, after, 'utf-8');
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const product = process.argv[2];
  const docsDir = resolve(fileURLToPath(new URL('.', import.meta.url)), '..', 'src', 'content', 'docs');
  if (!existsSync(docsDir)) { console.error(`Not found: ${docsDir}`); process.exit(1); }
  filterProduct(product, docsDir);
  console.log(`✓  Content reduced to "${product}"`);
}
