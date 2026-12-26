import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import YAML from 'yaml';
import {builderPageSchema,sharedContentSchema} from '../src/page-builder.ts';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('OWNER #87 ordinary items use one native Card renderer, including legacy plain data',()=>{
 const service=JSON.parse(read('src/content/pages/tjeneste.json'));
 const section=service.sections.find(section=>section.items?.some(item=>item.title==='Redigerbar'));
 const authored=section.items.find(item=>item.title==='Redigerbar');
 authored.boxVariant='plain';
 authored.headline='En større overskrift';
 const parsed=builderPageSchema.parse(service);
 const item=parsed.sections.find(row=>row.id===section.id).items.find(item=>item.title==='Redigerbar');
 assert.equal(item.boxVariant,undefined);
 assert.equal(item.headline,authored.headline);
 const shared=JSON.parse(read('src/content/global-content/felles-eksempel.json'));
 shared.items[0].headline=authored.headline;
 shared.items[1].headline='   ';
 const [withHeadline,withoutHeadline]=sharedContentSchema.parse(shared).items;
 assert.equal(withHeadline.headline,authored.headline);
 assert.equal(withoutHeadline.headline,undefined);
 const {components}=YAML.parse(read('.pages.yml'));
 for(const name of ['richItems','globalMarkdownItems']){
  const fields=components[name].fields;
  const titleIndex=fields.findIndex(field=>field.name==='title');
  assert.notEqual(titleIndex,-1,name);
  assert.notEqual(fields[titleIndex].required,true,name);
  assert.equal(fields[titleIndex+1]?.name,'headline',name);
 }
 const router=read('src/components/RichContentSection.astro');
 const home=read('src/components/OsloHomeSection.astro');
 const article=read('src/components/OsloContentSection.astro');
 const card=read('src/components/ContentCard.astro');
 const cardContent=read('src/components/CardContent.astro');
 const decorations=read('src/components/CardDecorations.astro');
 for(const part of ['card min-w-0','card-body min-w-0','card-actions','surfaceClasses(selected)'])assert.ok(card.includes(part),part);
 assert.match(card,/<CardContent\b/);
 assert.match(card,/Astro\.slots\.has\('icon'\)/);
 assert.match(card,/<slot name="icon" slot="icon"\s*\/>/);
 assert.match(cardContent,/<slot name="icon" slot="icon"\s*\/>/);
 for(const part of [cardContent,decorations])assert.match(part,/: <slot name="icon"\s*\/>/);
 assert.match(cardContent,/<h3\b[^>]*'card-title'/);
 for(const component of [home,article]){
  assert.match(component,/<ContentCard/);
  assert.match(component,/headline=\{item.headline\}/);
  assert.match(component,/surfaceAttribute\(item.surface\)\?\?cardSurface\?\?'secondary'/);
  assert.doesNotMatch(component,/item\.boxVariant/);
  assert.match(component,/hasRichMarkdown\(text\)/);
 }
 assert.match(router,/<OsloHomeSection/);assert.match(router,/<OsloContentSection/);
 assert.match(cardContent,/hasRichMarkdown\(text\)/);
 assert.doesNotMatch(home+article+card+cardContent,/\.rich-card\{|class="info-item"/);
});

test('Oslo PageList reuses exact source semantic cards, native mediaCards and editorial layouts',()=>{
 const src=read('src/components/PageList.astro');
 for(const part of ["layout === 'cards'","class:list={['section-items',",'class={actionClasses(listAction)}','card card-border bg-base-100 h-full overflow-hidden',
                    'card-body min-w-0 flex-1 items-start gap-0','card-title mb-4 text-2xl','card-actions mt-auto',
                    'class="listing-media"','listing-item min-w-0','page-list-alternating',
                    'page-list-mediaCards','page-list-row','`page-list-${layout}`',
                    'presentationVisual','data-visual-kind','<ListingVisual','<Arrow diagonal'])
   assert.ok(src.includes(part),'missing canonical Oslo PageList DOM/class '+part);
 for(const legacy of ['.mws-list-', 'mws-list-entry','mws-list-media','p-[var(--list-gap)]'])
   assert.ok(!src.includes(legacy),'MWS-only PageList visual skin returned '+legacy);
});
