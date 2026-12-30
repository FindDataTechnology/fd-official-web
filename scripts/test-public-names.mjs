import assert from 'node:assert/strict';
import { normalizePublicNames } from './public-names.mjs';

assert.equal(normalizePublicNames('Facet (谦面) line'), 'Facet (千面) line');
assert.equal(normalizePublicNames('萬星词元与謙面'), '万星词元与千面');
assert.equal(normalizePublicNames('千面 FACET / 万星 Constellation'), '千面 FACET / 万星 Constellation');
assert.equal(normalizePublicNames(''), '');
console.log('public-names: ok');
