const fs=require('node:fs')
module.exports=Function(['land','logistics','guild','chronicle','sim'].map(f=>fs.readFileSync('game/'+f+'.js','utf8')).join('\n')+'\nreturn {Realm,nav,path,cell,at,river,overWater,dist,get MW(){return MW},get MH(){return MH},get field(){return field},geography,layouts,free,slots,ground,upgradeCost,progress,setupBattle,selectRegion,missions,regions,types,names}')()
