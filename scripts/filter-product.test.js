import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { stripProductLinks, filterProduct } from './filter-product.js';

test('stripProductLinks replaces links to removed products with their text', () => {
  const src = 'See [Companion: Setup](/companion/how-to/initial-setup) and [DE](/de/hub#x) and [Backup](/edge/how-to/backup-restore).';
  assert.equal(
    stripProductLinks(src, ['companion', 'hub']),
    'See Companion: Setup and DE and [Backup](/edge/how-to/backup-restore).',
  );
});

test('filterProduct keeps only the chosen product and drops the landing page', () => {
  const dir = mkdtempSync(join(tmpdir(), 'docs-'));
  for (const base of [dir, join(dir, 'de')]) {
    for (const p of ['edge', 'hub', 'companion', 'deepview']) {
      mkdirSync(join(base, p), { recursive: true });
      writeFileSync(join(base, p, 'index.mdx'), p);
    }
    writeFileSync(join(base, 'index.mdx'), 'landing');
  }
  writeFileSync(join(dir, 'edge', 'a.mdx'), '[x](/hub/y)');

  filterProduct('edge', dir);

  assert.ok(existsSync(join(dir, 'edge', 'index.mdx')));
  assert.ok(existsSync(join(dir, 'de', 'edge', 'index.mdx')));
  for (const p of ['hub', 'companion', 'deepview']) {
    assert.ok(!existsSync(join(dir, p)));
    assert.ok(!existsSync(join(dir, 'de', p)));
  }
  assert.ok(!existsSync(join(dir, 'index.mdx')));
  assert.equal(readFileSync(join(dir, 'edge', 'a.mdx'), 'utf-8'), 'x');
});

test('filterProduct rejects unknown products', () => {
  assert.throws(() => filterProduct('nope', tmpdir()), /Unknown product/);
});
