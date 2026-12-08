import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

function loadConfig(overrides = {}) {
  return spawnSync(process.execPath, ['--input-type=module', '-e',
    "import config from './src/config/index.js'; console.log(JSON.stringify(config));"], {
    encoding: 'utf8',
    env: {
      ...process.env,
      DOTENV_CONFIG_PATH: '.env.test-does-not-exist',
      PORT: '3000', MONGODB_URI: 'mongodb://localhost:27017/shipnow', NODE_ENV: 'test',
      ...overrides,
    },
  });
}

test('configuración válida exporta el puerto numérico', () => {
  const result = loadConfig();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).port, 3000);
});

test('faltan variables críticas: el proceso termina con un error descriptivo', () => {
  for (const key of ['PORT', 'MONGODB_URI', 'NODE_ENV']) {
    const result = loadConfig({ [key]: '' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, new RegExp(`faltan ${key}`));
  }
});

test('rechaza puertos, URI y entornos inválidos', () => {
  for (const overrides of [{ PORT: '0' }, { PORT: '3.5' }, { MONGODB_URI: 'https://example.com' }, { NODE_ENV: 'invalid' }]) {
    const result = loadConfig(overrides);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Configuración inválida/);
  }
});
