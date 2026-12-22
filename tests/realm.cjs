const fs=require('node:fs')
module.exports=Function(['land','sim'].map(f=>fs.readFileSync('game/'+f+'.js','utf8')).join('\n')+'\nreturn {Realm,nav,path,cell,at,river,overWater,dist,MW,MH,slots,ground,upgradeCost}')()
