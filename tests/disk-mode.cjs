const {test}=require('node:test'),assert=require('node:assert/strict');
const {view}=require('../com.astakhoff.mac-health.sdPlugin/bin/metrics');
const {render}=require('../com.astakhoff.mac-health.sdPlugin/bin/render');
test('new and existing disk keys show available capacity with a used-capacity bar',()=>{
 const now=Date.now(),data={timestamp:now,disk:{total:500*1024**3,available:81*1024**3,percent:83.8,freePercent:16.2}};
 for(const config of [{},{diskMode:'used'},{diskMode:'remaining'}]){
   const disk=view('disk',data,config,null,now);
   assert.equal(disk.main,'16%');assert.equal(disk.detail,'81 GiB');assert.equal(disk.percent,84);
   assert.doesNotMatch(render(disk),/Free space/);
 }
});
