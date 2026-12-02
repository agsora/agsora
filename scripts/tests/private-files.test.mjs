import assert from 'node:assert/strict';
import { mkdtemp, mkdir, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { readPrivateFile, writePrivateFile } from '../../src/lib/private-files.server.ts';

test('private files reject traversal, overwrites and symlink escapes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'agsora-storage-test-'));
  const previous = process.env.PRIVATE_STORAGE_DIR;
  process.env.PRIVATE_STORAGE_DIR = root;
  try {
    const bytes = new TextEncoder().encode('%PDF synthetic fixture');
    await writePrivateFile('quote-1/test.pdf', bytes);
    assert.deepEqual(await readPrivateFile('quote-1/test.pdf'), bytes);
    await assert.rejects(writePrivateFile('quote-1/test.pdf', bytes));
    for (const path of ['../secret.pdf', 'quote-1/../../secret.pdf', 'applications/../secret.pdf', '/etc/passwd', 'applications/a\\b.pdf']) await assert.rejects(readPrivateFile(path));
    if (process.platform !== 'win32') {
      const outside = await mkdtemp(join(tmpdir(), 'agsora-outside-test-'));
      await symlink(outside, join(root, 'quote-2'));
      await assert.rejects(writePrivateFile('quote-2/escape.pdf', bytes));
      await mkdir(join(root, 'applications'));
      await symlink(join(root, 'quote-1/test.pdf'), join(root, 'applications/link.pdf'));
      await assert.rejects(readPrivateFile('applications/link.pdf'));
    }
  } finally {
    if (previous === undefined) delete process.env.PRIVATE_STORAGE_DIR;
    else process.env.PRIVATE_STORAGE_DIR = previous;
  }
});
