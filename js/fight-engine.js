// Shared by the career, the public matchup simulator and balance tests.
(function(root){
'use strict';
function create({LOGIC,FIGHT_ROUNDS,fightRule,planDefs,getState,random=Math.random,
  fightPlanFeedback=()=>'',commentaryFor=()=>'',selectSubmissionFinish=()=>({name:'Submission',call:'gets the tap'})}){
  const {clamp}=LOGIC;
  const rand=(a,b)=>random()*(b-a)+a,rint=(a,b)=>Math.floor(rand(a,b+1));
  function emptyFightStats(){return {attempted:0,landed:0,sig:0,takedowns:0,control:0,damage:0,kd:0}}
  function addFightStats(total,part){for(const k of Object.keys(total))total[k]+=part[k]||0}
  function fightClock(exchange,total){const seconds=Math.max(12,300-Math.round((exchange/Math.max(1,total))*288));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`}
  function planFamiliarity(styleId,planId){
    if(!styleId)return 0;return styleId===planId?.08:-.06;
  }
  function plannedTechnique(archetype,offense){let type=techniqueFor(archetype,random());if(offense==='conservative'&&['cross','hook','kick'].includes(type)&&random()<.38)type='jab';else if(offense==='aggressive'&&type==='jab'&&random()<.58)type=random()<.62?'hook':'cross';return type}
  function techniqueFor(archetype,roll){
    if(archetype==='grappler')return roll<.41?'takedown':roll<.59?'jab':roll<.77?'cross':roll<.90?'hook':'kick';
    return roll<.20?'jab':roll<.47?'cross':roll<.70?'hook':roll<.91?'kick':'takedown';
  }

  function selectFightMoment({side,type,landed,kd,playerCondition,oppCondition}){
    if(kd)return side==='player'?'opponentHurt':'playerHurt';
    if(playerCondition<=38&&playerCondition<oppCondition)return 'playerHurt';
    if(oppCondition<=38)return 'opponentHurt';
    if(side==='opp'&&landed&&type==='takedown')return 'opponentShot';
    if(side==='player'&&landed&&type==='takedown')return 'topControl';
    if(side==='opp'&&landed)return 'underPressure';
    return 'tactical';
  }
  function scoreRoundState(rs){
    const metric=s=>s.damage*fightRule('roundScoring.damageWeight',1.35)+s.landed*fightRule('roundScoring.landedAttackWeight',1)+s.takedowns*fightRule('roundScoring.takedownWeight',5)+s.control/fightRule('roundScoring.controlSecondsDivisor',12)+s.kd*fightRule('roundScoring.knockdownWeight',14),pMetric=metric(rs.player),oMetric=metric(rs.opp),dominantMargin=fightRule('roundScoring.dominantRoundMargin',20);
    if(pMetric>oMetric||(pMetric===oMetric&&random()<.5)){rs.scoreP=10;rs.scoreO=(pMetric-oMetric>dominantMargin||rs.player.kd>rs.opp.kd)?8:9}else{rs.scoreO=10;rs.scoreP=(oMetric-pMetric>dominantMargin||rs.opp.kd>rs.player.kd)?8:9}
  }

  // Quick Sim runs to completion. A live round yields its actual stats before
  // rolling any later exchanges, then resumes once the player has made a call.
  function simulateRound(sim,round){
    if(sim.pausedRound)return;
    const sequence=roundExchanges(sim,round),step=sequence.next();
    if(!step.done)sim.pausedRound={sequence,stats:step.value};
  }
  function* roundExchanges(sim,round){
      if(sim.winner||round>FIGHT_ROUNDS)return;
      const state=getState(),playerStyle=state.fighterStyle||'striker',opponentStyle=sim.o.tendency||'striker';
      const playerRound=LOGIC.combatPlanRound({fighter:sim.player,opponent:sim.opp,plan:sim.roundPlan||sim.gamePlan||state.fightPlanPreference,style:playerStyle,opponentStyle,round});
      const opponentRound=LOGIC.combatPlanRound({fighter:sim.opp,opponent:sim.player,plan:sim.opponentPlan,style:opponentStyle,opponentStyle:playerStyle,round});
      const plan=planDefs.find(p=>p.id===playerRound.style)||planDefs[0],gamePlan=playerRound.plan,adapting=gamePlan.tactics==='adapt'&&round>1,edge=(playerRound.edge-opponentRound.edge)/2,familiarity=planFamiliarity(playerStyle,plan.id),fastPace=playerRound.fast,crowdEdge=LOGIC.auraComebackEdge({round,rounds:sim.rounds,playerAura:sim.playerAura,opponentAura:sim.opponentAura});
      if(round===1)sim.planAssessment=playerRound.assessment;sim.lastPlan=plan.id;sim.plans.push(plan.id);
      const P=sim.player,O=sim.opp,rs={round,plan:plan.id,gamePlan,player:emptyFightStats(),opp:emptyFightStats(),scoreP:0,scoreO:0};let stopped=false;sim.rocked={player:0,opp:0};
      sim.timeline.push({type:'roundStart',round,clock:'5:00'});
      if(crowdEdge){const favorite=crowdEdge>0?P:O;sim.timeline.push({type:'action',round,clock:'4:59',text:`THE FANS ARE TRYING TO WILL ${favorite.name.toUpperCase()}'S COMEBACK INTO EXISTENCE.`,className:'crowd-surge',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,side:crowdEdge>0?'player':'opp'})}
      if(!stopped){const discipline=familiarity<=-.08?' It is outside their natural discipline.':'',planAction=adapting?(round===2?'begins adjusting toward':'fully shifts to'):'opens with',openingText=`${P.name} ${planAction} the ${plan.name.toLowerCase()} game plan at a ${fastPace?'fast':'measured'} pace.${discipline}`;sim.timeline.push({type:'action',round,clock:'5:00',text:openingText,className:'big',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition});if(round===1){const assessment=sim.planAssessment;sim.timeline.push({type:'action',round,clock:'4:55',text:fightPlanFeedback(assessment,gamePlan),className:`plan-${assessment.grade.toLowerCase()}`,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition})}}
      const fastCount=rint(fightRule('exchangeCounts.fastPaceMinimum',9),fightRule('exchangeCounts.fastPaceMaximum',11)),slowCount=rint(fightRule('exchangeCounts.slowPaceMinimum',6),fightRule('exchangeCounts.slowPaceMaximum',7));
      const exchanges=Math.round(((playerRound.fast?fastCount:slowCount)+(opponentRound.fast?fastCount:slowCount))/2);
      for(let ex=1;ex<=exchanges&&!stopped;ex++){
        const initiativeMod=({striker:.06,grappler:-.01}[playerRound.style]||0)-({striker:.06,grappler:-.01}[opponentRound.style]||0);
        const tendencyInitiative=0;
        const paceInitiative=((playerRound.fast?clamp((P.cardio-O.cardio)*.018+(P.cardio-8)*.008,-.12,.14):0)-(opponentRound.fast?clamp((O.cardio-P.cardio)*.018+(O.cardio-8)*.008,-.12,.14):0))/2;
        const rockedInitiative=((sim.rocked.opp?1:0)-(sim.rocked.player?1:0))*fightRule('fightFinishes.rockedInitiativeSwing',.12);
        const pInitiative=clamp(.5+(P.speed-O.speed)*.022+(P.cardio-O.cardio)*.008+initiativeMod+edge+tendencyInitiative+paceInitiative+rockedInitiative+crowdEdge,.14,.86);
        const side=random()<pInitiative?'player':'opp',defenderSide=side==='player'?'opp':'player',A=side==='player'?P:O,D=side==='player'?O:P,aStats=rs[side],attackPlan=side==='player'?playerRound:opponentRound,defensePlan=side==='player'?opponentRound:playerRound,attackingStyle=attackPlan.style,signedEdge=side==='player'?edge:-edge,attackerRocked=sim.rocked[side]>0,defenderRocked=sim.rocked[defenderSide]>0;
        const type=plannedTechnique(attackingStyle,attackPlan.plan.offense);aStats.attempted++;
        const fatiguePlan=(attackPlan.fast?fightRule('fatigue.fastPaceMultiplier',1.35):fightRule('fatigue.slowPaceMultiplier',.7))*(attackPlan.aggressive?fightRule('fatigue.aggressiveOffenseMultiplier',1.12):fightRule('fatigue.conservativeOffenseMultiplier',.9)),cardioTax=LOGIC.cardioImbalanceFatigue(A),roundFatigue=((round-1)*fightRule('fatigue.laterRoundPenalty',.025)+ex*(Math.max(0,fightRule('fatigue.lowCardioTarget',10)-A.cardio)*fightRule('fatigue.lowCardioPenaltyPerExchange',.0018)+cardioTax))*fatiguePlan;
        let chance=.53+(A.speed-D.speed)*.018+(A.cardio-D.cardio)*.006-roundFatigue+rand(-.11,.11);
        if(type==='takedown')chance=.43+(A.power+A.speed-D.chin-D.cardio)*.012+rand(-.10,.10);
        chance+=signedEdge*.72+(side==='player'?crowdEdge:-crowdEdge)+(attackPlan.aggressive?-.045:.05)+(defensePlan.aggressive?.04:-.035);
        if(attackingStyle==='striker'&&type!=='takedown')chance+=.035;
        if(attackingStyle==='grappler'&&type==='takedown')chance+=.14;
        chance+=defenderRocked?fightRule('fightFinishes.rockedAttackAccuracyBonus',.06):0;chance-=attackerRocked?fightRule('fightFinishes.rockedAccuracyPenalty',.09):0;
        chance=clamp(chance,.22,.84);const landed=random()<chance;let damage=0,kd=false,control=0;
        if(landed){
          aStats.landed++;const base={jab:3.2,cross:6.2,hook:7.4,kick:6.1,takedown:4.6}[type],powerScale={jab:.13,cross:.25,hook:.31,kick:.23,takedown:.18}[type];
          const styleDamage={striker:1.12,grappler:.88}[attackingStyle]||1,tacticalDamage=(1+signedEdge)*styleDamage;
          const offenseDamage=(attackPlan.aggressive?1.16:.86);damage=Math.max(1,Math.round((base+A.power*powerScale)*rand(.72,1.22)*clamp(1-D.chin*.014,.55,.94)*tacticalDamage*offenseDamage));
          if(type!=='jab'&&type!=='takedown')aStats.sig++;
          if(type==='takedown'){const controlBonus=attackingStyle==='grappler'?22:0;aStats.takedowns++;control=rint(18,58)+Math.max(0,A.cardio-D.cardio)*2+controlBonus;aStats.control+=control}
          const intentKnockdown=(attackPlan.aggressive?.045:-.02),kdChance=clamp(.025+(A.power-D.chin)*.012+(damage-8)*.018+(attackingStyle==='striker'?.02:0)+intentKnockdown+(defenderRocked?fightRule('fightFinishes.rockedKnockdownBonus',.12):0),0,.48);
          if(type!=='jab'&&type!=='takedown'&&random()<kdChance){kd=true;aStats.kd++;damage+=rint(5,10)}
          aStats.damage+=damage;if(side==='player')sim.oppCondition=clamp(sim.oppCondition-damage,0,100);else sim.playerCondition=clamp(sim.playerCondition-damage,0,100);
        }
        const clock=fightClock(ex,exchanges);let text=commentaryFor(type,A,D,landed),className=side==='player'?'you':'opp';if(kd){text=`DOWN! ${A.name} drops ${D.name}! The crowd detonates.`;className='big'}
        sim.timeline.push({type:'action',move:type,round,clock,text,className,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,big:kd,landed,side,healthDamage:side==='opp'?LOGIC.liveFightHealthDamage({landed,knockdown:kd}):0});
        if(landed&&type==='takedown'&&attackingStyle==='grappler'){
          const targetCondition=side==='player'?sim.oppCondition:sim.playerCondition,subChance=LOGIC.submissionFinishChance({speed:A.speed,opponentSpeed:D.speed,cardio:A.cardio,opponentCardio:D.cardio,targetCondition,signature:(side==='player'?playerStyle:opponentStyle)==='grappler',rocked:defenderRocked});
          if(random()<subChance){const submissionMove=selectSubmissionFinish();sim.winner=side;sim.method='SUBMISSION';sim.submissionMove=submissionMove;sim.finishRound=round;sim.finishClock=clock;stopped=true;sim.timeline.push({type:'submission',round,clock,text:`TAP! ${A.name} ${submissionMove.call}! ${D.name} has nowhere to go!`,className:'ko',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,big:true,healthDamage:side==='opp'?LOGIC.liveFightHealthDamage({finish:'SUBMISSION'}):0})}
        }
        if(!stopped){const targetCondition=side==='player'?sim.oppCondition:sim.playerCondition,koChance=landed?LOGIC.knockoutFinishChance({targetCondition,rocked:defenderRocked,knockdown:kd,damage,power:A.power,chin:D.chin,significant:type!=='jab'&&type!=='takedown'}):0;if(koChance&&random()<koChance){sim.winner=side;sim.method=targetCondition<=0?'KO':'TKO';sim.finishRound=round;sim.finishClock=clock;stopped=true;sim.timeline.push({type:'ko',round,clock,text:`IT'S OVER! ${A.name} gets the stoppage!`,className:'ko',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,healthDamage:side==='opp'?LOGIC.liveFightHealthDamage({finish:sim.method}):0})}}
        let newlyRocked='';
        if(!stopped&&landed&&type!=='jab'&&type!=='takedown'){
          const rockedNow=kd||random()<LOGIC.rockedChance({significant:true,power:A.power,chin:D.chin,damage,aggressive:attackPlan.aggressive});
          if(rockedNow){sim.rocked[defenderSide]=Math.round(fightRule('fightFinishes.rockedExchanges',2));newlyRocked=defenderSide;if(!defenderRocked)sim.timeline.push({type:'rocked',round,clock,text:`${D.name} is rocked! ${A.name} surges forward looking for the finish.`,className:'rocked',fighterName:D.name,side:defenderSide,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,big:true})}
        }
        if(!stopped){
          for(const recoveringSide of ['player','opp']){
            if(!sim.rocked[recoveringSide]||recoveringSide===newlyRocked)continue;
            const recoveringFighter=recoveringSide==='player'?P:O,exchangesRocked=Math.max(1,Math.round(fightRule('fightFinishes.rockedExchanges',2))-sim.rocked[recoveringSide]+1);
            sim.rocked[recoveringSide]=Math.max(0,sim.rocked[recoveringSide]-1);
            if(!sim.rocked[recoveringSide]||random()<LOGIC.rockedRecoveryChance({chin:recoveringFighter.chin,cardio:recoveringFighter.cardio,exchangesRocked})){
              sim.rocked[recoveringSide]=0;sim.timeline.push({type:'recovery',round,clock,text:`${recoveringFighter.name} clears the cobwebs and recovers.`,className:'recovery',side:recoveringSide,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition});
            }
          }
        }
        if(sim.mode==='live'&&!stopped&&ex<exchanges&&sim.resolvedMoments.length<2&&!sim.resolvedMoments.includes(round)){
          const final=round===FIGHT_ROUNDS,score=LOGIC.fightScore(sim.rounds);
          // Save the second call for the closing round. A trailing fighter gets
          // the last-ten-seconds option only if still behind at the bell.
          const eligible=round===1||(final&&score.player>=score.opponent);
          if(eligible&&(kd||newlyRocked||(landed&&type==='takedown')||ex>=Math.ceil(exchanges/2))){
            let moment=selectFightMoment({side,type,landed,kd,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition});
            if(newlyRocked)moment=newlyRocked==='player'?'playerHurt':'opponentHurt';
            else if(final&&score.player>score.opponent&&moment==='tactical')moment='protectLead';
            const momentClock=fightClock(ex+.35,exchanges);
            sim.timeline.push({type:'fightMoment',round,clock:momentClock,moment,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition});
            yield rs;
            if(!sim.playerCondition||!sim.oppCondition){
              sim.winner=sim.playerCondition?'player':'opp';sim.method='TKO';sim.finishRound=round;sim.finishClock=momentClock;stopped=true;
              sim.timeline.push({type:'ko',round,clock:momentClock,text:'The referee stops the fight!',className:'ko',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,healthDamage:sim.winner==='opp'?LOGIC.liveFightHealthDamage({finish:'TKO'}):0});
            }
          }
        }
      }
      scoreRoundState(rs);
      addFightStats(sim.totals.player,rs.player);addFightStats(sim.totals.opp,rs.opp);sim.rounds.push(rs);
      if(sim.mode==='live'&&!stopped&&round===FIGHT_ROUNDS&&sim.resolvedMoments.length<2&&LOGIC.playerTrailing(sim.rounds)){sim.finalDecisionPending=true;sim.timeline.push({type:'lastChance',round:3,clock:'0:10'})}
      if(sim.mode==='live'&&!stopped&&round===FIGHT_ROUNDS&&!sim.finalDecisionPending)sim.timeline.push({type:'closing',round,clock:'0:10'});
      if(!stopped)sim.timeline.push({type:'roundEnd',round,clock:'0:00',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition});
    if(round===FIGHT_ROUNDS&&!sim.winner&&!sim.finalDecisionPending)settleFightDecision(sim)
  }
  function settleFightDecision(sim){const score=LOGIC.fightScore(sim.rounds),margin=Math.abs(score.player-score.opponent);sim.winner=(score.player>score.opponent||(score.player===score.opponent&&random()<.5))?'player':'opp';sim.method=margin<=1&&random()<.45?'SPLIT DECISION':'UNANIMOUS DECISION';sim.finishRound=3;sim.finishClock='0:00';sim.finalDecisionPending=false}
  return {emptyFightStats,addFightStats,planFamiliarity,scoreRoundState,simulateRound,settleFightDecision};
}
if(typeof module==='object'&&module.exports)module.exports={create};
else root.CAGE_FIGHT_ENGINE={create};
})(globalThis);
