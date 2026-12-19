import { build } from 'esbuild';
import assert from 'node:assert/strict';
const { outputFiles } = await build({ entryPoints:['src/analytics.ts'], bundle:true, platform:'node', format:'esm', write:false });
class Store {
  data = new Map();
  get length(){return this.data.size}
  key(i){return [...this.data.keys()][i] ?? null}
  getItem(k){return this.data.get(k) ?? null}
  setItem(k,v){this.data.set(k,String(v))}
  removeItem(k){this.data.delete(k)}
}
globalThis.localStorage=new Store();
const cookies=new Map();
const scripts=[];
globalThis.location={origin:'https://example.test',pathname:'/portfolio/',hostname:'example.test',href:'https://example.test/portfolio/?private=test#x'};
globalThis.window={localStorage,sessionStorage:new Store()};
globalThis.document={
 get cookie(){return [...cookies].map(([k,v])=>k+'='+v).join('; ')},
 set cookie(value){const [pair,...attrs]=value.split(';');const [key,v]=pair.split('=');if(attrs.some(a=>a.includes('Max-Age=0'))) cookies.delete(key);else cookies.set(key,v)},
 createElement(){return {remove(){this.removed=true}}},
 head:{appendChild(s){scripts.push(s)}}
};
const mod=await import('data:text/javascript;base64,'+Buffer.from(outputFiles[0].text).toString('base64'));
assert.equal(mod.readConsent(),null);
mod.initAnalytics();
mod.trackGoal('resume_download');
assert.equal(scripts.length,0);
assert.equal(window.disableYaCounter115211632,true);
localStorage.setItem('sudeeneess-analytics-consent','accepted'); // old consent not inherited
assert.equal(mod.readConsent(),null);
assert(mod.saveConsent('declined'));
mod.initAnalytics();
assert.equal(scripts.length,0);
assert(mod.saveConsent('accepted'));
mod.initAnalytics();mod.initAnalytics();
assert.equal(scripts.length,1);
assert.equal(window.disableYaCounter115211632,false);
const calls=window.ym.a;
assert.equal(calls[0][1],'init');
assert.equal(calls[0][2].trackLinks,false);
assert.equal(calls[0][2].webvisor,false);
assert.deepEqual(calls[1],[115211632,'hit','https://example.test/portfolio/',{referer:'',title:''}]);
mod.trackGoal('language_switch',{language:'en'});
mod.trackGoal('language_switch',{language:'secret@example.test'});
mod.trackGoal('project_open',{project:'private@example.test'});
mod.trackGoal('resume_download',{project:'private@example.test'});
assert.equal(calls.length,4);
assert.deepEqual(calls[2],[115211632,'reachGoal','language_switch',{language:'en'}]);
assert.deepEqual(calls[3],[115211632,'reachGoal','resume_download']);
cookies.set('_ym_uid','test');
localStorage.setItem('_ym_uid','test');
localStorage.setItem('other','keep');
mod.saveConsent('declined');
assert.equal(mod.stopAnalytics(),true);
assert.equal(calls.length,0);
assert.equal(window.disableYaCounter115211632,true);
assert.equal(cookies.has('_ym_uid'),false);
assert.equal(localStorage.getItem('_ym_uid'),null);
assert.equal(localStorage.getItem('other'),'keep');
assert.equal(scripts[0].removed,true);
mod.trackGoal('resume_download');
assert.equal(window.ym,undefined);
localStorage.setItem(mod.consentStorageKey,JSON.stringify({choice:'accepted',expires:Date.now()-1}));
assert.equal(mod.readConsent(),null);
console.log('PASS: consent gating, legacy/expired consent, single script, sanitized hit/goals, opt-out, storage cleanup');
