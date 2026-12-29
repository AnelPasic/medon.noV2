import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import YAML from 'yaml';
import {builderPageSchema,publicPath,resolvePageList} from '../src/page-builder.ts';
import {assertManagedPageSource,assertInternalTargets} from '../src/lib/managed-pages.ts';

const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const cms=YAML.parse(readFileSync(new URL('../.pages.yml',import.meta.url),'utf8'));
const old=[
 ...readdirSync(new URL('../src/content/pages/',import.meta.url)).filter(f=>f.endsWith('.json')),
 ...readdirSync(new URL('../src/content/pages/managed-articles/',import.meta.url)).filter(f=>f.endsWith('.json')).map(f=>'managed-articles/'+f),
].map(f=>json('../src/content/pages/'+f));

test('CONTENT-06: each service area owns its main page and subpages',()=>{
 const groups=cms.content.filter(entry=>entry.name.endsWith('ServiceGroup'));
 assert.deepEqual(groups.map(group=>group.label),[
  'Nettsider','Synlighet','Nettbutikk','Optimalisering','Markedsføring'
 ]);
 for(const group of groups){
  assert.equal(group.type,'group');
  const [main,subpages]=group.items;
  const slug=main.fields.find(field=>field.name==='slug').default;
  const folder='src/content/pages/services/'+slug;
  assert.equal(main.type,'file');
  assert.equal(main.path,folder+'/index.json');
  assert.deepEqual(main.operations,{create:true,rename:false,delete:false});
  assert.equal(subpages.type,'collection');
  assert.equal(subpages.path,folder+'/subpages');
  assert.equal(subpages.subfolders,false);
  assert.deepEqual(subpages.operations,{create:true,rename:false,delete:true});
  assert.deepEqual(subpages.filename,{template:'{fields.slug}.json',field:false});
  const pattern=new RegExp(subpages.fields[0].pattern.regex);
  assert.ok(pattern.test(slug+'/eksempel'));
  assert.ok(!pattern.test('annen-tjeneste/eksempel'));
  for(const editor of [main,subpages]){
   assert.equal(editor.fields.find(field=>field.name==='kind').default,'service');
   assert.equal(editor.fields.find(field=>field.name==='hero').component,'standardPageHero');
  }
 }
 const demo=cms.content.find(entry=>entry.name==='serviceGroup').items[0];
 assert.equal(demo.path,'src/content/pages/tjeneste.json');
 assert.equal(demo.operations.delete,false);
 const insight=cms.content.find(x=>x.name==='insightGroup');
 assert.deepEqual(insight.items.map(x=>x.name),['managedArticles','services','articleAuthors']);
 const [article,services,authors]=insight.items;
 assert.equal(services.subfolders,true);
 assert.deepEqual(services.operations,{create:false,rename:false,delete:false});
 assert.ok(services.exclude.includes('managed-articles'));
 for(const field of ['primaryService','secondaryServices'])
  assert.equal(cms.components.articleMetadata.fields.find(entry=>entry.name===field).options.collection,services.name);
 assert.equal(authors.type,'collection');
 assert.equal(authors.path,'src/content/authors');
 assert.equal(authors.operations.rename,false);
 assert.deepEqual(authors.fields.find(f=>f.name==='expertise')?.list?.collapsible,{collapsed:true,summary:'{label}'});
 assert.equal(article.label,'Artikler');
 assert.ok(!cms.content.some(x=>x.name==='managedArticles'||x.name==='starterArtikkel'));
 assert.equal(article.path,'src/content/pages/managed-articles');
 assert.deepEqual(article.operations,{create:true,rename:false,delete:true});
 assert.equal(article.fields.find(f=>f.name==='kind').default,'article');
 assert.equal(article.fields.find(f=>f.name==='kind').hidden,true);
 assert.deepEqual(article.filename,{template:'{fields.slug}.json',field:false});
 assert.equal(article.subfolders,false);
 assert.equal(cms.components.articleMetadata.fields.find(f=>f.name==='authors')?.options.collection,authors.name);
 const existing=cms.content.filter(x=>x.type==='file'&&x.path.startsWith('src/content/pages/'));
 assert.equal(existing.length,5);
 for(const x of existing)assert.equal(x.operations.delete,false,x.name);
 const original=json('../src/content/pages/tjeneste.json');
 assert.equal(original.kind,'service');
 assert.doesNotThrow(()=>assertManagedPageSource('src/content/pages/tjeneste.json',original));
});

test('CONTENT-06: synthetic create/read/page-list/delete roundtrip in isolated folders',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'mws-page-lifecycle-'));
 try{
  for(const d of ['managed-articles','services/tjenester/nettbutikk/subpages'])mkdirSync(join(tmp,d),{recursive:true});
  const entries=[
   {folder:'services/tjenester/nettbutikk/subpages',file:'tjenester-nettbutikk-demo-service.json',page:{...json('../src/content/pages/tjeneste.json'),slug:'tjenester/nettbutikk/demo-service'}},
   {folder:'managed-articles',file:'innsikt-demo-guide.json',page:{...json('../src/content/pages/managed-articles/innsikt-artikkel.json'),slug:'innsikt/demo-guide'}}
  ];
  for(const e of entries){
   assert.equal(builderPageSchema.safeParse(e.page).success,true);
   const file=join(tmp,e.folder,e.file);writeFileSync(file,JSON.stringify(e.page));
   assertManagedPageSource('src/content/pages/'+(e.folder?e.folder+'/':'')+e.file,JSON.parse(readFileSync(file,'utf8')));
  }
  assert.equal(publicPath(entries[0].page.slug),'/tjenester/nettbutikk/demo-service/');
  assert.equal(publicPath(entries[1].page.slug),'/innsikt/demo-guide/');
  const available=[...old,...entries.map(e=>e.page)];
  assertInternalTargets(available,entries.map(e=>e.page));
  for(const [scope,slug] of [['pages','tjenester/nettbutikk/demo-service'],['articles','innsikt/demo-guide']]){
   const result=resolvePageList({source:scope,mode:'automatic',sort:'editorial',limit:12,layout:'cards',entries:[]},available);
   assert.ok(result.some(x=>x.slug===slug),slug);
  }
  entries.forEach(e=>rmSync(join(tmp,e.folder,e.file)));
  assert.equal(readdirSync(tmp).filter(x=>x.endsWith('.json')).length,0);
 }finally{rmSync(tmp,{recursive:true,force:true});}
});

test('CONTENT-06: root service security, pinned picker and link safety',()=>{
 const base=json('../src/content/pages/tjeneste.json');
 const page={...base,slug:'managed-demo'};
 const source='src/content/pages/managed-demo.json';
 assert.doesNotThrow(()=>assertManagedPageSource(source,page));
 assert.throws(()=>assertManagedPageSource(source,{...page,slug:'bad /name'}),/Invalid root service/);
 assert.throws(()=>assertManagedPageSource(source,{...page,slug:'another'}),/filename\/slug mismatch/);
 assert.throws(()=>assertManagedPageSource(source,{...page,slug:'home'}),/Invalid root service/);
 assert.throws(()=>assertManagedPageSource(source,{...page,slug:'kontakt'}),/Invalid root service/);
 assert.throws(()=>assertManagedPageSource(source,{...page,kind:'article'}),/Wrong root service kind/);
 // Existing nested compatibility stays intact for old customer source files.
 assert.doesNotThrow(()=>assertManagedPageSource('src/content/pages/managed-services/managed-demo.json',page));
 const group='src/content/pages/services/tjenester/nettbutikk';
 const main={...base,slug:'tjenester/nettbutikk'};
 const subpage={...base,slug:'tjenester/nettbutikk/shopify'};
 assert.doesNotThrow(()=>assertManagedPageSource(group+'/index.json',main));
 assert.throws(()=>assertManagedPageSource(group+'/index.json',subpage),/Grouped service filename\/slug mismatch/);
 assert.throws(()=>assertManagedPageSource(group+'/subpages/shopify.json',subpage),/Grouped service filename\/slug mismatch/);
 const article=json('../src/content/pages/managed-articles/innsikt-artikkel.json');
 assert.equal(builderPageSchema.parse({...article,article:{...article.article,primaryService:main.slug}}).article.primaryService,main.slug);
 const tmp=mkdtempSync(join(tmpdir(),'mws-choice-stability-'));
 try{
  const folder=join(tmp,'pages');mkdirSync(folder);mkdirSync(join(folder,'managed-articles'));
  for(const name of ['404','home','kontakt','om','priser','tjeneste'])
   writeFileSync(join(folder,name+'.json'),readFileSync(new URL('../src/content/pages/'+name+'.json',import.meta.url),'utf8'));
  writeFileSync(join(folder,'managed-articles','innsikt-artikkel.json'),readFileSync(new URL('../src/content/pages/managed-articles/innsikt-artikkel.json',import.meta.url),'utf8'));
  for(const service of ['nettsider','synlighet','nettbutikk','optimalisering']){
   const path='services/'+service;
   mkdirSync(join(folder,path),{recursive:true});
   writeFileSync(join(folder,path,'index.json'),readFileSync(new URL('../src/content/pages/'+path+'/index.json',import.meta.url),'utf8'));
  }
  writeFileSync(join(folder,'demo-service.json'),JSON.stringify({...base,slug:'demo-service'}));
  const config=join(tmp,'.pages.yml');writeFileSync(config,readFileSync(new URL('../.pages.yml',import.meta.url),'utf8'));
  const script=new URL('../scripts/sync-page-options.mjs',import.meta.url);
  execFileSync(process.execPath,[fileURLToPath(script),'--pages',folder,'--config',config,'--check'],{stdio:'pipe'});
 }finally{rmSync(tmp,{recursive:true,force:true});}
 const pages=[{slug:'home'},{slug:'kontakt'}];
 assert.doesNotThrow(()=>assertInternalTargets(pages,[{href:'/kontakt/'}]));
 assert.throws(()=>assertInternalTargets(pages,[{sections:[{links:[{href:'/deleted/'}]}]}]),/Broken internal link/);
 assert.doesNotThrow(()=>assertInternalTargets(pages,[{href:'https://example.org/'},{href:'/#assessment'}]));
});
