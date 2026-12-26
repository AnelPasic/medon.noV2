import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('Full-Hero clarity allows a memorable indirect H1 when service context is explicit',()=>{
 const h1=read('coordination/H1-LAB.md');
 const voice=read('coordination/AGENT-VOICE-INSTRUCTIONS.md');
 assert.match(h1,/complete Hero/);
 assert.match(voice,/Rule 02 — Whole-Hero authority/);
 assert.doesNotMatch(h1,/Read the H1 \*\*alone\*\*/);
 assert.doesNotMatch(voice,/restrained wit|humor rare/);
 assert.match(voice,/Distribute service identity, topical clarity, customer value and the next action across the complete Hero/);
 assert.match(h1,/normally present five complete Hero alternatives/);
 assert.match(h1,/6–10 genuinely distinct research-led angles internally/);
 assert.match(h1,/Obtain explicit owner selection before developing the full page/);
});

test('Creative authority, objective-first copy, copy QA and preserved brand scope stay wired',()=>{
 const agents=read('AGENTS.md');
 const voice=read('coordination/AGENT-VOICE-INSTRUCTIONS.md');
 const dna=read('coordination/CREATIVE-DNA.md');
 const style=read('coordination/COPY-STYLE.md');
 const pkg=JSON.parse(read('package.json'));
 assert.match(agents,/AGENT-VOICE-INSTRUCTIONS\.md/);
 assert.match(voice,/Creative preservation/);
 assert.match(voice,/Creative concept development/);
 assert.match(voice,/Objective-first/);
 assert.match(voice,/approved prices, packages, offer and CTA terms, case results and permissions/);
 assert.match(dna,/OWNER-liked wording/);
 assert.match(style,/Hard punctuation rules/);
 assert.match(pkg.scripts.verify,/qa:copy/);
});

test('Presets stay configurable and starter remains brand-neutral',()=>{
 const cfg=JSON.parse(read('coordination/CONTENT-TONE.json'));
 const profile=read('coordination/CONTENT-VOICE-PROFILE.md');
 assert.equal(cfg.defaultPreset,'balansert');
 assert.equal(cfg.heroPreset,'inherit');
 assert.match(profile,/spisspluskomiskplus/);
 assert.match(profile,/spissplushysterisk/);
 assert.match(read('coordination/CREATIVE-DNA.md'),/Never transplant Optimalisering Oslo/);
});
