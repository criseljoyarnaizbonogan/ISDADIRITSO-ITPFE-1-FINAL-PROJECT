// tests/architecture.test.js
// Checks the Activity 4 design principles automatically by reading the source files.
// Run with:  npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../src/js/${path}`, import.meta.url), 'utf8');
const viewFiles = readdirSync(new URL('../src/js/views/', import.meta.url)).filter((f) => f.endsWith('.js'));

// Words that mean "this code touches the page".
const DOM_WORDS = /\b(document|window|querySelector|innerHTML|addEventListener|HTMLElement)\b/;
// Strip comments first so explanations like "no DOM" do not count.
const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

test('logic, format, helpers and formRules contain no DOM code', () => {
  ['logic.js', 'format.js', 'helpers.js', 'formRules.js'].forEach((file) => {
    assert.doesNotMatch(code(read(file)), DOM_WORDS, `${file} touches the DOM`);
  });
});

test('the model contains no DOM code and imports no view', () => {
  const model = code(read('model.js'));
  assert.doesNotMatch(model, DOM_WORDS);
  assert.doesNotMatch(model, /from '\.\/views\//);
});

test('views never import the model', () => {
  viewFiles.forEach((file) => {
    assert.doesNotMatch(read(`views/${file}`), /model\.js/, `views/${file} imports the model`);
  });
});

test('every view class extends the base View', () => {
  viewFiles
    .filter((file) => /^[A-Z]/.test(file) && file !== 'View.js')
    .forEach((file) => {
      assert.match(read(`views/${file}`), /extends View\b/, `views/${file} does not extend View`);
    });
});

test('no var declarations and no properties added to window', () => {
  ['controller.js', 'model.js', ...viewFiles.map((f) => `views/${f}`)].forEach((file) => {
    const source = code(read(file));
    assert.doesNotMatch(source, /\bvar\s/, `${file} uses var`);
    assert.doesNotMatch(source, /window\.\w+\s*=/, `${file} adds a global`);
  });
});
