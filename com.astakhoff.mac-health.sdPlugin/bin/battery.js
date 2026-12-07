'use strict';
const {execFile}=require('node:child_process');
const {promisify}=require('node:util');
const run=promisify(execFile);

function batteryHealth(report){
  const entry=report.SPPowerDataType?.find(item=>item._name==='spbattery_information');
  const health=entry?.sppower_battery_health_info;
  if(!health)return null;
  const match=/^(\d{1,3})%?$/.exec(String(health.sppower_battery_health_maximum_capacity??'').trim());
  const capacity=match&&Number(match[1])<=100?Number(match[1]):null;
  const value=health.sppower_battery_health;
  const status=typeof value==='string'&&value.trim()?value.trim():'Unknown';
  return {capacity,status};
}

// Paint reads the cached value while the slower power report refreshes.
function createBatteryReader(){
  let reading=null, nextCheck=0, pending=false;
  return ()=>{
    if(!pending && Date.now()>=nextCheck){
      pending=true;
      run('/usr/sbin/system_profiler',['-json','SPPowerDataType'],{timeout:10000,maxBuffer:1024*1024})
        .then(({stdout})=>{reading=batteryHealth(JSON.parse(stdout));})
        .catch(()=>{reading=null;})
        .finally(()=>{pending=false;nextCheck=Date.now()+(reading?60000:10000);});
    }
    return reading;
  };
}
module.exports={batteryHealth,createBatteryReader};
