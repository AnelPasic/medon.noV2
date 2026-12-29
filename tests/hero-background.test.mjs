import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import YAML from 'yaml';
import { heroBackgroundSchema, heroBackgroundSource } from '../src/lib/hero-background.ts';

test('the optional background accepts CMS resets and only uses the selected source', () => {
  const file = '/images/hero-backgrounds/medon-kontakt.svg';
  for (const empty of [undefined, null, {}, { kind: 'none', file }]) {
    assert.equal(heroBackgroundSource(heroBackgroundSchema.parse(empty)), undefined);
  }
  const picked = heroBackgroundSchema.parse({ kind: 'file', file, svg: 'old value' });
  assert.equal(heroBackgroundSource(picked), file);
  assert.ok(existsSync(new URL('../public' + file, import.meta.url)));
  for (const invalid of ['https://example.test/test.svg', '/images/hero-backgrounds/../other.svg', '/images/pages/hero-demo.svg']) {
    assert.equal(heroBackgroundSchema.safeParse({ kind: 'file', file: invalid }).success, false);
  }
});

test('pasted SVG is encoded as an image and can omit the SVG namespace', () => {
  const input = '<svg viewBox="0 0 10 10"><title>"One" &amp; Two</title></svg>';
  const data = heroBackgroundSource(heroBackgroundSchema.parse({ kind: 'svg', svg: input }));
  assert.match(data, /^data:image\/svg\+xml,/);
  assert.doesNotMatch(data, /[<>"]/);
  assert.equal(decodeURIComponent(data.split(',')[1]), input.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'));
  assert.equal(heroBackgroundSchema.safeParse({ kind: 'svg', svg: '<p>Text</p>' }).success, false);
  assert.equal(heroBackgroundSchema.safeParse({ kind: 'svg', svg: '' }).success, false);
});

test('Pages CMS exposes the background file and SVG choices separately from hero visual', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const { components, media } = YAML.parse(read('.pages.yml'));
  const hero = components.standardPageHero.fields;
  const background = hero.find(field => field.name === 'background');
  assert.equal(background.blockKey, 'kind');
  assert.deepEqual(background.blocks.map(field => field.name), ['none', 'file', 'svg']);
  assert.equal(background.blocks[1].fields[0].options.media, 'heroBackgrounds');
  assert.equal(background.blocks[2].fields[0].type, 'code');
  assert.equal(hero.find(field => field.name === 'visual').type, 'block');
  assert.equal(media.find(item => item.name === 'heroBackgrounds').output, '/images/hero-backgrounds');
  assert.match(read('public/_headers'), /\/images\/hero-backgrounds\/\*\s+Content-Security-Policy: sandbox; default-src 'none'/);
});
