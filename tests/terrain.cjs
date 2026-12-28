// Compare vegetation geometry and draw order without rasterizing 48 battlefields.
// Use the packaged browser checks for pixel colors, fog and actual map timing.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const R=require('./realm.cjs')
const noop=()=>{}
const ctx={beginPath:noop,moveTo:noop,lineTo:noop,quadraticCurveTo:noop,stroke:noop,
 fill:noop,closePath:noop,save:noop,scale:noop,transform:noop,clearRect:noop,translate:noop,restore:noop,drawImage:noop,
 createPattern:noop,fillRect:noop,createRadialGradient:()=>({addColorStop:noop})}
const document={createElement:()=>({getContext:()=>ctx})}
const sheets={frontier:Array.from({length:16},(_,i)=>i)}
const make=Function('document','sheets','regions','field','stamp',`
 const {w:MW,h:MH,id:regionId,woods:terrain}=field,center=MH/2,tau=2*Math.PI
 const graphics={resolution:1,shadows:true},silhouette=x=>x
 const river=y=>field.stream(y,0),shade={},cam={x:MW/2,y:center}
 let innerWidth=1280,W=1280,H=800,Z=1
 ${fs.readFileSync('game/landscape.js','utf8')}
 return {
  paint(width,res=1){innerWidth=width;graphics.resolution=res;graphics.shadows=res>0;landscape();return groves},
  view(z){Z=z;return groves.filter(t=>inView(t,165))},
  drawInDepth
 }
`)
let views=0
for(let map=0;map<R.regions.length;map++)for(let rivals=1;rivals<=3;rivals++){
 R.selectRegion(map,rivals,R.layouts[map])
 const drawn=[]
 const scene=make(document,sheets,R.regions,R.field,(...args)=>drawn.push(args))
 const desktop=scene.paint(1280)
 assert.strictEqual(scene.paint(1280),desktop)
 const phone=scene.paint(844)
 assert.notStrictEqual(phone,desktop)
 assert.deepEqual(phone,desktop)
 assert.deepEqual(scene.paint(844,0),desktop)
 assert.deepEqual(scene.paint(844,2),desktop)
 for(const zoom of [.15,1,2.7]){
  const trees=scene.view(zoom)
  // Include a same-depth object and check that it still draws after its tree.
  const items=[R.MH,trees[0]?.y??0,R.MH/2,0].map((y,i)=>({y,draw:()=>drawn.push(i),i}))
  const expected=trees.map(t=>({y:t.y,i:[t.i,t.x,t.y+t.h*.13,t.w,t.h]}))
   .concat(items).sort((a,b)=>a.y-b.y).map(o=>o.i)
  drawn.length=0
  scene.drawInDepth(items)
  assert.deepEqual(drawn,expected,'depth order '+[map,rivals,zoom])
  views++
 }
}
console.log(views,'views match stable depth sorting and all terrain quality levels')
