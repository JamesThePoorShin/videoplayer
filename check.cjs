const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const elements=new Map(),buttons=[],listeners={};let timer;
function element(){return {textContent:'',style:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},focus(){},append(b){buttons.push(b)}}}
const context={document:{getElementById:id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id)},querySelectorAll:()=>buttons,createElement:element,addEventListener:(k,f)=>listeners[k]=f},location:{origin:'https://example.com'},setInterval:f=>timer=f,setTimeout:()=>0,clearTimeout(){},console};
context.window=context;vm.createContext(context);vm.runInContext(fs.readFileSync('dist/app.js','utf8'),context);
vm.runInContext(`let loaded=[],state=1,time=383;player={loadVideoById:o=>{loaded.push(o);state=1},getPlayerState:()=>state,getCurrentTime:()=>time,pauseVideo:()=>state=2,playVideo:()=>state=1};ready=true;`,context);
const run=s=>vm.runInContext(s,context);
assert.equal(run('clips.reduce((n,c)=>n+c[1]-c[0],0)'),182);assert.equal(buttons.length,10);
run('select(0)');assert.equal(run('loaded.at(-1).startSeconds'),383);assert.equal(run('loaded.at(-1).endSeconds'),undefined);
function key(code){listeners.keydown({code,preventDefault(){}})}
key('Enter');assert.equal(run('index'),1);key('ArrowLeft');assert.equal(run('index'),0);key('ArrowUp');assert.equal(run('index'),0);key('Space');assert.equal(run('state'),2);key('Space');assert.equal(run('state'),1);
run('time=384');timer();run('time=391.95');timer();assert.equal(run('index'),0);assert.equal(run('finished'),true);assert.equal(run('state'),2);key('Enter');assert.equal(run('index'),1);assert.equal(run('finished'),false);
run('select(9);time=1476');timer();run('time=1488');timer();assert.equal(run('finished'),true);assert.equal(run('state'),2);key('Space');assert.equal(run('index'),9);
console.log('PASS: 10 ranges / 182 seconds, keyboard navigation, pause, stop at each clip, explicit next, final stop and replay.');


run('select(5)');assert.equal(run('loaded.at(-1).videoId'),'RZdgPdhqb1k');assert.equal(run('loaded.at(-1).startSeconds'),21);
run('time=22');timer();run('time=35.95');timer();assert.equal(run('index'),5);assert.equal(run('finished'),true);
key('Enter');assert.equal(run('loaded.at(-1).videoId'),'RZdgPdhqb1k');assert.equal(run('loaded.at(-1).startSeconds'),36);
key('ArrowRight');assert.equal(run('loaded.at(-1).videoId'),'905JrE8zCBI');assert.equal(run('loaded.at(-1).startSeconds'),1396);
key('ArrowLeft');assert.equal(run('loaded.at(-1).videoId'),'RZdgPdhqb1k');
console.log('PASS: replacement clips, cross-video navigation, source links and pause at new clip boundary.');
