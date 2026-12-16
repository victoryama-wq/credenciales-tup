import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
const lock = read('package-lock.json').packages;
const manifest = read('package.json');
const installed = (name) => read('node_modules/' + name + '/package.json').version;
assert.equal(process.version, 'v24.14.1');
assert.equal(execFileSync('npm', ['--version'], { encoding: 'utf8' }).trim(), '11.11.0');
for (const key of Object.keys({ ...manifest.dependencies, ...manifest.devDependencies })) {
  const version = installed(key);
  assert.equal(version, lock['node_modules/' + key].version, key);
  console.log(key, version);
}

// npm puede salir con 0 y aun así enumerar problemas de paquetes opcionales.
const tree = JSON.parse(execFileSync('npm', ['ls', '--all', '--json'], {
  maxBuffer: 16 * 1024 * 1024,
  stdio: ['ignore', 'pipe', 'inherit'],
}));
const optionalWasm = new Set([
  '@emnapi/core', '@emnapi/runtime', '@emnapi/wasi-threads',
  '@napi-rs/wasm-runtime', '@tybys/wasm-util',
]);
for (const problem of tree.problems ?? []) {
  const match = /^extraneous: (.+?)@([^ ]+) /.exec(problem);
  const pkg = match && lock['node_modules/' + match[1]];
  if (!manifest.dependencies?.['@angular/core'] || !pkg?.optional ||
      !optionalWasm.has(match[1]) || pkg.version !== match[2]) {
    throw Error(problem);
  }
  console.warn('Opcional WASM del lock (M11):', match[1], match[2]);
}
if (manifest.devDependencies?.['@typescript-eslint/parser'] &&
    installed('@typescript-eslint/parser') === '5.62.0' && installed('typescript') === '6.0.3') {
  console.warn('::warning::M11 · typescript-eslint 5.62.0 admite TypeScript >=3.3.1 <5.2.0. TypeScript 6.0.3 queda fuera de soporte, incluso si lint pasa.');
}
