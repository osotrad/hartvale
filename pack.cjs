const fs=require('node:fs')
fs.mkdirSync('dist',{recursive:true})
const read=path=>fs.readFileSync('game/'+path,'utf8')
const assets={}
for(let file of fs.readdirSync('game/assets')){
 const type={ttf:'font/ttf',ogg:'audio/ogg',webp:'image/webp'}[file.split('.')[1]]
 if(type)assets['assets/'+file]='data:'+type+';base64,'+fs.readFileSync('game/assets/'+file).toString('base64')
}
const data=JSON.stringify(assets)
const css=read('style.css').replaceAll(/url\((assets\/[^)]+)\)/g,(_,file)=>'url('+assets[file]+')')
let html=read('index.html').replace(/<link rel="stylesheet".+>/,()=>'<style>'+css+'</style>')
html=html.replace(/<script src="(.+?)"><\/script>/g,(_,file)=>{
 let code=read(file)
 .replace("img.src='assets/'+name+'.webp'","img.src=bundle['assets/'+name+'.webp']")
 .replace("fetch('assets/'+name+'.ogg')","fetch(bundle['assets/'+name+'.ogg'])")
 .replace("background-image:url(assets/'+bank+'.webp)","background-image:var(--'+bank+')")
 return '<script>'+code+'</script>'
})
const load='<script>const bundle='+data+';for(let b of ["icons","village","frontier","army","guild","citadel"]) document.documentElement.style.setProperty("--"+b,"url("+bundle["assets/"+b+".webp"]+")")</script>'
html=html.replace('</head>',()=>load+'</head>')
html=html.replace('</body>',()=>'<!-- '+(read('assets/OFL.txt')+read('assets/NOTO.txt')).replaceAll('--','—')+' -->\n</body>')
fs.writeFileSync('dist/Hartvale.html',html)
fs.cpSync('game','dist/site',{recursive:true})
fs.cpSync('web','dist/site',{recursive:true})
fs.writeFileSync('dist/site/index.html',read('index.html').replace('</head>',`
<meta name="theme-color" content="#152638">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<script>if('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(console.warn)</script>
</head>`))
const cacheFiles=['./',...fs.readdirSync('dist/site',{recursive:true}).filter(f=>!['sw.js','assets'].includes(f)&&!f.endsWith('.txt')).map(f=>'./'+f)]
fs.writeFileSync('dist/site/sw.js',fs.readFileSync('web/sw.js','utf8').replace('/*MANIFEST*/[]',JSON.stringify(cacheFiles)))
