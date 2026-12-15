import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

// Read a specific release without checking out a different branch or running upstream code.
const [tag, repo = '../flute-data'] = process.argv.slice(2);
if (!/^v\d+\.\d+\.\d+$/.test(tag)) {
  throw new Error('Usage: npm run sync:fingerings -- v0.1.0 [path/to/flute-data]');
}
const git = (...args) => execFileSync('git', ['-C', resolve(repo), ...args], { encoding: 'utf8' });
const commit = git('rev-parse', '--verify', 'refs/tags/' + tag + '^{commit}').trim();
const json = git('show', commit + ':fingerings.json');
const license = git('show', commit + ':LICENSE');
const data = JSON.parse(json);
if (data.schemaVersion !== 1 || 'v' + data.version !== tag || !license.trim()) {
  throw new Error('Incompatible flute-data release');
}
await mkdir('src/data', { recursive: true });
await writeFile('src/data/fingerings.json', json);
await writeFile('public/assets/flute-data-LICENSE.txt', license);
console.log('Copied flute-data', tag, 'from', commit);
