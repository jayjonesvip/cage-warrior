(function(){
  'use strict';
  const planner=document.querySelector('#planner');
  const inputs=[...planner.querySelectorAll('input')];
  const presets=[...planner.querySelectorAll('[data-build]')];
  const result=planner.querySelector('output');
  function update(){
    const stats={};
    let total=0;
    for(const input of inputs){
      stats[input.name]=input.valueAsNumber;
      total+=input.valueAsNumber;
      input.nextElementSibling.textContent=input.value;
    }
    const preset=CAGE_ONBOARDING.preset(stats);
    for(const button of presets)button.setAttribute('aria-pressed',String(button.dataset.build===preset));
    const style=CAGE_LOGIC.fighterArchetypeFromStats(stats);
    const points=Math.abs(20-total);
    const message=style
      ? style==='grappler'?'Grappler · +1 Power and +1 Cardio':'Striker · +1 Power and +1 Speed'
      : (total>20?'Remove ':'Spend ')+points+(points===1?' point':' points');
    result.querySelector('b').textContent=total+'/20';
    result.querySelector('span').textContent=message;
  }
  function selectPreset(name){
    for(const input of inputs)input.value=CAGE_ONBOARDING.presets[name][input.name];
    update();
  }
  for(const button of presets)button.addEventListener('click',()=>selectPreset(button.dataset.build));
  planner.addEventListener('input',update);
  selectPreset('balanced');
  planner.hidden=false;
})();
