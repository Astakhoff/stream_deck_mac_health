const {test}=require('node:test');
const assert=require('node:assert/strict');
const {batteryHealth}=require('../com.astakhoff.mac-health.sdPlugin/bin/battery');
const {view}=require('../com.astakhoff.mac-health.sdPlugin/bin/metrics');
const {render}=require('../com.astakhoff.mac-health.sdPlugin/bin/render');

test('battery uses maximum capacity for the number and bar, and reported health for the color',()=>{
  for(const [capacity,status,expected,level] of [['81%','Good',81,'normal'],['81%','Service Recommended',81,'critical'],[null,'Normal',null,'normal'],['101%',null,null,'unknown'],['0%',null,0,'unknown']]){
    const battery=batteryHealth({SPPowerDataType:[{_name:'spbattery_information',sppower_battery_charge_info:{sppower_battery_state_of_charge:96},sppower_battery_health_info:{sppower_battery_health_maximum_capacity:capacity,sppower_battery_health:status}}]});
    const key=view('battery',{timestamp:1000,battery},{},null,1000);
    assert.equal(key.main,expected===null?'—':expected+'%');
    assert.equal(key.percent,expected);
    assert.equal(key.level,level);
    assert.equal(key.detail,status??'Unknown');
    assert.ok(render(key).includes(key.detail));
  }
  assert.equal(batteryHealth({SPPowerDataType:[]}),null);
});
