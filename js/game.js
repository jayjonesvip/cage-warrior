(async () => {
  'use strict';

  const FIGHT_RULE_CONFIGURATION=globalThis.CAGE_FIGHT_RULES;
  if(FIGHT_RULE_CONFIGURATION?.ready)await FIGHT_RULE_CONFIGURATION.ready;
  const fightRule=(path,fallback)=>FIGHT_RULE_CONFIGURATION?.number(path,fallback)??fallback;
  const LOGIC=globalThis.CAGE_LOGIC;
  if(!LOGIC)throw new Error('game-logic.js must load before game.js');
  const STRINGS=globalThis.CAGE_STRINGS;
  if(!STRINGS)throw new Error('strings.js must load before game.js');
  const SHARED_UI=globalThis.CAGE_SHARED_UI;
  if(!SHARED_UI)throw new Error('shared-ui.js must load before game.js');
  const SHARED_FEED=globalThis.CAGE_SOCIAL;
  globalThis.CAGE_PILOT_SPONSOR?.apply(endorsementDefs);
  function sponsorLogo(sponsor){return sponsor.logoAsset||`assets/icons/${sponsor.id}.png?v=${ICON_ASSET_VERSION}`}
  function copyText(template,values={}){return String(template).replace(/\{([A-Za-z][A-Za-z0-9]*)\}/g,(match,key)=>Object.prototype.hasOwnProperty.call(values,key)?String(values[key]):match)}
  function copyPosts(entries,values={}){return entries.map(entry=>Object.assign({},entry,{text:copyText(entry.text,values)},entry.author?{author:copyText(entry.author,values)}:{}))}

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
const dailyNews=globalThis.CAGE_DAILY_NEWS.create({element:$('#dailyCageNews'),tips:STRINGS.ticker,canShow:()=>!document.hidden&&!postFightPresentationBusy(),onDismiss:()=>requestAnimationFrame(showPostFightFollowup),client:SHARED_FEED,storage:localStorage,onSyncError:error=>{console.warn('Fight result sync pending:',error);toast('FIGHT RESULT SYNC PENDING · YOUR RESULT IS KEPT ON THIS DEVICE','#ffcf78')}});
  const clamp = LOGIC.clamp;
  const rand = (a,b) => Math.random()*(b-a)+a;
  const rint = (a,b) => Math.floor(rand(a,b+1));
  const fmt = n => Math.floor(n).toLocaleString();
  const formatStat = value => Number.isFinite(Number(value))?String(Math.round(Number(value))):'0';
  const formatGain = value => String(Math.round(Number(value)||0));
  const SUBMISSION_FINISHES=[
    {id:'rear_naked_choke',name:'Rear-Naked Choke',call:'takes the back and sinks in the rear-naked choke'},
    {id:'guillotine_choke',name:'Guillotine Choke',call:'snatches the neck and locks in the guillotine choke'},
    {id:'armbar',name:'Armbar',call:'isolates the arm and extends the armbar'},
    {id:'triangle_choke',name:'Triangle Choke',call:'traps the head and arm in a triangle choke'},
    {id:'kimura',name:'Kimura',call:'pins the wrist and cranks the kimura'}
  ];
  function selectSubmissionFinish(random=Math.random){return SUBMISSION_FINISHES[Math.min(SUBMISSION_FINISHES.length-1,Math.floor(random()*SUBMISSION_FINISHES.length))]}
  function fightMethodLabel(result){return result?.method==='SUBMISSION'&&result.submissionMove?`SUBMISSION (${result.submissionMove.name})`:result?.method||'DECISION'}
  const ICON_ASSET_PATH = 'assets/icons/';
  const ICON_ASSET_VERSION = '2.7.251';
  function gameIcon(name,fallback,extension='png'){return `<span class="game-icon" data-game-icon="${name}" aria-hidden="true"><span class="icon-fallback">${fallback}</span><img class="icon-asset" src="${ICON_ASSET_PATH}${name}.${extension}?v=${ICON_ASSET_VERSION}" alt="" onload="this.parentElement.classList.add('asset-ready')" onerror="this.remove()"></span>`}
  function hydrateStaticIcons(){document.querySelectorAll('[data-icon-name]').forEach(el=>{if(el.dataset.iconHydrated)return;const fallback=el.dataset.iconFallback||el.textContent;el.innerHTML=gameIcon(el.dataset.iconName,fallback);el.dataset.iconHydrated='true'})}
  const SAVE_KEY = 'cage-warrior-save-v1';
  const SAVE_BACKUP_KEY = 'cage-warrior-save-backup-v1';
  const GEAR_FILTER_KEY = 'cage-grind-gear-filter';
  const REFERRAL_INVITER_KEY = 'cage-grind-referral-inviter';
  const STATE_VERSION = 31;
  const ENDORSEMENT_IDS = endorsementDefs.map(item=>item.id);
  let saveWarningShown = false;
  let careerSaveKnown = false;

  const onboarding=globalThis.CAGE_ONBOARDING;
  let signingTryout=false;
  const career=globalThis.CAGE_CAREER;
  const defaultState = {
    debut:null,nickname:'',
    fightHistory:[],careerGoals:career.normalize(),
    unseenGear:[],rankSnapshot:null,
    pendingHeatPosts:[],
    personalBests:{fastestFinish:0,biggestUpset:0,bestStreak:0},sponsorHighlightHistory:{},
    version:STATE_VERSION,name:'ROOKIE',nameLocked:false,rookieShowcasePending:false,firstContractPending:false,postFightTutorialSeen:false,fans:0,level:1,xp:0,wins:0,losses:0,draws:0,winStreak:0,bestStreak:0,attributePoints:0,rankingHistory:[],
    energy:100,maxEnergy:100,health:100,maxHealth:100,aura:0,followersUpdatedAt:Date.now(),followersAccrualAura:0,
    energyRecoveryAt:Date.now(),healthRecoveryAt:Date.now(),
    stats:{power:5,speed:5,chin:5,cardio:5},
    gear:[],gearCounts:{},gearSeed:Math.floor(Math.random()*0xffffffff),gearWinsSinceDrop:0,dailyCounters:{date:'',fight:0,qualifyingWinStreak:0,bonusFightAwarded:false},dailyOpponentWins:{date:'',wins:{}},
    activeEndorsement:null,endorsementHistory:[],sponsorAnnouncementPending:'',lastSave:Date.now(),lastDaily:'',installDetected:false,installRewardClaimed:false,
    recentTexts:[],
    socialAccountCreated:false,socialFeed:[],socialCycle:0,socialPostedCycle:0,socialSerial:0,socialLastReadSerial:0,socialLastMentionSerial:0,socialProfileId:'',socialLastRemotePostId:0,socialLastRemoteMentionPostId:0,socialConsumedChallengePostIds:[],socialChallengeResults:{},socialRemoteInitialized:false,socialFollowingCount:0,socialHeadlineCounts:{},ceoEvents:[],ceoBonusDate:'',lastTitleLossSeenId:0,hasHeldWorldTitle:false,
    pendingFight:null,pendingChampionshipResult:null,fightPlanPreference:{pace:'slow',offense:'conservative',tactics:'stick'},sparringPlan:{pace:'slow',offense:'conservative',tactics:'stick'},sparringTarget:'',lastSparringReport:null,
    roster:[],rosterSerial:0,circuitLossStreak:0,fighterStyle:'',fighterCity:'',fighterAvatar:'',fighterBaseStats:null,fighterDraftAvatar:'',fighterDraftStats:null,fighterNameDraft:'',fighterNameDraftManual:false,equippedGear:[],equippedPerks:[],leagueInitialized:false
  };

  let state;
  const ANALYTICS=globalThis.CAGE_ANALYTICS;
  function trackEvent(eventName,parameters={}){
    if(!ANALYTICS)return false;
    return ANALYTICS.track(eventName,Object.assign({fighter_level:state?.level||1},parameters));
  }
  let recoveryReport = null;
  let landingFeature = null;
  let audioCtx = null;
  const walkoutMusic=globalThis.CAGE_MUSIC.create();
  let homeMusicPreviewTimer=null;
  let homeMusicMeterTimer=null;
  function updateHomeMusicMeter(seconds=0){
    const elapsed=clamp(seconds,0,12);
    $('#homeMusicMeterFill').style.width=`${elapsed/12*100}%`;
    $('#homeMusicMeter').setAttribute('aria-valuenow',String(Math.floor(elapsed)));
    $('#homeMusicTime').textContent=`0:${String(Math.floor(elapsed)).padStart(2,'0')} / 0:12`;
  }
  function stopHomeMusicPreview(){
    if(homeMusicPreviewTimer===null)return;
    clearTimeout(homeMusicPreviewTimer);homeMusicPreviewTimer=null;clearInterval(homeMusicMeterTimer);homeMusicMeterTimer=null;walkoutMusic.stop();updateHomeMusicMeter();
    $('#homeMusicPreview').textContent='▶ PLAY';$('#homeMusicPreview').setAttribute('aria-pressed','false');$('#homeMusicPreview').setAttribute('aria-label','Play entrance music');
  }
  let walkoutPending=false;
  let currentScreen = 'home';
  let sparringSession = null;
  let sparringSnapshot = null;
  let sparPlanReady = false;
  const FIGHT_RANKING_BATCH_SIZE=50;
  let visibleFightRankingCount=FIGHT_RANKING_BATCH_SIZE;
  let resetFightListPending=false;
  let gearFilter = (()=>{try{const saved=sessionStorage.getItem(GEAR_FILTER_KEY);return ['combat','bling','property','lifestyle'].includes(saved)?saved:'combat'}catch{return 'combat'}})();
  let fight = null;
  let fightTimers = [];
  let pendingResultDrop = null;
  let resultDropRevealed = false;
  let pendingDropContext = null;
  let pendingPostFightText = null;
  let postFightMessageTimer = null;
  let rewardAnimationRun = 0;
  let confettiFrameId = null;
  let confettiRun = 0;
  let levelUpSummary = null;
  let combatLocked = false;
  let fightBooking = false;
  let fightTimelineIndex = 0;
  let loadoutDialogReturnFocus = null;
  let lastShownEnergy = null;
  let lastShownHealth = null;
  let dailyResetDate = '';
  let sharedSocialPosts=[];
  let sharedSocialProfiles=[];
  let sharedHeadToHead=[];
  let sharedFinishStats={};
  let sharedSocialStatus='idle';
  let sharedSocialError='';
  let sharedSocialSyncPromise=null;
  let sharedSocialRefreshTimer=null;
  let cloudCareerSaveTimer=null;
  let cloudCareerSavePromise=null;
  let cloudCareerSaveDirty=false;
  let cloudCareerEnabled=true;
  let careerRestoreNotice='';
  let sharedSocialNoticeShown=false;
  let sharedSocialInteractionsRemaining=0;
  let feedFilter='all';
  let sharedChampionship=null;
  let championshipSettlementPromise=null;
  let activeBioProfileId='';
  let fighterInteractionPending=false;
  let fighterPostIntent='';
  let fighterReplyPost=null;
  let fighterPostTarget=null;
  let fighterPostDraftOffset=0;
  let identitySuggestion='';
  let identityPending=false;
  let identityStatusMessage='';
  let identityRetryable=false;
  let identityShufflePending=false;
  let identityManualMode=false;
  let identityManualValue='';
  let retirementPending=false;
  let shareWinPending=false;
  let lastFightShareData=null;
  let pendingReferralInviterId='';
  let pendingReferralDrop=null;
  let pendingCeoPresentation=null;
  let pendingTitleLossPresentation=null;
  const HISTORY_KEY='cageGrind';

  const fighterStyles = [
    {id:'striker',icon:'🥊',name:'STRIKER',text:'+1 Power and Speed. Better stand-up offense and knockout pressure.',stats:{power:1,speed:1},plan:'striker'},
    {id:'grappler',icon:'🔒',name:'GRAPPLER',text:'+1 Power and Cardio. Better takedowns, control, and submissions.',stats:{power:1,cardio:1},plan:'grappler'}
  ];
  const LOADOUT_CATEGORIES=['Fight Gear','Bling','Property & Rides','Lifestyle'];
  const LOADOUT_FILTER_BY_CATEGORY={'Fight Gear':'combat',Bling:'bling','Property & Rides':'property',Lifestyle:'lifestyle'};
  function normalizeMajorArchetype(value){return ['control','submission','wrestleBox','wrestle','wrestler','grappler'].includes(value)?'grappler':['pressure','counter','brawler','trickster','technician','endurance','tank','cardio','striker'].includes(value)?'striker':''}
  state = loadState();
  const fighterCities = [
    {id:'phoenix',name:'PHOENIX',region:'SOUTHWEST',accent:'#e98032'},
    {id:'los-angeles',name:'LOS ANGELES',region:'WEST COAST',accent:'#c9618e'},
    {id:'chicago',name:'CHICAGO',region:'MIDWEST',accent:'#63b9d8'},
    {id:'new-york',name:'NEW YORK',region:'NORTHEAST',accent:'#d8ad45'},
    {id:'miami',name:'MIAMI',region:'SOUTHEAST',accent:'#39c8b5'},
    {id:'houston',name:'HOUSTON',region:'GULF COAST',accent:'#b06ed1'},
    {id:'cleveland',name:'CLEVELAND',region:'GREAT LAKES',accent:'#ba554b'},
    {id:'seattle',name:'SEATTLE',region:'PACIFIC NORTHWEST',accent:'#4eaa78'},
    {id:'new-orleans',name:'NEW ORLEANS',region:'DEEP SOUTH',accent:'#9d78d5'},
    {id:'hawaii',name:'HAWAII',region:'PACIFIC ISLANDS',accent:'#36b7cf'},
    {id:'boston',name:'BOSTON',region:'NORTHEAST',accent:'#4ca66a'},
    {id:'atlanta',name:'ATLANTA',region:'SOUTHEAST',accent:'#d25555'},
    {id:'san-francisco',name:'SAN FRANCISCO',region:'WEST COAST',accent:'#dd7351'},
    {id:'denver',name:'DENVER',region:'MOUNTAIN WEST',accent:'#6f91d8'},
    {id:'tampa-bay',name:'TAMPA BAY',region:'GULF COAST',accent:'#4aa7d8'},
    {id:'philadelphia',name:'PHILADELPHIA',region:'NORTHEAST',accent:'#4f78c7'},
    {id:'san-antonio',name:'SAN ANTONIO',region:'SOUTHWEST',accent:'#c98b52'},
    {id:'las-vegas',name:'LAS VEGAS',region:'MOUNTAIN WEST',accent:'#d4a944'},
    {id:'portland',name:'PORTLAND',region:'PACIFIC NORTHWEST',accent:'#5aa879'},
    {id:'baltimore',name:'BALTIMORE',region:'MID-ATLANTIC',accent:'#e28a32'}
  ];
  const DEFAULT_FIGHTER_ACCENT='#6ed7ff';
  function fighterCityById(id){return fighterCities.find(city=>city.id===String(id||''))||null}
  function fighterAccent(cityId){return fighterCityById(cityId)?.accent||DEFAULT_FIGHTER_ACCENT}
  function fighterThemeStyle(cityId,property='--fighter-accent'){return `${property}:${fighterAccent(cityId)}`}
  let opponents=[];
  const opponentNameCountries=STRINGS.opponentNames.countries;
  const opponentCountryMeta={USA:['US','United States'],MX:['MX','Mexico'],RUS:['RU','Russia'],BRA:['BR','Brazil'],CAN:['CA','Canada'],IRL:['IE','Ireland'],GBR:['GB','United Kingdom'],JPN:['JP','Japan'],KOR:['KR','South Korea'],NGA:['NG','Nigeria'],THA:['TH','Thailand'],PHI:['PH','Philippines'],CUB:['CU','Cuba'],PR:['PR','Puerto Rico'],AUS:['AU','Australia'],POL:['PL','Poland'],GEO:['GE','Georgia'],ARM:['AM','Armenia'],COL:['CO','Colombia'],ARG:['AR','Argentina'],NED:['NL','Netherlands'],SAM:['WS','Samoa']};
  function opponentCountry(code){const key=String(code||'').toUpperCase(),meta=opponentCountryMeta[key],iso=meta?.[0]||key.slice(0,2);return {code:key||'CG',iso:String(iso||'').toLowerCase(),name:meta?.[1]||key||'Cage Grind'}}
  function opponentCountryBadge(code){const country=opponentCountry(code);return `<span class="fight-country-badge" title="${escapeHtml(country.name)}" aria-label="Fighting out of ${escapeHtml(country.name)}"><img src="assets/flags/${country.iso}.svg?v=${ICON_ASSET_VERSION}" alt="" aria-hidden="true"></span>`}
  const opponentArchetypes=[
    {id:'striker',tag:'STRIKER',tendency:'striker',scout:'Expect combinations, kicks, and knockout pressure. Disrupt the range or force grappling exchanges.',mods:{power:1,speed:1,chin:0,cardio:0}},
    {id:'grappler',tag:'GRAPPLER',tendency:'grappler',scout:'Expect level changes, fence control, and submission attacks. Punish entries and protect position.',mods:{power:1,speed:0,chin:0,cardio:1}}
  ];
  const ROOKIE_SHOWCASE={
    key:'rookie-showcase-vaso-jose-mx',name:'VasoJoseMX',country:'MX',headline:"LET'S SEE WHAT YOU GOT, KID",
    boutLabel:'ROOKIE SHOWCASE · 3 ROUNDS',cardLabel:'ROOKIE SHOWCASE',actionLabel:'TAKE YOUR FIRST FIGHT',
    scout:'A willing rookie with a fragile chin. Stay composed, trust your preparation, and show the matchmaker you belong.'
  };
  const FIRST_CONTRACT={
    key:'first-contract-diego-ramos-br',name:'DiegoRamosBR',country:'BRA',headline:'YOUR FIRST CONTRACT STARTS NOW',
    boutLabel:'FIRST CONTRACT · 3 ROUNDS',cardLabel:'FIRST CONTRACT',actionLabel:'FIGHT DIEGORAMOSBR',
    scout:'A compact grappler with strong cardio and disciplined pressure. Protect your hips, manage the pace, and make your first contract count.'
  };
  const rosterColors=['#b94a35','#377ea6','#7c5836','#9f2c43','#8052a6','#267ca8','#566b85','#2e6aa8','#326f63','#8a6a2e'];
  function rosterPick(list,seed){return list[Math.abs(seed)%list.length]}
  function generatedOpponentIdentity(seed){const country=rosterPick(opponentNameCountries,hashSeed(`country|${seed}`)),first=rosterPick(country.first,hashSeed(`first|${seed}|${country.code}`)),last=rosterPick(country.last,hashSeed(`last|${seed}|${country.code}`));return {name:`${first}${last}${country.code}`,country:country.code}}
  function generatedOpponentRatings(tier,serial,seed,arch,maximumAdvantage=1){
    const base=LOGIC.generatedOpponentBaseRating(tier),difficulty=((serial%3)-1)*fightRule('computerGeneratedOpponentDifficulty.opponentCardDifficultyStep',.7),ratings={};
    for(const key of ['power','speed','chin','cardio'])ratings[key]=Math.max(3,Math.round(base+difficulty+(arch.mods[key]||0)+(((seed>>(key.length%8))%3)-1)*fightRule('computerGeneratedOpponentDifficulty.individualAttributeVariationStep',.45)));
    return LOGIC.capOpponentRatings(ratings,state.stats,maximumAdvantage);
  }
  function generateOpponent(tier){
    const serial=++state.rosterSerial,seed=serial*7919+tier*104729,arch=rosterPick(opponentArchetypes,seed),identity=generatedOpponentIdentity(seed),circuitRatingAdvantage=state.circuitLossStreak>=2?-1:1,ratings=generatedOpponentRatings(tier,serial,seed,arch,circuitRatingAdvantage);
    return {key:`cw-${tier}-${serial}`,name:identity.name,country:identity.country,tag:arch.tag,archetype:arch.id,tendency:arch.tendency,scout:arch.scout,tier,min:tier,max:99,...ratings,fans:Math.round(22*Math.pow(1.48,tier-1)),color:rosterPick(rosterColors,seed),look:seed%10,wins:Math.max(1,tier*2+Math.abs(seed%7)),losses:Math.abs((seed>>>5)%Math.max(2,tier+2)),winsVsPlayer:0,lossesToPlayer:0,meetings:0,rematchAccepted:false,circuitRatingAdvantage,recordInitialized:true,createdAt:Date.now()};
  }
  function rebalanceGeneratedOpponent(opponent){
    const match=/^cw-(\d+)-(\d+)$/.exec(String(opponent?.key||''));if(!match||opponent.network||opponent.rookieShowcase||opponent.firstContract)return;
    const tier=Math.max(1,Number(match[1])||opponent.tier||1),serial=Math.max(1,Number(match[2])||1),seed=serial*7919+tier*104729,arch=rosterPick(opponentArchetypes,seed),rematch=(opponent.winsVsPlayer||0)>0,maximumAdvantage=rematch?1:state.circuitLossStreak>=2?-1:1;opponent.circuitRatingAdvantage=maximumAdvantage;Object.assign(opponent,generatedOpponentRatings(tier,serial,seed,arch,maximumAdvantage));
  }
  function hashSeed(text){let hash=2166136261;for(let i=0;i<text.length;i++){hash^=text.charCodeAt(i);hash=Math.imul(hash,16777619)}return hash>>>0}
  function fighterCityCode(cityId){return STRINGS.fighterIdentity?.cityCodes?.[cityId]||String(cityId||'CG').slice(0,3).toUpperCase()}
  function fighterPortraitStyle(identity){const seed=hashSeed(String(identity||'cage-grind')),brightness=(.98+(seed%5)*.01).toFixed(2),contrast=(1+(Math.floor(seed/5)%4)*.01).toFixed(2),saturation=(.98+(Math.floor(seed/20)%5)*.01).toFixed(2),offset=((Math.floor(seed/100)%5)-2)*.4;return `--portrait-brightness:${brightness};--portrait-contrast:${contrast};--portrait-saturation:${saturation};--portrait-offset:${offset.toFixed(1)}%`}
  function applyPortraitStyle(element,identity){const seed=hashSeed(String(identity||'cage-grind'));element.style.setProperty('--portrait-brightness',(.98+(seed%5)*.01).toFixed(2));element.style.setProperty('--portrait-contrast',(1+(Math.floor(seed/5)%4)*.01).toFixed(2));element.style.setProperty('--portrait-saturation',(.98+(Math.floor(seed/20)%5)*.01).toFixed(2));element.style.setProperty('--portrait-offset',`${((Math.floor(seed/100)%5)-2)*.4}%`)}
  function seededRandom(seed){let value=seed>>>0;return ()=>{value+=0x6D2B79F5;let n=value;n=Math.imul(n^n>>>15,n|1);n^=n+Math.imul(n^n>>>7,n|61);return ((n^n>>>14)>>>0)/4294967296}}
  function normalizeOpponentArchetype(o){
    if(!o)return;if(o.rookieShowcase){o.archetype='striker';o.tendency='striker';o.tag='ROOKIE TEST';o.scout=ROOKIE_SHOWCASE.scout;o.portraitAsset=`assets/opponents/vaso-jose.png?v=${ICON_ASSET_VERSION}`;return}if(o.firstContract){o.archetype='grappler';o.tendency='grappler';o.tag='GRAPPLER';o.scout=FIRST_CONTRACT.scout;o.portraitAsset=`assets/opponents/diego-ramos-br.png?v=${ICON_ASSET_VERSION}`;return}const id=normalizeMajorArchetype(o.archetype)||normalizeMajorArchetype(o.tendency)||'striker',arch=opponentArchetypes.find(a=>a.id===id)||opponentArchetypes[0];o.archetype=arch.id;o.tendency=arch.id;o.tag=arch.tag;o.scout=arch.scout;
  }
  function ensureProfessionalRecord(o){if(!o||o.recordInitialized)return;const seed=hashSeed(o.key||`${o.name}|${o.tier}`);o.wins=(Number(o.wins)||0)+Math.max(1,(Number(o.tier)||1)*2+(seed%7));o.losses=(Number(o.losses)||0)+((seed>>>5)%Math.max(2,(Number(o.tier)||1)+2));o.recordInitialized=true}
  function networkOpponentDisplayName(value){const identity=STRINGS.fighterIdentity||{};return LOGIC.displayFighterIdentity(normalizeIdentityName(value),[...(identity.colors||[]),...(identity.origins||[])],[...(identity.weather||[]),...(identity.animals||[]),...(identity.combat||[])],Object.values(identity.cityCodes||{}))}
  function networkOpponentLocation(o){
    const cityId=String(o?.networkCity||'').toLowerCase(),direct=fighterCities.find(city=>city.id===cityId);if(direct)return direct;
    const handle=String(o?.networkHandle||'').toUpperCase(),codes=Object.entries(STRINGS.fighterIdentity?.cityCodes||{}),match=codes.find(([,code])=>handle.endsWith(String(code).toUpperCase())||handle.startsWith(String(code).toUpperCase()));
    return match?fighterCities.find(city=>city.id===match[0])||null:null;
  }
  function rookieShowcaseOpponent(){
    return {key:ROOKIE_SHOWCASE.key,name:ROOKIE_SHOWCASE.name,country:ROOKIE_SHOWCASE.country,tag:'ROOKIE TEST',archetype:'striker',tendency:'striker',scout:ROOKIE_SHOWCASE.scout,portraitAsset:`assets/opponents/vaso-jose.png?v=${ICON_ASSET_VERSION}`,tier:1,min:1,max:99,power:2,speed:2,chin:1,cardio:2,fans:22,color:'#4aa7d8',look:7,wins:0,losses:8,winsVsPlayer:0,lossesToPlayer:0,meetings:0,rematchAccepted:false,recordInitialized:true,rookieShowcase:true,createdAt:Date.now()};
  }
  function ensureRookieShowcaseOpponent(){
    if(!state.rookieShowcasePending)return state.roster.find(o=>o.key===ROOKIE_SHOWCASE.key)||null;
    const existing=state.roster.find(o=>o.key===ROOKIE_SHOWCASE.key);if(existing)return existing;
    let disposableIndex=-1;for(let index=state.roster.length-1;index>=0;index--){const opponent=state.roster[index];if(!opponent.network&&!opponent.rookieShowcase&&opponent.tier===state.level&&!opponentHasHistory(opponent)){disposableIndex=index;break}}if(disposableIndex>=0)state.roster.splice(disposableIndex,1);
    const opponent=rookieShowcaseOpponent();state.roster.unshift(opponent);return opponent;
  }
  function firstContractOpponent(){
    return {key:FIRST_CONTRACT.key,name:FIRST_CONTRACT.name,country:FIRST_CONTRACT.country,tag:'GRAPPLER',archetype:'grappler',tendency:'grappler',scout:FIRST_CONTRACT.scout,portraitAsset:`assets/opponents/diego-ramos-br.png?v=${ICON_ASSET_VERSION}`,tier:1,min:1,max:99,power:5,speed:4,chin:5,cardio:7,fans:35,color:'#267ca8',look:11,wins:2,losses:1,winsVsPlayer:0,lossesToPlayer:0,meetings:0,rematchAccepted:false,recordInitialized:true,firstContract:true,createdAt:Date.now()};
  }
  function ensureFirstContractOpponent(){
    const existing=state.roster.find(o=>o.key===FIRST_CONTRACT.key);if(existing)return existing;
    if(!state.firstContractPending)return null;
    const opponent=firstContractOpponent();state.roster.unshift(opponent);return opponent;
  }
  function assignRosterPortraits(){
    if(!state.fighterAvatar)return;
    const random=seededRandom(hashSeed('circuit-portraits|'+state.gearSeed+'|'+state.fighterAvatar));
    LOGIC.assignCircuitPortraits(state.roster,fighterAvatars,state.fighterAvatar,random);
  }
  function ensureRoster(){
    if(!Array.isArray(state.roster))state.roster=[];state.roster=state.roster.filter(o=>!o.championship&&!o.globalChampionship&&(o.firstContract?state.firstContractPending:o.network||(o.tier===state.level&&(o.lossesToPlayer||0)===0)));if(!Number.isFinite(state.rosterSerial))state.rosterSerial=0;
    const circuitRematches=state.roster.filter(o=>!o.network&&!o.rookieShowcase&&!o.firstContract&&(o.winsVsPlayer||0)>0).sort((a,b)=>(Number(b.lastDefeatedPlayerAt)||0)-(Number(a.lastDefeatedPlayerAt)||0)||(Number(b.meetings)||0)-(Number(a.meetings)||0));if(circuitRematches.length>1){const currentRematch=circuitRematches[0];state.roster=state.roster.filter(o=>o.network||o.rookieShowcase||o.firstContract||(o.winsVsPlayer||0)===0||o.key===currentRematch.key)}
    state.roster.forEach(o=>{rebalanceGeneratedOpponent(o);normalizeOpponentArchetype(o);if(o.network&&o.networkHandle)o.name=networkOpponentDisplayName(o.networkHandle);if(o.retired){o.retired=false;delete o.retiredAt}});
    const active=state.roster.filter(o=>o.tier===state.level&&!o.network&&!o.rookieShowcase&&!o.firstContract&&(o.lossesToPlayer||0)===0).length;for(let i=active;i<2;i++)state.roster.push(generateOpponent(state.level));ensureRookieShowcaseOpponent();ensureFirstContractOpponent();
    assignRosterPortraits();
    state.roster.forEach(o=>{normalizeOpponentArchetype(o);ensureProfessionalRecord(o)});
    state.leagueInitialized=true;
    refreshOpponents();
  }
  function networkOpponentFromProfile(profile,tier){
    const id=String(profile?.id||''),handle=normalizeIdentityName(profile?.handle),name=networkOpponentDisplayName(handle),avatar=fighterAvatars.find(item=>item.id===profile?.fighter_avatar),arch=opponentArchetypes.find(item=>item.id===normalizeMajorArchetype(profile?.archetype));
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)||!handle||!name||!avatar||!arch||Number(profile?.level)!==tier)return null;
    const seed=hashSeed(`cage-network-v1|${id}|${tier}`),ratings=LOGIC.validCombatStats(profile.seeded===true?profile:profile.combat_stats);
    return {key:`network-${id}`,network:true,statsReady:!!ratings,statsUpdatedAt:profile.combat_stats_updated_at||null,defendingPlan:LOGIC.normalizeFightPlan(profile.defending_plan),seeded:profile.seeded===true,sourceProfileId:id,networkHandle:handle,networkCity:String(profile.city||''),networkPortrait:avatar.asset,fighterAvatar:avatar.id,fightSkinAura:clamp(Math.floor(Number(profile.fight_skin_aura))||0,0,100),name,tag:arch.tag,archetype:arch.id,tendency:arch.tendency,scout:arch.scout,tier,min:tier,max:99,...ratings,fans:Math.round(22*Math.pow(1.48,tier-1)),color:fighterAccent(profile.city),look:seed%10,wins:Math.max(0,Math.floor(Number(profile.wins))||0),losses:Math.max(0,Math.floor(Number(profile.losses))||0),winsVsPlayer:0,lossesToPlayer:0,meetings:0,rematchAccepted:false,recordInitialized:true,createdAt:Date.now()};
  }
  function syncRankedOpponents(profiles){
    const existing=new Map(state.roster.filter(o=>o.network&&o.sourceProfileId).map(o=>[o.sourceProfileId,o])),ranked=[];
    for(const profile of Array.isArray(profiles)?profiles:[]){
      if(profile?.id===state.socialProfileId)continue;
      const opponent=networkOpponentFromProfile(profile,Number(profile?.level));if(!opponent)continue;const previous=existing.get(opponent.sourceProfileId);
      if(previous)Object.assign(opponent,{winsVsPlayer:Math.max(0,Number(previous.winsVsPlayer)||0),lossesToPlayer:Math.max(0,Number(previous.lossesToPlayer)||0),meetings:Math.max(0,Number(previous.meetings)||0),rematchAccepted:previous.rematchAccepted===true,createdAt:Number(previous.createdAt)||opponent.createdAt});
      ranked.push(opponent);
    }
    if(ranked.length)state.roster=[...state.roster.filter(o=>!o.network),...ranked];
  }
  function fighterLevelOrder(a,b){return b.tier-a.tier||Number(b.network)-Number(a.network)||String(a.name).localeCompare(String(b.name))}
  function rankedTitleContext(opponent,worldRank){
    if(opponent.seeded)return nonTitleOpponent({...opponent,worldRank});
    const playerIsChampion=sharedChampionship?.is_champion===true,opponentIsChampion=opponent.sourceProfileId===sharedChampionship?.champion_id,fightMode=LOGIC.rankedFightTitleMode({playerIsChampion,defenseUsedToday:sharedChampionship?.defense_used_today===true,opponentIsChampion});
    if(fightMode==='ranked')return Object.assign({},opponent,{worldRank,titleDefenseComplete:playerIsChampion});
    const rematch=!playerIsChampion&&sharedChampionship?.former_champion_rematch===true,titleCooldown=playerIsChampion?sharedChampionship?.defense_used_today===true:!rematch&&sharedChampionship?.daily_bout_used===true;
    return Object.assign({},opponent,{worldRank,globalChampionship:true,championDefense:playerIsChampion,titleMode:playerIsChampion?'defense':rematch?'rematch':'challenge',titleName:'CAGE GRIND WORLD CHAMPIONSHIP',challengeEligible:!titleCooldown,titleCooldown,formerChampionRematch:rematch,defenses:Math.max(0,Number(sharedChampionship?.defenses)||0)});
  }
  function refreshOpponents(){
    const ranking=currentFighterList().fighters,ranked=[];
    ranking.forEach((profile,index)=>{if(profile.id===state.socialProfileId||String(profile.handle||'').toLowerCase()===String(state.name||'').toLowerCase())return;let opponent=state.roster.find(item=>item.network&&item.sourceProfileId===profile.id);if(!opponent)opponent=networkOpponentFromProfile(profile,profile.level);if(opponent)ranked.push({...rankedTitleContext(opponent,index+1),isChampion:profile.isChampion,attributeTotal:profile.attributeTotal,draws:profile.draws,fighterListOrder:index})});
    const showcase=state.roster.filter(item=>item.rookieShowcase&&state.rookieShowcasePending),contract=state.roster.filter(item=>item.firstContract&&state.firstContractPending),circuit=state.roster.filter(item=>!item.network&&!item.rookieShowcase&&!item.firstContract&&item.tier===state.level&&(item.lossesToPlayer||0)===0).sort(fighterLevelOrder).slice(0,2).map(opponent=>Object.assign(opponent,{worldRank:null,circuitFallback:true}));
    const rivalries=career.series(state.fightHistory).filter(r=>r.losses||r.bouts.length>1);
    for(const opponent of ranked){
      const rival=rivalries.find(r=>career.matches(r,opponent));
      if(rival)opponent.rivalRecord=rival.wins+'–'+rival.losses;
    }
    opponents=[...showcase,...contract,...circuit,...ranked];
  }
  const fighterSilhouettes=Array.from({length:24},(_,i)=>`assets/silhouettes/fighter-silhouette-${i+1}.png`);
  function spriteIndexForOpponent(o){
    let h=0;
    for(const ch of o.name) h=(h*31+ch.charCodeAt(0))>>>0;
    return h%fighterSilhouettes.length;
  }
  function silhouetteForOpponent(o){return o?.portraitAsset||o?.networkPortrait||fighterSilhouettes[spriteIndexForOpponent(o)]}
  function opponentContext(){return {level:state.level}}
  function combatStatsPending(opponent){return !!opponent?.network&&!opponent.seeded&&(opponent.statsReady!==true||!LOGIC.validCombatStats(opponent))}
  function opponentState(o){return LOGIC.opponentState(o,opponentContext())}
  function opponentRematchRemaining(opponent){if(opponent?.globalChampionship&&opponent.titleMode==='rematch'&&sharedChampionship?.former_champion_rematch===true&&opponent.sourceProfileId===sharedChampionship.champion_id)return 0;return globalThis.CAGE_FIGHT_HISTORY.rematchRemaining(state.fightHistory,opponent)}
  function rematchTimeLabel(milliseconds){const minutes=Math.max(1,Math.ceil(milliseconds/60000));return `${Math.floor(minutes/60)}H ${minutes%60}M`}
  function updateRematchClocks(){
    if(combatLocked)return;let expired=false;const now=Date.now();
    $$('[data-rematch-until]').forEach(node=>{const remaining=Number(node.dataset.rematchUntil)-now;if(remaining<=0){delete node.dataset.rematchUntil;expired=true}else node.textContent=`REMATCH IN ${rematchTimeLabel(remaining)}`});
    if(expired){renderOpponents();if(fight&&!fightBooking)fillTape(fight)}
  }
  function opponentAvailable(o){return !o?.selfProfile&&!combatStatsPending(o)&&!opponentRematchRemaining(o)&&LOGIC.opponentAvailable(o,opponentContext())}

  const FIGHT_ROUNDS=fightRule('fightStructure.scheduledRounds',3),FIGHT_ENERGY_COST=fightRule('energyEconomy.fightEnergyCost',25),MINIMUM_ACTION_ENERGY_EXCLUSIVE=fightRule('energyEconomy.minimumEnergyToStartConsumingActionExclusive',0),ENERGY_RECOVERY_INTERVAL=fightRule('energyEconomy.energyRecoveryIntervalMilliseconds',5000),HEALTH_RECOVERY_INTERVAL=fightRule('energyEconomy.healthRecoveryIntervalMilliseconds',60000),OFFLINE_RECOVERY_CAP=fightRule('energyEconomy.offlineRecoveryCapMilliseconds',28800000),FOLLOWER_OFFLINE_CAP=fightRule('followerRewards.offlineCapHours',48)*60*60*1000,DAILY_FIGHT_LIMIT=fightRule('fightStructure.dailyFightLimit',12),DAILY_BONUS_WIN_STREAK=fightRule('fightStructure.dailyBonusQualifyingWinStreak',5),DAILY_BONUS_FIGHTS=fightRule('fightStructure.dailyBonusFights',3),MINIMUM_FIGHT_HEALTH=fightRule('fightStructure.minimumHealthForMedicalClearance',20);
  const hasActionEnergy=()=>state.energy>MINIMUM_ACTION_ENERGY_EXCLUSIVE;

  function itemCategory(id){return gearItems.find(item=>item.id===id)?.category||''}
  function equippedForCategory(category,gearLoadout=state?.equippedGear||[],perkLoadout=state?.equippedPerks||[]){return (category==='Fight Gear'?gearLoadout:perkLoadout).filter(id=>itemCategory(id)===category)}
  function trimCategoryLoadout(ids,ownedIds,categories){const valid=[...new Set(Array.isArray(ids)?ids:[])].filter(id=>ownedIds.includes(id));return categories.flatMap(category=>valid.filter(id=>itemCategory(id)===category).slice(0,LOGIC.loadoutCategoryLimit()))}

  function normalizeState(parsed){
      const source=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};
      const s = Object.assign(structuredClone(defaultState),source);
      LOGIC.normalizeCoreState(s,defaultState,source);
      s.personalBests=LOGIC.careerHighlights(source.personalBests||{}).records;s.personalBests.bestStreak=Math.max(s.personalBests.bestStreak,s.bestStreak||0);
      s.sponsorHighlightHistory={};for(const id of ENDORSEMENT_IDS){const entry=source.sponsorHighlightHistory?.[id];if(entry)s.sponsorHighlightHistory[id]={date:String(entry.date||'').slice(0,10),fight:Math.max(0,Number(entry.fight)||0),index:Math.max(0,Math.floor(Number(entry.index)||0))}}
      if((Math.floor(Number(source.version))||0)<27)s.xp=LOGIC.rescaleXpProgress(s.xp,LOGIC.legacyXpRequirement(s.level),LOGIC.xpRequirement(s.level));
      const legacyGear=Array.isArray(s.gear)?s.gear.filter(id=>typeof id==='string'):[];
      const savedCounts=s.gearCounts&&typeof s.gearCounts==='object'&&!Array.isArray(s.gearCounts)?s.gearCounts:{};
      s.gear=[...new Set(legacyGear)];s.gearCounts={};for(const id of s.gear){const legacyCount=legacyGear.filter(x=>x===id).length;s.gearCounts[id]=Math.max(1,legacyCount,Math.floor(Number(savedCounts[id]))||0)}
      s.gearSeed=(Number(s.gearSeed)>>>0)||Math.floor(Math.random()*0xffffffff);s.gearWinsSinceDrop=clamp(Math.floor(Number(s.gearWinsSinceDrop))||0,0,4);
      const currentDate=LOGIC.localDateKey();s.dailyCounters=LOGIC.dailyCountersFor(s.dailyCounters,currentDate);const savedOpponentWins=source.dailyOpponentWins&&typeof source.dailyOpponentWins==='object'&&!Array.isArray(source.dailyOpponentWins)?source.dailyOpponentWins:null,winEntries=savedOpponentWins?.date===currentDate&&savedOpponentWins.wins&&typeof savedOpponentWins.wins==='object'&&!Array.isArray(savedOpponentWins.wins)?Object.entries(savedOpponentWins.wins):[];s.dailyOpponentWins={date:currentDate,wins:Object.fromEntries(winEntries.filter(([key])=>typeof key==='string'&&key.length<=100).map(([key,value])=>[key,clamp(Math.floor(Number(value))||0,0,2)]))};
      s.rankingHistory=LOGIC.normalizeRankingHistory(source.rankingHistory);
      s.careerGoals=career.normalize(source.careerGoals,currentDate);
      s.fightHistory=globalThis.CAGE_FIGHT_HISTORY.normalize(source.fightHistory);
      s.unseenGear=[...new Set(Array.isArray(source.unseenGear)?source.unseenGear:[])].filter(id=>gearItems.some(item=>item.id===id)&&s.gear.includes(id));
      const savedRank=source.rankSnapshot;
      s.rankSnapshot=savedRank&&Number.isInteger(savedRank.rank)&&savedRank.rank>0?{rank:savedRank.rank,delta:Number.isInteger(savedRank.delta)?savedRank.delta:0,changedAt:Math.max(0,Number(savedRank.changedAt)||0)}:null;
      s.pendingHeatPosts=(Array.isArray(source.pendingHeatPosts)?source.pendingHeatPosts:[]).filter(key=>typeof key==='string'&&/^daily_heat_\d{4}-\d{2}-\d{2}_[0-9]$/.test(key)).slice(-30);
      const legacySponsorId=ENDORSEMENT_IDS.includes(source.activeEndorsement?.id)?source.activeEndorsement.id:'',legacySponsorHistory=Array.isArray(source.endorsementHistory)?source.endorsementHistory:[],sponsor=LOGIC.sponsorProgress(endorsementDefs,s.fans,[...legacySponsorHistory,legacySponsorId].filter(Boolean)),pendingSponsorId=ENDORSEMENT_IDS.includes(source.sponsorAnnouncementPending)?source.sponsorAnnouncementPending:'';s.activeEndorsement=sponsor.active?{id:sponsor.active.id}:null;s.endorsementHistory=sponsor.history;s.sponsorAnnouncementPending=pendingSponsorId===s.activeEndorsement?.id?pendingSponsorId:'';
      delete s.fightInjury;
      s.installDetected=source.installDetected===true;s.installRewardClaimed=source.installRewardClaimed===true;if(s.installRewardClaimed)s.installDetected=true;
      const normalizePlan=value=>{const plan=value&&typeof value==='object'?value:{};return {pace:['slow','fast'].includes(plan.pace)?plan.pace:'slow',offense:['conservative','aggressive'].includes(plan.offense)?plan.offense:'conservative',tactics:['stick','adapt'].includes(plan.tactics)?plan.tactics:'stick'}};s.fightPlanPreference=normalizePlan(source.fightPlanPreference);s.sparringPlan=normalizePlan(source.sparringPlan);s.sparringTarget=/^[0-9a-f-]{36}$/i.test(String(source.sparringTarget||''))?source.sparringTarget:'';const savedSpar=source.lastSparringReport&&typeof source.lastSparringReport==='object'?source.lastSparringReport:null;s.lastSparringReport=savedSpar&&['A','B','C','D'].includes(savedSpar.grade)?{createdAt:Math.max(0,Math.floor(Number(savedSpar.createdAt))||0),target:String(savedSpar.target||'').slice(0,64),opponent:String(savedSpar.opponent||'').slice(0,32),opponentMeta:String(savedSpar.opponentMeta||'').slice(0,60),grade:savedSpar.grade,plan:normalizePlan(savedSpar.plan),recognition:String(savedSpar.recognition||'').slice(0,180),headline:String(savedSpar.headline||'').slice(0,120),attribute:String(savedSpar.attribute||'').slice(0,20),attributeAdvice:String(savedSpar.attributeAdvice||'').slice(0,160),planAdvice:String(savedSpar.planAdvice||'').slice(0,180)}:null;delete s.opponentFilter;delete s.fightModePreference;
      const pendingTitle=source.pendingChampionshipResult&&typeof source.pendingChampionshipResult==='object'?source.pendingChampionshipResult:null;s.pendingChampionshipResult=pendingTitle&&Number.isSafeInteger(Number(pendingTitle.challengeId))&&/^[0-9a-f-]{36}$/i.test(String(pendingTitle.challengerId||''))?{challengeId:Number(pendingTitle.challengeId),challengerId:String(pendingTitle.challengerId),challengerWon:pendingTitle.challengerWon===true,mode:['challenge','defense','rematch'].includes(pendingTitle.mode)?pendingTitle.mode:'challenge'}:null;
      delete s.focusTextDeck;delete s.lastFocusTextId;delete s.focusInterruptionDeck;delete s.lastFocusInterruptionId;
      s.recentTexts=Array.isArray(source.recentTexts)?source.recentTexts.filter(id=>typeof id==='string'&&id.length<=64).slice(0,50):[];
      s.socialAccountCreated=typeof source.socialAccountCreated==='boolean'?source.socialAccountCreated:(Number(s.fans)||0)>0;s.socialFeed=Array.isArray(s.socialFeed)?s.socialFeed.filter(p=>p&&typeof p==='object').slice(0,30):[];s.socialCycle=Math.max(0,Math.floor(Number(s.socialCycle))||0);s.socialPostedCycle=clamp(Math.floor(Number(s.socialPostedCycle))||0,0,s.socialCycle);s.socialSerial=Math.max(s.socialFeed.length,Math.floor(Number(s.socialSerial))||0);s.socialLastReadSerial=source.socialLastReadSerial===undefined?s.socialSerial:clamp(Math.floor(Number(source.socialLastReadSerial))||0,0,s.socialSerial);s.socialLastMentionSerial=source.socialLastMentionSerial===undefined?s.socialSerial:clamp(Math.floor(Number(source.socialLastMentionSerial))||0,0,s.socialSerial);s.socialProfileId=typeof source.socialProfileId==='string'&&/^[0-9a-f-]{36}$/i.test(source.socialProfileId)?source.socialProfileId:'';s.socialLastRemotePostId=Math.max(0,Math.floor(Number(source.socialLastRemotePostId))||0);s.socialLastRemoteMentionPostId=source.socialLastRemoteMentionPostId===undefined?s.socialLastRemotePostId:Math.max(0,Math.floor(Number(source.socialLastRemoteMentionPostId))||0);s.socialConsumedChallengePostIds=Array.isArray(source.socialConsumedChallengePostIds)?[...new Set(source.socialConsumedChallengePostIds.filter(id=>typeof id==='string'&&/^shared-\d+$/.test(id)))].slice(-100):[];const savedChallengeResults=source.socialChallengeResults&&typeof source.socialChallengeResults==='object'&&!Array.isArray(source.socialChallengeResults)?source.socialChallengeResults:{};s.socialChallengeResults=Object.fromEntries(Object.entries(savedChallengeResults).filter(([id,winner])=>/^shared-\d+$/.test(id)&&typeof winner==='string'&&winner.length<=33).slice(-100));s.socialRemoteInitialized=source.socialRemoteInitialized===true;s.socialFollowingCount=Math.max(0,Math.floor(Number(source.socialFollowingCount))||0);const savedHeadlineCounts=source.socialHeadlineCounts&&typeof source.socialHeadlineCounts==='object'&&!Array.isArray(source.socialHeadlineCounts)?source.socialHeadlineCounts:{};s.socialHeadlineCounts={};for(const key of ['fightWin','fightStreak','fightLoss','lowerLevelWin','hurtWin','hurtLoss',...Object.keys(STRINGS.social.ringside)])s.socialHeadlineCounts[key]=Math.max(0,Math.floor(Number(savedHeadlineCounts[key]))||0);s.ceoEvents=Array.isArray(source.ceoEvents)?[...new Set(source.ceoEvents.filter(key=>typeof key==='string'&&key.length<=40))].slice(-40):[];s.ceoBonusDate=typeof source.ceoBonusDate==='string'?source.ceoBonusDate:'';s.lastTitleLossSeenId=Math.max(0,Math.floor(Number(source.lastTitleLossSeenId))||0);s.hasHeldWorldTitle=source.hasHeldWorldTitle===true;if(!s.socialAccountCreated)s.socialFollowingCount=0;
      s.roster.forEach(opponent=>delete opponent.reward);
      s.fighterStyle=normalizeMajorArchetype(s.fighterStyle);
      s.rosterSerial=Math.max(0,Number(s.rosterSerial)||0);s.circuitLossStreak=Math.max(0,Math.floor(Number(source.circuitLossStreak))||0);s.fighterStyle=['striker','grappler'].includes(s.fighterStyle)?s.fighterStyle:'';s.fighterCity=['phoenix','los-angeles','chicago','new-york','miami','houston','cleveland','seattle','new-orleans','hawaii','boston','atlanta','san-francisco','denver','tampa-bay','philadelphia','san-antonio','las-vegas','portland','baltimore'].includes(s.fighterCity)?s.fighterCity:'';s.fighterAvatar=fighterAvatars.some(a=>a.id===s.fighterAvatar)?s.fighterAvatar:'';const avatar=fighterAvatars.find(a=>a.id===s.fighterAvatar);s.fighterBaseStats=avatar&&validFighterAllocation(s.fighterBaseStats)?Object.assign({},s.fighterBaseStats):avatar?Object.assign({},avatar.stats):null;if(avatar&&!s.fighterStyle)s.fighterStyle=LOGIC.fighterArchetypeFromStats(s.fighterBaseStats);if(!avatar)s.fighterStyle='';s.fighterDraftAvatar=!avatar&&fighterAvatars.some(a=>a.id===source.fighterDraftAvatar)?source.fighterDraftAvatar:'';s.fighterDraftStats=avatar?null:onboarding.draftStats(source.fighterDraftStats);delete s.milestones;s.roster=Array.isArray(s.roster)?s.roster.filter(o=>!o.championship&&!o.globalChampionship):[];const ownedFight=s.gear.filter(id=>itemCategory(id)==='Fight Gear');s.equippedGear=trimCategoryLoadout(source.equippedGear,ownedFight,['Fight Gear']);const ownedPerks=s.gear.filter(id=>itemCategory(id)&&itemCategory(id)!=='Fight Gear'),savedPerks=Array.isArray(source.equippedPerks)?source.equippedPerks:ownedPerks.slice().sort((a,b)=>perkValue(b)-perkValue(a));s.equippedPerks=trimCategoryLoadout(savedPerks,ownedPerks,LOADOUT_CATEGORIES.slice(1));s.leagueInitialized=source.leagueInitialized===true;
      const coreReady=!!(s.fighterStyle&&s.fighterCity&&s.fighterAvatar&&validFighterAllocation(s.fighterBaseStats)),legacyHandle=normalizeIdentityName(source.socialHandle),legacyName=normalizeIdentityName(source.name);s.nameLocked=coreReady&&(source.nameLocked===undefined?true:source.nameLocked===true);s.name=s.nameLocked?(legacyHandle||legacyName||'cagefighter'):'ROOKIE';s.rookieShowcasePending=source.rookieShowcasePending===undefined?s.nameLocked&&s.level===1&&s.wins+s.losses===0:source.rookieShowcasePending===true;s.firstContractPending=LOGIC.firstContractPending({savedPending:source.firstContractPending,nameLocked:s.nameLocked,level:s.level,wins:s.wins,losses:s.losses});delete s.socialHandle;
      s.fighterNameDraft=s.nameLocked?'':normalizeIdentityName(source.fighterNameDraft);s.fighterNameDraftManual=!s.nameLocked&&source.fighterNameDraftManual===true;
      s.debut=onboarding.restore(source.debut,s);
      s.nickname=onboarding.nickname(s);
      s.version=STATE_VERSION;
      return s;
  }
  function loadState(){
    const readRaw=key=>{try{return localStorage.getItem(key)}catch(e){return null}};
    const primary=readRaw(SAVE_KEY);careerSaveKnown=primary!==null;
    return LOGIC.selectStoredState({primary,backup:readRaw(SAVE_BACKUP_KEY),legacy:readRaw('fytr-save-v1')},normalizeState,defaultState);
  }
  function normalizeReferralId(value){const id=String(value||'').trim();return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)?id:''}
  function clearReferralInvite(){pendingReferralInviterId='';try{localStorage.removeItem(REFERRAL_INVITER_KEY)}catch{/* Referral storage is optional. */}}
  function captureReferralInvite(){
    let stored='';try{stored=localStorage.getItem(REFERRAL_INVITER_KEY)||''}catch{/* Referral storage is optional. */}
    const url=new URL(window.location.href),incoming=normalizeReferralId(url.searchParams.get('invite'));
    if(incoming){try{localStorage.setItem(REFERRAL_INVITER_KEY,incoming)}catch{/* The link still works for this session. */}url.searchParams.delete('invite');history.replaceState(history.state,'',`${url.pathname}${url.search}${url.hash}`)}
    pendingReferralInviterId=incoming||normalizeReferralId(stored);
    if(state.nameLocked)clearReferralInvite();
  }
  function recoveredStateFromProfile(profile){
    const avatar=fighterAvatars.find(item=>item.id===String(profile?.fighter_avatar||'')),name=normalizeIdentityName(profile?.handle),city=String(profile?.city||''),style=normalizeMajorArchetype(profile?.archetype);if(!profile?.id||!avatar||!name||!city||!style)return null;
    const stats=Object.assign({},avatar.stats),keys=['power','speed','chin','cardio'],baseTotal=keys.reduce((sum,key)=>sum+stats[key],0),targetTotal=Math.max(baseTotal,Math.floor(Number(profile.attribute_total))||baseTotal);for(let point=0;point<targetTotal-baseTotal;point++)stats[keys[point%keys.length]]++;
    return normalizeState(Object.assign(structuredClone(defaultState),{name,nameLocked:true,fighterCity:city,fighterStyle:style,fighterAvatar:avatar.id,fighterBaseStats:Object.assign({},avatar.stats),stats,level:Math.max(1,Math.floor(Number(profile.level))||1),wins:Math.max(0,Math.floor(Number(profile.wins))||0),losses:Math.max(0,Math.floor(Number(profile.losses))||0),rankingHistory:Array.isArray(profile.ranking_history)?profile.ranking_history:[],socialProfileId:String(profile.id),socialAccountCreated:true,postFightTutorialSeen:(Number(profile.wins)||0)+(Number(profile.losses)||0)>0,rookieShowcasePending:false,firstContractPending:false}));
  }
  async function restoreRemoteCareer(){
    if(!SHARED_FEED?.configured?.())return false;
    try{
      const remote=await SHARED_FEED.loadCareer?.();
      if(remote&&typeof remote==='object'&&!Array.isArray(remote)){const restored=normalizeState(remote);if(!LOGIC.isBlankCareer(restored)){state=restored;careerRestoreNotice='CAREER RESTORED FROM CLOUD';saveState();return true}}
    }catch(error){if(error?.status===404||/load_cage_career|schema cache/i.test(String(error?.message||'')))cloudCareerEnabled=false}
    try{
      const profile=await SHARED_FEED.loadOwnProfile?.(),restored=recoveredStateFromProfile(profile);if(!restored)return false;state=restored;careerRestoreNotice='CAREER IDENTITY RECOVERED · FUTURE PROGRESS WILL SYNC';saveState();return true;
    }catch{return false}
  }
  function scheduleCloudCareerSave(){
    if(!cloudCareerEnabled||!state.nameLocked||!state.socialProfileId||!SHARED_FEED?.saveCareer)return;cloudCareerSaveDirty=true;clearTimeout(cloudCareerSaveTimer);cloudCareerSaveTimer=setTimeout(flushCloudCareerSave,900);
  }
  async function flushCloudCareerSave(){
    clearTimeout(cloudCareerSaveTimer);cloudCareerSaveTimer=null;if(cloudCareerSavePromise||!cloudCareerSaveDirty||!cloudCareerEnabled)return false;cloudCareerSaveDirty=false;const expectedProfileId=state.socialProfileId,snapshot=structuredClone(state);
    cloudCareerSavePromise=SHARED_FEED.saveCareer(snapshot,expectedProfileId).then(()=>true).catch(error=>{if(error?.status===404||/save_cage_career|schema cache/i.test(String(error?.message||'')))cloudCareerEnabled=false;else cloudCareerSaveDirty=true;return false}).finally(()=>{cloudCareerSavePromise=null;if(cloudCareerSaveDirty)scheduleCloudCareerSave()});return cloudCareerSavePromise;
  }
  if(LOGIC.isBlankCareer(state))await restoreRemoteCareer();
  captureReferralInvite();
  function saveState(){
    if(signingTryout)return;
    let current;try{current=localStorage.getItem(SAVE_KEY)}catch(e){current=undefined}
    if(!LOGIC.shouldPersistCareer(retirementPending,careerSaveKnown,current))return;
    state.lastSave=Date.now();
    try{
      if(LOGIC.shouldBackupRaw(current,normalizeState))localStorage.setItem(SAVE_BACKUP_KEY,current);
    }catch(e){/* A backup is helpful but must never block the primary save. */}
    try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));careerSaveKnown=true;saveWarningShown=false;scheduleCloudCareerSave()}
    catch(e){if(!saveWarningShown){saveWarningShown=true;setTimeout(()=>toast('SAVE FAILED · Check browser storage before closing.','#ff766d'),0)}}
  }
  function todayKey(){return LOGIC.localDateKey()}
  function localFightNightDay(date=new Date()){return new Intl.DateTimeFormat('en-US',{weekday:'long'}).format(date).toUpperCase()}
  function fightPosterDate(date=new Date()){const parts=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric'}).formatToParts(date),part=type=>parts.find(item=>item.type===type)?.value||'';return `${part('weekday').toUpperCase()} · ${part('month').toUpperCase()} ${part('day')}`}
  function applyOfflineRecovery(){
    const now=Date.now(),recovered=LOGIC.passiveRecovery(state,now,OFFLINE_RECOVERY_CAP,{energy:energyRecoveryInterval(),health:healthRecoveryInterval()}),followerGrowth=LOGIC.passiveFollowerGrowth(state,now,FOLLOWER_OFFLINE_CAP,effectiveAura());
    if(followerGrowth.followers){syncSponsorProgress();trackEvent('passive_followers_awarded',{followers:followerGrowth.followers,hours:followerGrowth.hours,aura_rate:followerGrowth.aura,followers_per_hour:followerGrowth.rate})}if(followerGrowth.changed)saveState();
    let refunded=0;if(state.pendingFight){refunded=clamp(Number(state.pendingFight.cost)||FIGHT_ENERGY_COST,0,state.maxEnergy);state.energy=clamp(state.energy+refunded,0,state.maxEnergy);state.pendingFight=null}
    return recovered.energy||recovered.health||followerGrowth.followers||refunded?{...recovered,followers:followerGrowth.followers,refunded}:null;
  }
  function resolveChampionshipIdentity(value){
    return SHARED_UI.resolveChampionshipIdentity(value,state);
  }
  function setSharedChampionship(value){
    sharedChampionship=resolveChampionshipIdentity(value);
    if(sharedChampionship?.is_champion||sharedChampionship?.former_champion)state.hasHeldWorldTitle=true;
    return sharedChampionship;
  }
  function rankName(){
    const championship=sharedChampionship?Object.assign({},sharedChampionship,{former_champion:sharedChampionship.former_champion===true||state.hasHeldWorldTitle}):state.hasHeldWorldTitle?{former_champion:true}:null;return LOGIC.championshipCareerRank(state.level,championship);
  }
  function renderLanding(){landingFeature.render()}
  function loadLandingChampionship(){return landingFeature.loadChampionship()}
  function observeLandingFeatures(){landingFeature.observeFeatures()}
  function showRecoveryReport(){
    if(!recoveryReport)return;const parts=[];if(recoveryReport.followers)parts.push(`+${fmt(recoveryReport.followers)} FOLLOWERS`);if(recoveryReport.energy)parts.push(`+${recoveryReport.energy} ENERGY`);if(recoveryReport.health)parts.push(`+${recoveryReport.health} HEALTH`);if(recoveryReport.refunded)parts.push('FIGHT BOOKING REFUNDED');const away=!!recoveryReport.followers;recoveryReport=null;toast(`${away?'WHILE YOU WERE AWAY':'WELCOME BACK'} · ${parts.join(' · ')}`,'#78dfff');
  }
  function showCareerRestoreNotice(){if(!careerRestoreNotice)return;const message=careerRestoreNotice;careerRestoreNotice='';toast(message,'#78dfff')}
  landingFeature=globalThis.CAGE_LANDING.createLandingFeature({
$,logic:LOGIC,getState:()=>state,getRank:()=>rankName(),getPortrait:()=>currentAvatar()?.asset,getChampionship:()=>sharedChampionship,setChampionship:setSharedChampionship,sharedFeed:SHARED_FEED,sharedUi:SHARED_UI,trackEvent,tap:()=>sfx.tap(),onEntered:()=>{prepareCareerBuilder();if(state.debut?.stage==='signed')showSigningNews();else if(state.debut?.stage==='pack')welcomePack();setTimeout(()=>{showCareerRestoreNotice();showRecoveryReport();if(!offerRookieShowcase())offerFirstContractOpponent();dailyNews.visit(currentScreen==='home')},180)},onChampionshipChange:renderOpponents
  });
  function enterGameFromLanding(event){
    landingFeature.enter({entryPoint:event?.target.closest('#landingFirstPack')?'first_pack':'landing'});
  }
  function xpNeed(){return LOGIC.xpRequirement(state.level)}
  function effectiveStat(key){
    let v=state.stats[key],style=fighterStyles.find(s=>s.id===state.fighterStyle);if(style&&style.stats[key])v+=style.stats[key];
    for(const id of state.equippedGear){const g=gearItems.find(x=>x.id===id);if(g&&g.stat===key)v+=g.bonus;if(g?.bonuses?.[key])v+=g.bonuses[key]}
    return Math.max(1,Math.round(Number(v)||1));
  }
  let combatStatsSyncTimer=null,combatStatsSyncing=false,lastCombatStatsSync='';
  function scheduleCombatStatsSync(){
    if(!state.nameLocked||!state.socialProfileId||!SHARED_FEED?.saveCombatStats)return;
    const stats=Object.fromEntries(['power','speed','chin','cardio'].map(key=>[key,effectiveStat(key)])),owner=state.socialProfileId,signature=owner+JSON.stringify(stats);
    if(signature===lastCombatStatsSync||combatStatsSyncing)return;
    clearTimeout(combatStatsSyncTimer);
    combatStatsSyncTimer=setTimeout(async()=>{if(state.socialProfileId!==owner)return;combatStatsSyncing=true;try{await SHARED_FEED.saveCombatStats(stats);lastCombatStatsSync=signature}catch{/* Retry on the next UI or career sync. */}finally{combatStatsSyncing=false}},500);
  }
  function perkValue(id){const item=gearItems.find(entry=>entry.id===id);return (Number(item?.healthRecoverySpeed)||0)+(Number(item?.energyRecoverySpeed)||0)*10+(Number(item?.auraBonus)||0)*10000}
  function ensureLoadout(){const ownedFight=state.gear.filter(id=>itemCategory(id)==='Fight Gear'),ownedPerks=state.gear.filter(id=>itemCategory(id)&&itemCategory(id)!=='Fight Gear');state.equippedGear=trimCategoryLoadout(state.equippedGear,ownedFight,['Fight Gear']);state.equippedPerks=trimCategoryLoadout(state.equippedPerks,ownedPerks,LOADOUT_CATEGORIES.slice(1));if(!state.equippedGear.length&&ownedFight.length)state.equippedGear=ownedFight.slice(0,LOGIC.loadoutCategoryLimit())}
  function currentStyle(){return fighterStyles.find(s=>s.id===state.fighterStyle)||null}
  function currentCity(){return fighterCityById(state.fighterCity)}
  function currentAvatar(){return fighterAvatars.find(a=>a.id===state.fighterAvatar)||null}
  function normalizeIdentityName(value){return LOGIC.normalizeFighterIdentity(value)}
  function manualIdentityName(value){const name=String(value||'').trim();return /^[A-Za-z][A-Za-z0-9_]{2,31}$/.test(name)?name:''}
  function identityPools(){const pools=STRINGS.fighterIdentity||{};return {openers:[...(pools.colors||[]),...(pools.origins||[])],descriptors:[...(pools.weather||[]),...(pools.animals||[]),...(pools.combat||[])],cityCode:pools.cityCodes?.[state.fighterCity]||''}}
  function canonicalIdentitySuggestion(){const pools=identityPools();return LOGIC.buildFighterIdentity(pools.openers[0]||'White',pools.descriptors[0]||'Drizzle',pools.cityCode||'PHX')||'WhiteDrizzlePHX'}
  function randomIdentitySuggestion(){const pools=identityPools();return LOGIC.randomFighterIdentity(pools.openers,pools.descriptors,pools.cityCode)||canonicalIdentitySuggestion()}
  function identityClaimCandidates(preferred){
    const pools=identityPools(),names=[],add=value=>{const name=normalizeIdentityName(value);if(name&&!names.includes(name))names.push(name)};add(preferred);add(canonicalIdentitySuggestion());
    const combinations=pools.openers.flatMap(opener=>pools.descriptors.filter(descriptor=>descriptor!==opener).map(descriptor=>LOGIC.buildFighterIdentity(opener,descriptor,pools.cityCode))).filter(Boolean),total=combinations.length,start=total?hashSeed(`${preferred}|${state.fighterAvatar}|${state.fighterStyle}`)%total:0;
    for(let i=0;i<total&&names.length<300;i++)add(combinations[(start+i*37)%total]);
    return names.slice(0,300);
  }
  function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}
  function validFighterAllocation(stats){return LOGIC.validFighterAllocation(stats)}
  function awardCeoPerformanceRecognition({upset=false,ko=false,titleWon=false}={}){const date=todayKey(),qualifies=!titleWon&&(upset||ko),roll=hashSeed(`${state.name}|${state.wins}|${date}|ceo-recognition-v1`)%100;if(!qualifies||state.ceoBonusDate===date||roll>=10)return 0;const bonus=LOGIC.scaledAuraGain(fightRule('auraRewards.ceoRecognition',3),state.aura);state.ceoBonusDate=date;state.aura=clamp(state.aura+bonus,0,100);publishCeoEvent(`performance_bonus_${state.wins}`);trackEvent('ceo_performance_recognition',{aura_bonus:bonus,upset,ko});return bonus}
  function gearCount(id){return Math.max(0,Math.floor(Number(state.gearCounts&&state.gearCounts[id]))||0)}
  function activePerkBonus(prop){return state.equippedPerks.reduce((sum,id)=>{const g=gearItems.find(x=>x.id===id);return sum+(g&&g[prop]?g[prop]:0)},0)}
  function effectiveAura(){return clamp(state.aura+activePerkBonus('auraBonus'),0,100)}
  function currentAuraFightSkin(){const tier=LOGIC.auraTitle(effectiveAura());return auraFightSkins.find(skin=>skin.key===tier.key)||auraFightSkins[0]}
  function energyRecoveryInterval(){return Math.max(4000,ENERGY_RECOVERY_INTERVAL-activePerkBonus('energyRecoverySpeed'))}
  function healthRecoveryInterval(){return Math.max(30000,HEALTH_RECOVERY_INTERVAL-activePerkBonus('healthRecoverySpeed'))}
  function syncSponsorProgress(announce=true){
    if(state.fans>=1000000)state.careerGoals.million=true;
    const before=state.activeEndorsement?.id||'',beforeSponsor=endorsementDefs.find(item=>item.id===before),beforeIndex=endorsementDefs.findIndex(item=>item.id===before),previouslySponsored=new Set(state.endorsementHistory),progress=LOGIC.sponsorProgress(endorsementDefs,state.fans,state.endorsementHistory),after=progress.active?.id||'',afterIndex=progress.activeIndex;state.activeEndorsement=progress.active?{id:progress.active.id}:null;state.endorsementHistory=progress.history;if(announce&&after!==before){if(beforeSponsor&&afterIndex<beforeIndex){state.sponsorAnnouncementPending='';publishSponsorDrop(beforeSponsor);trackEvent('sponsor_dropped',{sponsor_id:beforeSponsor.id,followers:state.fans,followers_required:beforeSponsor.followersRequired})}else if(progress.active){const returning=previouslySponsored.has(progress.active.id);state.sponsorAnnouncementPending=progress.active.id;publishSponsorSigning(progress.active,{returning});trackEvent(returning?'sponsor_returned':'sponsor_unlocked',{sponsor_id:progress.active.id,followers:state.fans,followers_required:progress.active.followersRequired})}}return progress}
  function changeFollowers(amount){if(!state.socialAccountCreated)return 0;const before=state.fans,value=Math.round(Number(amount)||0);state.fans=Math.max(0,before+value);syncSponsorProgress();if(state.sponsorAnnouncementPending&&!fight)setTimeout(()=>showPendingSponsor(),0);return state.fans-before}
  const gearRarityOrder=['COMMON','RARE','EPIC','LEGENDARY'];
  function gearRarityWeights(level){
    if(level<=3)return [80,18,2,0];
    if(level<=6)return [62,29,8,1];
    if(level<=10)return [45,36,16,3];
    return [30,40,23,7];
  }
  function rollGearRarity(level,roll,minRarity='COMMON'){
    const minRank=Math.max(0,gearRarityOrder.indexOf(minRarity)),weights=gearRarityWeights(level).map((w,i)=>i>=minRank?w:0),total=weights.reduce((sum,w)=>sum+w,0);let cursor=roll*total;
    for(let i=minRank;i<weights.length;i++){cursor-=weights[i];if(cursor<0)return gearRarityOrder[i]}
    return gearRarityOrder[minRank];
  }
  function ownedGearIds(){return gearItems.filter(item=>gearCount(item.id)>0).map(item=>item.id)}
  function eligibleGearAtLevel(level,rarity){return LOGIC.undiscoveredCollectibles(gearItems,ownedGearIds(),level,rarity)}
  function chooseGear(pool,random){return pool[Math.floor(random()*pool.length)]}
  function autoEquipNewDrop(item){
    if(item&&!state.unseenGear.includes(item.id))state.unseenGear.push(item.id);
    if(!item||equippedForCategory(item.category).length>=LOGIC.loadoutCategoryLimit())return false;
    const loadout=item.category==='Fight Gear'?state.equippedGear:state.equippedPerks;
    if(loadout.includes(item.id))return false;
    loadout.push(item.id);return true;
  }
  function awardDeterministicGearDrop({opponent,titleWon=false,guaranteed=false,progressSteps=1}){
    state.gearWinsSinceDrop=LOGIC.nextVictoryPackProgress(state.gearWinsSinceDrop,progressSteps);
    const random=seededRandom(hashSeed(`${state.gearSeed}|${state.wins}|${opponent.key}|${state.level}|gear-v1`)),packReady=LOGIC.victoryPackReady(state.gearWinsSinceDrop);
    if(!guaranteed&&!titleWon&&!packReady)return null;
    const minRarity=titleWon?'RARE':'COMMON',minRank=gearRarityOrder.indexOf(minRarity);let rarity=rollGearRarity(state.level,random(),minRarity),rank=gearRarityOrder.indexOf(rarity),pool=eligibleGearAtLevel(state.level,rarity);
    for(let r=rank-1;!pool.length&&r>=minRank;r--){rarity=gearRarityOrder[r];pool=eligibleGearAtLevel(state.level,rarity)}
    for(let r=rank+1;!pool.length&&r<gearRarityOrder.length;r++){rarity=gearRarityOrder[r];pool=eligibleGearAtLevel(state.level,rarity)}
    if(!pool.length)return null;
    const item=chooseGear(pool,random);state.gear.push(item.id);state.gearCounts[item.id]=1;state.gearWinsSinceDrop=0;const autoEquipped=autoEquipNewDrop(item);ensureLoadout();
    return {item,rarity,count:1,isNew:true,autoEquipped,guaranteed:true,reason:guaranteed?'FIRST WIN DROP':titleWon?'CHAMPIONSHIP DROP':'VICTORY PACK'};
  }
  function awardDailyCollectible(date){
    const random=seededRandom(hashSeed(`${state.gearSeed}|${date}|${state.level}|daily-collectible-v1`)),minRank=0;let rarity=rollGearRarity(state.level,random()),rank=gearRarityOrder.indexOf(rarity),pool=eligibleGearAtLevel(state.level,rarity);
    for(let r=rank-1;!pool.length&&r>=minRank;r--){rarity=gearRarityOrder[r];pool=eligibleGearAtLevel(state.level,rarity)}
    for(let r=rank+1;!pool.length&&r<gearRarityOrder.length;r++){rarity=gearRarityOrder[r];pool=eligibleGearAtLevel(state.level,rarity)}
    if(!pool.length)return null;const item=chooseGear(pool,random);state.gear.push(item.id);state.gearCounts[item.id]=1;const autoEquipped=autoEquipNewDrop(item);ensureLoadout();return {item,rarity,count:1,isNew:true,autoEquipped,guaranteed:true,reason:'DAILY DROP'};
  }
  function awardReferralCollectible(referralId){
    const random=seededRandom(hashSeed(`${state.gearSeed}|${referralId}|${state.level}|referral-drop-v1`));let rarity=rollGearRarity(state.level,random()),rank=gearRarityOrder.indexOf(rarity),pool=eligibleGearAtLevel(state.level,rarity);
    for(let r=rank-1;!pool.length&&r>=0;r--){rarity=gearRarityOrder[r];pool=eligibleGearAtLevel(state.level,rarity)}
    for(let r=rank+1;!pool.length&&r<gearRarityOrder.length;r++){rarity=gearRarityOrder[r];pool=eligibleGearAtLevel(state.level,rarity)}
    if(!pool.length)return null;const item=chooseGear(pool,random);state.gear.push(item.id);state.gearCounts[item.id]=1;const autoEquipped=autoEquipNewDrop(item);ensureLoadout();return {item,rarity,count:1,isNew:true,autoEquipped,guaranteed:true,reason:'REFERRAL DROP'};
  }
  function victoryPackResultHtml({earned=false,eligible=false,steps=0,lowerLevel=false,repeatEligible=true,titleWon=false,firstCareerWin=false}={}){
    const progress=earned?4:clamp(Math.floor(Number(state.gearWinsSinceDrop))||0,0,4),title=earned?'VICTORY PACK EARNED':eligible?'VICTORY PACK':'VICTORY PACK UNCHANGED';
    let detail=progress>=3?'NEXT ELIGIBLE WIN GUARANTEES A PACK':'WIN AT YOUR LEVEL OR HIGHER TO ADVANCE';
    if(earned)detail=titleWon?'TITLE WIN · RARE+ PACK GUARANTEED':firstCareerWin?'FIRST WIN PACK GUARANTEED':'METER COMPLETE · PACK READY';
    else if(!eligibleGearAtLevel(state.level,'').length)detail=ownedGearIds().length>=gearItems.length?'ALL 32 COLLECTIBLES FOUND':'ALL UNLOCKED COLLECTIBLES FOUND · LEVEL UP FOR MORE';
    else if(lowerLevel)detail='LOWER LEVEL + NO RANK ADVANTAGE · NO PROGRESS';
    else if(!repeatEligible)detail='THIS REPEAT WIN DOES NOT ADVANCE THE METER';
    else if(steps===2)detail='PERFORMANCE WIN · +2 VICTORY PACK PROGRESS';
    return `<div class="victory-pack-result-head"><span>${title}</span><b>${progress}/4</b></div><span class="victory-pack-result-track"><i style="width:${progress*25}%"></i></span><small>${detail}</small>`;
  }
  function ensureDailyCounters(){
    const today=todayKey();
    if(state.careerGoals.daily.key!==today)state.careerGoals=career.normalize(state.careerGoals,today);
    state.dailyCounters=LOGIC.dailyCountersFor(state.dailyCounters,today);if(state.dailyOpponentWins?.date!==today)state.dailyOpponentWins={date:today,wins:{}};
  }
  function opponentWinsToday(o){ensureDailyCounters();return clamp(Math.floor(Number(state.dailyOpponentWins.wins[o?.key]))||0,0,2)}
  function opponentXpTier(o){return fightRewardTier(o)}
  function sessionsLeft(type,max){ensureDailyCounters();const limit=max+(type==='fight'&&state.dailyCounters.bonusFightAwarded?DAILY_BONUS_FIGHTS:0);return Math.max(0,limit-(state.dailyCounters[type]||0))}
  function updateDailyBonusStreak(won,opponentLevel,playerLevel,ranks={}){
    return LOGIC.applyDailyFightStreak(state.dailyCounters,{won,opponentLevel,playerLevel,...ranks,requiredStreak:DAILY_BONUS_WIN_STREAK}).awarded;
  }
  function setLimitBadge(selector,text){const badge=$(selector);if(!badge)return;if(selector==='#fightLimitText'){const fightsLeft=parseInt(text,10)||0,streak=state.dailyCounters.qualifyingWinStreak||0;badge.title=state.dailyCounters.bonusFightAwarded?`${DAILY_BONUS_FIGHTS} bonus fights earned today`:`${streak}/${DAILY_BONUS_WIN_STREAK} same/higher-level win streak toward ${DAILY_BONUS_FIGHTS} bonus fights`;text=state.dailyCounters.bonusFightAwarded?`${fightsLeft} LEFT · +${DAILY_BONUS_FIGHTS} EARNED`:`${fightsLeft} LEFT · BONUS ${streak}/${DAILY_BONUS_WIN_STREAK}`;badge.setAttribute('aria-label',`${text}. ${badge.title}`)}badge.textContent=text;badge.classList.toggle('exhausted',/^0\b/.test(text)||text==='FIGHT TO UNLOCK')}
  function updateDailyResetClocks(){
    const date=todayKey(),clocks=$$('[data-daily-reset-clock]');
    if(dailyResetDate&&date!==dailyResetDate){dailyResetDate=date;ensureDailyCounters();updateUI();return}
    dailyResetDate=date;
    const countdown=LOGIC.formatCountdown(LOGIC.millisecondsUntilNextLocalDay());clocks.forEach(clock=>clock.textContent=countdown);
    $$('[data-championship-reset]').forEach(element=>{const reset=new Date(element.dataset.championshipReset||'');if(Number.isFinite(reset.getTime()))element.textContent=`AVAILABLE IN ${LOGIC.formatCountdown(Math.max(0,reset.getTime()-Date.now()))}`});
  }

  function initAudio(){
    if(!audioCtx){audioCtx=new (window.AudioContext||window.webkitAudioContext)()}
    if(audioCtx.state==='suspended')audioCtx.resume();
  }
  function tone(freq=220,dur=.08,type='square',vol=.035,slide=0){
    if(!audioCtx)return;
    const o=audioCtx.createOscillator(),g=audioCtx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,audioCtx.currentTime);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),audioCtx.currentTime+dur);
    g.gain.setValueAtTime(vol,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+dur);
    o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+dur);
  }
  function noise(dur=.07,vol=.05){
    if(!audioCtx)return;
    const len=audioCtx.sampleRate*dur,b=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
    const s=audioCtx.createBufferSource(),g=audioCtx.createGain();s.buffer=b;g.gain.value=vol;s.connect(g);g.connect(audioCtx.destination);s.start();
  }
  const sfx={
    tap(){tone(180,.04,'square',.018,55)},
    coin(){tone(520,.06,'triangle',.03,260);setTimeout(()=>tone(760,.07,'triangle',.025,220),55)},
    crit(){noise(.12,.09);tone(150,.12,'sawtooth',.05,-90)},
    win(){[392,523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.18,'square',.04,70),i*85))},
    lose(){tone(180,.3,'sawtooth',.04,-130)},
    rage(){noise(.25,.12);tone(70,.35,'sawtooth',.07,250)},
    level(){[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.13,'triangle',.04),i*70))},
    rewardGood(step=0){const base=460+step*75;tone(base,.08,'triangle',.028,170);setTimeout(()=>tone(base+190,.11,'sine',.024,90),65)},
    rewardBad(negative=false){tone(negative?185:235,.18,'sawtooth',.028,negative?-125:-80);if(negative)noise(.055,.025)}
  };

  function toast(msg,color='white',iconName='',iconFallback='',duration=1700,toastClass=''){
    const t=$('#toast');t.textContent=msg;if(iconName)t.insertAdjacentHTML('afterbegin',gameIcon(iconName,iconFallback)+' ');t.style.color=color;t.classList.remove('fight-rocked-toast','fight-finish-toast','fight-finish-win','fight-finish-loss');for(const name of String(toastClass).split(/\s+/).filter(Boolean))t.classList.add(name);t.classList.add('show-toast');
    clearTimeout(t._to);t._to=setTimeout(()=>t.classList.remove('show-toast'),duration);
  }
  function vibrate(pattern){if(navigator.vibrate)navigator.vibrate(pattern)}
  function shake(hard=false){const a=$('#app');a.classList.remove('shake');void a.offsetWidth;a.classList.add('shake');vibrate(hard?[35,20,55]:18)}

  function flashResource(kind,amount){
    if(amount<=0)return;
    const hud=$(`#${kind}Hud`),delta=$(`#hud${kind[0].toUpperCase()+kind.slice(1)}Delta`);
    const cls=kind==='health'?'drop-health':'drop-energy';
    hud.classList.remove('drop-health','drop-energy');void hud.offsetWidth;hud.classList.add(cls);
    delta.textContent=`-${amount}`;delta.style.color=kind==='health'?'#ff7a82':'#77e8ff';
    delta.classList.remove('show');void delta.offsetWidth;delta.classList.add('show');
    clearTimeout(hud._flashTimer);hud._flashTimer=setTimeout(()=>hud.classList.remove(cls),760);
    clearTimeout(delta._flashTimer);delta._flashTimer=setTimeout(()=>delta.classList.remove('show'),950);
    if(kind==='health')vibrate([28,18,28]);
  }

  function formatHudRecoveryCountdown(milliseconds){
    const totalSeconds=Math.max(0,Math.ceil((Number(milliseconds)||0)/1000));return `${Math.floor(totalSeconds/60)}:${String(totalSeconds%60).padStart(2,'0')}`;
  }
  function renderRecoveryClocks(){
    const healthTier=LOGIC.healthTierName(state.health,state.maxHealth);
    $('#hudHealthLabel').textContent=`HEALTH · ${healthTier}`;
    $('#healthHud').dataset.healthTier=healthTier.toLowerCase().replaceAll(' ','-');
    const energyText=$('#hudEnergyText'),healthText=$('#hudHealthText'),energyRecovering=state.energy<state.maxEnergy,healthRecovering=state.health<state.maxHealth;
    energyText.classList.toggle('recovering',energyRecovering);healthText.classList.toggle('recovering',healthRecovering);
    energyText.textContent=energyRecovering?`full in ${formatHudRecoveryCountdown(LOGIC.recoveryTimeRemaining(state.energy,state.maxEnergy,state.energyRecoveryAt,energyRecoveryInterval()))}`:`${Math.floor(state.energy)}%`;
    healthText.textContent=healthRecovering?`full in ${formatHudRecoveryCountdown(LOGIC.recoveryTimeRemaining(state.health,state.maxHealth,state.healthRecoveryAt,healthRecoveryInterval()))}`:`${Math.floor(state.health)}/${state.maxHealth}`;
  }
  function renderResourceHud(){
    const energyNow=Math.floor(state.energy),healthNow=Math.floor(state.health);
    if(lastShownEnergy!==null&&energyNow<lastShownEnergy)flashResource('energy',lastShownEnergy-energyNow);
    if(lastShownHealth!==null&&healthNow<lastShownHealth)flashResource('health',lastShownHealth-healthNow);
    lastShownEnergy=energyNow;lastShownHealth=healthNow;
    $('#hudEnergyText').textContent=`${energyNow}%`;$('#energyBattery').setAttribute('aria-label',`Energy ${energyNow} percent`);const chargedEnergyPips=Math.ceil(clamp(state.energy,0,state.maxEnergy)/Math.max(1,state.maxEnergy)*8);$$('#energyBattery i').forEach((segment,index)=>segment.classList.toggle('charged',index<chargedEnergyPips));$('#energyHud').classList.toggle('critical',state.energy<=25);
    $('#hudHealthText').textContent=`${healthNow}/${state.maxHealth}`;$('#hudHealthBar').style.width=(state.health/state.maxHealth*100)+'%';$('#healthHud').classList.toggle('critical',LOGIC.resourceIsCritical(state.health,state.maxHealth));
    renderRecoveryClocks();
  }
  function updatePassiveRecovery(showFollowerAway=false){
    if(state.sponsorAnnouncementPending&&!fight)requestAnimationFrame(showPostFightFollowup);
    const now=Date.now(),recovered=LOGIC.passiveRecovery(state,now,OFFLINE_RECOVERY_CAP,{energy:energyRecoveryInterval(),health:healthRecoveryInterval()}),followerGrowth=LOGIC.passiveFollowerGrowth(state,now,FOLLOWER_OFFLINE_CAP,effectiveAura());
    if(recovered.energy>0)flashRecoveryResources({energy:recovered.energy,health:0});
    if(followerGrowth.followers){syncSponsorProgress();trackEvent('passive_followers_awarded',{followers:followerGrowth.followers,hours:followerGrowth.hours,aura_rate:followerGrowth.aura,followers_per_hour:followerGrowth.rate});saveState();if(state.nameLocked){renderResourceHud();if(currentScreen==='home')renderCareer();else if(currentScreen==='feed')renderSocial()}if(showFollowerAway)toast(`WHILE YOU WERE AWAY · +${fmt(followerGrowth.followers)} FOLLOWERS`,'#78dfff')}
    else if(followerGrowth.changed)saveState();
    if(recovered.energy||recovered.health){saveState();if(state.nameLocked){renderResourceHud();desktop.refreshLock();if(fight&&!combatLocked&&$('#opponentProfileModal').classList.contains('open'))fillTape(fight)}}else renderRecoveryClocks();
  }

  function flashRecoveryResources(restored){
    [['energy',restored.energy],['health',restored.health]].forEach(([kind,value])=>{const amount=Number(value)||0;if(amount<=0)return;const hud=$(`#${kind}Hud`),delta=$(`#hud${kind[0].toUpperCase()+kind.slice(1)}Delta`);hud.classList.remove('resource-restored');void hud.offsetWidth;hud.classList.add('resource-restored');delta.textContent=`+${formatGain(amount)}`;delta.style.color='#78dcff';delta.classList.remove('show');void delta.offsetWidth;delta.classList.add('show');clearTimeout(hud._restoreTimer);hud._restoreTimer=setTimeout(()=>hud.classList.remove('resource-restored'),1900);clearTimeout(delta._restoreTimer);delta._restoreTimer=setTimeout(()=>delta.classList.remove('show'),1900)});
  }

  function gainXp(amount){
    state.xp+=amount;const startingLevel=state.level;
    let leveled=false;
    while(state.xp>=xpNeed()){
      state.xp-=xpNeed();state.level++;LOGIC.applyLevelUpResources(state,false);leveled=true;
    }
    if(leveled){const previous=levelUpSummary;levelUpSummary={fromLevel:previous?.fromLevel||startingLevel,toLevel:state.level};trackEvent('level_up',{from_level:startingLevel,to_level:state.level,levels_gained:state.level-startingLevel});ensureRoster();if(state.socialAccountCreated)connectSharedSocial(true)}
  }
  function showLevelUp(summary){if(!summary)return;const levels=summary.toLevel-summary.fromLevel,loadoutUnlocked=summary.fromLevel<8&&summary.toLevel>=8;$('#levelUpNumber').textContent=summary.toLevel;$('#levelUpTitle').textContent=rankName();$('#levelUpFrom').textContent=`LEVEL ${summary.fromLevel} → LEVEL ${summary.toLevel}`;$('#levelUpHealth').textContent=`+${levels*5}`;$('#levelUpUnlockValue').textContent=loadoutUnlocked?'4 + 4':'NEW';$('#levelUpUnlockLabel').textContent=loadoutUnlocked?'LOADOUT SLOTS':'COMPETITION';const modal=$('#levelUpModal');modal.classList.add('active');modal.setAttribute('aria-hidden','false');sfx.level();vibrate([35,35,65,35,90]);confettiBurst();clearTimeout(modal._burstTimer);modal._burstTimer=setTimeout(confettiBurst,620)}
  function closeLevelUp(){const modal=$('#levelUpModal');clearTimeout(modal._burstTimer);modal._burstTimer=null;stopConfetti();modal.classList.remove('active');modal.setAttribute('aria-hidden','true');levelUpSummary=null;sfx.tap();updateUI();requestAnimationFrame(showPostFightFollowup)}
  function spendEnergy(n){const energySpent=LOGIC.spendEnergy(state,n);if(!energySpent){toast('ENERGY IS EMPTY · CHARGING AUTOMATICALLY','#ff766d');return 0}return energySpent}

  let renderedFightHistory='';
  const careerView=globalThis.CAGE_CAREER_VIEW.create({
    $,escapeHtml,avatars:fighterAvatars,career,readState:()=>state,
    gear:()=>[ownedGearIds().length,gearItems.length],
    roster:()=>opponents,save:saveState,today:todayKey,
    inspect:opponent=>{navTo('fight');openTaleOfTape(opponent)},
    notice:message=>toast(message,'#71d4ff')
  });
  const desktop=globalThis.CAGE_DESKTOP.create({
    $,$$,esc:escapeHtml,read:()=>state,roster:()=>opponents,portrait:silhouetteForOpponent,
    sponsor(){
      const brand=endorsementDefs.find(item=>item.id===state.activeEndorsement?.id);
      return brand?'<img class="sponsor-mark" src="'+escapeHtml(sponsorLogo(brand))+'" alt="Sponsored by '+escapeHtml(brand.brand)+'">':'';
    },
    stat:key=>effectiveStat(key),available:opponentAvailable,rewards:fightWinRewardPreview,
    nav:navTo,preview:openTaleOfTape,filter:applyRosterFilters,energyCost:FIGHT_ENERGY_COST,
    postText:renderFeedText,age:feedAge,challenge:openFeedChallenge,
    incoming:post=>canActOnFeedPost(post)&&post.kind==='callout'&&post.targetProfileId===state.socialProfileId&&
      post.activity!=='settled'&&!state.socialConsumedChallengePostIds.includes(String(post.id)),
    screen:()=>currentScreen,
    rivals:()=>career.series(state.fightHistory).filter(r=>r.losses||r.bouts.length>1)
      .map(r=>opponents.find(o=>career.matches(r,o))).filter(Boolean),
    lock(o){
      if(!sessionsLeft('fight',DAILY_FIGHT_LIMIT))return 'Daily limit reached. Fights reset at midnight.';
      if(!opponentAvailable(o))return opponentRematchRemaining(o)?'Rematch on cooldown. Check the roster timer.':'This matchup is unavailable.';
      if(state.health<MINIMUM_FIGHT_HEALTH)return 'Medical clearance requires '+MINIMUM_FIGHT_HEALTH+' health.';
      if(!hasActionEnergy())return 'Out of energy. Recharging automatically.';
      return '';
    },
    book(o){
      if(combatLocked||fightBooking||fight)return;
      openTaleOfTape(o);
      if(fight?.o===o&&!$('#opponentProfileFight').disabled)commitFight(o);
    },
    resize(){
      renderSocial();renderOpponents();
      if(combatLocked&&fight&&!$('#planStage').classList.contains('hidden'))renderDesktopCorner();
      else if(combatLocked&&fight&&desktop.active()&&!$('#tapeStage').classList.contains('hidden'))beginFightPlan();
    }
  });
  function recordCareerBout(f,notes,oppRating,playerRating){
    const o=f.o;
    const completed=career.credit(state.careerGoals,{
      id:f.resultId,won:f.winner==='player',forfeited:f.forfeited,lower:o.min<f.playerLevelAtBooking,
      opponent:o.sourceProfileId||o.key,method:f.method,round:f.finishRound,plan:f.gamePlan,
      edge:oppRating>playerRating
    });
    for(const {group,label,aura} of completed){
      const reward=Math.min(aura,100-state.aura);
      state.aura+=reward;
      notes.push({kind:'milestone',text:group.toUpperCase()+' · '+label+' · '+(reward?'+'+reward+' AURA':'AURA MAX')});
    }
    const rival=career.series(state.fightHistory).find(r=>career.matches(r,o));
    if(!rival||rival.bouts.length<2||f.forfeited)return;
    const score=rival.wins+'–'+rival.losses;
    notes.push({kind:'milestone',text:rival.label+' · '+score+' vs '+rival.name});
    state.socialCycle++;
    addSocialPosts([{profile:'media',kind:'rivalry',targetProfileId:state.socialProfileId,
      text:rival.label.toUpperCase()+' · @'+state.name+' '+score+' vs '+rival.name+'. '+rival.line}]);
  }

  function renderFightHistory(){
    const entries=globalThis.CAGE_FIGHT_HISTORY.normalize(state.fightHistory),key=JSON.stringify(entries);
    if(key===renderedFightHistory)return;renderedFightHistory=key;
    $('#fightHistoryCount').textContent=entries.length+' SAVED FIGHT'+(entries.length===1?'':'S');
    const recent=globalThis.CAGE_FIGHT_HISTORY.recentResults(entries),recentBox=$('#fightHistoryRecent');
    recentBox.hidden=!recent.length;
    recentBox.setAttribute('role','img');recentBox.setAttribute('aria-label','Last '+recent.length+' saved results, newest first: '+recent.map(result=>result==='W'?'Win':'Loss').join(', '));
    recentBox.title='Last five saved results · newest first';
    recentBox.innerHTML=recent.map((result,index)=>`<i class="${result==='W'?'recent-win':'recent-loss'}" aria-hidden="true" title="${index===0?'Latest fight: ':''}${result==='W'?'Win':'Loss'}">${result}</i>`).join('');
    $('#fightHistoryBasis').textContent=`Based on ${entries.length} saved fight${entries.length===1?'':'s'}`;
    $('#fightHistoryCharts').innerHTML=globalThis.CAGE_FIGHT_HISTORY.charts(entries);
    $('#fightHistoryList').innerHTML=entries.length?[...entries].reverse().map(entry=>{
      const date=new Date(entry.date),method=entry.method==='SUBMISSION'&&entry.submission?'SUBMISSION · '+entry.submission:entry.method;
      return `<details class="fight-history-entry"><summary><strong class="${entry.won?'history-win':'history-loss'}">${entry.won?'WIN':'LOSS'}</strong><b>${escapeHtml(entry.opponent)}</b><time datetime="${date.toISOString()}">${escapeHtml(date.toLocaleDateString())}</time></summary><dl><div><dt>Date</dt><dd>${escapeHtml(date.toLocaleString())}</dd></div><div><dt>Result</dt><dd>${entry.won?'Won':'Lost'} · ${escapeHtml(method)}</dd></div><div><dt>Opponent style</dt><dd>${escapeHtml(entry.style)}</dd></div><div><dt>Your style</dt><dd>${escapeHtml(entry.playerStyle||'Unknown')}</dd></div><div><dt>Finish</dt><dd>${entry.round?'Round '+entry.round:'Not recorded'}${entry.clock?' · '+escapeHtml(entry.clock)+' remaining':''}</dd></div>${entry.title?'<div><dt>Bout</dt><dd>World title fight</dd></div>':''}</dl></details>`;
    }).join(''):'<p class="fight-history-note">No saved fights yet. Your next completed fight will appear here.</p>';
  }
  function updateUI(){
    scheduleCombatStatsSync();
    renderFightHistory();
    ensureDailyCounters();
    const careerRank=rankName(),rankText=$('#rankText');$('#fightNightDay').textContent=localFightNightDay();$('#fighterName').textContent=state.name;$('#levelText').textContent=`LVL ${state.level}`;rankText.textContent=careerRank;rankText.classList.toggle('world-champion',careerRank==='WORLD CHAMPION');
    const progressText=$('#progressText');progressText.textContent=`PRO ${state.wins}-${state.losses}`;$('#fighterName').title=state.name;
    const victoryPackProgress=clamp(Math.floor(Number(state.gearWinsSinceDrop))||0,0,4),victoryPackMeter=$('#victoryPackMeter');$('#victoryPackProgressText').textContent=`${victoryPackProgress} / 4 WINS`;$('#victoryPackFill').style.width=`${victoryPackProgress*25}%`;$('#victoryPackTrack').setAttribute('aria-valuenow',String(victoryPackProgress));$('#victoryPackHint').textContent=victoryPackProgress>=3?'NEXT ELIGIBLE WIN GUARANTEES':'WIN AT YOUR LEVEL OR HIGHER';victoryPackMeter.classList.toggle('ready',victoryPackProgress>=3);
    const heatDone=state.dailyCounters.heatAuraAwarded===true,heatTarget=state.dailyCounters.bonusFightAwarded?10:DAILY_BONUS_WIN_STREAK,heatStreak=clamp(state.dailyCounters.qualifyingWinStreak||0,0,heatTarget);$('#dailyFightBonusProgressText').textContent=heatDone?'10-WIN HEAT COMPLETE':`${heatStreak} / ${heatTarget} WINS`;$('#dailyFightBonusFill').style.width=`${heatStreak/heatTarget*100}%`;$('#dailyFightBonusTrack').setAttribute('aria-valuemax',String(heatTarget));$('#dailyFightBonusTrack').setAttribute('aria-valuenow',String(heatStreak));$('#dailyFightBonusHint').textContent=heatDone?'CEO SHOUTOUT · +5 AURA EARNED':heatTarget===10?'10-WIN HEAT · CEO SHOUTOUT +5 AURA':'WIN STRAIGHT AT YOUR LEVEL OR HIGHER';$('#dailyFightBonusMeta').textContent=state.dailyCounters.bonusFightAwarded?'+3 FIGHTS EARNED · RESETS AT MIDNIGHT':'+3 FIGHTS · RESETS AT MIDNIGHT';$('#dailyFightBonusMeter').classList.toggle('ready',heatDone);
    renderResourceHud();
    const currentXp=Math.floor(state.xp),neededXp=xpNeed();$('#careerXpLevel').textContent=`LEVEL ${state.level} → LEVEL ${state.level+1}`;$('#careerXpProgress').textContent=`${Math.max(0,neededXp-currentXp)} XP NEEDED`;$('#careerXpProgressMeta').textContent=`${currentXp} / ${neededXp} XP`;$('#careerXpFill').style.width=`${clamp(currentXp/Math.max(1,neededXp)*100,0,100)}%`;$('#careerXpTrack').setAttribute('aria-valuemax',String(neededXp));$('#careerXpTrack').setAttribute('aria-valuenow',String(currentXp));
    $('#auraText').textContent=Math.floor(effectiveAura());
    $('.hud-attributes-row').setAttribute('aria-label','Fighter attributes');
    ['power','speed','chin','cardio'].forEach(k=>{const value=effectiveStat(k);$('#'+k+'Stat').textContent=formatStat(value);$('#'+k+'Mini').style.width=clamp(value/10*100,0,100)+'%'});
    $('#dailyBtn').disabled=false;$('#dailyBtnLabel').textContent='Claim pack';$('#dailyDropResetClock').hidden=true;
    renderCareer();renderHomeInstallCta();renderAttributeAssignment();renderSocial();renderGear();renderOpponents();renderOpenGym();careerView.render();saveState();
  }

  const championshipResetCopy=SHARED_UI.championshipResetCopy;

  function renderCareer(){
    $('#entranceMusicTrackName').textContent=globalThis.CAGE_MUSIC.trackNameFor(effectiveAura());
    const style=currentStyle(),city=currentCity(),avatar=currentAvatar(),allocationValid=!!avatar&&validFighterAllocation(state.fighterBaseStats),coreReady=!!(style&&city&&avatar&&allocationValid),ready=coreReady&&state.nameLocked;
    $('#app').style.setProperty('--fighter-accent',city?.accent||DEFAULT_FIGHTER_ACCENT);applyPortraitStyle($('#app'),state.name);
    const aura=clamp(Math.floor(Number(effectiveAura())||0),0,100),auraTitle=LOGIC.auraTitle(aura),auraToken=$('#careerAuraToken'),auraGear=activePerkBonus('auraBonus'),fightSkin=currentAuraFightSkin(),fightSkinCard=$('#homeFightSkin'),auraSkinIndex=auraFightSkins.findIndex(skin=>skin.key===auraTitle.key),nextAuraSkin=auraFightSkins[auraSkinIndex+1]||null,auraGoal=nextAuraSkin?.minimum||100,auraFloor=nextAuraSkin?auraTitle.minimum:99,auraStage=Math.max(1,auraGoal-auraFloor),auraProgress=clamp((aura-auraFloor)/auraStage*100,0,100);$('#careerAttributeTotal').textContent=['power','speed','chin','cardio'].reduce((sum,key)=>sum+effectiveStat(key),0);$('#careerAuraTitle').textContent=nextAuraSkin?`${auraTitle.label} → ${nextAuraSkin.label}`:auraTitle.label;$('#careerAuraProgress').textContent=nextAuraSkin?`${Math.max(0,auraGoal-aura)} AURA TO ${nextAuraSkin.label}`:aura<100?`${100-aura} AURA TO MAX`:'MAXIMUM AURA';$('#careerAuraValue').textContent=`${aura} / ${auraGoal} AURA${auraGear?` · +${auraGear} BLING`:''}`;$('#careerAuraFill').style.width=`${auraProgress}%`;$('#careerAuraTrack').setAttribute('aria-label',nextAuraSkin?`Aura progress toward ${nextAuraSkin.label}`:'Aura progress to maximum');$('#careerAuraTrack').setAttribute('aria-valuemin',String(auraFloor));$('#careerAuraTrack').setAttribute('aria-valuemax',String(auraGoal));$('#careerAuraTrack').setAttribute('aria-valuenow',String(aura));auraToken.className=`career-token career-progression-goal career-aura-goal career-aura-token aura-tier-${auraTitle.key}`;fightSkinCard.style.setProperty('--fight-skin-accent',fightSkin.accent);$('#homeFightSkinGloves').src=`${fightSkin.glovesAsset}?v=${ICON_ASSET_VERSION}`;$('#homeFightSkinWraps').src=`${fightSkin.wrapsAsset}?v=${ICON_ASSET_VERSION}`;$('#homeFightSkinMouthguard').src=`${fightSkin.mouthguardAsset}?v=${ICON_ASSET_VERSION}`;$('#homeFightSkinShorts').src=`${fightSkin.shortsAsset}?v=${ICON_ASSET_VERSION}`;$('#homeFightSkinRange').textContent=`AURA ${fightSkin.minimum}–${fightSkin.maximum}`;$('#homeFightSkinTitle').textContent=fightSkin.label;$('#homeFightSkinColor').textContent=`${fightSkin.colorName} FIGHT KIT`;
    if(globalThis.CAGE_PWA?.isInstalled?.())state.installDetected=true;
    const dailyAvailable=ready&&state.lastDaily!==todayKey(),dailyClaimed=ready&&!dailyAvailable,gearDropOffer=$('#gearDropOffer'),dailyDropResetClock=$('#dailyDropResetClock'),dailyButton=$('#dailyBtn'),gearNav=$('.navbtn[data-nav="gear"]');gearDropOffer.hidden=!ready||dailyClaimed;dailyDropResetClock.hidden=!dailyClaimed;gearNav.classList.toggle('drop-ready',dailyAvailable);gearNav.setAttribute('aria-label',dailyAvailable?'Gear, Daily Drop ready':'Gear');dailyButton.hidden=false;dailyButton.disabled=!dailyAvailable;if(dailyAvailable){$('#gearDropEyebrow').textContent='ONE FREE PACK EVERY DAY';$('#gearDropTitle').textContent='DAILY DROP';$('#gearDropDescription').textContent='Guaranteed collectible';$('#dailyBtnLabel').textContent='Claim pack'}$('#app').classList.toggle('career-setup',!ready);$('.resource-hud').hidden=!ready;$('.bottomnav').hidden=!ready;$('#citySetup').hidden=!!city;$('#fighterSetup').hidden=!city||!!avatar;$('#fighterNameSetup').hidden=!coreReady||state.nameLocked;if(coreReady&&!state.nameLocked&&!identitySuggestion)identitySuggestion=randomIdentitySuggestion();const identityDisplay=$('#fighterNameSuggestion'),manualInput=$('#manualFighterNameInput'),nameRule=$('#fighterNameRule'),manualValid=manualIdentityName(identityManualValue);identityDisplay.textContent=identitySuggestion||state.name;identityDisplay.hidden=identityManualMode;manualInput.hidden=!identityManualMode;nameRule.hidden=!identityManualMode;if(document.activeElement!==manualInput)manualInput.value=identityManualValue||identitySuggestion;manualInput.disabled=identityPending;manualInput.classList.toggle('invalid',identityManualMode&&!!identityManualValue&&!manualValid);nameRule.classList.toggle('invalid',identityManualMode&&!!identityManualValue&&!manualValid);$('#newFighterNameBtn').disabled=identityPending||identityShufflePending;$('#manualFighterNameBtn').disabled=identityPending||identityShufflePending;$('#manualFighterNameBtn').textContent=identityManualMode?'Use suggestion':'Manual entry';$('#lockFighterNameBtn').disabled=identityPending||identityShufflePending||(identityManualMode&&!manualValid);$('#lockFighterNameBtn').textContent=identityPending?'Checking name…':identityRetryable?'Retry name check':'Next';$('#fighterNameStatus').hidden=!identityStatusMessage;$('#fighterNameStatus').textContent=identityStatusMessage;$('#homeCityText').textContent=city?city.name:'NOT SELECTED';$('#homeStyleText').textContent=style?style.name:'NOT SELECTED';$('#careerFollowersText').textContent=fmt(state.fans);
    const sponsorProgress=syncSponsorProgress(false),sponsor=sponsorProgress.active,nextSponsor=sponsorProgress.next,hero=$('.hero'),sponsorWallpaper=$('#heroSponsorWallpaper'),sponsorTrack=$('#careerSponsorProgressTrack'),sponsorFill=$('#careerSponsorProgressFill');
    if(nextSponsor){const currentFloor=sponsor?.followersRequired||0,goal=nextSponsor.followersRequired,needed=Math.max(0,goal-state.fans),stageProgress=clamp((state.fans-currentFloor)/Math.max(1,goal-currentFloor)*100,0,100);$('#careerSponsorLabel').textContent='NEXT SPONSOR';$('#careerSponsorText').textContent=nextSponsor.brand;$('#careerSponsorProgress').textContent=`${fmt(needed)} FOLLOWERS NEEDED`;$('#careerSponsorProgressMeta').textContent=`${fmt(state.fans)} / ${fmt(goal)} FOLLOWERS`;sponsorTrack.hidden=false;sponsorTrack.setAttribute('aria-valuemin',String(currentFloor));sponsorTrack.setAttribute('aria-valuemax',String(goal));sponsorTrack.setAttribute('aria-valuenow',String(state.fans));sponsorFill.style.width=`${stageProgress}%`}
    else{$('#careerSponsorLabel').textContent='SPONSOR STATUS';$('#careerSponsorText').textContent='TOP-TIER SPONSOR';$('#careerSponsorProgress').textContent=sponsor?.brand||'SPONSOR LADDER COMPLETE';$('#careerSponsorProgressMeta').textContent='';sponsorTrack.hidden=true;sponsorFill.style.width='100%'}
    renderProfileSponsor({wallpaper:sponsorWallpaper,surface:hero},sponsor);
    renderProfileAttributes({chart:$('#homeAttributeDonut'),totalLabel:$('#homeAttributeTotal'),legend:$('#homeProfileStats')},Object.fromEntries(['power','speed','chin','cardio'].map(key=>[key,effectiveStat(key)])));
    $('#cityChoices').innerHTML=city?'':fighterCities.map(c=>`<button class="city-choice" data-city="${c.id}" style="${fighterThemeStyle(c.id)}"><i aria-hidden="true"></i>${c.name}<small>${c.region}</small></button>`).join('');
    if(city&&!avatar)renderFighterBuilder();
    if(avatar)$('#heroFighterArt').src=avatar.asset;
    $('#homeNickname').hidden=!state.nickname;
    $('#homeNickname').textContent=state.nickname?'“'+state.nickname+'”':'';
    showDebutStage();
  }
  function renderHomeInstallCta(){
    const ready=!!(state.fighterStyle&&state.fighterCity&&state.fighterAvatar&&validFighterAllocation(state.fighterBaseStats)),installed=state.installDetected||!!globalThis.CAGE_PWA?.isInstalled?.(),cta=$('#homeInstallCta'),button=$('#installGameBtn');
    cta.hidden=!ready||installed;button.hidden=!ready||installed;
  }
  let pendingPracticePlan=null;
  function selectTraining(mode){
    const spar=mode==='spar';
    $('#trainingRoom').hidden=spar;
    $('#sparringRoom').hidden=!spar;
    $$('[data-training]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.training===mode)));
    if(!spar)$('#trainingScroll').scrollTop=0;
    else $('.open-gym-scroll').scrollTop=0;
  }
  function trainingStats(){
    return Object.fromEntries(['power','speed','chin','cardio'].map(key=>[key,effectiveStat(key)]));
  }
  function renderAttributeAssignment(){
    const points=state.attributePoints,available=points>0;
    const balance=points+' '+(points===1?'point':'points');
    const badge=$('#trainBadge');
    badge.hidden=!available;
    badge.textContent=String(points);
    $('.navbtn[data-nav="gym"]').setAttribute('aria-label',available?'Train, '+balance+' available':'Train');
    $('#pointBalance').hidden=!available;
    $('#pointBalance').textContent=balance;
    $('[data-training="improve"]').textContent=available?'Improve':'Fight prep';
    $('#trainingTitle').textContent=available?'Improve your fighter':'Your next game plan';
    $('[data-attribute-assignment]').hidden=!available;
    $('#fightPrep').hidden=available;
    $('#trainNextFight').hidden=available;
    $('#practicePlan').hidden=available;
    $('#confirmUpgrade').hidden=!available;
    $('#upgradeHint').hidden=!available;
    const stats=trainingStats();
    if(!available){
      const {line,plan}=globalThis.CAGE_FIGHT_HISTORY.coachPrep(state.fightHistory,stats);
      $('#coachAdvice').textContent=line;
      $('#prepPace').textContent=plan.pace==='slow'?'Measured':'High output';
      $('#prepOffense').textContent=plan.offense==='conservative'?'Disciplined':'Pressure';
      $('#prepTactics').textContent=plan.tactics==='stick'?'Stick to style':'Adapt';
      $('#prepPaceTip').textContent=plan.pace==='slow'?'Save cardio for later rounds.':'Throw more strikes early.';
      $('#prepOffenseTip').textContent=plan.offense==='conservative'?'Pick safer openings.':'Take risks for a finish.';
      $('#prepTacticsTip').textContent=plan.tactics==='stick'?'Play to your strengths.':'Adjust your style each round.';
      $('#prepName').textContent=state.name;
      $('#prepStyle').textContent='Level '+state.level+' · '+(currentStyle()?.name||'');
      $('#prepRecord').textContent=state.wins+'–'+state.losses+' pro record';
      const portrait=currentAvatar()?.asset;
      $('#prepPortrait').hidden=!portrait;
      if(portrait)$('#prepPortrait').src=portrait;
      renderProfileAttributes({legend:$('#prepStats')},stats);
      return;
    }
    const advice=globalThis.CAGE_FIGHT_HISTORY.coachAdvice(state.fightHistory,stats);
    const coach=$('#coachAdvice');
    const start=advice.line.lastIndexOf(advice.key);
    if(start<0)coach.textContent=advice.line;
    else{
      const emphasis=document.createElement('strong');
      emphasis.textContent=advice.key;
      coach.replaceChildren(advice.line.slice(0,start),emphasis,advice.line.slice(start+advice.key.length));
    }

    // Keep the player's preview through background UI refreshes while Train is open.
    const selected=(currentScreen==='gym'&&$('[name="upgradeAttribute"]:checked')?.value)||advice.key;
    $$('[name="upgradeAttribute"]').forEach(input=>{
      const key=input.value,row=input.closest('label'),value=stats[key];
      const base=state.stats[key],style=currentStyle()?.stats[key]||0,gear=stats[key]-base-style;
      const parts=[base+' base'];
      if(style)parts.push((style>0?'+':'')+style+' style');
      if(gear)parts.push((gear>0?'+':'')+gear+' gear');
      const total=row.querySelector('[data-attribute-effective]');
      total.textContent=value;
      total.dataset.next=value+1;
      row.querySelector('[data-attribute-breakdown]').textContent=parts.join(' · ');
      row.classList.toggle('coach-pick',key===advice.key);
      input.checked=key===selected;
      input.setAttribute('aria-label',key+', '+value+' to '+(value+1)+', '+parts.join(', ')+(key===advice.key?', Vega’s pick':''));
    });
    renderUpgradePreview(selected);
  }
  function renderUpgradePreview(key){
    const value=effectiveStat(key);
    $('#upgradeLabel').textContent='UPGRADE '+key.toUpperCase();
    $('#upgradeChange').textContent=value+' → '+(value+1);
  }
  function renderPostFightTutorial(win){
    const tutorial=$('#postFightTutorial');tutorial.hidden=state.postFightTutorialSeen&&!fight?.firstCareerWin;
    $('#postFightTutorialReward').textContent=win?'Spend Attribute Points in Train or save them for later.':'Attribute Points are awarded only when you win.';
  }
  function assignAttribute(attribute){
    if(!LOGIC.assignAttributePoint(state,attribute))return;
    saveState();
    trackEvent('attribute_point_assigned',{attribute,points_remaining:state.attributePoints,new_value:state.stats[attribute]});
    sfx.level();
    updateUI();
    const saved=`+1 ${attribute.toUpperCase()} saved`;
    if(!state.attributePoints){
      selectTraining('improve');
      $('[data-training="improve"]').focus({preventScroll:true});
    }
    toast(saved,'#83e8b2');
  }
  function prepareCareerBuilder(){
    if(state.nameLocked)return;
    if(!state.fighterAvatar){if(!state.fighterDraftStats)state.fighterDraftStats={power:5,speed:5,chin:5,cardio:5};if(!currentCity())state.fighterCity=fighterCities[rint(0,fighterCities.length-1)].id;ensureFighterDraft()}
    if(state.fighterNameDraft){identitySuggestion=state.fighterNameDraft;identityManualMode=state.fighterNameDraftManual===true;identityManualValue=identityManualMode?state.fighterNameDraft:''}
    updateUI();
    const target=state.debut&&state.debut.stage!=='contract'?$('#tryoutCard'):state.fighterAvatar?$('#fighterNameSetup'):$('#fighterSetup');target.setAttribute('tabindex','-1');requestAnimationFrame(()=>target.focus({preventScroll:true}));
  }
  function ensureFighterDraft(){if(!state.fighterCity||state.fighterAvatar)return null;if(!fighterAvatars.some(avatar=>avatar.id===state.fighterDraftAvatar))state.fighterDraftAvatar=fighterAvatars[rint(0,fighterAvatars.length-1)].id;if(!state.fighterDraftStats)state.fighterDraftStats=LOGIC.rollFighterAllocation();return {avatar:fighterAvatars.find(item=>item.id===state.fighterDraftAvatar),stats:state.fighterDraftStats}}
  function renderFighterBuilder(){const draft=ensureFighterDraft();if(!draft)return;const index=fighterAvatars.indexOf(draft.avatar),archetype=LOGIC.fighterArchetypeFromStats(draft.stats),style=fighterStyles.find(item=>item.id===archetype);$('#fighterBuildPortrait').src=draft.avatar.asset;$('#fighterBuildPortrait').alt=`Fighter ${index+1}`;$('#fighterBuildArchetype').textContent=style?.name||'STRIKER';$('#fighterBuildArchetypeReason').textContent=archetype==='grappler'?'Chin and cardio lead this build.':'Power and speed lead this build.';renderProfileAttributes({chart:$('#fighterBuildDonut'),totalLabel:$('#fighterBuildTotal'),legend:$('#fighterBuildAttributes')},draft.stats);renderDraft(draft,index)}
  function chooseCity(id){if(state.fighterAvatar||state.nameLocked)return;const city=fighterCities.find(c=>c.id===id);if(!city)return;state.fighterCity=id;ensureFighterDraft();trackEvent('career_setup_step',{step:'city',selection:id});sfx.tap();updateUI()}
  const viewedPortraits=new Set();
  function randomFighterAvatar(){
    const draft=ensureFighterDraft();if(!draft||fighterAvatars.length<2)return;
    viewedPortraits.add(draft.avatar.id);
    if(viewedPortraits.size>=fighterAvatars.length){
      viewedPortraits.clear();
      viewedPortraits.add(draft.avatar.id);
    }
    const available=fighterAvatars.filter(avatar=>!viewedPortraits.has(avatar.id));
    state.fighterDraftAvatar=available[Math.floor(Math.random()*available.length)].id;
    trackEvent('career_avatar_browsed',{direction:'random'});sfx.tap();updateUI()
  }
  function shuffleFighterAttributes(){const draft=ensureFighterDraft();if(!draft)return;let next=draft.stats;for(let attempt=0;attempt<12&&JSON.stringify(next)===JSON.stringify(draft.stats);attempt++)next=LOGIC.rollFighterAllocation();state.fighterDraftStats=next;trackEvent('career_attributes_rerolled',{archetype:LOGIC.fighterArchetypeFromStats(next)});sfx.tap();updateUI()}
  function lockFighterBuild(){const draft=ensureFighterDraft();if(!draft||!validFighterAllocation(draft.stats))return;const keys=['power','speed','chin','cardio'],earned=Object.fromEntries(keys.map(key=>[key,Math.max(0,(Number(state.stats[key])||5)-5)])),archetype=LOGIC.fighterArchetypeFromStats(draft.stats);state.fighterAvatar=draft.avatar.id;state.fighterBaseStats=Object.assign({},draft.stats);state.stats=Object.fromEntries(keys.map(key=>[key,draft.stats[key]+earned[key]]));state.fighterStyle=archetype;state.fighterDraftAvatar='';state.fighterDraftStats=null;state.debut={stage:'offer'};
    assignRosterPortraits();
    trackEvent('career_setup_step',{step:'fighter_build',selection:draft.avatar.id,archetype});
    sfx.tap();updateUI();focusSetup('#tryoutCard');
  }
  function clearIdentityRetry(){identityStatusMessage='';identityRetryable=false;state.fighterNameDraft='';state.fighterNameDraftManual=false}
  function rerollFighterIdentity(){
    if(state.nameLocked||identityPending||identityShufflePending)return;clearIdentityRetry();identityManualMode=false;identityManualValue='';identityShufflePending=true;const button=$('#newFighterNameBtn');button.classList.add('shuffling');renderCareer();sfx.tap();
    setTimeout(()=>{let next=identitySuggestion;for(let attempt=0;attempt<12&&next===identitySuggestion;attempt++)next=randomIdentitySuggestion();identitySuggestion=next;state.fighterNameDraft=next;saveState();identityShufflePending=false;button.classList.remove('shuffling');trackEvent('career_name_rerolled');renderCareer()},420);
  }
  function toggleManualFighterIdentity(){
    if(state.nameLocked||identityPending||identityShufflePending)return;clearIdentityRetry();identityManualMode=!identityManualMode;identityManualValue=identityManualMode?(identityManualValue||identitySuggestion):'';state.fighterNameDraft=identityManualValue||identitySuggestion;state.fighterNameDraftManual=identityManualMode;saveState();renderCareer();sfx.tap();if(identityManualMode)setTimeout(()=>{$('#manualFighterNameInput').focus();$('#manualFighterNameInput').select()},0)
  }
  function updateManualFighterIdentity(event){clearIdentityRetry();identityManualValue=event.target.value;state.fighterNameDraft=identityManualValue;state.fighterNameDraftManual=true;saveState();renderCareer()}
  async function claimFighterName(profile){
    let timer;try{return await Promise.race([SHARED_FEED.claimIdentity(profile),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Name confirmation timed out')),15000)})])}finally{clearTimeout(timer)}
  }
  async function lockFighterIdentity(){
    if(state.debut&&state.debut.stage!=='contract')return;
    if(state.nameLocked||identityPending||!currentStyle()||!currentCity()||!currentAvatar())return;
    const manualRequested=identityManualMode||state.debut?.stage==='contract',requested=identityManualMode?manualIdentityName(identityManualValue):(identitySuggestion||canonicalIdentitySuggestion());if(!requested){toast('USE ONE WORD · 3–32 CHARACTERS · START WITH A LETTER','#ff766d');$('#manualFighterNameInput').focus();return}
    state.fighterNameDraft=requested;state.fighterNameDraftManual=manualRequested;saveState();
    if(!SHARED_FEED?.configured?.()||!SHARED_FEED.claimIdentity){identityRetryable=true;identityStatusMessage='The fighter network is unavailable. Your build and name are saved. Retry when connected.';renderCareer();return}
    identityPending=true;identityRetryable=false;identityStatusMessage='Reserving your name on the shared roster…';renderCareer();
    try{
      const candidates=manualRequested?[requested]:identityClaimCandidates(requested),profile=await claimFighterName(Object.assign(sharedProfilePayload(),{candidates}));if(!profile?.id||!normalizeIdentityName(profile.handle))throw new Error('Unique fighter name was not returned.');
      if(state.debut?.stage==='contract'){await signTryout(profile);return}
      state.name=normalizeIdentityName(profile.handle);state.nameLocked=true;state.rookieShowcasePending=true;state.firstContractPending=false;state.socialProfileId=profile.id;clearIdentityRetry();identitySuggestion='';identityManualMode=false;identityManualValue='';ensureRookieShowcaseOpponent();trackEvent('career_setup_step',{step:'name'});trackEvent('career_started',{archetype:state.fighterStyle,city:state.fighterCity,avatar:state.fighterAvatar});createSocialAccount();saveState();registerPendingReferral().catch(error=>console.warn('Referral registration pending:',error));sfx.win();confettiBurst();toast(`@${state.name} IS YOURS. YOU’RE ON THE ROSTER.${requested!==state.name?` @${requested} WAS TAKEN.`:''}`,'#76dcff');updateUI();offerRookieShowcase();connectSharedSocial(true);
    }catch(error){const unavailable=manualRequested&&/no unique cage grind name/i.test(String(error?.message||error));identityRetryable=!unavailable;identityStatusMessage=unavailable?`@${requested} is already on the roster. Choose another name.`:'Couldn’t confirm your name. Your build and name are saved. Retry when connected.';console.warn('Cage identity claim failed:',error)}finally{identityPending=false;renderCareer()}
  }
  function openRetirementDialog(){if(!state.nameLocked||retirementPending)return;$('#retireFighterName').textContent='@'+state.name;
    $('#retirementScore').textContent=career.legacy(state,ownedGearIds().length,gearItems.length,true).score.toLocaleString()+' LEGACY POINTS · THIS BROWSER';
    $('#retireCareerModal').classList.add('open');$('#retireCareerModal').setAttribute('aria-hidden','false');sfx.tap()}
  function closeRetirementDialog(){if(retirementPending)return;$('#retireCareerModal').classList.remove('open');$('#retireCareerModal').setAttribute('aria-hidden','true')}
  async function retireCareer(){
    if(retirementPending)return;retirementPending=true;const button=$('#confirmRetireBtn');button.disabled=true;button.textContent='RETIRING…';
    let rollback;
    try{rollback=career.archive(localStorage,state,ownedGearIds().length,gearItems.length)}
    catch(error){
      retirementPending=false;button.disabled=false;button.textContent='RETIRE FIGHTER';
      toast('HALL OF FAME SAVE FAILED · CAREER KEPT SAFE','#ff766d');return;
    }
    try{
      if(!state.socialProfileId||!SHARED_FEED?.configured?.()||!SHARED_FEED.retireProfile)throw Error('Fighter network unavailable');
      const current=await SHARED_FEED.loadOwnProfile(state.socialProfileId);
      if(current?.id!==state.socialProfileId||!sharedProfileMatchesCareer(current))throw Error('Fighter identity mismatch');
      const retired=await SHARED_FEED.retireProfile(state.socialProfileId);
      if(!retired?.retired_at||retired.id!==state.socialProfileId||normalizeIdentityName(retired.handle)!==state.name)throw Error('Retirement not confirmed');
      trackEvent('career_retired',{career_level:state.level,career_wins:state.wins,career_losses:state.losses});
      window.removeEventListener('beforeunload',saveState);
      LOGIC.clearCareerStorage(localStorage,[SAVE_KEY,SAVE_BACKUP_KEY,'fytr-save-v1']);
      window.location.reload();
    }catch(error){try{rollback()}catch(e){console.warn('Could not undo archive',e)}retirementPending=false;button.disabled=false;button.textContent='RETIRE FIGHTER';const reason=/cage_feed_posts_official_event_idx/.test(error.message)?'RETIREMENT ANNOUNCEMENT CONFLICT':/session|identity/i.test(error.message)?'CHECK FIGHTER SESSION':'RETIREMENT COULD NOT BE POSTED';
      toast(reason+' · CAREER KEPT SAFE','#ff766d');console.warn('Career retirement failed:',error)}
  }

  function sponsorFeedProfile(sponsorId){const sponsor=endorsementDefs.find(item=>item.id===sponsorId);if(!sponsor)return null;return {id:sponsor.id,author:sponsor.brand,handle:sponsor.handle||`@${sponsor.brand.replace(/[^A-Za-z0-9]/g,'')}`,tone:'sponsor',avatar:sponsorLogo(sponsor),website:sponsor.website||'',pilot:sponsor.pilot===true,verified:true,bio:sponsor.bio||`${sponsor.brand} supports Cage Grind fighters through ${sponsor.product.toLowerCase()}.`}}
  function socialProfile(key,sponsorId=''){
    const profiles=STRINGS.social.profiles;
    if(key==='fan'||key==='hater'){const names=STRINGS.social.usernames[key],username=names[hashSeed(`${key}|${state.socialCycle}|${state.socialSerial+1}`)%names.length];return {author:username,handle:`@${username.toLowerCase()}`,tone:key}}
    if(key==='player')return {author:state.name,handle:`@${state.name}`,tone:'player player-post',themeAccent:fighterAccent(state.fighterCity)}
    if(key==='sponsor')return sponsorFeedProfile(sponsorId)||profiles.media;
    return profiles[key]||profiles.media;
  }
  function socialHandle(name){return `@${String(name).toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,18)||'cagefighter'}`}
  function makeSocialPost(entry){const profile=socialProfile(entry.profile,entry.sponsorId),author=entry.author||profile.author,handle=entry.handle||profile.handle||socialHandle(author),id=++state.socialSerial,seed=hashSeed(`${id}|${entry.text}|${state.socialCycle}`);return {id,cycle:state.socialCycle,createdAt:new Date().toISOString(),author,handle,tone:profile.tone,kind:String(entry.kind||''),text:String(entry.text),likes:5+seed%Math.max(18,36+state.level*12),reposts:seed%Math.max(4,7+state.level*3),avatarAsset:profile.avatar||'',verified:profile.verified===true,themeAccent:profile.themeAccent||'',sponsorId:entry.sponsorId||'',targetProfileId:entry.targetProfileId||''}}
  function addSocialPosts(entries){const posts=entries.map(makeSocialPost);state.socialFeed=[...posts,...state.socialFeed].slice(0,30)}
  function socialPostTime(post){const time=typeof post?.createdAt==='number'?post.createdAt:Date.parse(post?.createdAt||'');return Number.isFinite(time)?time:0}
  function mergedSocialPosts(localPosts,remotePosts){const remoteTextCounts=new Map();for(const post of remotePosts){const text=String(post?.text||'');remoteTextCounts.set(text,(remoteTextCounts.get(text)||0)+1)}const localOnly=localPosts.filter(post=>{const text=String(post?.text||''),matches=remoteTextCounts.get(text)||0;if(!matches)return true;remoteTextCounts.set(text,matches-1);return false});return [...localOnly,...remotePosts].sort((a,b)=>socialPostTime(b)-socialPostTime(a))}
  function cageFeedTimeline(localPosts,sharedReady){
    const posts=sharedReady?mergedSocialPosts(localPosts,sharedSocialPosts):localPosts.slice().sort((a,b)=>socialPostTime(b)-socialPostTime(a));
    // The mix decides which posts appear. Keep the original chronological order, including ties.
    const selected=new Set(LOGIC.mixCageFeed(posts,state.socialProfileId));
    return {timeline:posts.filter(post=>selected.has(post)),mentions:posts.filter(feedPostMentionsPlayer)};
  }
  function ensureSocialFeed(){return !!state.socialAccountCreated}
function sharedProfilePayload(){return {combatStats:Object.fromEntries(['power','speed','chin','cardio'].map(key=>[key,effectiveStat(key)])),defendingPlan:LOGIC.normalizeFightPlan(state.fightPlanPreference),fightSkinAura:Math.floor(effectiveAura()),city:state.fighterCity,archetype:state.fighterStyle,fighterAvatar:state.fighterAvatar,level:state.level,wins:state.wins,losses:state.losses,draws:state.draws||0,attributeTotal:Object.values(state.stats).reduce((sum,value)=>sum+Math.max(0,Number(value)||0),0),rankingHistory:state.rankingHistory}}
  function feedPostMentionsPlayer(post){const targetProfileId=String(post?.targetProfileId||post?.target_profile_id||'');if(targetProfileId&&targetProfileId===state.socialProfileId)return true;const ownHandle=String(state.name||'').toLowerCase();return !!ownHandle&&String(post?.text||post?.body||'').split(/(@[A-Za-z][A-Za-z0-9_]{2,31})/g).some(part=>part[0]==='@'&&part.slice(1).toLowerCase()===ownHandle)}
  function mapSharedPost(post){const cpu=post.post_kind==='cpu',reporter=post.post_kind==='reporter',ceo=post.post_kind==='ceo',sponsor=post.post_kind==='sponsor',sponsorProfile=sponsor?sponsorFeedProfile(String(post.sponsor_id||'')):null,mine=post.author_id===state.socialProfileId,profile=reporter||ceo||sponsor?null:sharedSocialProfiles.find(item=>item.id===(cpu?post.cpu_id:post.author_id))||null,avatar=fighterAvatars.find(item=>item.id===(cpu?post.cpu_avatar:profile?.fighter_avatar)),ceoProfile=STRINGS.social.profiles.ceo,reporterProfile=STRINGS.social.profiles.media,officialProfile=sponsorProfile||(ceo?ceoProfile:reporter?reporterProfile:null),targetProfileId=String(post.target_profile_id||'');return {id:`shared-${post.id}`,author:officialProfile?.author||post.author_handle,handle:officialProfile?.handle||`@${post.author_handle}`,tone:sponsor?'sponsor':ceo?'ceo':reporter?'media':mine?'player player-post':'fighter',cpu,activity:String(post.activity||''),kind:post.activity==='rivalry'?'callout':String(post.post_kind||''),text:String(post.body||''),createdAt:post.created_at,shared:true,profileId:profile?.id||'',targetProfileId,targetHandle:String(post.target_handle||''),sponsorId:sponsorProfile?.id||'',avatarAsset:officialProfile?.avatar||avatar?.asset||'',verified:Boolean(officialProfile?.verified),themeAccent:officialProfile?'':fighterAccent(profile?.city)}}
  function fighterSessionMessage(error){const message=String(error?.message||error||'Cage Network unavailable.');if(/permanent fighter identity/i.test(message))return 'FIGHTER REGISTRATION MISSING · RECOVERY REQUIRED';if(/fighter (network )?session (missing|expired)/i.test(message))return 'FIGHTER NETWORK SESSION UNAVAILABLE · RECOVERY REQUIRED';if(/fighter (network )?(session disconnected|identity does not match)/i.test(message))return 'FIGHTER NETWORK IDENTITY DOES NOT MATCH THIS CAREER · RECOVERY REQUIRED';if(/No unique Cage Grind name was available/i.test(message))return 'FIGHTER NETWORK IDENTITY CONFLICT · RECOVERY REQUIRED';return message}
  function sharedProfileMatchesCareer(profile){return !!profile&&normalizeIdentityName(profile.handle)===state.name&&String(profile.city||'')===state.fighterCity&&normalizeMajorArchetype(profile.archetype)===state.fighterStyle&&String(profile.fighter_avatar||'')===state.fighterAvatar}
  async function syncSharedProfile(){const existing=await SHARED_FEED.loadOwnProfile(state.socialProfileId);if(existing){if(!sharedProfileMatchesCareer(existing))throw new Error('Fighter network identity does not match this saved career.');return SHARED_FEED.registerProfile(sharedProfilePayload())}if(!SHARED_FEED.claimIdentity)throw new Error('Create a permanent fighter identity before syncing');const profile=await SHARED_FEED.claimIdentity(Object.assign(sharedProfilePayload(),{candidates:[state.name]}));if(!sharedProfileMatchesCareer(profile))throw new Error('Fighter network identity does not match this saved career.');return profile}
  function referralRpcUnavailable(error){return error?.status===404||/cage_fighter_referral|schema cache/i.test(String(error?.message||error||''))}
  async function registerPendingReferral(){
    if(!pendingReferralInviterId||!SHARED_FEED?.registerReferral)return false;
    try{const registered=await SHARED_FEED.registerReferral(pendingReferralInviterId);trackEvent('fighter_referral_registered',{registered:registered===true});clearReferralInvite();return registered===true}
    catch(error){if(!referralRpcUnavailable(error)){clearReferralInvite();console.warn('Cage referral registration failed:',error)}return false}
  }
  async function syncReferralRewards(){
    if(!state.nameLocked||!SHARED_FEED?.qualifyReferral)return false;
    try{
      await registerPendingReferral();await SHARED_FEED.qualifyReferral();
      if(pendingReferralDrop||pendingResultDrop||!SHARED_FEED.claimReferralReward||!eligibleGearAtLevel(state.level,'').length)return false;
      const referral=await SHARED_FEED.claimReferralReward();if(!referral?.referralId)return false;
      const drop=awardReferralCollectible(referral.referralId);if(!drop)return false;
      pendingReferralDrop={drop,inviteeHandle:referral.inviteeHandle};saveState();updateUI();trackEvent('fighter_referral_reward_earned',{invitee_handle:referral.inviteeHandle,gear_id:drop.item.id});requestAnimationFrame(showPendingReferralDrop);return true;
    }catch(error){if(!referralRpcUnavailable(error))console.warn('Cage referral reward sync failed:',error);return false}
  }
  function scheduleSharedSocialRefresh(){
    clearTimeout(sharedSocialRefreshTimer);sharedSocialRefreshTimer=null;
    if(!['feed','fight'].includes(currentScreen)||sharedSocialStatus!=='ready')return;
    sharedSocialRefreshTimer=setTimeout(()=>{
      sharedSocialRefreshTimer=null;
      if(!['feed','fight'].includes(currentScreen))return;
      if(currentScreen==='fight'&&(fight||combatLocked)){scheduleSharedSocialRefresh();return}
      connectSharedSocial(true);
    },30000);
  }
  async function connectSharedSocial(force=false){
    if(!state.nameLocked||!SHARED_FEED?.configured?.())return false;
    if(sharedSocialStatus==='ready'&&!force){scheduleSharedSocialRefresh();return true}
    if(sharedSocialSyncPromise)return sharedSocialSyncPromise;
    if(sharedSocialStatus!=='ready')sharedSocialStatus='loading';renderSocial();
    sharedSocialSyncPromise=(async()=>{
      const profile=await syncSharedProfile();
      if(!profile?.id||!profile?.handle)throw new Error('Shared profile registration failed.');
      if(state.socialProfileId&&profile.id!==state.socialProfileId)throw new Error('Fighter network identity does not match this saved career.');
      await dailyNews.profile(profile);
      state.socialProfileId=profile.id;if(normalizeIdentityName(profile.handle)!==state.name){state.name=normalizeIdentityName(profile.handle);state.nameLocked=true}
      const [postsResult,profilesResult,candidatesResult,seedsResult,interactionsResult,championshipResult]=await Promise.allSettled([SHARED_FEED.loadFeed(100,true),SHARED_FEED.loadProfiles(1000),SHARED_FEED.loadOpponentCandidates(state.level,20),SHARED_FEED.loadSeedFighterRoster(),SHARED_FEED.loadInteractionAllowance(),SHARED_FEED.loadChampionship()]),postsLoaded=postsResult.status==='fulfilled',profilesLoaded=profilesResult.status==='fulfilled',candidatesLoaded=candidatesResult.status==='fulfilled',seedsLoaded=seedsResult.status==='fulfilled';let posts=postsLoaded?postsResult.value:[],profiles=profilesLoaded?profilesResult.value:[],opponentCandidates=candidatesLoaded?candidatesResult.value:[],seedFighters=seedsLoaded?seedsResult.value:[];if(!profilesLoaded&&!candidatesLoaded&&!seedsLoaded)throw profilesResult.reason||candidatesResult.reason||seedsResult.reason||new Error('Fighter roster unavailable.');const interactionsRemaining=interactionsResult.status==='fulfilled'?interactionsResult.value:sharedSocialInteractionsRemaining,championship=championshipResult.status==='fulfilled'?championshipResult.value:sharedChampionship,rankedProfiles=[...(Array.isArray(profiles)?profiles:[]),...(Array.isArray(seedFighters)?seedFighters:[]),...(Array.isArray(opponentCandidates)?opponentCandidates:[])].filter((item,index,all)=>item?.id&&all.findIndex(candidate=>candidate?.id===item.id)===index);if(championshipResult.status==='fulfilled'){setSharedChampionship(championship);queueTitleLossPresentation(sharedChampionship);landingFeature.setAvailability(sharedChampionship,true,false)}else if(!landingFeature.status().championshipLoaded)landingFeature.setAvailability(null,true,true);syncRankedOpponents(rankedProfiles);const hasOwnRemotePost=Array.isArray(posts)&&posts.some(post=>post.author_id===profile.id);
      const establishedCareer=state.wins+state.losses>0;
      if(postsLoaded&&state.socialAccountCreated&&!establishedCareer&&!hasOwnRemotePost&&!state.socialRemoteInitialized){await SHARED_FEED.publishPost({kind:'player',body:'Hello, fight fans! Stay tuned—the climb starts now.'});state.socialRemoteInitialized=true;saveState();posts=await SHARED_FEED.loadFeed(100,true)}
      state.socialRemoteInitialized=state.socialRemoteInitialized||state.socialAccountCreated&&(establishedCareer||hasOwnRemotePost||Array.isArray(posts)&&posts.some(post=>post.author_id===profile.id));
      sharedSocialProfiles=[profile,...rankedProfiles.filter(item=>item.id!==profile.id)];const sharedIds=sharedSocialProfiles.map(item=>item.id).slice(0,2000),[headToHeadResult,finishStatsResult]=await Promise.allSettled([SHARED_FEED.loadHeadToHead(sharedIds),SHARED_FEED.loadFinishStats(sharedIds)]);if(headToHeadResult.status==='fulfilled')sharedHeadToHead=headToHeadResult.value;if(finishStatsResult.status==='fulfilled')sharedFinishStats=finishStatsResult.value||{};try{state.socialFollowingCount=await SHARED_FEED.loadProfileCount()}catch{state.socialFollowingCount=sharedSocialProfiles.length}sharedSocialInteractionsRemaining=Math.max(0,Math.min(5,Number(interactionsRemaining)||0));sharedSocialPosts=Array.isArray(posts)?posts.map(mapSharedPost):[];
      sharedSocialStatus='ready';sharedSocialError='';sharedSocialNoticeShown=false;saveState();renderSocial();renderLanding();renderCareer();renderOpponents();$('#rankText').textContent=rankName();scheduleSharedSocialRefresh();if(state.pendingChampionshipResult&&!championshipSettlementPromise)queueMicrotask(()=>settleChampionshipResult());queueMicrotask(syncReferralRewards);queueMicrotask(syncDailyHeatPosts);requestAnimationFrame(showPendingTitleLoss);return true;
    })().catch(error=>{
      sharedSocialStatus='error';sharedSocialError=fighterSessionMessage(error);sharedSocialPosts=[];sharedSocialProfiles=[];sharedSocialInteractionsRemaining=0;if(!landingFeature.status().championshipLoaded)landingFeature.setAvailability(null,true,true);renderSocial();renderLanding();renderOpponents();
      if(currentScreen==='feed'&&!sharedSocialNoticeShown){sharedSocialNoticeShown=true;toast('SHARED FEED SETUP PENDING · USING LOCAL FEED','#ffcf78')}
      return false;
    }).finally(()=>{sharedSocialSyncPromise=null});
    return sharedSocialSyncPromise;
  }
  let heatPostSyncing=false;
  async function syncDailyHeatPosts(){
    if(heatPostSyncing||!state.pendingHeatPosts.length||!state.socialProfileId)return;
    heatPostSyncing=true;const owner=state.socialProfileId;
    try{
      if(cloudCareerSavePromise)await cloudCareerSavePromise;
      await SHARED_FEED.saveCareer(structuredClone(state),owner);
      for(const key of [...state.pendingHeatPosts]){
        await SHARED_FEED.publishCeoPost(key);
        if(state.socialProfileId!==owner)return;
        state.pendingHeatPosts=state.pendingHeatPosts.filter(value=>value!==key);saveState();
      }
    }catch(error){console.warn('Daily Heat shoutout queued for retry.',error)}
    finally{heatPostSyncing=false}
  }
  function queueSharedPosts(entries){
    if(!entries.length||!state.socialAccountCreated)return;
    queueMicrotask(async()=>{
      if(!await connectSharedSocial(false))return;
      try{for(const entry of entries){if(entry.kind==='ceo')await SHARED_FEED.publishCeoPost(entry.eventKey);else await SHARED_FEED.publishPost({kind:entry.kind,body:entry.body,targetProfileId:entry.targetProfileId||null})}await connectSharedSocial(true)}
      catch(error){sharedSocialStatus='error';sharedSocialError=String(error?.message||'Shared post failed.');renderSocial();toast('POST SAVED LOCALLY · SHARED FEED WILL RETRY LATER','#ffcf78')}
    });
  }
  function publishSponsorSigning(sponsor,{returning=false}={}){if(!sponsor||!state.socialAccountCreated)return;state.socialCycle=Math.max(1,state.socialCycle+1);const text=copyText(returning?STRINGS.social.sponsorReturning:STRINGS.social.sponsorSigning,{name:state.name,brand:sponsor.brand});addSocialPosts([{profile:'sponsor',sponsorId:sponsor.id,kind:returning?'sponsor-return':'',text,targetProfileId:state.socialProfileId}]);saveState();if(returning)return;queueMicrotask(async()=>{if(!await connectSharedSocial(false)||!SHARED_FEED.publishSponsorPost)return;try{await SHARED_FEED.publishSponsorPost(sponsor.id);await connectSharedSocial(true)}catch(error){toast('SPONSOR POST SAVED LOCALLY · SHARED FEED WILL RETRY LATER','#ffcf78')}})}
  function publishSponsorDrop(sponsor){if(!sponsor||!state.socialAccountCreated)return;state.socialCycle=Math.max(1,state.socialCycle+1);const text=copyText(STRINGS.social.sponsorDropped,{name:state.name,brand:sponsor.brand});addSocialPosts([{profile:'sponsor',sponsorId:sponsor.id,kind:'sponsor-drop',text,targetProfileId:state.socialProfileId}]);saveState()}
  function publishSponsorHighlight(moment){
    const sponsor=state.activeEndorsement?.id,pool=endorsementDefs.find(item=>item.id===sponsor)?.highlightMessages||STRINGS.sponsorHighlights?.[sponsor];if(!moment||!pool||!state.socialAccountCreated)return;
    const previous=state.sponsorHighlightHistory[sponsor],completed=state.wins+state.losses;
    if(previous&&(previous.date===todayKey()||completed-previous.fight<3))return;
    const index=previous?(previous.index+1)%pool.length:Math.floor(Math.random()*pool.length);
    state.sponsorHighlightHistory[sponsor]={date:todayKey(),fight:completed,index};
    state.socialCycle++;addSocialPosts([{profile:'sponsor',sponsorId:sponsor,kind:'sponsor-highlight',text:copyText(pool[index],{name:state.name,moment}),targetProfileId:state.socialProfileId}]);
  }
  function ceoCopyKey(eventKey){return eventKey.startsWith('performance_bonus_')?'performanceBonus':eventKey==='debut'?'debut':''}
  function ceoRemoteEventKey(eventKey){return eventKey.startsWith('performance_bonus_')?'performance_bonus':eventKey}
  function publishCeoEvent(eventKey,{sync=true}={}){
    if(eventKey==='debut')return false;
    const copy=STRINGS.social.ceo[ceoCopyKey(eventKey)];if(!copy||state.ceoEvents.includes(eventKey))return false;
    state.ceoEvents.push(eventKey);state.ceoEvents=state.ceoEvents.slice(-40);state.socialCycle=Math.max(1,state.socialCycle+1);addSocialPosts(copyPosts([copy],{name:state.name}));
    if(sync&&state.socialAccountCreated)queueSharedPosts([{kind:'ceo',eventKey:ceoRemoteEventKey(eventKey)}]);saveState();return true;
  }
  function syncCeoCareerEvents(){/* CEO posts are reserved for earned milestones, not signups. */}
  function queueTitleLossPresentation(champ){
    const historyId=Math.max(0,Math.floor(Number(champ?.last_title_loss_id))||0);if(!historyId||historyId<=state.lastTitleLossSeenId)return false;
    pendingTitleLossPresentation={id:historyId,opponent:String(champ.last_title_loss_opponent_handle||champ.champion_handle||'THE NEW CHAMPION').replace(/^@/,''),lostAt:champ.last_title_loss_at||'',rematch:champ.former_champion_rematch===true,cooldown:champ.cooldown_until||''};return true;
  }
  function showPendingTitleLoss(){
    if(!pendingTitleLossPresentation||postFightPresentationBusy())return false;
    const notice=pendingTitleLossPresentation,lostAt=new Date(notice.lostAt),dateCopy=Number.isFinite(lostAt.getTime())?lostAt.toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).toUpperCase():'CAGE NETWORK RESULT';$('#titleLossOpponent').textContent=`@${notice.opponent}`;$('#titleLossMeta').textContent=`BELT CHANGED HANDS · ${dateCopy}`;$('#titleLossRematch').textContent=notice.rematch?'TITLE REMATCH AVAILABLE NOW':'STANDARD TITLE-SHOT RULES APPLY';$('#titleLossModal').classList.add('open');$('#titleLossModal').setAttribute('aria-hidden','false');sfx.lose();return true;
  }
  function closeTitleLoss(goToFight=false){
    const notice=pendingTitleLossPresentation;if(notice)state.lastTitleLossSeenId=Math.max(state.lastTitleLossSeenId,notice.id);pendingTitleLossPresentation=null;$('#titleLossModal').classList.remove('open');$('#titleLossModal').setAttribute('aria-hidden','true');saveState();sfx.tap();if(goToFight){clearRosterFilters();resetFightListPending=true;navTo('fight');requestAnimationFrame(()=>{const heading=$('#opponentList .champion-group');heading?.scrollIntoView({block:'start'});heading?.focus({preventScroll:true});showPostFightFollowup()})}else requestAnimationFrame(showPostFightFollowup);
  }
  function showPendingCeoOffice(){if(!pendingCeoPresentation)return false;const presentation=pendingCeoPresentation;pendingCeoPresentation=null;$('#ceoOfficeTitle').textContent=presentation.title;$('#ceoOfficeMessage').textContent=presentation.message;$('#ceoOfficeModal').classList.add('open');$('#ceoOfficeModal').setAttribute('aria-hidden','false');sfx.tap();return true}
  function closeCeoOffice(){$('#ceoOfficeModal').classList.remove('open');$('#ceoOfficeModal').setAttribute('aria-hidden','true');sfx.tap();requestAnimationFrame(showPostFightFollowup)}
  function createSocialAccount(){
    if(ensureSocialFeed())return;
    const firstAccount=!state.socialAccountCreated;state.socialAccountCreated=true;state.socialCycle=Math.max(1,state.socialCycle);state.socialPostedCycle=state.socialCycle;
    const previousCeoEvents=state.ceoEvents.filter(eventKey=>eventKey!=='debut'),newCareer=firstAccount&&state.wins+state.losses===0,contractPosts=newCareer?copyPosts([STRINGS.social.contractSigning],{name:state.name,archetype:currentStyle()?.name||'fighter',city:currentCity()?.name||'the regional circuit'}):[];if(contractPosts.length){if(state.debut?.stage==='contract')contractPosts[0].text=signingStory();addSocialPosts(contractPosts);queueSharedPosts(contractPosts.map(post=>({kind:'reporter',body:post.text})))}if(firstAccount&&previousCeoEvents.length)queueSharedPosts(previousCeoEvents.map(eventKey=>({kind:'ceo',eventKey:ceoRemoteEventKey(eventKey)})));
    const firstFollowers=firstAccount?changeFollowers(5):0;if(firstAccount)trackEvent('social_account_created',{followers_awarded:firstFollowers});if(firstAccount&&!state.debut){toast(`CAGE FEED ACCOUNT CREATED · +${firstFollowers} FOLLOWERS`,'#6ed7ff');sfx.win()}saveState();
  }
  function drawSocialHeadline(key,entries){
    const pool=(Array.isArray(entries)?entries:[entries]).filter(entry=>entry?.profile==='media');
    if(!pool.length)return null;
    const count=Math.max(0,Math.floor(Number(state.socialHeadlineCounts?.[key]))||0),batch=Math.floor(count/pool.length);
    function shuffled(index){
      const deck=[...pool],random=seededRandom(hashSeed(`reporter-posts|${state.socialProfileId||state.name}|${key}|${index}`));
      for(let i=deck.length-1;i>0;i--){const swap=Math.floor(random()*(i+1));[deck[i],deck[swap]]=[deck[swap],deck[i]]}
      return deck;
    }
    const deck=shuffled(batch),slot=count%deck.length;
    // Only the first two slots can swap. The previous deck's last card stays reproducible after reload.
    if(batch&&slot<2&&deck.length>2&&deck[0]===shuffled(batch-1).at(-1))[deck[0],deck[1]]=[deck[1],deck[0]];
    state.socialHeadlineCounts=state.socialHeadlineCounts&&typeof state.socialHeadlineCounts==='object'?state.socialHeadlineCounts:{};
    state.socialHeadlineCounts[key]=count+1;
    return deck[slot];
  }
  function ringsideStory(data,values){
    const {bout,win,priorMeeting}=data;
    const rounds=bout.rounds,method=bout.method,round=bout.finishRound,clock=bout.finishClock;
    const player='@'+String(values.name).replace(/^@/,''),opponent=values.opponent;
    const finish=method.includes('KO')?method:method.toLowerCase();
    Object.assign(values,{winner:win?player:opponent,loser:win?opponent:player,finish,round,clock,ordinal:['','first','second','third'][round]});
    if(bout.forfeited||method==='FORFEIT')return 'forfeit';
    if(bout.haymakerMiss)return 'countered';
    if(win&&bout.lastChanceLanded)return 'finalSwing';
    if(win&&priorMeeting&&!priorMeeting.won&&priorMeeting.method!=='FORFEIT')return 'payback';
    if(bout.feedChallengePostId)return 'callout';
    if(win&&bout.comeback){
      const lost=rounds.slice(0,-1).find(r=>r.scoreP<r.scoreO);
      if(lost){values.lostRound=lost.round;return 'rally'}
    }
    if(win&&bout.upset)return 'upset';
    if(method==='SPLIT DECISION')return 'split';
    if(round===3&&/^0:[0-5]\d$/.test(clock)&&!method.includes('DECISION'))return 'late';
    const drops=bout.totals?.[win?'player':'opp']?.kd;
    if(drops>=2){values.drops=drops;return 'knockdowns'}
    if(win&&bout.mode==='live'){
      const changed=rounds.find((r,i)=>i>0&&r.gamePlan&&rounds[i-1].gamePlan&&
        ['pace','offense','tactics'].some(key=>r.gamePlan[key]!==rounds[i-1].gamePlan[key]));
      if(changed){values.cornerRound=changed.round-1;values.restartRound=changed.round;return 'adjustment'}
    }
    if(method==='UNANIMOUS DECISION'){
      return rounds.length===3&&rounds.every(r=>win?r.scoreP>r.scoreO:r.scoreO>r.scoreP)?'sweep':'cards';
    }
    if(method==='SUBMISSION'&&bout.submissionMove?.name){values.move=bout.submissionMove.name.toLowerCase();return 'tap'}
    if(method==='KO'||method==='TKO')return round===1?'firstRound':'stoppage';
    return null;
  }
  function careerHeadline(key,values){
    const pool=STRINGS.social.ringside[key],index=hashSeed(key+'|'+state.name)%pool.length;
    return copyText(pool[index],{name:state.name,...values});
  }
  function openSocialCycle(type,data={}){
    if(!ensureSocialFeed())return;state.socialCycle=Math.max(1,state.socialCycle+1);
    const name=state.name,posts=[],cycles=STRINGS.social.cycles,stories=STRINGS.social.ringside;
    if(type==='fight'){
      const values={name,opponent:data.opponent,finish:String(data.method||'decision').toUpperCase(),winStreak:data.winStreak,titleSuffix:data.title?` The new ${data.title} champion has arrived.`:'',priorStreak:data.priorStreak,nextWin:data.priorStreak+1};
      let key=data.win?'fightWin':'fightLoss';
      if(data.win&&data.lowerLevelWin){
        key=data.followersLost===0?'mismatch':'lowerLevelWin';
        Object.assign(values,{followersLost:fmt(Math.abs(Number(data.followersLost)||0)),fighterLevel:Math.max(1,Number(data.fighterLevel)||state.level),opponentLevel:Math.max(1,Number(data.opponentLevel)||1)});
      }else if(data.bout)key=ringsideStory(data,values)||key;
      values.name='@'+String(name).replace(/^@/,'');
      const draw=category=>drawSocialHeadline(category,stories[category]?.map(text=>({profile:'media',text}))||cycles[category]);
      const headline=draw(key);
      if(!headline)return;
      const [post]=copyPosts([headline],values);
      if(['BATTERED','BANGED UP'].includes(data.startingHealthTier)){
        const prefix=drawSocialHeadline(data.win?'hurtWin':'hurtLoss',cycles.fightingHurt[data.win?'win':'loss']);
        if(prefix&&prefix.text.length+post.text.length<=280)post.text=prefix.text+post.text;
      }
      const streak=data.win?(data.winStreak>=2&&'streak'):(data.priorStreak>=3&&'snapped');
      if(streak){
        const [note]=copyPosts([draw(streak)],values);
        if(post.text.length+note.text.length+1<=280)post.text+=' '+note.text;
      }
      posts.push(post);
    }
    const reporterPosts=posts.filter(post=>post.profile==='media');if(reporterPosts.length){addSocialPosts(reporterPosts);saveState();renderSocial();queueSharedPosts(reporterPosts.map(post=>({kind:'reporter',body:post.text})))}
  }
  function feedAge(post){if(post.createdAt){const seconds=Math.max(0,Math.floor((Date.now()-new Date(post.createdAt).getTime())/1000));if(seconds<60)return 'NOW';if(seconds<3600)return `${Math.floor(seconds/60)}M`;if(seconds<86400)return `${Math.floor(seconds/3600)}H`;return `${Math.floor(seconds/86400)}D`}const age=Math.max(0,state.socialCycle-(Number(post.cycle)||0));return age===0?'NOW':age===1?'1 EVENT AGO':`${age} EVENTS AGO`}
  function renderFeedText(post){const ownHandle=String(state.name||'').toLowerCase();return String(post.text||'').split(/(@[A-Za-z][A-Za-z0-9_]{2,31})/g).map(part=>/^@[A-Za-z][A-Za-z0-9_]{2,31}$/.test(part)?`<span class="feed-mention${part.slice(1).toLowerCase()===ownHandle?' self':''}">${escapeHtml(part)}</span>`:escapeHtml(part)).join('')}
  function canActOnFeedPost(post){
    return post.shared&&post.profileId&&post.profileId!==state.socialProfileId&&
      (feedPostMentionsPlayer(post)||['debut','promotion'].includes(post.activity));
  }
  function feedPostActions(post){
    if(!canActOnFeedPost(post))return '';
    const incoming=post.kind==='callout'&&post.targetProfileId===state.socialProfileId;
    if((post.activity==='settled'&&post.targetProfileId===state.socialProfileId)||(incoming&&state.socialConsumedChallengePostIds.includes(String(post.id)))){
      const winner=state.socialChallengeResults[String(post.id)];
      return `<div class="feed-challenge-result"><b>CHALLENGE COMPLETE</b><small>${winner?`${escapeHtml(winner)} WON`:'FIGHT COMPLETE'}</small></div>`;
    }
    const id=escapeHtml(post.profileId);
    return `<div class="feed-actions">
      <button type="button" data-feed-respond="${id}" data-reply-post="${escapeHtml(post.id)}" ${sharedSocialInteractionsRemaining<1?'disabled title="Daily post limit reached"':''}>RESPOND</button>
      <button class="feed-challenge-action" type="button" data-feed-challenge="${id}" data-feed-challenge-post="${escapeHtml(post.id)}">${incoming?'VIEW CHALLENGE':'CHALLENGE'} →</button>
    </div>`;
  }
  function feedAuthorLabel(post){
    const badge={promotion:'LEVEL UP',retirement:'RETIRED',debut:'DEBUT',rivalry:'RIVAL',settled:'REMATCH',ringside:'RINGSIDE'};
    if(post.cpu)return `<span class="feed-cpu">CPU${badge[post.activity]?' · '+badge[post.activity]:''}</span>`;
    if(post.activity==='roundup')return '<span>DAILY WRAP</span>';
    return post.handle==='@'+post.author?'':`<span>${escapeHtml(post.handle)}</span>`;
  }
  function renderFeedPost(post){const pilot=endorsementDefs.find(item=>item.pilot&&item.id===post.sponsorId);if(pilot){const profile=sponsorFeedProfile(pilot.id);post={...post,author:profile.author,handle:profile.handle,avatarAsset:profile.avatar,text:String(post.text||'').split(pilot.originalBrand).join(pilot.brand)}}const initials=String(post.author||'?').split(/\s+/).map(part=>part[0]||'').join('').slice(0,2).toUpperCase(),reactions=post.shared?'':`<div class="feed-reactions"><span>♡ ${fmt(post.likes||0)}</span><span>↻ ${fmt(post.reposts||0)}</span></div>`,challenge=feedPostActions(post),avatarContent=post.avatarAsset?`<img src="${escapeHtml(post.avatarAsset)}" alt="">`:escapeHtml(initials),avatar=post.profileId?`<button class="feed-avatar fighter-photo" type="button" data-feed-profile="${escapeHtml(post.profileId)}" aria-label="View ${escapeHtml(post.author)} fighter bio">${avatarContent}</button>`:post.sponsorId?`<button class="feed-avatar sponsor-photo" type="button" data-sponsor-profile="${escapeHtml(post.sponsorId)}" aria-label="View ${escapeHtml(post.author)} sponsor profile">${avatarContent}</button>`:post.tone==='ceo'?`<button class="feed-avatar" type="button" data-ceo-profile aria-label="View Cage Grind CEO profile">${avatarContent}</button>`:post.tone==='media'?`<button class="feed-avatar reporter-photo" type="button" data-reporter-profile aria-label="View CageReporter profile">${avatarContent}</button>`:`<div class="feed-avatar">${avatarContent}</div>`,verified=post.verified?'<i class="feed-verified" aria-label="Verified official account" title="Verified official account">✓</i>':'',theme=post.themeAccent?` style="--fighter-accent:${escapeHtml(post.themeAccent)};${fighterPortraitStyle(post.handle)}"`:'';return `<article class="feed-post ${escapeHtml(post.tone||'media')}${feedPostMentionsPlayer(post)?' mentioned-post':''}"${theme}>${avatar}<div class="feed-post-copy"><div class="feed-post-head"><b>${escapeHtml(post.author)}</b>${verified}${feedAuthorLabel(post)}<time>${feedAge(post)}</time></div><p>${renderFeedText(post)}</p>${reactions}${challenge}</div></article>`}
  function openFeedChallenge(profileId,postId){const post=sharedSocialPosts.find(item=>String(item.id)===String(postId));const incoming=post?.kind==='callout'&&post.targetProfileId===state.socialProfileId;if(!post||post.profileId!==profileId||post.activity==='settled'||!canActOnFeedPost(post)||state.socialConsumedChallengePostIds.includes(String(post.id))){toast('CHALLENGE IS NO LONGER AVAILABLE','#ffcf78');renderSocial();return}const profile=sharedSocialProfiles.find(item=>item.id===profileId);if(!profile){toast('CHALLENGE IS NO LONGER AVAILABLE','#ffcf78');return}let opponent=state.roster.find(item=>item.network&&item.sourceProfileId===profile.id);if(!opponent){opponent=networkOpponentFromProfile(profile,Number(profile.level));if(opponent){state.roster.push(opponent);refreshOpponents()}}if(!opponent){toast('CHALLENGE MATCHUP IS UNAVAILABLE','#ffcf78');return}trackEvent('feed_challenge_viewed',{opponent_id:profile.id});openTaleOfTape(opponent,{fromFeed:true,feedChallengePostId:incoming?String(post.id):''})}
  function consumeFeedChallenge(postId,winnerHandle){const id=String(postId||''),winner=String(winnerHandle||'').slice(0,33);if(!/^shared-\d+$/.test(id)||state.socialConsumedChallengePostIds.includes(id)||!winner)return false;state.socialConsumedChallengePostIds=[...state.socialConsumedChallengePostIds,id].slice(-100);state.socialChallengeResults=Object.fromEntries([...Object.entries(state.socialChallengeResults).filter(([key])=>key!==id),[id,winner]].slice(-100));return true}
  function fighterBioSentence(profile){const city=fighterCities.find(item=>item.id===profile.city)?.name||String(profile.city||'UNKNOWN').toUpperCase(),style=fighterStyles.find(item=>item.id===normalizeMajorArchetype(profile.archetype))?.name||'FIGHTER',wins=Math.max(0,Number(profile.wins)||0),losses=Math.max(0,Number(profile.losses)||0);return `${profile.handle} is a Level ${Math.max(1,Number(profile.level)||1)} ${style.toLowerCase()} fighting out of ${city}, with a professional record of ${wins} win${wins===1?'':'s'} and ${losses} loss${losses===1?'':'es'}.`}
  function fighterInteractionDraft(kind,profile,offset=0){const definition=STRINGS.social.interactions[kind],messages=(kind==='respect'&&STRINGS.social.replies[fighterReplyPost?.activity||fighterReplyPost?.kind])||definition?.messages||[];if(!messages.length||!profile)return null;const order=messages.map((message,index)=>({message,index})),random=seededRandom(hashSeed(`fighter-post|${state.socialProfileId||state.name}|${profile.id}|${kind}|${todayKey()}|${5-sharedSocialInteractionsRemaining}`));for(let index=order.length-1;index>0;index--){const swap=Math.floor(random()*(index+1));[order[index],order[swap]]=[order[swap],order[index]]}const selected=order[Math.max(0,offset)%order.length];return {id:`${kind}-${selected.index}`,kind,text:copyText(selected.message,{name:state.name,handle:profile.handle,targetName:profile.handle})}}
  function renderFighterBioInteractions(profile){const container=$('#fighterBioInteractions');container.innerHTML=profile?.id===state.socialProfileId?'<div class="fighter-bio-limit">THIS IS YOUR PUBLIC FIGHTER PROFILE</div>':'<div class="fighter-bio-limit">USE THE FEED ACTIONS TO POST TO THIS FIGHTER</div>'}
  function renderCeoBioDetails(){$('#fighterBioInteractions').innerHTML='<div class="fighter-bio-limit ceo-bio-official">VERIFIED OFFICIAL ACCOUNT · MESSAGES CLOSED</div>'}
  function renderReporterBioDetails(){$('#fighterBioInteractions').innerHTML='<div class="fighter-bio-limit reporter-bio-official">VERIFIED OFFICIAL ACCOUNT · READ ONLY</div>'}
  function renderSponsorBioDetails(){const id=activeBioProfileId.replace('official-sponsor:',''),profile=sponsorFeedProfile(id),box=$('#fighterBioInteractions');box.replaceChildren();const label=document.createElement('div');label.className='fighter-bio-limit ceo-bio-official';label.textContent=profile?.pilot?'PILOT SPONSOR · BRAND PARTNERSHIP':'VERIFIED SPONSOR · READ ONLY';box.append(label);if(profile?.website){const link=document.createElement('a');link.className='pilot-sponsor-link';link.href=profile.website;link.target='_blank';link.rel='noopener noreferrer sponsored';link.textContent='VISIT '+profile.author.toUpperCase();link.setAttribute('aria-label','Visit '+profile.author+' website (opens in a new tab)');box.append(link)}}
  function openProfileBio({id,theme='',kicker,avatar,name,handle,bio,accent='',portrait='',details}){
    const modal=$('#fighterBioModal');activeBioProfileId=id;
    modal.classList.remove('ceo-profile','reporter-profile','sponsor-profile');if(theme)modal.classList.add(theme);
    if(accent)modal.style.setProperty('--fighter-accent',accent);else modal.style.removeProperty('--fighter-accent');
    for(const key of ['brightness','contrast','saturation','offset'])modal.style.removeProperty('--portrait-'+key);
    if(portrait)applyPortraitStyle(modal,portrait);
    $('#fighterBioKicker').textContent=kicker;
    $('#fighterBioAvatar').innerHTML=avatar?`<img src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}">`:'<span>CG</span>';
    $('#fighterBioHandle').textContent=handle;$('#fighterBioTitle').textContent=name;$('#fighterBioText').textContent=bio;
    details();modal.classList.add('open');modal.setAttribute('aria-hidden','false');sfx.tap();
  }
  function openCeoBio(){const profile=STRINGS.social.profiles.ceo;openProfileBio({id:'official-ceo',theme:'ceo-profile',kicker:'VERIFIED OFFICIAL ACCOUNT',avatar:profile.avatar,name:profile.author,handle:profile.handle,bio:profile.bio,details:renderCeoBioDetails})}
  function openReporterBio(){const profile=STRINGS.social.profiles.media;openProfileBio({id:'official-reporter',theme:'reporter-profile',kicker:'CAGE GRIND NEWSROOM · VERIFIED',avatar:profile.avatar,name:profile.author,handle:profile.handle,bio:profile.bio,details:renderReporterBioDetails})}
  function openSponsorBio(sponsorId){const profile=sponsorFeedProfile(sponsorId);if(!profile)return;openProfileBio({id:`official-sponsor:${profile.id}`,theme:'sponsor-profile',kicker:'CAGE GRIND SPONSOR · VERIFIED',avatar:profile.avatar,name:profile.author,handle:profile.handle,bio:profile.bio,details:renderSponsorBioDetails})}
  function openFighterBio(profile){if(!profile)return;openProfileBio({id:profile.id,kicker:`${profile.seeded?'CPU':'REAL'} CAGE GRIND FIGHTER · ${fighterCityCode(profile.city)}`,avatar:fighterAvatars.find(item=>item.id===profile.fighter_avatar)?.asset,name:profile.handle,handle:`@${profile.handle}`,bio:fighterBioSentence(profile),accent:fighterAccent(profile.city),portrait:profile.handle,details:()=>renderFighterBioInteractions(profile)})}
  function closeFighterBio(){activeBioProfileId='';$('#fighterBioModal').classList.remove('open','ceo-profile','reporter-profile','sponsor-profile');$('#fighterBioModal').setAttribute('aria-hidden','true')}
  function rankingProfiles(){
    const player={combat_stats:Object.fromEntries(['power','speed','chin','cardio'].map(key=>[key,effectiveStat(key)])),id:state.socialProfileId||'local-player',handle:state.name,city:state.fighterCity,archetype:state.fighterStyle,fighter_avatar:state.fighterAvatar,level:state.level,wins:state.wins,losses:state.losses,draws:state.draws||0,attributeTotal:Object.values(state.stats).reduce((sum,value)=>sum+Math.max(0,Number(value)||0),0),rankingHistory:state.rankingHistory};
    if(sharedSocialProfiles.length){let found=false;const profiles=sharedSocialProfiles.map(profile=>{const mine=profile.id===state.socialProfileId||String(profile.handle||'').toLowerCase()===String(state.name||'').toLowerCase();if(!mine)return profile;found=true;return {...profile,...player,id:profile.id||player.id}});return found?profiles:[player,...profiles]}
    return [player,...state.roster.filter(opponent=>opponent.network).map(opponent=>({id:opponent.sourceProfileId,handle:opponent.networkHandle,city:opponent.networkCity,archetype:opponent.archetype,fighter_avatar:opponent.fighterAvatar,combat_stats:LOGIC.validCombatStats(opponent),level:opponent.tier,wins:opponent.wins,losses:opponent.losses}))];
  }
  globalThis.cageFighterListDebug=id=>{const profile=currentFighterList().fighters.find(item=>item.id===id);return profile?{id:profile.id,level:profile.level,attributeTotal:profile.attributeTotal,winPercentage:profile.winPercentage,wins:profile.wins,headToHeadDifferential:profile.headToHeadDifferential,isChampion:profile.isChampion}:null};
  function currentFighterList(){const fighters=LOGIC.orderFighters(rankingProfiles(),sharedChampionship,1000,sharedHeadToHead),name=String(state.name||'').toLowerCase(),index=fighters.findIndex(profile=>profile.id===state.socialProfileId||String(profile.handle||'').toLowerCase()===name);return {fighters,profile:index>=0?fighters[index]:null,position:index>=0?index+1:0}}
  function feedFollowingTotal(){
    const socialHandles=new Set([...Object.values(STRINGS.social.profiles||{}).map(profile=>profile?.handle),...Object.values(STRINGS.social.usernames||{}).flat().map(handle=>`@${handle}`),...endorsementDefs.map(sponsor=>sponsorFeedProfile(sponsor.id)?.handle)].filter(Boolean).map(handle=>String(handle).toLowerCase())),ownId=state.socialProfileId||'local-player',ownHandle=String(state.name||'').toLowerCase(),rankedHandles=new Set(rankingProfiles().filter(profile=>profile&&profile.id!==ownId&&String(profile.handle||'').toLowerCase()!==ownHandle).map(profile=>String(profile.id||profile.handle||'').toLowerCase()).filter(Boolean)),knownRankedCount=Math.max(rankedHandles.size,Math.max(0,Math.floor(Number(state.socialFollowingCount)||0)-1));
    return socialHandles.size+knownRankedCount;
  }
  function renderSocial(){
    const accountReady=ensureSocialFeed(),sharedReady=sharedSocialStatus==='ready';
    const {timeline,mentions}=cageFeedTimeline(state.socialFeed||[],sharedReady);
    if(accountReady&&currentScreen==='feed'&&feedFilter==='mentions'){state.socialLastMentionSerial=Math.max(state.socialLastMentionSerial,...state.socialFeed.filter(feedPostMentionsPlayer).map(post=>Number(post.id)||0));state.socialLastRemoteMentionPostId=Math.max(state.socialLastRemoteMentionPostId,...sharedSocialPosts.filter(feedPostMentionsPlayer).map(post=>Number(String(post.id).replace('shared-',''))||0));saveState()}const unread=mentions.filter(post=>post.shared?Number(String(post.id).replace('shared-',''))>state.socialLastRemoteMentionPostId:Number(post.id)>state.socialLastMentionSerial).length,navBadge=$('#feedNavBadge');navBadge.hidden=unread<1;navBadge.textContent=unread>99?'99+':String(unread);navBadge.setAttribute('aria-label',`${unread} unread Cage Feed mention${unread===1?'':'s'}`);
    $('#feedFollowersCount').textContent=fmt(state.fans);$('#feedFollowingCount').textContent=fmt(feedFollowingTotal());
    const visiblePosts=feedFilter==='mentions'?mentions:timeline;
    $('#feedMentionCount').textContent=String(mentions.length);$('#feedPostAllowance').textContent=`${sharedSocialInteractionsRemaining} OF 5 POSTS LEFT`;$$('[data-feed-intent]').forEach(button=>button.disabled=!sharedReady||sharedSocialInteractionsRemaining<1);for(const filter of ['all','mentions']){const button=$(`#feedFilter${filter==='all'?'All':'Mentions'}`),active=feedFilter===filter;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))}$('#socialTimeline').innerHTML=visiblePosts.length?visiblePosts.map(renderFeedPost).join(''):`<div class="feed-preview-empty">${feedFilter==='mentions'?'No mentions yet.':'No posts yet.'}</div>`;
    if(desktop.active()&&['home','feed'].includes(currentScreen))desktop.social(timeline,CAGE_DESKTOP.directory({
      profiles:STRINGS.social.profiles,usernames:STRINGS.social.usernames,
      sponsors:endorsementDefs.map(s=>sponsorFeedProfile(s.id)?.handle),fighters:rankingProfiles(),
      ownId:state.socialProfileId||'local-player',ownName:state.name,activeCount:state.socialFollowingCount
    }));
    if(activeBioProfileId&&$('#fighterBioModal').classList.contains('open'))activeBioProfileId==='official-ceo'?renderCeoBioDetails():activeBioProfileId==='official-reporter'?renderReporterBioDetails():activeBioProfileId.startsWith('official-sponsor:')?renderSponsorBioDetails():renderFighterBioInteractions(sharedSocialProfiles.find(profile=>profile.id===activeBioProfileId));
  }
  function renderFighterPostResults(){const query=$('#fighterPostSearch').value.trim().replace(/^@/,'').toLowerCase(),ranked=LOGIC.orderFighters(sharedSocialProfiles,sharedChampionship,1000,sharedHeadToHead).map((profile,index)=>Object.assign(profile,{worldRank:index+1})),profiles=ranked.filter(profile=>profile.id!==state.socialProfileId&&(!query||String(profile.handle||'').toLowerCase().includes(query))).slice(0,60);$('#fighterPostResults').innerHTML=profiles.length?profiles.map(profile=>{const avatar=fighterAvatars.find(item=>item.id===profile.fighter_avatar);return `<button class="fighter-post-result" type="button" data-fighter-post-target="${escapeHtml(profile.id)}">${avatar?`<img src="${escapeHtml(avatar.asset)}" alt="">`:'<span class="fighter-post-result-avatar">CG</span>'}<span><b>@${escapeHtml(profile.handle)}</b><small>${profile.seeded?'CPU · ':''}LEVEL ${profile.level} · ${profile.attributeTotal} ATTR · ${fighterCityCode(profile.city)} · ${profile.wins}-${profile.losses}</small></span><em>SELECT</em></button>`}).join(''):'<div class="fighter-post-empty">NO FIGHTERS MATCH THAT SEARCH</div>'}
  function currentFighterPostDraft(){return fighterInteractionDraft(fighterPostIntent,fighterPostTarget,fighterPostDraftOffset)}
  function renderFighterPostPreview(){const choice=currentFighterPostDraft();if(!fighterPostTarget||!choice)return;$('#fighterPostSearchStep').hidden=true;$('#fighterPostPreviewStep').hidden=false;$('#fighterPostTitle').textContent=STRINGS.social.interactions[fighterPostIntent]?.label||'FIGHTER POST';$('#fighterPostTarget').innerHTML=`<b>@${escapeHtml(fighterPostTarget.handle)}</b><span>${fighterPostTarget.seeded?'CPU · ':''}LEVEL ${Math.max(1,Number(fighterPostTarget.level)||1)} · ${fighterCityCode(fighterPostTarget.city)}</span>`;$('#fighterPostDraft').textContent=choice.text;$('#fighterPostSend').disabled=fighterInteractionPending;$('#fighterPostRedraft').disabled=fighterInteractionPending}
  function openFighterPostComposer(kind,recipient=null,reply=null){if(kind!=='callout'&&!(kind==='respect'&&recipient))return;if(sharedSocialStatus!=='ready'){toast('GLOBAL FEED CONNECTION REQUIRED','#ffcf78');return}if(sharedSocialInteractionsRemaining<1){toast('DAILY FIGHTER POST LIMIT REACHED','#ffcf78');return}if(!STRINGS.social.interactions[kind])return;fighterPostIntent=kind;fighterReplyPost=reply;fighterPostTarget=recipient;fighterPostDraftOffset=0;$('#fighterPostTitle').textContent=STRINGS.social.interactions[kind].label;$('#fighterPostKicker').textContent=`CAGE FEED · ${sharedSocialInteractionsRemaining} OF 5 POSTS LEFT`;$('#fighterPostSearchStep').hidden=false;$('#fighterPostPreviewStep').hidden=true;$('#fighterPostDescription').textContent=recipient?'Preview your public reply. Sending uses one of your daily posts.':'Search the ranked roster, then preview your post before it goes live.';$('#fighterPostSearch').value='';if(recipient)renderFighterPostPreview();else renderFighterPostResults();$('#fighterPostModal').classList.add('open');$('#fighterPostModal').setAttribute('aria-hidden','false');sfx.tap();requestAnimationFrame(()=>$(recipient?'#fighterPostRedraft':'#fighterPostSearch').focus())}
  function closeFighterPostComposer(){if(fighterInteractionPending)return;fighterPostIntent='';fighterReplyPost=null;fighterPostTarget=null;$('#fighterPostModal').classList.remove('open');$('#fighterPostModal').setAttribute('aria-hidden','true')}
  function cancelFighterPostComposer(){if(fighterInteractionPending)return;if(fighterPostIntent==='respect')fighterPostTarget=null;if(!fighterPostTarget){closeFighterPostComposer();return}fighterPostTarget=null;$('#fighterPostSearchStep').hidden=false;$('#fighterPostPreviewStep').hidden=true;$('#fighterPostTitle').textContent=STRINGS.social.interactions[fighterPostIntent]?.label||'CHOOSE A FIGHTER';requestAnimationFrame(()=>$('#fighterPostSearch').focus());sfx.tap()}
  async function handleFighterInteraction(choice,target){
    if(fighterInteractionPending||!choice||!target?.id||target.id===state.socialProfileId)return;if(sharedSocialInteractionsRemaining<1){toast('DAILY FIGHTER POST LIMIT REACHED','#ffcf78');return}fighterInteractionPending=true;renderFighterPostPreview();
    try{await SHARED_FEED.publishPost({kind:choice.kind,body:choice.text,targetProfileId:target.id});sharedSocialInteractionsRemaining=Math.max(0,sharedSocialInteractionsRemaining-1);const reward=LOGIC.socialInteractionReward(hashSeed(`${choice.id}|${target.id}|${state.socialCycle}|${sharedSocialInteractionsRemaining}`),state.aura),followersGained=changeFollowers(reward.followers),auraBefore=state.aura;state.aura=clamp(state.aura+reward.aura,0,100);const auraGained=state.aura-auraBefore;trackEvent('social_post',{post_type:'fighter_interaction',interaction_kind:choice.kind,posts_remaining:sharedSocialInteractionsRemaining,followers_gained:followersGained,aura_gained:auraGained});saveState();fighterInteractionPending=false;closeFighterPostComposer();await connectSharedSocial(true);updateUI();toast(`POST SENT · +${followersGained} FOLLOWERS · +${auraGained} AURA · ${sharedSocialInteractionsRemaining}/5 LEFT`,'#6ed7ff');sfx.win();requestAnimationFrame(()=>$('#socialTimeline').scrollTo({top:0,behavior:'smooth'}))}
    catch(error){try{sharedSocialInteractionsRemaining=await SHARED_FEED.loadInteractionAllowance()}catch{/* keep the last known allowance */}toast(String(error?.message||'FIGHTER POST FAILED').toUpperCase(),'#ff766d')}
    finally{fighterInteractionPending=false;if($('#fighterPostModal').classList.contains('open'))renderFighterPostPreview()}
  }

  function historyLayer(layer='screen'){return {[HISTORY_KEY]:true,screen:currentScreen,layer}}
  function writeHistory(layer='screen',mode='push'){
    const entry=historyLayer(layer);if(mode==='replace')history.replaceState(entry,'');else if(mode==='push')history.pushState(entry,'');
  }
  function navTo(screen){
    stopHomeMusicPreview();
    const historyMode=arguments[1]||'push';
    if(!state.nameLocked||!(state.fighterStyle&&state.fighterCity&&state.fighterAvatar&&validFighterAllocation(state.fighterBaseStats)))screen='home';
    if(screen==='feed'&&!ensureSocialFeed())createSocialAccount();
    if(screen==='gym'&&currentScreen!=='gym'&&!sparringSession){sparringSnapshot=null;sparPlanReady=false;selectTraining('improve')}
    if(screen==='fight'&&currentScreen!=='fight'){clearRosterFilters();resetFightListPending=true}
    const changed=currentScreen!==screen;if(changed&&screen==='fight')visibleFightRankingCount=FIGHT_RANKING_BATCH_SIZE;currentScreen=screen;$$('.screen').forEach(s=>s.classList.toggle('active',s.dataset.screen===screen));$$('.navbtn').forEach(b=>b.classList.toggle('active',b.dataset.nav===screen));if(changed)trackEvent('game_screen_view',{screen_name:screen});
    if(changed&&historyMode!=='none')writeHistory('screen',historyMode);
    dailyNews.visit(screen==='home');
    if(screen==='feed')connectSharedSocial(true);else{clearTimeout(sharedSocialRefreshTimer);sharedSocialRefreshTimer=null}
    sfx.tap();updateUI();if((screen==='fight'||screen==='gym')&&state.nameLocked)queueMicrotask(()=>connectSharedSocial(true));const appScroll=$('.app-scroll');if(appScroll)appScroll.scrollTop=0;if(screen==='feed')$('#socialTimeline').scrollTop=0;
  }

  function initStickyDashboard(){
    const root=$('.app-scroll'),sentinel=$('.resource-hud-sentinel'),dashboard=$('.resource-hud');if(!root||!sentinel||!dashboard||!('IntersectionObserver' in window))return;
    const observer=new IntersectionObserver(entries=>{const entry=entries[0];dashboard.classList.toggle('is-stuck',!entry.isIntersecting&&root.scrollTop>0)},{root,threshold:0});observer.observe(sentinel);
  }

  function fightExitGuarded(){return !!(fight&&combatLocked&&!fight.ended&&state.pendingFight)}
  function openForfeitFightDialog(){const modal=$('#forfeitFightModal');modal.classList.add('open');modal.setAttribute('aria-hidden','false');$('#keepFightingBtn').focus()}
  function closeForfeitFightDialog(){const modal=$('#forfeitFightModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
  function handleHistoryNavigation(event){
    if(fightBooking){writeHistory('preview','push');return}
    if(fightExitGuarded()){writeHistory('fight','push');openForfeitFightDialog();return}
    if(fight?.ended&&combatLocked){writeHistory('result','push');toast('FINISH THE FIGHT RESULT TO CONTINUE','#ffcf78');return}
    if(fight&&!combatLocked&&$('#opponentProfileModal').classList.contains('open'))closeFightPreview(true);
    const destination=event.state?.[HISTORY_KEY]?event.state.screen:null;if(destination)navTo(destination,'none');
  }
  function handleFightBeforeUnload(event){if(!fightExitGuarded())return;saveState();event.preventDefault();event.returnValue=''}

  function collectibleBackHtml(item,rarity,number,shopUrl){
    const sponsored=item.sponsored===true,name=escapeHtml(item.name);
    const qr=sponsored&&item.qrAsset?`<div class="collectible-qr">
      <img src="${escapeHtml(item.qrAsset)}" alt="${name} QR code"><small>SCAN OR SAVE</small>
      ${item.promoCode?`<b>CODE · ${escapeHtml(item.promoCode)}</b>`:''}
      ${item.campaignEnds?`<span>ENDS ${escapeHtml(item.campaignEnds)}</span>`:''}
    </div>`:'';
    const offer=shopUrl?`<a data-gear-shop href="${escapeHtml(shopUrl)}" target="_blank" rel="sponsored nofollow noopener noreferrer" aria-label="Shop ${name} in a new tab">SHOP NOW ↗</a>`:'';
    const disclosure=sponsored&&item.sponsorDisclosure?`<small>${escapeHtml(item.sponsorDisclosure)}</small>`:'';
    const details=`<p>${escapeHtml(item.desc)}</p>
      ${sponsored&&item.sponsorDescription?`<p>${escapeHtml(item.sponsorDescription)}</p>`:''}
      ${qr}
      <small>${rarity} · LVL ${item.minLevel||1}</small>
      <small>CAGE GRIND · ${number}</small>`;
    return `<div class="collectible-side collectible-back" aria-hidden="true" inert>
      <div class="collectible-back-copy" tabindex="0" role="group" aria-label="${name} details">
        <span class="rarity-tag">${sponsored?'SPONSORED':escapeHtml(item.category)}</span>
        <h3>${name}</h3>
        ${sponsored?`<details><summary>${qr?'Info &amp; QR':'Product info'}</summary>${details}</details>`:details}
      </div>
      ${offer||disclosure?`<div class="gear-footer">${disclosure}${offer}</div>`:''}
      <button class="collectible-flip-hint" type="button" aria-label="Show front of ${name}">↶ BACK TO CARD</button>
    </div>`;
  }
  function collectibleCardHtml(item,{dropStatus='',loadoutCard=false}={}){
    const equipped=(item.category==='Fight Gear'?state.equippedGear:state.equippedPerks).includes(item.id),rarity=item.rarity||'COMMON',rarityClass=rarity.toLowerCase(),levelLocked=state.level<(item.minLevel||1);
    const number=String(gearItems.indexOf(item)+1).padStart(2,'0')+'/'+gearItems.length;
    const perk=globalThis.CAGE_CAREER_FEEDBACK.perkLabel(item).replace(' RECOVERY','').replace(' SEC','s');
    const fresh=!dropStatus&&state.unseenGear.includes(item.id);
    const action=dropStatus?`<div class="gear-status">${escapeHtml(dropStatus)}</div>`:loadoutCard&&equipped?`<button class="equip-btn unequip-btn" type="button" data-equip="${item.id}" aria-label="Unequip ${escapeHtml(item.name)}">UNEQUIP</button>`:levelLocked?`<button class="equip-btn" type="button" disabled>LOCKED · LVL ${item.minLevel}</button>`:`<button class="equip-btn" type="button" data-equip="${item.id}" aria-label="Equip ${escapeHtml(item.name)}">EQUIP</button>`;
    const lockIcon=levelLocked?'<span class="gear-level-lock" aria-hidden="true"><i class="slot-lock"></i></span>':'';
    const shopUrl=item.sponsored===true&&globalThis.CAGE_PILOT_SPONSOR.website(item.shopUrl);
    const equippedMark=loadoutCard&&equipped?'<span class="gear-equipped-full-check" aria-label="Equipped">✓</span>':`<small>${shopUrl?'OFFER ↻':number}</small>`;
    const name=escapeHtml(item.name);
    return `<div class="gear collectible-card owned rarity-card-${rarityClass} ${fresh?'new-gear-spotlight':''} ${levelLocked?'level-locked':''} ${dropStatus?'drop-claim-card':''} ${loadoutCard&&equipped?'equipped-full':''}" data-collectible-flip data-collectible-id="${item.id}" role="group" aria-label="${name} collectible">
      <div class="collectible-flip">
        <div class="collectible-side collectible-front" aria-hidden="false">
          ${lockIcon}<div class="gear-top"><span class="rarity-tag">${rarity}</span>${equippedMark}</div>
          ${fresh&&!levelLocked&&!loadoutCard&&!shopUrl?'<span class="new-gear-label">NEW</span>':''}
          <div class="gear-hero">
            <span class="gear-flair"></span><span class="equip-burst"></span>
            <div class="gear-icon">${gameIcon(item.iconName||item.id,item.icon,item.assetExt)}</div>
          </div>
          <div class="gear-copy">
            <h3><button type="button" aria-label="Flip ${name} for details${item.sponsored?' and sponsor offer':''}">${name}</button></h3>
            <span class="level-tag">${escapeHtml(perk)}</span>
          </div>
          <div class="gear-footer">${action}</div>
        </div>
        ${collectibleBackHtml(item,rarity,number,shopUrl)}
      </div>
    </div>`;
  }
  function undiscoveredCardHtml(category,rarity,index){return `<div class="gear collectible-card gear-undiscovered-card rarity-undiscovered-${rarity.toLowerCase()}" role="img" aria-label="Undiscovered ${rarity.toLowerCase()} ${escapeHtml(category)} collectible ${index+1}"><span class="undiscovered-card-mark" aria-hidden="true">?</span><b>UNDISCOVERED</b><small>FIND IN A DROP</small></div>`}
  function loadoutEmptyCardHtml(category,index,hasAvailable){return `<button class="gear collectible-card gear-loadout-empty-card" type="button"${hasAvailable?` data-loadout-category="${LOADOUT_FILTER_BY_CATEGORY[category]}"`:' disabled'} aria-label="Empty ${escapeHtml(category)} loadout slot ${index+1}${hasAvailable?'. Choose an item.':''}"><span class="undiscovered-card-mark" aria-hidden="true">${hasAvailable?'+':'—'}</span><b>${hasAvailable?'CHOOSE ITEM':'EMPTY SLOT '+(index+1)}</b></button>`}
  function collectionBlockHtml(category,availableItems,undiscoveredItems){
    const rarities=['COMMON','RARE','EPIC','LEGENDARY'],groups=rarities.map(rarity=>{const available=availableItems.filter(item=>(item.rarity||'COMMON')===rarity),hidden=undiscoveredItems.filter(item=>(item.rarity||'COMMON')===rarity),count=available.length+hidden.length;if(!count)return '';return `<section class="gear-rarity-group rarity-undiscovered-${rarity.toLowerCase()}" aria-label="${rarity.toLowerCase()} ${escapeHtml(category)} collection"><div class="gear-rarity-head"><b>${rarity}</b><span>${available.length} AVAILABLE · ${hidden.length} UNDISCOVERED</span></div><div class="gear-grid gear-collection-grid">${available.map(item=>collectibleCardHtml(item)).join('')}${hidden.map((item,index)=>undiscoveredCardHtml(category,rarity,index)).join('')}</div></section>`}).join('');
    return `<div class="page-subhead-section gear-collection-block"><div class="page-subhead gear-subhead gear-collection-subhead"><span><b>AVAILABLE + UNDISCOVERED</b><small>${availableItems.length} READY · ${undiscoveredItems.length} HIDDEN</small></span></div>${groups}</div>`;
  }
  function combatLoadoutEffects(items){
    return ['power','speed','chin','cardio'].map(stat=>{
      const bonus=items.filter(item=>item.stat===stat).reduce((sum,item)=>sum+(Number(item.bonus)||0),0);
      return bonus>0?`+${bonus} ${stat.toUpperCase()}`:'';
    }).filter(Boolean);
  }
  function renderGear(){
    const owned=gearItems.filter(g=>gearCount(g.id)>0);
    const subtitles={'Fight Gear':'Attribute bonuses','Bling':'Aura bonuses','Lifestyle':'Health recovery','Property & Rides':'Energy recovery'};
    $$('#gearFilterTabs [data-gear-filter]').forEach(button=>{const selected=button.dataset.gearFilter===gearFilter;button.setAttribute('aria-selected',String(selected));button.tabIndex=selected?0:-1});
    const loadoutLimit=LOGIC.loadoutCategoryLimit();
    const categoryByFilter={combat:'Fight Gear',bling:'Bling',property:'Property & Rides',lifestyle:'Lifestyle'},visibleOrder=[categoryByFilter[gearFilter]||'Fight Gear'],sections=visibleOrder.map(cat=>{const categoryItems=gearItems.filter(g=>g.category===cat),items=owned.filter(g=>g.category===cat),undiscoveredItems=categoryItems.filter(g=>gearCount(g.id)<1);const categoryTotal=categoryItems.length,collectionStatus=`${items.length} / ${categoryTotal} COLLECTIBLES`,fightGear=cat==='Fight Gear',activeItems=equippedForCategory(cat).map(id=>items.find(item=>item.id===id)).filter(Boolean),loadoutStatus=`${activeItems.length}/${loadoutLimit} EQUIPPED`,status=`<span>${collectionStatus}</span><small>${loadoutStatus}</small>`,availableItems=items.filter(item=>!activeItems.includes(item)),auraBonus=activeItems.reduce((sum,item)=>sum+(Number(item.auraBonus)||0),0),healthBonus=activeItems.reduce((sum,item)=>sum+(Number(item.healthRecoverySpeed)||0),0),energyBonus=activeItems.reduce((sum,item)=>sum+(Number(item.energyRecoverySpeed)||0),0),activeEffects=[...combatLoadoutEffects(activeItems),auraBonus?`+${auraBonus} EFFECTIVE AURA`:'',healthBonus?`HEALTH EVERY ${Math.round((HEALTH_RECOVERY_INTERVAL-healthBonus)/1000)} SEC`:'',energyBonus?`ENERGY EVERY ${((ENERGY_RECOVERY_INTERVAL-energyBonus)/1000).toFixed(1)} SEC`:''].filter(Boolean),activeEffect=activeEffects.length?`ACTIVE · ${activeEffects.join(' · ')}`:'',hasAvailable=availableItems.some(item=>state.level>=(item.minLevel||1)),loadoutCards=Array.from({length:loadoutLimit},(_,index)=>activeItems[index]?collectibleCardHtml(activeItems[index],{loadoutCard:true}):loadoutEmptyCardHtml(cat,index,hasAvailable)).join(''),loadoutBlock=`<div class="page-subhead-section gear-loadout-shop-block"><div class="page-subhead gear-subhead"><div class="gear-loadout-heading"><b>YOUR LOADOUT</b>${activeEffect?`<small>${activeEffect}</small>`:''}</div><span>${activeItems.length}/${loadoutLimit}</span></div><div class="gear-grid gear-loadout-shop-grid">${loadoutCards}</div></div>`;return `<section class="shop-section" id="gear-panel-${gearFilter}" role="tabpanel" aria-labelledby="gear-tab-${gearFilter}">${loadoutBlock}${collectionBlockHtml(cat,availableItems,undiscoveredItems)}</section>`}).join('');
    const shop=$('#gearShop');shop.innerHTML=sections;const headerCat=visibleOrder[0];if(headerCat){$('#gearCategoryTitle').textContent=headerCat;$('#gearCategorySubtitle').textContent=subtitles[headerCat]||'';const headerOwned=owned.filter(g=>g.category===headerCat);$('#gearCategoryStatus').innerHTML=`<span>${headerOwned.length} / ${gearItems.filter(g=>g.category===headerCat).length} COLLECTIBLES</span><small>${equippedForCategory(headerCat).length}/${loadoutLimit} EQUIPPED</small>`}
  }
  function setGearFilter(filter){if(!['combat','bling','property','lifestyle'].includes(filter)||gearFilter===filter)return;gearFilter=filter;try{sessionStorage.setItem(GEAR_FILTER_KEY,filter)}catch{/* session-only fallback remains in memory */}renderGear();sfx.tap()}
  function moveGearFilter(key){const filters=['combat','bling','property','lifestyle'],current=Math.max(0,filters.indexOf(gearFilter)),next=key==='Home'?0:key==='End'?filters.length-1:(current+(key==='ArrowLeft'?-1:1)+filters.length)%filters.length;setGearFilter(filters[next]);requestAnimationFrame(()=>$(`[data-gear-filter="${filters[next]}"]`)?.focus())}
  function toggleCollectibleCard(card){
    const flipped=card.classList.toggle('flipped');
    const front=card.querySelector('.collectible-front'),back=card.querySelector('.collectible-back');
    const restoreFocus=card.contains(document.activeElement);
    front.inert=flipped;
    back.inert=!flipped;
    front.setAttribute('aria-hidden',String(flipped));
    back.setAttribute('aria-hidden',String(!flipped));
    const copy=back.querySelector('.collectible-back-copy');
    if(flipped){
      const details=copy.querySelector('details');
      if(details)details.open=false;
      copy.scrollTop=0;
    }
    if(restoreFocus)(flipped?copy:front.querySelector('.gear-copy button')).focus({preventScroll:true});
    const item=gearItems.find(entry=>entry.id===card.dataset.collectibleId);
    if(flipped&&item){
      if(state.unseenGear.includes(item.id)){
        state.unseenGear=state.unseenGear.filter(id=>id!==item.id);
        for(const el of $$('[data-collectible-id]')){
          if(el.dataset.collectibleId!==item.id)continue;
          el.classList.remove('new-gear-spotlight');
          el.querySelector('.new-gear-label')?.remove();
        }
        saveState();
      }
      trackEvent('collectible_details_viewed',{gear_id:item.id,sponsored:item.sponsored===true,has_qr:!!item.qrAsset});
    }
    sfx.tap();
  }
  function handleCollectibleClick(target){
    const card=target.closest('[data-collectible-flip]');
    if(!card||target.closest('[data-equip],details'))return false;
    if(target.closest('[data-gear-shop]')){
      trackEvent('collectible_shop_clicked',{gear_id:card.dataset.collectibleId,sponsored:true,placement:card.classList.contains('drop-claim-card')?'drop':'gear'});
    }else{
      toggleCollectibleCard(card);
    }
    return true;
  }
  function openLoadoutFullDialog(trigger,category){const modal=$('#loadoutFullModal'),limit=LOGIC.loadoutCategoryLimit();loadoutDialogReturnFocus=trigger&&typeof trigger.focus==='function'?trigger:null;$('#loadoutFullKicker').textContent=`${category.toUpperCase()} · ${limit}/${limit} SLOTS`;$('#loadoutFullDescription').textContent=`Unequip one ${category} item before equipping another. Each category has two active slots.`;modal.classList.add('open');modal.setAttribute('aria-hidden','false');sfx.lose();requestAnimationFrame(()=>$('#loadoutFullOk').focus())}
  function closeLoadoutFullDialog(){const modal=$('#loadoutFullModal');if(!modal.classList.contains('open'))return;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');sfx.tap();const returnFocus=loadoutDialogReturnFocus;loadoutDialogReturnFocus=null;if(returnFocus&&returnFocus.isConnected)requestAnimationFrame(()=>returnFocus.focus())}
  function toggleEquip(id,trigger){const g=gearItems.find(x=>x.id===id);if(!g||!state.gear.includes(id))return;const perk=g.category!=='Fight Gear',loadout=perk?state.equippedPerks:state.equippedGear,categoryLoadout=equippedForCategory(g.category),eventName=perk?'perk':'gear',at=loadout.indexOf(id);if(at>=0){loadout.splice(at,1);trackEvent(`${eventName}_unequipped`,{gear_id:id,gear_rarity:g.rarity.toLowerCase()});sfx.tap();updateUI();return}if(categoryLoadout.length>=LOGIC.loadoutCategoryLimit()){openLoadoutFullDialog(trigger,g.category);return}loadout.push(id);trackEvent(`${eventName}_equipped`,{gear_id:id,gear_rarity:g.rarity.toLowerCase()});initAudio();sfx.crit();const card=trigger&&trigger.closest('.gear');if(card){card.classList.add('equip-bursting');trigger.textContent='EQUIPPED!';trigger.disabled=true;saveState();setTimeout(updateUI,680)}else updateUI()}
  function opponentHasHistory(o){return (Number(o?.meetings)||0)>0||(Number(o?.winsVsPlayer)||0)>0||(Number(o?.lossesToPlayer)||0)>0}
  function fightRewardRanks(){return {playerRank:0,opponentRank:0}}
  function fightRewardTier(opponent){const ranks=fightRewardRanks(opponent),level=LOGIC.rewardMatchup({playerLevel:state.level,opponentLevel:opponent.min||opponent.tier,...ranks}).xpLevel;return LOGIC.opponentXpTier(opponentWinsToday(opponent),level,state.level)}
  function highestRosterLevel(){
    return rankingProfiles().reduce((highest,profile)=>profile&&!profile.retired_at&&profile.active!==false?Math.max(highest,Math.floor(Number(profile.level)||1)):highest,Math.max(1,state.level));
  }
  function attributeRewardContext(opponent,tierHighestLevel=highestRosterLevel()){return {tierHighestLevel:Math.max(tierHighestLevel,opponent.network?Number(opponent.tier)||1:1),circuit:!opponent.network,playerLevel:state.level,opponentLevel:opponent.tier||opponent.min}}
  function fightWinRewardPreview(opponent,attributeContext=attributeRewardContext(opponent)){
    const ranks=fightRewardRanks(opponent);
    const points=LOGIC.victoryAttributePointReward(attributeContext.playerLevel,attributeContext.opponentLevel,{...attributeContext,opponentWinsToday:opponentWinsToday(opponent)}),playerRating=state.stats.power+state.stats.speed+state.stats.chin+state.stats.cardio,opponentRating=opponent.power+opponent.speed+opponent.chin+opponent.cardio,upset=opponentRating>=playerRating+4,titleWon=opponent.globalChampionship&&!opponent.championDefense,winsToday=opponentWinsToday(opponent),xpTier=fightRewardTier(opponent);
    const result=LOGIC.fightXp({...ranks,playerLevel:state.level,opponentLevel:opponent.tier,won:true,upset,ranked:!!opponent.network&&!opponent.globalChampionship,championship:!!opponent.globalChampionship,titleWon,rival:false,opponentWinsToday:winsToday});
    const backlash=xpTier.tier==='lower_level'&&!LOGIC.sameFighterTier(attributeContext),lowerAura=Math.abs(LOGIC.auraFightChange({...ranks,won:true,...attributeContext})),xpNote=backlash?`-${fightRule('experienceRewards.lowerLevelOpponentFollowerLossPercent',5)}% FOLLOWERS · -${lowerAura} AURA`:xpTier.tier==='lower_level'?'LOWER LEVEL · NO XP':xpTier.tier==='exhausted'?'XP USED TODAY':xpTier.tier==='repeat'?'RUNBACK · 50% XP':'';
    return {points,xp:result.xp,xpNote,xpPenalty:backlash};
  }
  function renderFightLadderRow(opponent,fightsLeft,levelPosition=0,tierHighestLevel){
    const attributeContext=attributeRewardContext(opponent,tierHighestLevel),sameLevel=opponent.network?LOGIC.fighterCompetitiveTier(opponent.tier,attributeContext.tierHighestLevel)===LOGIC.fighterCompetitiveTier(state.level,attributeContext.tierHighestLevel):Number(opponent.tier)===Number(state.level),reward=fightWinRewardPreview(opponent,attributeContext),fights=Math.max(0,Number(opponent.wins)||0)+Math.max(0,Number(opponent.losses)||0)+Math.max(0,Number(opponent.draws)||0),winPercentage=fights?Math.round((Number(opponent.wins)||0)/fights*100):0,titleLocked=opponent.globalChampionship&&opponent.titleCooldown,dailyLocked=fightsLeft<1,rematchRemaining=opponentRematchRemaining(opponent),statsPending=combatStatsPending(opponent),locked=titleLocked||dailyLocked||statsPending||rematchRemaining>0,champion=opponent.isChampion===true,portrait=silhouetteForOpponent(opponent),levelBadge=opponent.network?(levelPosition?`${opponent.tier}.${levelPosition}`:`L${opponent.tier}`):'N/A',attributeTotal=opponent.attributeTotal??LOGIC.fighterAttributeTotal({combat_stats:opponent}),titleLabel=champion?'WORLD CHAMPION':opponent.championDefense?'TITLE DEFENSE':opponent.rookieShowcase?'OPENING FIGHT':opponent.firstContract?'FIRST CONTRACT':opponent.circuitFallback?(opponent.winsVsPlayer>0?'CAGE CIRCUIT REMATCH':'FRESH CAGE CIRCUIT'):'CAGE FIGHTER',country=!opponent.network?opponentCountry(opponent.country):null,countryBadge=country?opponentCountryBadge(opponent.country):'',lockCopy=rematchRemaining>0?`REMATCH IN ${rematchTimeLabel(rematchRemaining)}`:statsPending?'AWAITING STATS SYNC':dailyLocked?'DAILY LIMIT':titleLocked?(opponent.championDefense?'DEFENSE USED':'ATTEMPT USED'):'';
    return `<button class="fight-ranking-row${sameLevel?' same-level':''}${champion?' champion':''}${opponent.championDefense?' title-defense':''}${opponent.circuitFallback||opponent.rookieShowcase||opponent.firstContract?' circuit':''}${locked?' locked':''}" type="button" data-fight-key="${escapeHtml(opponent.key)}" aria-label="${escapeHtml(opponent.name)}, ${opponent.network?`${attributeTotal} total attributes`:`fighting out of ${country.name}`}, level ${opponent.tier}${levelPosition?`, position ${levelPosition} in this level`:""}, record ${opponent.wins}-${opponent.losses}, ${winPercentage}% win rate, ${reward.xp} XP and ${reward.points} Attribute Points for a win${reward.xpNote?`, ${reward.xpNote.toLowerCase()}`:''}${locked?`, ${lockCopy.toLowerCase()}`:''}. Open fighter profile."><strong class="fight-rank-position${levelPosition?' level-position':''}">${levelBadge}</strong><span class="fight-rank-avatar"><img src="${escapeHtml(portrait)}" alt="" loading="lazy">${countryBadge}</span><span class="fight-rank-identity"><b>${escapeHtml(opponent.networkHandle?`@${opponent.networkHandle}`:opponent.name)}</b><small><span class="${opponent.championDefense||opponent.winsVsPlayer>0&&opponent.circuitFallback?'match-alert':'match-label'}">${titleLabel}</span>${opponent.rivalRecord?'<span class="rival-record">H2H '+escapeHtml(opponent.rivalRecord)+'</span>':''}${sameLevel?`<span class="same-level-badge">${opponent.network?'YOUR TIER':'YOUR LEVEL'}</span>`:''}</small><em>PRO ${opponent.wins}-${opponent.losses} · LVL ${opponent.tier}${opponent.network?` · ${attributeTotal} ATTR`:""}</em></span><span class="fight-rank-record"><small>RECORD</small><b>${opponent.wins}-${opponent.losses}</b></span><span class="fight-rank-level"><small>ATTR</small><b>${attributeTotal}</b></span><span class="fight-rank-win"><small>WIN %</small><b>${winPercentage}%</b></span><span class="fight-rank-rewards"><b${reward.xp===0?' class="zero"':''}>+${reward.xp} XP</b><em${reward.points===0?' class="zero"':''}>+${reward.points} ATTR PT${reward.points===1?'':'S'}</em>${lockCopy?`<small${rematchRemaining>0?` data-rematch-until="${Date.now()+rematchRemaining}"`:""}>${lockCopy}</small>`:reward.xpNote?`<small class="xp-note${reward.xpPenalty?' penalty':''}">${reward.xpNote}</small>`:''}</span></button>`;
  }
  function renderPlayerRankingRow(profile,position){
    if(!profile||!position)return '';const fights=Math.max(0,Number(profile.wins)||0)+Math.max(0,Number(profile.losses)||0)+Math.max(0,Number(profile.draws)||0),winPercentage=fights?Math.round((Number(profile.wins)||0)/fights*100):0,avatar=fighterAvatars.find(item=>item.id===profile.fighter_avatar)?.asset||currentAvatar()?.asset||fighterSilhouettes[0],champion=profile.isChampion===true;
    return `<button class="fight-ranking-row player${champion?' champion':''}" type="button" data-own-fighter-profile aria-label="Your fighter, ${profile.attributeTotal} total attributes, level ${profile.level}${profile.levelPosition?`, position ${profile.levelPosition} in this level`:""}, record ${profile.wins}-${profile.losses}, ${winPercentage}% win rate"><strong class="fight-rank-position${profile.levelPosition?' level-position':''}">${profile.levelPosition?`${profile.level}.${profile.levelPosition}`:`L${profile.level}`}</strong><span class="fight-rank-avatar"><img src="${escapeHtml(avatar)}" alt="" loading="lazy"></span><span class="fight-rank-identity"><b>@${escapeHtml(profile.handle)}</b><small><span>${champion?'WORLD CHAMPION · ':''}YOUR FIGHTER</span></small><em>PRO ${profile.wins}-${profile.losses} · LVL ${profile.level} · ${profile.attributeTotal} ATTR</em></span><span class="fight-rank-record"><small>RECORD</small><b>${profile.wins}-${profile.losses}</b></span><span class="fight-rank-level"><small>ATTR</small><b>${profile.attributeTotal}</b></span><span class="fight-rank-win"><small>WIN %</small><b>${winPercentage}%</b></span><span class="fight-rank-rewards"><b>YOUR FIGHTER</b><em>VIEW PROFILE</em></span></button>`;
  }
  function renderFirstWinNextFight(){
    if(state.debut){debutMatchups();return}
    const panel=$('#firstWinNextFight'),opponent=LOGIC.firstWinCircuitOpponent(state,opponents.filter(opponentAvailable));
    panel.hidden=!opponent;if(!opponent)return;
    $('#firstWinNextName').textContent=opponent.name;
    $('#firstWinNextDetail').textContent=`LEVEL ${opponent.tier} · CAGE CIRCUIT · A real fight. Make your plan count.`;
    const button=$('#firstWinNextButton');button.dataset.fightKey=opponent.key;button.disabled=false;
  }
  function renderOpponents(){
    refreshOpponents();
    renderFirstWinNextFight();
    const query=($('#rosterSearch').value||'').trim().replace(/^@/,'').toLowerCase();
    const scope=$('#rosterScope').value||'all',filtering=!!query||scope!=='all';
    const fightsLeft=sessionsLeft('fight',DAILY_FIGHT_LIMIT),ranking=currentFighterList(),tierHighestLevel=highestRosterLevel(),tierBands=LOGIC.fighterTierBands(tierHighestLevel);
    function matches(o){
      if(query&&!String(o.networkHandle||o.name||'').toLowerCase().includes(query))return false;
      if(scope==='rivals')return !!o.rivalRecord;
      if(scope==='available')return fightsLeft>0&&opponentAvailable(o);
      if(scope==='circuit')return !o.network&&!o.firstContract&&!o.rookieShowcase;
      if(scope==='tier')return LOGIC.fighterCompetitiveTier(o.tier,tierHighestLevel)===LOGIC.fighterCompetitiveTier(state.level,tierHighestLevel);
      return true;
    }
    const local=opponents.filter(o=>!o.network&&matches(o)),showcase=local.filter(o=>o.rookieShowcase),contract=local.filter(o=>o.firstContract);
    const circuit=local.filter(o=>!o.rookieShowcase&&!o.firstContract),ranked=opponents.filter(o=>o.network&&!combatStatsPending(o));
    if(filtering)$('#firstWinNextFight').hidden=true;
    $('#fightResetClock').hidden=fightsLeft>0;
    setLimitBadge('#fightLimitText',`${fightsLeft} ${fightsLeft===1?'FIGHT':'FIGHTS'} LEFT`);
    const showcaseRows=showcase.map(opponent=>renderFightLadderRow(opponent,fightsLeft,0,tierHighestLevel)).join(''),contractRows=contract.length?`<div class="page-subhead fight-ranking-group circuit-group"><b>YOUR FIRST CONTRACT</b><span>VASO WIN UNLOCKED THIS FIGHT</span></div>${contract.map(opponent=>renderFightLadderRow(opponent,fightsLeft,0,tierHighestLevel)).join('')}`:'',circuitRows=circuit.length?`<div class="page-subhead fight-ranking-group circuit-group"><b>ON-LEVEL CAGE CIRCUIT</b><span>LEVEL ${circuit[0].tier}</span></div>${circuit.map(opponent=>renderFightLadderRow(opponent,fightsLeft,0,tierHighestLevel)).join('')}`:'';
    const entries=ranked.map(opponent=>({id:opponent.sourceProfileId,match:matches(opponent),level:opponent.tier,attributeTotal:opponent.attributeTotal,order:opponent.fighterListOrder,champion:opponent.isChampion===true,render:levelPosition=>renderFightLadderRow(opponent,fightsLeft,levelPosition,tierHighestLevel)}));
    if(ranking.profile&&ranking.position)entries.push({id:ranking.profile.id,match:!filtering,level:ranking.profile.level,attributeTotal:ranking.profile.attributeTotal,order:ranking.position-1,champion:ranking.profile.isChampion===true,render:levelPosition=>renderPlayerRankingRow({...ranking.profile,levelPosition},ranking.position),player:true});
    const byLevel=(a,b)=>a.order-b.order,levelPositions=new Map();
    // Assign the real position before filtering or paging the roster.
    const ordered=entries.filter(entry=>!entry.champion).sort(byLevel);
    for(const entry of ordered){
      entry.position=(levelPositions.get(entry.level)||0)+1;
      levelPositions.set(entry.level,entry.position);
    }
    const championEntries=entries.filter(entry=>entry.champion&&entry.match);
    const levelEntries=ordered.filter(entry=>entry.match),visibleEntries=levelEntries.slice(0,visibleFightRankingCount),playerEntry=levelEntries.find(entry=>entry.player);
    const total=local.length+championEntries.length+levelEntries.length;
    $('#rosterSummary').textContent=total+' '+(total===1?'FIGHTER':'FIGHTERS');
    $('#noMatchups').hidden=!filtering||total>0;
    for(const entry of championEntries)entry.html=entry.render(0);
    if(playerEntry&&!visibleEntries.includes(playerEntry))visibleEntries.push(playerEntry);
    visibleEntries.sort(byLevel);
    for(const entry of visibleEntries)entry.html=entry.render(entry.position);
    const championRows=championEntries.length?`<div class="page-subhead fight-ranking-group champion-group" tabindex="-1"><b>WORLD CHAMPION</b></div>${championEntries.map(entry=>entry.html).join('')}`:'',hasMore=visibleFightRankingCount<levelEntries.length,loadMore=hasMore?`<div class="fight-ranking-load-more" id="fightRankingsLoadMore" role="status">SHOWING ${Math.min(visibleFightRankingCount,levelEntries.length)} OF ${levelEntries.length} · SCROLL FOR MORE</div>`:'';
    const wrapGroup=html=>html?`<div class="page-subhead-section fight-ranking-section">${html}</div>`:'',tierGroups=[];
    for(const entry of visibleEntries){const number=LOGIC.fighterCompetitiveTier(entry.level,tierHighestLevel);let group=tierGroups.at(-1);if(!group||group.number!==number){group={...tierBands[number-1],rows:[]};tierGroups.push(group)}group.rows.push(entry.html)}
    const rankedRows=tierGroups.map(group=>wrapGroup(`<div class="page-subhead fight-ranking-group ranked-group"><b>${group.name.toUpperCase()} · TIER ${group.number}</b><span>LEVELS ${group.minLevel}–${group.maxLevel}</span></div>${group.rows.join('')}`)).join('')+loadMore;
    $('#rosterRows').innerHTML=total?`<div class="fight-ranking-list">${wrapGroup(championRows)}${showcaseRows}${wrapGroup(contractRows)}${wrapGroup(circuitRows)}${rankedRows}</div>`:filtering?'':`<div class="gear-empty"><b>BUILDING THE FIGHT CARD</b><span>New opponents will appear shortly.</span></div>`;
    if(resetFightListPending)resetFightListScroll();
    desktop.update();
  }

  function resetFightListScroll(){
    if(!resetFightListPending||currentScreen!=='fight'||fight)return;
    $('#opponentList').scrollTop=0;resetFightListPending=false;
  }

  function clearRosterFilters(){
    $('#rosterSearch').value='';
    $('#rosterScope').value='all';
  }
  function applyRosterFilters(){
    visibleFightRankingCount=FIGHT_RANKING_BATCH_SIZE;
    resetFightListPending=true;
    renderOpponents();
  }
  function maybeLoadMoreFightRankings(){
    const trigger=$('#fightRankingsLoadMore'),scroller=$('#opponentList');if(currentScreen!=='fight'||!trigger||!scroller)return;if(scroller.scrollTop+scroller.clientHeight<scroller.scrollHeight-240)return;visibleFightRankingCount+=FIGHT_RANKING_BATCH_SIZE;renderOpponents();
  }

  async function requestGameInstall(){
    const pwa=globalThis.CAGE_PWA;if(!pwa){toast('USE YOUR BROWSER MENU TO INSTALL CAGE GRIND','#78dfff');return}
    const result=await pwa.requestInstall();trackEvent('install_prompt_result',{outcome:result.status});
    if(result.status==='accepted'){toast('INSTALLING CAGE GRIND','#77d13e');return}
    if(result.status==='dismissed'){toast('INSTALL CANCELLED','#ffcf78');return}
    if(result.status==='installed'){state.installDetected=true;updateUI();return}
    const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent);toast(ios?'ON IOS: SHARE → ADD TO HOME SCREEN':'USE THE BROWSER MENU → INSTALL CAGE GRIND','#78dfff');
  }
  function maybeGrantInstallReward(){}
  function claimDaily(){
    const today=todayKey();if(state.lastDaily===today)return;initAudio();const gearDrop=awardDailyCollectible(today);state.lastDaily=today;trackEvent('daily_reward_claimed',{gear_id:gearDrop?.item?.id||'none',gear_rarity:gearDrop?.rarity?.toLowerCase()||'none',new_item:!!gearDrop?.isNew});updateUI();if(!gearDrop){toast(ownedGearIds().length>=gearItems.length?'COLLECTION COMPLETE':'NEW COLLECTIBLES UNLOCK AS YOU LEVEL UP','#f4c34a');return}openDropClaim(gearDrop,{kind:'daily',eyebrow:'ONE FREE PACK EVERY DAY',title:'DAILY DROP',message:'Reveal today’s guaranteed collectible.'});
  }

  function emptyFightStats(){return {attempted:0,landed:0,sig:0,takedowns:0,control:0,damage:0,kd:0}}
  function addFightStats(total,part){for(const k of Object.keys(total))total[k]+=part[k]||0}
  function scheduleFight(fn,delay){const id=setTimeout(fn,Math.max(40,delay));fightTimers.push(id);return id}
  function clearFightTimers(){fightTimers.forEach(clearTimeout);fightTimers=[];walkoutPending=false;$('#walkoutModal').classList.remove('open');$('#walkoutModal').setAttribute('aria-hidden','true');stopHomeMusicPreview();walkoutMusic.stop()}
  function fightClock(exchange,total){const seconds=Math.max(12,300-Math.round((exchange/Math.max(1,total))*288));return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`}

  function commentaryFor(type,attacker,defender,landed,big=false){
    const list=STRINGS.fightCommentary[landed?'hit':'miss'][type],template=list[rint(0,list.length-1)];return copyText(template,{A:attacker.name,D:defender.name});
  }

  function opponentFightAura(o){const explicit=Number(o?.aura);return Number.isFinite(explicit)?clamp(Math.round(explicit),0,100):hashSeed(`${o?.sourceProfileId||o?.key||o?.name||'opponent'}|crowd-aura-v1`)%101}

  function createFight(o){
    const rewardRanks={playerRank:0,opponentRank:0};
    const P={name:state.name,power:effectiveStat('power'),speed:effectiveStat('speed'),chin:effectiveStat('chin'),cardio:effectiveStat('cardio')};
    const O={name:o.name,power:o.power,speed:o.speed,chin:o.chin,cardio:o.cardio};
    return {o,rewardRanks,attributeRewardContext:attributeRewardContext(o),playerLevelAtBooking:state.level,seedRankingSnapshot:LOGIC.rankingFightSnapshot({playerLevel:o.tier,opponentLevel:state.level,ranked:true,opponentRank:rewardRanks.playerRank}),rankingSnapshot:LOGIC.rankingFightSnapshot({playerLevel:state.level,opponentLevel:o.tier,ranked:!!o.network,championship:!!o.globalChampionship,opponentRank:rewardRanks.opponentRank}),opponentPlan:LOGIC.normalizeFightPlan(o.defendingPlan),player:P,opp:O,playerAura:Math.floor(effectiveAura()),opponentAura:opponentFightAura(o),playerCondition:LOGIC.startingFightCondition(state.health,state.maxHealth),startingHealthTier:LOGIC.healthTierName(state.health,state.maxHealth),oppCondition:100,healthLost:0,rounds:[],timeline:[],totals:{player:emptyFightStats(),opp:emptyFightStats()},winner:null,method:'DECISION',submissionMove:null,finishRound:FIGHT_ROUNDS,finishClock:'0:00',ended:false,mode:'planned',gamePlan:Object.assign({},state.fightPlanPreference),planAssessment:null,focus:80,plans:[],lastPlan:state.fighterStyle||'striker',openingApproach:null,tendencyRevealed:true,deepRead:false,crisisUsed:false,cornerTowel:false,haymakerMiss:false,finalDecisionPending:false,lastChanceResolved:false,pendingMoment:null,resolvedMoments:[],roundIntros:[],rocked:{player:0,opp:0}};
  }

  function planFamiliarity(styleId,planId){
    if(!styleId)return 0;return styleId===planId?.08:-.06;
  }
  function matchupEdge(planId,opponentId){
    const matrix={striker:{striker:0,grappler:.14},grappler:{striker:.14,grappler:0}};return matrix[planId]?.[opponentId]||0;
  }
  function strategyEdge(planId,tendency){return clamp(matchupEdge(planId,tendency)+planFamiliarity(state.fighterStyle,planId),-.26,.24)}
  function fightFocusModifier(sim=fight){const value=Number(sim?.focus)||80;return value>=95?.05:value>=85?.025:value>=70?0:value>=60?-.025:-.06}
  function responsePlanId(tendency){return STRINGS.corner.matchups[tendency]?.plan||state.fighterStyle||'striker'}
  function plannedStyleForRound(sim,round){const signature=state.fighterStyle||'striker';return sim.gamePlan?.tactics==='adapt'&&round>1?responsePlanId(sim.o.tendency):signature}
  function adaptationModifier(sim,round){if(sim.gamePlan?.tactics!=='adapt'||round===1)return 0;const focus=Number(sim.focus)||80,execution=focus>=95?.04:focus>=85?.02:focus>=70?0:focus>=60?-.04:-.08;return execution+(round===2?-.025:0)}
  function assessFightPlan(sim=fight,adaptationScale=.5){return LOGIC.fightPlanAssessment({player:sim?.player,opponent:sim?.opp,plan:sim?.gamePlan,fighterStyle:state.fighterStyle,opponentStyle:sim?.o?.tendency,focus:sim?.focus,adaptationScale})}
  function practiceCoachPlan(){
    if(sparringSession||state.attributePoints>0)return;
    const stats=trainingStats();
    pendingPracticePlan=globalThis.CAGE_FIGHT_HISTORY.coachPrep(state.fightHistory,stats).plan;
    openSparScout();
  }
  function openSparScout(){if(sparringSession)return;$('#sparScoutSearch').value='';renderOpenGym();$('#sparScoutModal').classList.add('open');$('#sparScoutModal').setAttribute('aria-hidden','false');$('#sparTargetChoices').scrollTop=0;requestAnimationFrame(()=>$('#sparScoutSearch').focus())}
  function closeSparScout(){
    const cancelled=!!pendingPracticePlan;
    pendingPracticePlan=null;
    $('#sparScoutModal').classList.remove('open');$('#sparScoutModal').setAttribute('aria-hidden','true');$(cancelled?'#practicePlan':'#sparFighterPicker').focus();
  }
  function sparringTargets(){
    return currentFighterList().fighters.flatMap((profile,index)=>{
      if(profile.id===state.socialProfileId||String(profile.handle||'').toLowerCase()===String(state.name||'').toLowerCase())return [];
      const opponent=state.roster.find(item=>item.network&&item.sourceProfileId===profile.id)||networkOpponentFromProfile(profile,Number(profile.level));if(!opponent||combatStatsPending(opponent))return [];
      return [{id:opponent.sourceProfileId,label:opponent.networkHandle||opponent.name,meta:`LVL ${opponent.tier} · ${profile.attributeTotal} ATTR · ${opponent.tag}`,opponent:{...opponent,worldRank:index+1}}];
    });
  }
  function sparPlanAdvice(assessment,plan){
    const axis=assessment.axis,value=assessment.components[axis],copy={pace:value<0?(plan.pace==='fast'?'Dial back the output and protect your gas tank.':'Raise the tempo before the round slips away.'):(plan.pace==='fast'?'Your cardio supports the higher output.':'The measured pace keeps your best weapons available.'),offense:value<0?(plan.offense==='aggressive'?'Use disciplined entries; the pressure is creating counters.':'Add pressure when the opening appears; safety is surrendering initiative.'):(plan.offense==='aggressive'?'The pressure creates useful finishing windows.':'Disciplined offense is limiting their counters.'),tactics:value<0?(plan.tactics==='adapt'?'Trust your base style longer before making the switch.':'This matchup calls for an in-round style adjustment.'):(plan.tactics==='adapt'?'The adjustment matches what this opponent is showing.':'Your signature style fits this test.')} ;
    return copy[axis];
  }
  function createSparringReport(target){
    const opponent=target.opponent,player={name:state.name,power:effectiveStat('power'),speed:effectiveStat('speed'),chin:effectiveStat('chin'),cardio:effectiveStat('cardio')},assessment=LOGIC.fightPlanAssessment({player,opponent,plan:state.sparringPlan,fighterStyle:state.fighterStyle,opponentStyle:opponent.tendency,focus:85,adaptationScale:.5}),grade=assessment.score>=.42?'A':assessment.score>=.12?'B':assessment.score>=-.18?'C':'D',headlines={A:'YOU CONTROLLED THE ROUND',B:'THE PLAN HELD UP',C:'THE ROUND STAYED ON A KNIFE EDGE',D:'THE MATCHUP FOUND THE HOLES'},deficits={power:opponent.chin-player.power,speed:opponent.speed-player.speed,chin:opponent.power-player.chin,cardio:opponent.cardio-player.cardio},attribute=Object.entries(deficits).sort((a,b)=>b[1]-a[1])[0][0],attributeCopy={power:'More Power will make your clean entries matter against this opponent’s durability.',speed:'More Speed will help you win the first exchange and exit before the return.',chin:'More Chin will give you room to survive their hardest counters.',cardio:'More Cardio will keep your plan intact when the round accelerates.'};
    return {createdAt:Date.now(),target:target.id,opponent:target.label,opponentMeta:target.meta,grade,plan:{...state.sparringPlan},headline:headlines[grade],attribute:attribute.toUpperCase(),attributeAdvice:attributeCopy[attribute],planAdvice:sparPlanAdvice(assessment,state.sparringPlan)};
  }
  function renderOpenGym(){
    const choices=sparringTargets();
    if(sparringSnapshot&&sparringSnapshot.id!==state.sparringTarget){sparringSnapshot=null;sparPlanReady=false}
    if(!sparringSnapshot){const saved=choices.find(choice=>choice.id===state.sparringTarget);if(saved){sparringSnapshot=structuredClone(saved);sparPlanReady=state.lastSparringReport?.target!==saved.id}}
    const query=$('#sparScoutSearch').value.trim().replace(/^@/,'').toLowerCase(),filtered=choices.filter(choice=>choice.label.toLowerCase().includes(query));
    $('#sparTargetChoices').innerHTML=filtered.length?filtered.map(choice=>`<button class="fighter-post-result" type="button" data-spar-target="${escapeHtml(choice.id)}" aria-pressed="${choice.id===state.sparringTarget}"><img src="${escapeHtml(choice.opponent.networkPortrait)}" alt=""><span><b>@${escapeHtml(choice.label)}</b><small>LEVEL ${choice.opponent.tier} · ${LOGIC.fighterAttributeTotal({combat_stats:choice.opponent})} ATTR · ${escapeHtml(fighterCityCode(choice.opponent.networkCity))} · ${choice.opponent.wins}-${choice.opponent.losses} · ${escapeHtml(choice.opponent.tag)}</small></span><em>${choice.id===state.sparringTarget?'SELECTED':'SELECT'}</em></button>`).join(''):`<div class="fighter-post-empty">${choices.length?'NO FIGHTERS MATCH THAT SEARCH':'NO FIGHTERS AVAILABLE · CONNECT TO THE CAGE NETWORK'}</div>`;
    $('#sparSelectedSummary').textContent=sparringSnapshot?`Sparring with @${sparringSnapshot.label}`:'Try a matchup';
    $('#sparSelectedMeta').textContent=sparringSnapshot?`${sparringSnapshot.meta}`:'Spar for one round and get a scouting report from Coach Vega.';
    $('#sparFighterPicker').disabled=!!sparringSession;
    $('#sparFighterPicker').textContent=sparringSnapshot?'Change fighter':'Choose a fighter';
    $$('[data-spar-setting]').forEach(button=>{const active=state.sparringPlan[button.dataset.sparSetting]===button.dataset.sparValue;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});
    renderSparringProgress();
    $('#gymPlan').hidden=!sparPlanReady&&!sparringSession;
    $('#gymReport').hidden=!state.lastSparringReport;
    const report=state.lastSparringReport,date=$('#sparReportDate'),output=$('#sparReport');if(!report){date.textContent='AWAITING SESSION';output.innerHTML='<div class="spar-report-empty">CHOOSE A FIGHTER AND RUN YOUR FIRST SCOUT SPAR</div>';return}date.textContent=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(report.createdAt)).toUpperCase();const gradeClass=report.grade==='D'?'exposed':report.grade==='C'?'even':'';output.innerHTML=`<article class="spar-report-card"><header class="spar-report-head"><img class="spar-coach-avatar" src="assets/icons/coach-vega.png?v=${ICON_ASSET_VERSION}" alt="Coach Vega"><span><small class="spar-coach-label">COACH VEGA</small><b>${escapeHtml(report.headline)}</b><small>VS ${escapeHtml(report.opponent)} · ${escapeHtml(report.opponentMeta)}</small></span><strong class="spar-grade ${gradeClass}" aria-label="Scout grade ${report.grade}">${report.grade}</strong></header><div class="spar-report-body">${report.recognition?`<p class="spar-coach-recognition">${escapeHtml(report.recognition)}</p>`:''}<p>This is a coaching read, not an official result. The tape stays here until your next session.</p><div class="spar-report-grid"><div class="spar-report-note"><small>ATTRIBUTE PRIORITY · ${escapeHtml(report.attribute)}</small><b>${escapeHtml(report.attributeAdvice)}</b></div><div class="spar-report-note"><small>PLAN ADVICE</small><b>${escapeHtml(report.planAdvice)}</b></div></div></div></article>`;
  }
  function selectSparTarget(id){
    if(sparringSession)return;
    const target=sparringTargets().find(choice=>choice.id===id);
    if(!target)return;
    if(pendingPracticePlan){
      state.sparringPlan=pendingPracticePlan;
      pendingPracticePlan=null;
      selectTraining('spar');
    }
    sparringSnapshot=structuredClone(target);sparPlanReady=true;state.sparringTarget=id;
    closeSparScout();saveState();renderOpenGym();sfx.tap();
  }
  function selectSparSetting(setting,value){const allowed={pace:['slow','fast'],offense:['conservative','aggressive'],tactics:['stick','adapt']};if(sparringSession||!sparPlanReady||!sparringSnapshot||!allowed[setting]?.includes(value))return;state.sparringPlan[setting]=value;saveState();renderOpenGym();sfx.tap()}
  function prepareSparRematch(){if(sparringSession||!sparringSnapshot||state.lastSparringReport?.target!==sparringSnapshot.id)return;sparPlanReady=true;renderOpenGym();sfx.tap()}
  function renderSparringProgress(){
    const session=sparringSession,active=!!session;
    $('#practicePlan').disabled=active;
    $('#sparSession').hidden=!active;$('#startSparBtn').disabled=active||!sparringSnapshot||!sparPlanReady;$('#startSparBtn').textContent=active?'SPARRING IN PROGRESS…':'START ONE-ROUND SPAR';
    $$('[data-spar-target], #sparFighterPicker').forEach(button=>button.disabled=active);
    $$('[data-spar-setting]').forEach(button=>button.disabled=active||!sparringSnapshot||!sparPlanReady);
    $('#sparRematchBtn').hidden=!sparringSnapshot||sparPlanReady||state.lastSparringReport?.target!==sparringSnapshot.id;
    $('#sparRematchBtn').disabled=active;
    $('#sparPlanStatus').textContent=active?'SPARRING IN PROGRESS':sparPlanReady?'MAKE YOUR THREE CALLS':state.lastSparringReport?.target===sparringSnapshot?.id&&sparringSnapshot?'CHOOSE A NEW FIGHTER OR REMATCH':'SELECT A SCOUT TO SET YOUR PLAN';
    if(!session)return;
    const percent=Math.min(100,Math.floor((performance.now()-session.startedAt)/10000*100));
    $('#sparSessionPercent').textContent=`${percent}%`;$('#sparSessionFill').style.width=`${percent}%`;$('#sparSessionTrack').setAttribute('aria-valuenow',String(percent));
    const phases=['Touch gloves. Find your range.','Settle into the pace. Work your entries.','Keep your shape. Test the openings.','Final exchanges. Finish the round strong.','Round complete. Your coach is reviewing the tape.'];
    const phase=Math.min(4,Math.floor(percent/22));if(session.phase!==phase){session.phase=phase;$('#sparSessionStatus').textContent=phases[phase]}
  }
  function startSparringSession(){
    if(sparringSession||!state.nameLocked||!sparPlanReady)return;
    const target=sparringSnapshot,career=state;if(!target){toast('Choose a fighter to scout.','#91b7a0');return}
    const report=createSparringReport(target);
    report.recognition=LOGIC.sparImprovement(state.lastSparringReport,report,state.sparringPlan);
    sparringSession={startedAt:performance.now(),phase:-1};renderSparringProgress();sfx.tap();
    if(currentScreen==='gym')$('#sparSession').scrollIntoView({behavior:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
    const timer=setInterval(()=>{
      if(state!==career){clearInterval(timer);sparringSession=null;renderSparringProgress();return}
      renderSparringProgress();if(performance.now()-sparringSession.startedAt<10000)return;
      clearInterval(timer);sparringSession=null;sparPlanReady=false;report.createdAt=Date.now();state.lastSparringReport=report;saveState();renderOpenGym();
      trackEvent('open_gym_spar_completed',{target:target.id,grade:report.grade});sfx.win();toast(`SCOUTING REPORT READY · GRADE ${report.grade}`,'#6ed7ff');
      if(currentScreen==='gym')$('#sparReport').scrollIntoView({behavior:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
    },100);
  }
  function fightPlanFeedback(assessment,plan){
    const axis=assessment.axis,positive=assessment.components[axis]>=0,reasons={pace:positive?(plan.pace==='fast'?'YOUR CARDIO SUPPORTS THE OUTPUT':'THE MEASURED PACE PROTECTS YOUR GAS TANK'):(plan.pace==='fast'?'THE PACE IS TAXING YOUR CARDIO':'THE LOW OUTPUT SURRENDERS YOUR PHYSICAL EDGE'),offense:positive?(plan.offense==='aggressive'?'YOUR PRESSURE TARGETS THEIR CHIN':'DISCIPLINED OFFENSE LIMITS THEIR COUNTERS'):(plan.offense==='aggressive'?'RECKLESS ENTRIES ARE LEAVING OPENINGS':'SAFE OFFENSE IS BLUNTING YOUR FINISHING EDGE'),tactics:positive?(plan.tactics==='adapt'?'YOUR TIMING SUPPORTS THE ADJUSTMENT':'YOUR SIGNATURE STYLE FITS THIS MATCHUP'):(plan.tactics==='adapt'?'THE STYLE SWITCH IS BREAKING DOWN':'THEY ARE READING YOUR SIGNATURE STYLE')};
    return `${assessment.grade==='EDGE'?'FIGHT PLAN EDGE':assessment.grade==='EXPOSED'?'FIGHT PLAN EXPOSED':'FIGHT PLAN EVEN'} · ${reasons[axis]}`;
  }
  function plannedTechnique(archetype,offense){let type=techniqueFor(archetype,Math.random());if(offense==='conservative'&&['cross','hook','kick'].includes(type)&&Math.random()<.38)type='jab';else if(offense==='aggressive'&&type==='jab'&&Math.random()<.58)type=Math.random()<.62?'hook':'cross';return type}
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
    if(pMetric>oMetric||(pMetric===oMetric&&Math.random()<.5)){rs.scoreP=10;rs.scoreO=(pMetric-oMetric>dominantMargin||rs.player.kd>rs.opp.kd)?8:9}else{rs.scoreO=10;rs.scoreP=(oMetric-pMetric>dominantMargin||rs.opp.kd>rs.player.kd)?8:9}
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
      const playerStyle=state.fighterStyle||'striker',opponentStyle=sim.o.tendency||'striker';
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
        const side=Math.random()<pInitiative?'player':'opp',defenderSide=side==='player'?'opp':'player',A=side==='player'?P:O,D=side==='player'?O:P,aStats=rs[side],attackPlan=side==='player'?playerRound:opponentRound,defensePlan=side==='player'?opponentRound:playerRound,attackingStyle=attackPlan.style,signedEdge=side==='player'?edge:-edge,attackerRocked=sim.rocked[side]>0,defenderRocked=sim.rocked[defenderSide]>0;
        const type=plannedTechnique(attackingStyle,attackPlan.plan.offense);aStats.attempted++;
        const fatiguePlan=(attackPlan.fast?fightRule('fatigue.fastPaceMultiplier',1.35):fightRule('fatigue.slowPaceMultiplier',.7))*(attackPlan.aggressive?fightRule('fatigue.aggressiveOffenseMultiplier',1.12):fightRule('fatigue.conservativeOffenseMultiplier',.9)),cardioTax=LOGIC.cardioImbalanceFatigue(A),roundFatigue=((round-1)*fightRule('fatigue.laterRoundPenalty',.025)+ex*(Math.max(0,fightRule('fatigue.lowCardioTarget',10)-A.cardio)*fightRule('fatigue.lowCardioPenaltyPerExchange',.0018)+cardioTax))*fatiguePlan;
        let chance=.53+(A.speed-D.speed)*.018+(A.cardio-D.cardio)*.006-roundFatigue+rand(-.11,.11);
        if(type==='takedown')chance=.43+(A.power+A.speed-D.chin-D.cardio)*.012+rand(-.10,.10);
        chance+=signedEdge*.72+(side==='player'?crowdEdge:-crowdEdge)+(attackPlan.aggressive?-.045:.05)+(defensePlan.aggressive?.04:-.035);
        if(attackingStyle==='striker'&&type!=='takedown')chance+=.035;
        if(attackingStyle==='grappler'&&type==='takedown')chance+=.14;
        chance+=defenderRocked?fightRule('fightFinishes.rockedAttackAccuracyBonus',.06):0;chance-=attackerRocked?fightRule('fightFinishes.rockedAccuracyPenalty',.09):0;
        chance=clamp(chance,.22,.84);const landed=Math.random()<chance;let damage=0,kd=false,control=0;
        if(landed){
          aStats.landed++;const base={jab:3.2,cross:6.2,hook:7.4,kick:6.1,takedown:4.6}[type],powerScale={jab:.13,cross:.25,hook:.31,kick:.23,takedown:.18}[type];
          const styleDamage={striker:1.12,grappler:.88}[attackingStyle]||1,tacticalDamage=(1+signedEdge)*styleDamage;
          const offenseDamage=(attackPlan.aggressive?1.16:.86);damage=Math.max(1,Math.round((base+A.power*powerScale)*rand(.72,1.22)*clamp(1-D.chin*.014,.55,.94)*tacticalDamage*offenseDamage));
          if(type!=='jab'&&type!=='takedown')aStats.sig++;
          if(type==='takedown'){const controlBonus=attackingStyle==='grappler'?22:0;aStats.takedowns++;control=rint(18,58)+Math.max(0,A.cardio-D.cardio)*2+controlBonus;aStats.control+=control}
          const intentKnockdown=(attackPlan.aggressive?.045:-.02),kdChance=clamp(.025+(A.power-D.chin)*.012+(damage-8)*.018+(attackingStyle==='striker'?.02:0)+intentKnockdown+(defenderRocked?fightRule('fightFinishes.rockedKnockdownBonus',.12):0),0,.48);
          if(type!=='jab'&&type!=='takedown'&&Math.random()<kdChance){kd=true;aStats.kd++;damage+=rint(5,10)}
          aStats.damage+=damage;if(side==='player')sim.oppCondition=clamp(sim.oppCondition-damage,0,100);else sim.playerCondition=clamp(sim.playerCondition-damage,0,100);
        }
        const clock=fightClock(ex,exchanges);let text=commentaryFor(type,A,D,landed),className=side==='player'?'you':'opp';if(kd){text=`DOWN! ${A.name} drops ${D.name}! The crowd detonates.`;className='big'}
        sim.timeline.push({type:'action',move:type,round,clock,text,className,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,big:kd,landed,side,healthDamage:side==='opp'?LOGIC.liveFightHealthDamage({landed,knockdown:kd}):0});
        if(landed&&type==='takedown'&&attackingStyle==='grappler'){
          const targetCondition=side==='player'?sim.oppCondition:sim.playerCondition,subChance=LOGIC.submissionFinishChance({speed:A.speed,opponentSpeed:D.speed,cardio:A.cardio,opponentCardio:D.cardio,targetCondition,signature:(side==='player'?playerStyle:opponentStyle)==='grappler',rocked:defenderRocked});
          if(Math.random()<subChance){const submissionMove=selectSubmissionFinish();sim.winner=side;sim.method='SUBMISSION';sim.submissionMove=submissionMove;sim.finishRound=round;sim.finishClock=clock;stopped=true;sim.timeline.push({type:'submission',round,clock,text:`TAP! ${A.name} ${submissionMove.call}! ${D.name} has nowhere to go!`,className:'ko',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,big:true,healthDamage:side==='opp'?LOGIC.liveFightHealthDamage({finish:'SUBMISSION'}):0})}
        }
        if(!stopped){const targetCondition=side==='player'?sim.oppCondition:sim.playerCondition,koChance=landed?LOGIC.knockoutFinishChance({targetCondition,rocked:defenderRocked,knockdown:kd,damage,power:A.power,chin:D.chin,significant:type!=='jab'&&type!=='takedown'}):0;if(koChance&&Math.random()<koChance){sim.winner=side;sim.method=targetCondition<=0?'KO':'TKO';sim.finishRound=round;sim.finishClock=clock;stopped=true;sim.timeline.push({type:'ko',round,clock,text:`IT'S OVER! ${A.name} gets the stoppage!`,className:'ko',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,healthDamage:side==='opp'?LOGIC.liveFightHealthDamage({finish:sim.method}):0})}}
        let newlyRocked='';
        if(!stopped&&landed&&type!=='jab'&&type!=='takedown'){
          const rockedNow=kd||Math.random()<LOGIC.rockedChance({significant:true,power:A.power,chin:D.chin,damage,aggressive:attackPlan.aggressive});
          if(rockedNow){sim.rocked[defenderSide]=Math.round(fightRule('fightFinishes.rockedExchanges',2));newlyRocked=defenderSide;if(!defenderRocked)sim.timeline.push({type:'rocked',round,clock,text:`${D.name} is rocked! ${A.name} surges forward looking for the finish.`,className:'rocked',fighterName:D.name,side:defenderSide,playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,big:true})}
        }
        if(!stopped){
          for(const recoveringSide of ['player','opp']){
            if(!sim.rocked[recoveringSide]||recoveringSide===newlyRocked)continue;
            const recoveringFighter=recoveringSide==='player'?P:O,exchangesRocked=Math.max(1,Math.round(fightRule('fightFinishes.rockedExchanges',2))-sim.rocked[recoveringSide]+1);
            sim.rocked[recoveringSide]=Math.max(0,sim.rocked[recoveringSide]-1);
            if(!sim.rocked[recoveringSide]||Math.random()<LOGIC.rockedRecoveryChance({chin:recoveringFighter.chin,cardio:recoveringFighter.cardio,exchangesRocked})){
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
  function settleFightDecision(sim){const score=LOGIC.fightScore(sim.rounds),margin=Math.abs(score.player-score.opponent);sim.winner=(score.player>score.opponent||(score.player===score.opponent&&Math.random()<.5))?'player':'opp';sim.method=margin<=1&&Math.random()<.45?'SPLIT DECISION':'UNANIMOUS DECISION';sim.finishRound=3;sim.finishClock='0:00';sim.finalDecisionPending=false}

  function renderTapeBreakdown(f=fight){
    if(!f?.o)return;const aura=Math.floor(effectiveAura()),opponentAura=f.opponentAura??opponentFightAura(f.o),crowd=aura===opponentAura?'CROWD EVEN':aura>opponentAura?'CROWD FAVORS YOU':`CROWD FAVORS ${f.o.name.toUpperCase()}`,callout=Boolean(f.feedChallengePostId),lowerLevel=f.o.min<state.level&&!callout&&!LOGIC.sameFighterTier(f.attributeRewardContext),upset=f.opp.power+f.opp.speed+f.opp.chin+f.opp.cardio>=f.player.power+f.player.speed+f.player.chin+f.player.cardio+4,rivalry=(f.o.meetings||0)>=2,followerArgs={opponentBaseFollowers:f.o.fans,aura,upset,rivalry,won:true},followerMinimum=LOGIC.fightFollowerReward({...followerArgs,randomMultiplier:.9}),followerMaximum=LOGIC.fightFollowerReward({...followerArgs,randomMultiplier:1.2});$('#tapeAuraBonus').textContent=`CROWD SUPPORT · ${crowd}`;$('#tapeBreakdownFollowers').textContent=lowerLevel?`WIN · −${fightRule('experienceRewards.lowerLevelOpponentFollowerLossPercent',5)}% FOLLOWER BACKLASH`:`WIN · ${fmt(followerMinimum)}–${fmt(followerMaximum)} FOLLOWERS · 0.75 PAYOUT`;$('#tapeBreakdownMode').textContent='LIVE OR QUICK SIM';$('#tapeEnergy').textContent=`ABOVE 0 REQUIRED · UP TO ${FIGHT_ENERGY_COST} USED`;$('#tapeBreakdownHaymaker').textContent='THE CROWD CAN LIFT ITS FAVORITE WHEN A COMEBACK IS NEEDED.';$('#tapeBreakdownNetwork').hidden=!f.o.network;
  }
  function openTapeStats(){if(!fight)return;closeTapeBreakdown(false);$('#tapeStatsPanel').hidden=false;$('#tapeStatsToggle').setAttribute('aria-expanded','true');$('#tapeStatsClose').focus();sfx.tap()}
  function closeTapeStats(restoreFocus=true){const panel=$('#tapeStatsPanel');if(panel.hidden)return;panel.hidden=true;$('#tapeStatsToggle').setAttribute('aria-expanded','false');if(restoreFocus)$('#tapeStatsToggle').focus()}
  function openTapeBreakdown(){if(!fight)return;closeTapeStats(false);renderTapeBreakdown();$('#tapeBreakdown').hidden=false;$('#tapeTermsToggle').setAttribute('aria-expanded','true');$('#tapeBreakdownClose').focus();sfx.tap()}
  function closeTapeBreakdown(restoreFocus=true){const breakdown=$('#tapeBreakdown');if(breakdown.hidden)return;breakdown.hidden=true;$('#tapeTermsToggle').setAttribute('aria-expanded','false');if(restoreFocus)$('#tapeTermsToggle').focus()}
  function renderTapeAttributes(f){
    const attributes=[['Power','power','tapePPower','tapeOPower'],['Speed','speed','tapePSpeed','tapeOSpeed'],['Chin','chin','tapePChin','tapeOChin'],['Cardio','cardio','tapePCardio','tapeOCardio']],scale=Math.max(10,...attributes.flatMap(([,key])=>[Number(f.player[key])||0,Number(f.opp[key])||0]));
    attributes.forEach(([label,key,playerId,oppId])=>{
      const playerValue=Number(f.player[key])||0,oppValue=Number(f.opp[key])||0,even=Math.abs(playerValue-oppValue)<.005,playerAdvantage=!even&&playerValue>oppValue,oppAdvantage=!even&&oppValue>playerValue,playerValueEl=$('#'+playerId),oppValueEl=$('#'+oppId),playerMeter=$('#'+playerId+'Meter').parentElement,oppMeter=$('#'+oppId+'Meter').parentElement,row=playerValueEl.closest('.tape-attribute-row');
      playerValueEl.textContent=formatStat(playerValue);oppValueEl.textContent=formatStat(oppValue);playerValueEl.classList.toggle('advantage',playerAdvantage);oppValueEl.classList.toggle('advantage',oppAdvantage);playerValueEl.classList.toggle('even',even);oppValueEl.classList.toggle('even',even);playerMeter.classList.toggle('advantage',playerAdvantage);oppMeter.classList.toggle('advantage',oppAdvantage);playerMeter.classList.toggle('even',even);oppMeter.classList.toggle('even',even);row.classList.toggle('even',even);row.querySelector('b').textContent=`${label}${even?' · TIE':''}`;$('#'+playerId+'Meter').style.width=`${clamp(playerValue/scale*100,4,100)}%`;$('#'+oppId+'Meter').style.width=`${clamp(oppValue/scale*100,4,100)}%`;
    });
  }
  function statsFighterBio({city,country,style,wins=0,losses=0,favorite=false,even=false,showEven=true}){
    const cityName=fighterCities.find(item=>item.id===city)?.name,location=cityName?cityName.toLowerCase().replace(/\b\w/g,letter=>letter.toUpperCase()):country?opponentCountry(country).name:'the Cage Circuit',archetype=style==='grappler'?'A grappler':'A striker';
    const note=favorite?'Comes in as the favorite on attributes.':even?(showEven?'An evenly matched test on attributes.':''):'Comes in as the underdog on attributes.';
    return `${archetype} from ${location} with a ${wins}-${losses} pro record.${note?' '+note:''}`;
  }
  function renderStatsFightSkin(selector,aura,{compact=false}={}){
    const tier=LOGIC.auraTitle(Number(aura)||0),skin=auraFightSkins.find(item=>item.key===tier.key)||auraFightSkins[0],container=$(selector);
    container.style.setProperty('--fight-skin-accent',skin.accent);
    if(compact){container.innerHTML=`<div class="home-fight-skin-display"><img src="${skin.glovesAsset}?v=${ICON_ASSET_VERSION}" alt="${skin.colorName} gloves"><div><div class="home-fight-skin-accessories"><img src="${skin.wrapsAsset}?v=${ICON_ASSET_VERSION}" alt="${skin.colorName} hand wraps"><img src="${skin.mouthguardAsset}?v=${ICON_ASSET_VERSION}" alt="${skin.colorName} mouthguard"></div><b>${skin.label}</b></div><img src="${skin.shortsAsset}?v=${ICON_ASSET_VERSION}" alt="${skin.colorName} shorts"></div>`;return}
    container.innerHTML=`${compact?'':`<small class="tape-stats-kit-owner">${selector==='#tapeStatsPlayerSkin'?'YOUR KIT':'OPPONENT KIT'}</small>`}<div class="tape-stats-kit-items">${[['gloves','gloves'],['wraps','hand wraps'],['mouthguard','mouthguard'],['shorts','shorts']].map(([key,label])=>`<img src="${skin[key+'Asset']}?v=${ICON_ASSET_VERSION}" alt="${skin.colorName} ${label}">`).join('')}</div><b>${skin.label}</b>${compact?'':'<small>FIGHT SKIN · COSMETIC</small>'}`;
  }
  function renderTapeMatchupStats(f){
    const local=CAGE_FIGHT_HISTORY.finishStats(state.fightHistory),shared=sharedFinishStats[state.socialProfileId],playerStats=shared&&shared.wins>local.wins?shared:local,opponentStats=f.o.selfProfile?playerStats:f.o.network?sharedFinishStats[f.o.sourceProfileId]:CAGE_FIGHT_HISTORY.finishStats(state.fightHistory,{opponent:f.o.name,opponentId:f.o.key}),odds=LOGIC.matchupOdds({player:f.player,opponent:combatStatsPending(f.o)?null:f.opp,playerCondition:f.playerCondition,opponentCondition:f.oppCondition});
    const percentage=(stats,key)=>stats?.wins>0?`${Math.round(Math.max(0,Math.min(stats.wins,Number(stats[key])||0))/stats.wins*100)}%`:'—';
    $('#tapePKo').textContent=percentage(playerStats,'ko');$('#tapeOKo').textContent=percentage(opponentStats,'ko');$('#tapePSub').textContent=percentage(playerStats,'sub');$('#tapeOSub').textContent=percentage(opponentStats,'sub');
    $('#tapePOdds').textContent=odds?.playerOdds||'—';$('#tapeOOdds').textContent=odds?.opponentOdds||'—';
    $('#tapeFinishBasis').textContent=`RECORDED WINS · YOU ${playerStats.wins||0} · OPPONENT ${opponentStats?.wins||0}${!f.o.network&&!f.o.selfProfile?' VS YOU':''}`;
  }
  function fillTape(f){
    renderTapeMatchupStats(f);
    renderStatsFightSkin('#tapeStatsPlayerSkin',f.playerAura);
    renderStatsFightSkin('#tapeStatsOpponentSkin',f.o.fightSkinAura||0);
    const fightsLeft=sessionsLeft('fight',DAILY_FIGHT_LIMIT),startingCondition=LOGIC.startingFightCondition(state.health,state.maxHealth),opponentCleared=opponentAvailable(f.o),cleared=opponentCleared&&fightsLeft>0&&hasActionEnergy()&&state.health>=MINIMUM_FIGHT_HEALTH;
    const playerAccent=currentAuraFightSkin().accent,opponentAccent=f.o.network?fighterAccent(f.o.networkCity):f.o.color||DEFAULT_FIGHTER_ACCENT,poster=$('#tapeStage .matchup-poster'),playerCard=$('#tapeStage .player-card'),opponentCard=$('#tapeStage .opponent-card');poster.style.setProperty('--player-accent',playerAccent);poster.style.setProperty('--opponent-accent',opponentAccent);playerCard.style.setProperty('--fighter-accent',playerAccent);opponentCard.style.setProperty('--fighter-accent',opponentAccent);applyPortraitStyle(playerCard,state.name);applyPortraitStyle(opponentCard,f.o.networkHandle||f.o.name);
    const titleBout=!!f.o.globalChampionship,rookieShowcase=f.o.rookieShowcase===true,firstContract=f.o.firstContract===true,unknownOpponent=!f.o.network&&!f.o.portraitAsset,playerIsChampion=titleBout&&sharedChampionship?.is_champion===true,playerTag=playerIsChampion?'REIGNING WORLD CHAMPION':currentStyle()?.name||'NO ARCHETYPE',opponentTag=titleBout&&!playerIsChampion?'REIGNING WORLD CHAMPION':f.o.tag||'UNKNOWN STYLE',playerRecord=`PRO ${state.wins}-${state.losses}`,opponentRecord=`PRO ${f.o.wins}-${f.o.losses}`;$('#tapePlayerName').textContent=f.player.name;$('#tapePlayerTag').textContent=playerTag;$('#tapeOppName').textContent=f.opp.name;$('#tapeOppTag').textContent=opponentTag;$('#tapePosterPlayerName').textContent=f.player.name;$('#tapePosterOppName').textContent=f.opp.name;$('#tapeFightDate').textContent=fightPosterDate();$('#tapeStatsPlayerName').textContent=f.player.name;$('#tapeStatsOppName').textContent=f.opp.name;$('#tapeStage .matchup-promo-card').classList.toggle('solo-player-poster',unknownOpponent);
    $('#tapePlayerArt').src=$('#heroFighterArt').src;$('#tapeOppSprite').src=silhouetteForOpponent(f.o);$('#tapeOppSprite').alt=`${f.o.name} ${f.o.network||f.o.portraitAsset?'portrait':'silhouette'}`;$('#tapeOppSprite').classList.toggle('network-portrait',!!f.o.network);$('#tapeOppSprite').classList.toggle('real-portrait',!!f.o.portraitAsset);$('#tapeOppSprite').classList.toggle('story-portrait',rookieShowcase||firstContract);$('#tapeOppSprite').classList.toggle('unknown-silhouette',unknownOpponent);
    if(combatLocked&&!f.poster&&globalThis.CAGE_POSTER){
      f.poster=CAGE_POSTER.snapshot(state,f,sharedHeadToHead,{
        date:fightPosterDate(),style:currentStyle()?.name,logo:$('.fight-night-brand img').src,
        player:$('#tapePlayerArt').src,opponent:$('#tapeOppSprite').src
      });
    }
    renderTapeAttributes(f);$('#tapeTitleBout').hidden=!titleBout;$('#tapeStage .tape-card').classList.toggle('title-bout',titleBout);$('#tapeChampionLabel').textContent=titleBout?(playerIsChampion?`${state.name} IS THE REIGNING CHAMPION`:`${f.o.name} IS THE REIGNING CHAMPION`):'';const advice=firstContract?{tone:'step-up',headline:'YOUR FIRST CONTRACT',message:'Handle Diego’s grappling pressure to prove your debut was no fluke.'}:LOGIC.matchupAdvice({playerLevel:state.level,opponentLevel:f.o.tier,playerRating:f.player.power+f.player.speed+f.player.chin+f.player.cardio,opponentRating:f.opp.power+f.opp.speed+f.opp.chin+f.opp.cardio,titleBout,playerIsChampion,rookieShowcase,...f.attributeRewardContext});const agentRead=$('#tapeAgentRead');agentRead.className=`tape-agent-read ${advice.tone}`;$('#tapeAgentHeadline').textContent=advice.headline;$('#tapeAgentMessage').textContent=advice.message;
    $('#tapeBoutClass').textContent=titleBout?'WORLD TITLE':f.o.network?'ROSTER BOUT':'UNRANKED PRO BOUT';$('#tapeBoutRounds').textContent='3 ROUNDS';$('#tapeCardPlacement').textContent=titleBout?'MAIN EVENT':'MAIN CARD';const xpTier=opponentXpTier(f.o),reward=fightWinRewardPreview(f.o,f.attributeRewardContext),xpStatus=$('#tapeXpStatus'),needsEnergy=opponentCleared&&fightsLeft>0&&!hasActionEnergy(),fightButton=$('#opponentProfileFight'),callout=Boolean(f.feedChallengePostId),playerRating=f.player.power+f.player.speed+f.player.chin+f.player.cardio,opponentRating=f.o.power+f.o.speed+f.o.chin+f.o.cardio,auraWin=LOGIC.auraFightChange({...fightRewardRanks(f.o),won:true,callout,playerLevel:state.level,opponentLevel:f.o.min,...f.attributeRewardContext,upset:opponentRating>=playerRating+4,titleWon:titleBout&&!f.o.championDefense,titleDefense:!!f.o.championDefense,exhausted:xpTier.tier==='exhausted',currentAura:state.aura});xpStatus.textContent=`WIN REWARD · +${reward.xp} XP · +${reward.points} ATTR PT${reward.points===1?'':'S'}${callout?` · CALLOUT +${auraWin} / −10 AURA`:` · ${auraWin>0?'+':''}${auraWin} AURA`}`;xpStatus.className=`tape-xp-status ${xpTier.tier}`;fightButton.hidden=false;fightButton.disabled=fightBooking||!cleared;$('#tapeClearance').classList.toggle('recovery-needed',needsEnergy);const rematchRemaining=opponentRematchRemaining(f.o);if(rematchRemaining>0)$('#tapeClearance').dataset.rematchUntil=Date.now()+rematchRemaining;else delete $('#tapeClearance').dataset.rematchUntil;$('#tapeClearance').textContent=rematchRemaining>0?`REMATCH IN ${rematchTimeLabel(rematchRemaining)}`:f.o.selfProfile?'YOUR FIGHTER · CANNOT FIGHT YOURSELF':combatStatsPending(f.o)?'FIGHTER STATS AWAITING SYNC':!opponentCleared?(f.o.titleCooldown?(f.o.championDefense?'TITLE DEFENSE USED · AVAILABLE AT MIDNIGHT':'TITLE ATTEMPT USED · AVAILABLE AT MIDNIGHT'):'MATCHUP UNAVAILABLE'):!fightsLeft?'DAILY FIGHT LIMIT REACHED · NEW FIGHTS AT LOCAL MIDNIGHT':state.health<MINIMUM_FIGHT_HEALTH?`MEDICAL CLEARANCE REQUIRES ${MINIMUM_FIGHT_HEALTH} HEALTH`:needsEnergy?`0 ENERGY · CHARGING AUTOMATICALLY · ${LOGIC.formatCountdown(LOGIC.recoveryTimeRemaining(state.energy,state.maxEnergy,state.energyRecoveryAt,energyRecoveryInterval()))}`:startingCondition<100?`LIMITED CLEARANCE · ${startingCondition}% STARTING CONDITION`:`CLEARED · FIGHT USES UP TO ${FIGHT_ENERGY_COST} ENERGY`;
    const odds=LOGIC.matchupOdds({player:f.player,opponent:combatStatsPending(f.o)?null:f.opp,playerCondition:f.playerCondition,opponentCondition:f.oppCondition}),playerFavorite=!!odds&&odds.playerProbability>.5,oppFavorite=!!odds&&odds.playerProbability<.5;$('#tapeStatsPlayerMeta').textContent=statsFighterBio({city:state.fighterCity,style:state.fighterStyle,wins:state.wins,losses:state.losses,favorite:playerFavorite,even:!playerFavorite&&!oppFavorite});$('#tapeStatsOppMeta').textContent=statsFighterBio({city:f.o.networkCity,country:f.o.country,style:f.o.tendency,wins:f.o.wins,losses:f.o.losses,favorite:oppFavorite,showEven:false,even:!playerFavorite&&!oppFavorite});
    const edge=(f.player.power+f.player.speed+f.player.chin+f.player.cardio)-(f.opp.power+f.opp.speed+f.opp.chin+f.opp.cardio),matchup=edge>4?'YOU HAVE THE STATISTICAL EDGE':edge<-4?'OPPONENT HAS THE STATISTICAL EDGE':'ATTRIBUTES ARE EVENLY MATCHED',titleAction=f.o.titleMode==='defense'?'DEFEND THE TITLE':f.o.titleMode==='rematch'?'RECLAIM THE TITLE':'FIGHT FOR THE TITLE';$('#walkoutText').textContent=rookieShowcase?ROOKIE_SHOWCASE.headline:firstContract?FIRST_CONTRACT.headline:matchup;$('#tapeFightBtn').textContent='SET FIGHT PLAN';$('#opponentProfileFight').textContent=titleBout?titleAction:'START FIGHT';renderTapeBreakdown();renderOpponentProfile(f);
  }

  function renderProfileSponsor({wallpaper,surface},sponsor){
    surface.classList.toggle('sponsored',!!sponsor);
    wallpaper.hidden=!sponsor;wallpaper.style.backgroundImage=sponsor?`url("${sponsorLogo(sponsor)}")`:'';
  }
  function renderProfileAttributes({chart,totalLabel,legend},stats){
    const attributes=[['power','var(--attribute-power)'],['speed','var(--attribute-speed)'],['chin','var(--attribute-chin)'],['cardio','var(--attribute-cardio)']].map(([key,color])=>({key,color,value:Math.max(0,Number(stats[key])||0)}));
    legend.innerHTML=attributes.map(({key,color,value})=>`<div style="--attribute-color:${color}"><small>${key.toUpperCase()}</small><b>${formatStat(value)}</b></div>`).join('');
    if(!chart)return;
    const total=attributes.reduce((sum,attribute)=>sum+attribute.value,0);let offset=0;
    const segments=attributes.map(({color,value})=>{const start=offset;offset+=total?value/total*100:0;return `${color} ${start}% ${offset}%`});
    chart.style.background=total?`conic-gradient(${segments.join(',')})`:'#30475c';totalLabel.textContent=formatStat(total);
    chart.setAttribute('aria-label',`Total attributes ${formatStat(total)}: ${attributes.map(({key,value})=>`${key} ${formatStat(value)}`).join(', ')}`);
  }
  function renderOpponentProfile(f){
    careerView.preview(f.o);
    $('#opponentProfileAvatar').src=silhouetteForOpponent(f.o);$('#opponentProfileAvatar').alt=`${f.o.name} portrait`;
    $('#opponentProfileName').textContent=f.o.networkHandle||f.o.name;$('#opponentProfileName').title=f.o.networkHandle||f.o.name;
    $('#opponentProfileMeta').textContent=`LVL ${f.o.tier}`;$('#opponentProfileRecord').textContent=`${f.o.wins}-${f.o.losses}`;$('#opponentProfileStyle').textContent=f.o.tag||'UNKNOWN STYLE';
    const location=networkOpponentLocation(f.o)?.name||(f.o.country?opponentCountry(f.o.country).name:'Cage Circuit');$('#opponentProfileCity').textContent=location;
    renderProfileAttributes({chart:$('#opponentAttributeDonut'),totalLabel:$('#opponentAttributeTotal'),legend:$('#opponentProfileStats')},f.opp);
    const sponsorPost=f.o.sourceProfileId&&sharedSocialPosts.find(post=>post.targetProfileId===f.o.sourceProfileId&&post.sponsorId),sponsor=f.o.selfProfile?endorsementDefs.find(item=>item.id===state.activeEndorsement?.id):sponsorPost&&sponsorPost.kind!=='sponsor-drop'?endorsementDefs.find(item=>item.id===sponsorPost.sponsorId):null;
    renderProfileSponsor({wallpaper:$('#opponentProfileSponsorWallpaper'),surface:$('#opponentProfileVisual')},sponsor);
    renderStatsFightSkin('#opponentProfileSkin',f.o.fightSkinAura||0,{compact:true});
    const statsPending=combatStatsPending(f.o);$('#opponentProfileRewards').hidden=statsPending||!!f.o.selfProfile;$('#tapeAgentRead').hidden=statsPending||!!f.o.selfProfile;
    if(statsPending){$('#opponentAttributeDonut').style.background='#30475c';$('#opponentAttributeTotal').textContent='—';$('#opponentAttributeDonut').setAttribute('aria-label','Attributes awaiting sync');$('#opponentProfileStats').innerHTML=['power','speed','chin','cardio'].map(key=>`<div><small>${key.toUpperCase()}</small><b>—</b></div>`).join('')}
    $('#opponentProfileRewards').textContent=$('#tapeXpStatus').textContent.replace('WIN REWARD · ','Win reward: ').replaceAll(' · ', ', ');
    const clearance=$('#tapeClearance').textContent.replace('CLEARED · FIGHT USES UP TO','Costs up to').replace(' ENERGY',' energy');
    $('#opponentProfileClearance').textContent=clearance+($('#opponentProfileFight').disabled?'':'. Starting commits you to this fight.');
  }

  function renderDesktopCorner(){
    if(!desktop.active()){globalThis.CAGE_POSTER?.clear();return}
    desktop.corner(fight.o);
    if(fight.poster)CAGE_POSTER.show($('#tapeStage .matchup-poster'),fight.poster,$('#sharePosterBtn'));
  }
  function showFightStage(stage){['tapeStage','planStage','liveStage','winnerStage'].forEach(id=>$('#'+id).classList.toggle('hidden',id!==stage));
    if(stage!=='winnerStage')globalThis.CAGE_POSTER?.clear();
    if(stage==='planStage'&&desktop.active())renderDesktopCorner();
    if(stage==='tapeStage'&&fight?.poster)CAGE_POSTER.show($('#tapeStage .matchup-poster'),fight.poster,$('#sharePosterBtn'));
    $('#opponentProfileModal').classList.toggle('open',stage==='opponentProfileModal');$('#opponentProfileModal').setAttribute('aria-hidden',String(stage!=='opponentProfileModal'));walkoutMusic.setScene('off',effectiveAura());if(stage==='planStage'){walkoutPending=false;$('#fightPlanConfirm').disabled=false;$('#quickSim').disabled=false;$$('[data-plan-setting]').forEach(button=>button.disabled=false);renderLockerMusic()}}
  const fightPlanFeature=globalThis.CAGE_FIGHT_PLAN.createFightPlanFeature({$,$$,getFight:()=>fight,getState:()=>state,isCombatLocked:()=>combatLocked,currentStyle,escapeHtml,showFightStage,saveState,trackEvent,tap:()=>sfx.tap(),beginFight:beginPlannedFight});
  function fightPlanLabel(plan=fight?.gamePlan){return fightPlanFeature.label(plan)}
  function beginFightPlan(){
    ensureDailyCounters();
    const hint=$('#fightPlanHint');
    const goal=state.careerGoals.daily.goals[1];
    const eligible=fight&&fight.o.min>=fight.playerLevelAtBooking&&goal.count<goal.target;
    hint.classList.toggle('active-plan-goal',Boolean(eligible));
    hint.textContent=eligible?'Daily goal · '+goal.label+' · +1 Aura':'Choose your opening strategy.';
    fightPlanFeature.begin();
    $('#planStage .page-scroll').scrollTop=0;
  }
  function selectFightPlanSetting(setting,value){if(!walkoutPending)fightPlanFeature.select(setting,value)}
  function renderLockerMusic(){
    $('#entranceMusicTrackName').textContent=globalThis.CAGE_MUSIC.trackNameFor(effectiveAura());
    $('#entranceMusicState').textContent=!walkoutMusic.supported?'UNAVAILABLE':walkoutMusic.enabled?'ON':'OFF';
    const toggle=$('#lockerMusicToggle');toggle.disabled=!walkoutMusic.supported;toggle.innerHTML=walkoutMusic.enabled?'<i class="ti ti-music" aria-hidden="true"></i> MUSIC ON':'<i class="ti ti-music-off" aria-hidden="true"></i> MUSIC OFF';toggle.setAttribute('aria-pressed',String(walkoutMusic.enabled));
    $('#lockerMusicVolume').value=Math.round(walkoutMusic.volume*100);$('#lockerMusicVolume').disabled=!walkoutMusic.supported||!walkoutMusic.enabled;
    $('#lockerMusicStatus').textContent=!walkoutMusic.supported?'Music is unavailable in this browser.':'Plays during your walkout.';
  }
  $('#lockerMusicToggle').addEventListener('click',()=>{walkoutMusic.setEnabled(!walkoutMusic.enabled);renderLockerMusic()});
  $('#homeMusicPreview').disabled=!walkoutMusic.supported;
  $('#homeMusicPreview').addEventListener('click',()=>{
    if(homeMusicPreviewTimer!==null){stopHomeMusicPreview();return}
    walkoutMusic.preview(effectiveAura());
    $('#homeMusicPreview').textContent='■ STOP';$('#homeMusicPreview').setAttribute('aria-pressed','true');$('#homeMusicPreview').setAttribute('aria-label','Stop entrance music');
    const started=performance.now();updateHomeMusicMeter();
    homeMusicMeterTimer=setInterval(()=>updateHomeMusicMeter((performance.now()-started)/1000),100);
    homeMusicPreviewTimer=setTimeout(stopHomeMusicPreview,12000);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHomeMusicPreview()});
  window.addEventListener('pagehide',stopHomeMusicPreview);
  $('#lockerMusicVolume').addEventListener('input',event=>walkoutMusic.setVolume(Number(event.target.value)/100));
  renderLockerMusic();
  function walkoutCrowdMessage(aura){
    if(aura>=99)return 'A deafening roar shakes the arena. They know a legend has arrived.';
    if(aura>=80)return 'The arena erupts. Your name echoes through the stands.';
    if(aura>=60)return 'The crowd is on its feet, cheering your arrival.';
    if(aura>=40)return 'Cheers build as fans recognize you on the walk to the cage.';
    return 'The fans give you polite applause as you approach the cage.';
  }
  function confirmFightPlan(mode='planned'){
    if(!fight||walkoutPending)return;
    if(fight.ended||fight.rounds?.length||fight.pausedRound)return;
    fight.mode=mode==='live'&&!fight.tryout&&!isTutorialShowcase(fight,state)?'live':'planned';
    $('#quickSim').disabled=true;
    walkoutPending=true;$('#fightPlanConfirm').disabled=true;$$('[data-plan-setting]').forEach(button=>button.disabled=true);renderLockerMusic();
    const bout=fight,modal=$('#walkoutModal'),message=$('#walkoutMessage'),progress=$('#walkoutProgress'),musicOn=walkoutMusic.enabled&&walkoutMusic.supported,opening=bout.o?.rookieShowcase===true,duration=opening?1500:3000;
    modal.style.setProperty('--walkout-kit',currentAuraFightSkin().accent);
    modal.style.setProperty('--walkout-duration',`${duration}ms`);
    $('#walkoutTitle').textContent='LEAVE THE LOCKER ROOM';message.textContent='Plan locked. Time to put it to work.';progress.setAttribute('aria-valuenow','0');
    modal.classList.remove('open');void modal.offsetWidth;modal.classList.add('open');modal.setAttribute('aria-hidden','false');$('#walkoutModal .walkout-dialog').focus();
    walkoutMusic.setScene('walkout',effectiveAura());
    if(opening){$('#walkoutTitle').textContent='YOUR FIRST WALKOUT';message.textContent='The crowd is waiting. Step into the cage.'}else{
    scheduleFight(()=>{$('#walkoutTitle').textContent='MAKE YOUR ENTRANCE';message.textContent=musicOn?'Your entrance music hits. You head toward the cage.':'You walk silently toward the cage.';progress.setAttribute('aria-valuenow','25')},750);
    scheduleFight(()=>{$('#walkoutTitle').textContent='HEAR THE CROWD';message.textContent=walkoutCrowdMessage(effectiveAura());progress.setAttribute('aria-valuenow','50')},1500);
    scheduleFight(()=>{$('#walkoutTitle').textContent='ENTER THE CAGE';message.textContent='You step inside. Time to go to work.';progress.setAttribute('aria-valuenow','75')},2250);
    }
    scheduleFight(()=>walkoutMusic.stop(),duration-200);
    scheduleFight(()=>{if(fight!==bout||!walkoutPending)return;progress.setAttribute('aria-valuenow','100');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');walkoutPending=false;fightPlanFeature.confirm()},duration);
  }
  function offerRookieShowcase(){
    if(!state.nameLocked||!state.rookieShowcasePending||state.pendingFight)return false;
    const opponent=ensureRookieShowcaseOpponent();if(!opponent||!opponentAvailable(opponent))return false;
    navTo('fight');requestAnimationFrame(()=>openTaleOfTape(opponent));return true;
  }
  function offerFirstContractOpponent(){
    if(!state.nameLocked||!state.firstContractPending||state.pendingFight||fight)return false;
    const opponent=ensureFirstContractOpponent();if(!opponent||!opponentAvailable(opponent))return false;
    saveState();navTo('fight','replace');requestAnimationFrame(()=>openTaleOfTape(opponent));return true;
  }
  function openTaleOfTape(o,options={}){
    if(combatLocked||fightBooking)return;
    const fromFeed=options.fromFeed===true;
    closeTapeStats(false);closeTapeBreakdown(false);clearFightTimers();fight=createFight(o);if(fromFeed&&/^shared-\d+$/.test(String(options.feedChallengePostId||'')))fight.feedChallengePostId=String(options.feedChallengePostId);combatLocked=false;fightTimelineIndex=0;trackEvent('fight_matchup_viewed',{opponent_key:o.key,opponent_archetype:o.tendency,is_rematch:(o.meetings||0)>0,is_title:!!o.globalChampionship,rookie_showcase:!!o.rookieShowcase,first_contract:!!o.firstContract});$('#opponentProfileBack').textContent=fromFeed?'BACK TO FEED':'GO BACK';showFightStage('opponentProfileModal');$('#opponentProfileModal').scrollTop=0;
    $('.opponent-profile-card').scrollTop=0;
    $('.opponent-profile-skin').open=false;
    fillTape(fight);
    $('#opponentProfileBack').focus({preventScroll:true});
    writeHistory('preview','push');sfx.tap();
  }
  function closeFightPreview(){const fromHistory=arguments[0]===true;if(combatLocked||fightBooking)return;if(!fromHistory&&history.state?.[HISTORY_KEY]&&history.state.layer==='preview'){history.back();return}closeTapeStats(false);closeTapeBreakdown(false);clearFightTimers();$('#opponentProfileModal').classList.remove('open');$('#opponentProfileModal').setAttribute('aria-hidden','true');$('#opponentProfileBack').textContent='GO BACK';fight=null;sfx.tap()}
  function nonTitleOpponent(opponent){return {...opponent,globalChampionship:false,championDefense:false,titleMode:'ranked',titleName:'',titleCooldown:false,formerChampionRematch:false,challengeEligible:false,defenses:0}}
  async function commitFight(o=fight?.o){
    if(!o)return;
    if(combatStatsPending(o)){toast('FIGHTER STATS AWAITING SYNC · TRY AGAIN AFTER THEY RETURN','#ffcf78');return}
    if(combatLocked||fightBooking||state.pendingFight)return;
    const rematchRemaining=opponentRematchRemaining(o);if(rematchRemaining>0){toast(`NO REMATCH · AVAILABLE IN ${rematchTimeLabel(rematchRemaining)}`,'#ffcf78');fillTape(fight);return}
    if(!opponentAvailable(o)){toast(o.globalChampionship?(o.titleCooldown?(sharedChampionship?.is_champion?'Your title defense is complete for today.':championshipResetCopy(sharedChampionship)):'That title matchup is not currently available.'):`${o.name} is not currently available.`,'#ffb157');return}
    if(sessionsLeft('fight',DAILY_FIGHT_LIMIT)<1){toast('Daily fight limit reached. New fights unlock at local midnight.','#ff766d');fillTape(fight);return}
    if(state.health<MINIMUM_FIGHT_HEALTH){toast(`You need at least ${MINIMUM_FIGHT_HEALTH} health to be cleared.`,'#ff766d');return}
    if(!hasActionEnergy()){toast('You cannot fight at 0 Energy. Charging automatically.','#ff766d');return}
fightBooking=true;$('#opponentProfileFight').disabled=true;$('#opponentProfileBack').disabled=true;
    try{
let championshipBout=null;if(o.globalChampionship){$('#opponentProfileFight').textContent='BOOKING TITLE FIGHT…';try{if(!await connectSharedSocial(true))throw new Error(sharedSocialError||'Cage Network connection required.');championshipBout=await SHARED_FEED.beginChampionshipBout(o.sourceProfileId);if(!championshipBout?.challenge_id)throw new Error('The title fight could not be booked.')}catch(error){if(o.championDefense&&String(error?.message||error).includes('That ranked fighter is not available for a title defense')){o=nonTitleOpponent(o);championshipBout=null;fight.o=o;fillTape(fight);toast('NON-TITLE FIGHT · YOUR BELT IS NOT ON THE LINE','#78dfff')}else{toast(fighterSessionMessage(error),'#ff766d');fillTape(fight);return}}}
    const booking=LOGIC.bookFight(state,o.key,FIGHT_ENERGY_COST,Date.now(),MINIMUM_ACTION_ENERGY_EXCLUSIVE);if(!booking.ok){if(booking.reason==='energy')toast('You cannot fight at 0 Energy. Charging automatically.','#ff766d');return}
    if(o.rookieShowcase)state.rookieShowcasePending=false;if(o.firstContract)state.firstContractPending=false;
    if(championshipBout)Object.assign(state.pendingFight,{challengeId:championshipBout.challenge_id,challengerId:championshipBout.challenger_id,playerIsChampion:championshipBout.player_is_champion===true});
    if(championshipBout){const event=o.titleMode==='defense'?'title_defense_started':o.titleMode==='rematch'?'title_rematch_started':'title_challenge_started';trackEvent(event,{opponent_id:o.sourceProfileId})}
    const feedChallengePostId=fight.feedChallengePostId;initAudio();clearFightTimers();fight=createFight(o);state.pendingFight.rankingSnapshot={...fight.rankingSnapshot};state.pendingFight.attributeRewardContext={...fight.attributeRewardContext};fight.championshipBout=championshipBout;if(feedChallengePostId)fight.feedChallengePostId=feedChallengePostId;combatLocked=true;fightTimelineIndex=0;trackEvent('fight_started',{fight_mode:'planned',player_archetype:state.fighterStyle,opponent_key:o.key,opponent_archetype:o.tendency,is_rematch:(o.meetings||0)>0,is_title:!!o.globalChampionship,rookie_showcase:!!o.rookieShowcase,first_contract:!!o.firstContract,energy_spent:booking.energySpent});
    $('#fightOverlay').classList.add('active');$('#actionFeed').innerHTML='';$('#cornerChoice').innerHTML='';writeHistory('fight','replace');sfx.tap();saveState();updateUI();fillTape(fight);
    if(desktop.active()){
      beginFightPlan();
      $('#planStage .page-scroll').focus({preventScroll:true});
    }else{
      showFightStage('tapeStage');$('#tapeStage').scrollTop=0;$('#tapeFightBtn').focus();
    }
    }finally{fightBooking=false;$('#opponentProfileBack').disabled=false;if(!combatLocked&&fight)fillTape(fight)}
  }

  function forfeitFight(){
    if(!fightExitGuarded())return;closeForfeitFightDialog();fight.forfeited=true;fight.winner='opp';fight.method='FORFEIT';fight.finishRound=fight.timeline[fightTimelineIndex]?.round||Math.max(1,fight.rounds.length);fight.finishClock=fight.timeline[fightTimelineIndex]?.clock||'5:00';fight.pausedRound=null;trackEvent('fight_forfeited',{round_number:fight.finishRound,opponent_archetype:fight.o.tendency,is_title:!!fight.o.globalChampionship});finishFightSimulation();
  }

  function haymakerChance(sim){
    const edge=(sim.player.power-sim.opp.chin)*.012+(sim.player.speed-sim.opp.speed)*.006;
    return clamp(.08+edge+sim.playerCondition*.0006+(100-sim.oppCondition)*.001+(state.fighterStyle==='striker'?.02:0),.08,.45);
  }
  function resetBloodSportBurst(){const layer=$('#bloodSportBurst');if(!layer)return;clearTimeout(layer._clearTimer);layer.classList.remove('active');layer.replaceChildren()}
  function prepareLiveFight(){
    $('#livePlayerStyle').textContent=String(currentStyle()?.name||state.fighterStyle||'UNKNOWN STYLE').toUpperCase();
    const intro=$('#roundInterstitial'),playerCondition=Math.round(fight.startingPlayerCondition??fight.timeline.find(item=>item.playerCondition!=null)?.playerCondition??fight.playerCondition),liveCard=$('#liveStage .live-card');liveCard.style.setProperty('--player-accent',currentAuraFightSkin().accent);liveCard.style.setProperty('--opponent-accent',fight.o.network?fighterAccent(fight.o.networkCity):fight.o.color||DEFAULT_FIGHTER_ACCENT);intro.classList.remove('active','leaving');intro.setAttribute('aria-hidden','true');resetBloodSportBurst();showFightStage('liveStage');setFightDecisionFocus(false);$('#livePlayerName').textContent=fight.player.name;$('#liveOppName').textContent=fight.opp.name;$('#liveOppStyle').textContent=fight.o.tag||'UNKNOWN STYLE';$('#livePlayerCondition').style.width=`${playerCondition}%`;$('#liveOppCondition').style.width='100%';$('#livePlayerConditionText').textContent=`${playerCondition}% CONDITION`;$('#liveOppConditionText').textContent='100% CONDITION';
  }
  function isTutorialShowcase(sim,career){
    return sim.o.rookieShowcase===true&&sim.o.key===ROOKIE_SHOWCASE.key&&!sim.o.network&&(sim.o.meetings||0)===0&&career.wins+career.losses===0;
  }
  function simulateProtectedShowcase(sim){
    // Select a complete winning simulation before playback, never relabel a loss.
    // Bound retries so even a pathological random source cannot stall onboarding.
    for(let attempt=0;attempt<24;attempt++){
      const candidate=structuredClone(sim);
      for(let round=1;round<=FIGHT_ROUNDS&&!candidate.winner;round++)simulateRound(candidate,round,plannedStyleForRound(candidate,round));
      if(!candidate.winner)settleFightDecision(candidate);
      if(candidate.winner==='player'){Object.assign(sim,candidate);return}
    }
    simulateTutorialShowcase(sim);
  }
  function simulateTutorialShowcase(sim){
    // Script only the first-career showcase; keep its timeline and scorecard consistent.
    const style=state.fighterStyle||'striker',player=emptyFightStats(),opp=emptyFightStats();
    sim.planAssessment=LOGIC.combatPlanRound({fighter:sim.player,opponent:sim.opp,plan:sim.gamePlan,style,opponentStyle:'striker',round:1}).assessment;
    sim.plans.push(style);sim.lastPlan=style;sim.timeline.push({type:'roundStart',round:1,clock:'5:00',scripted:true});
    const lines=[`${sim.player.name} takes the center and establishes the range.`,`${sim.opp.name} reaches with a jab. ${sim.player.name} slips outside.`,style==='grappler'?`${sim.player.name} takes Vaso down and settles into top position.`:`${sim.player.name} backs Vaso toward the fence with a sharp combination.`,`${sim.player.name} keeps the pressure controlled and lands clean shots.`,`${sim.opp.name} shells up under the unanswered punches.`];
    lines.forEach((text,index)=>{const landed=index!==1,damage=landed?18:0;const stats=landed?player:opp;stats.attempted++;if(landed){stats.landed++;stats.damage+=damage;sim.oppCondition=Math.max(0,sim.oppCondition-damage)}if(style==='grappler'&&index===2){player.takedowns++;player.control+=20}sim.timeline.push({type:'action',sound:[null,'miss',style==='grappler'?'takedown':'cross','hook','jab'][index],round:1,clock:['4:42','4:18','3:51','3:25','3:02'][index],text,className:landed?'player':'opp',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,landed,side:landed?'player':'opp',healthDamage:0})});
    sim.rounds.push({round:1,plan:style,player,opp,scoreP:10,scoreO:9});addFightStats(sim.totals.player,player);addFightStats(sim.totals.opp,opp);
    sim.winner='player';sim.method='TKO';sim.finishRound=1;sim.finishClock='2:58';sim.finalDecisionPending=false;
    sim.timeline.push({type:'ko',round:1,clock:'2:58',text:`THE REFEREE STEPS IN! ${sim.player.name} wins the opening showcase!`,className:'ko',playerCondition:sim.playerCondition,oppCondition:sim.oppCondition,healthDamage:0});
  }
  function beginPlannedFight(){
    if(!fight||fight.ended||fight.rounds.length||fight.pausedRound)return;fight.openingApproach=fightPlanLabel(fight.gamePlan).toLowerCase();fight.tendencyRevealed=true;
    const defendingPlan=LOGIC.normalizeFightPlan(fight.gamePlan);
    if(!fight.tryout)Promise.resolve().then(()=>SHARED_FEED.saveDefendingPlan(defendingPlan)).catch(()=>{});
    fight.startingPlayerCondition=fight.playerCondition;
    if(fight.tryout)simulateTryout(fight);
    else if(isTutorialShowcase(fight,state))simulateProtectedShowcase(fight);
    else if(fight.mode==='live')simulateRound(fight,1);
    else for(let round=1;round<=FIGHT_ROUNDS&&!fight.winner;round++)simulateRound(fight,round);
    prepareLiveFight();
    setupBroadcast();
    trackEvent('fight_planned_sim_started',{fight_mode:fight.mode,player_archetype:state.fighterStyle,pace:fight.gamePlan.pace,offense:fight.gamePlan.offense,tactics:fight.gamePlan.tactics,rounds_simulated:fight.rounds.length});
    fightTimelineIndex=0;playFightTimeline(0);
  }
  function setFightDecisionFocus(active){const card=$('#liveStage .live-card');if(card)card.classList.toggle('decision-active',!!active)}
  function cornerAdvice(sim){
    const last=sim.rounds.at(-1),score=LOGIC.fightScore(sim.rounds);
    const plan=sim.roundPlan||sim.gamePlan,behind=score.player<score.opponent,ahead=score.player>score.opponent;
    const hurt=sim.playerCondition<=35||last.opp.kd>0;
    const fullPressure=plan.offense==='aggressive'&&plan.pace==='fast';
    const measured=plan.offense==='conservative'&&plan.pace==='slow';
    const push=(hurt||ahead)?measured:!fullPressure;
    const options=[
      {id:'keep',label:'Stay the course',plan:{...plan}},
      {id:'tempo',label:push?(plan.pace==='fast'?'Turn up the pressure':'Push the pace'):'Settle down',plan:{...plan,pace:push?'fast':'slow',offense:push?'aggressive':'conservative'}},
      {id:'adjust',label:plan.tactics==='adapt'?'Trust your style':'Adapt to them',plan:{...plan,tactics:plan.tactics==='adapt'?'stick':'adapt'}}
    ];
    const outworked=last.opp.landed>last.player.landed;
    let pick='keep',line;
    if(hurt&&!push){
      pick='tempo';line='That round took a toll. Ease off and give them fewer openings.';
    }else if(hurt){
      line='We’ve taken plenty of damage. Keep it measured and give them fewer openings.';
    }else if(behind&&push){
      pick='tempo';line=outworked?'They landed '+last.opp.landed+' to our '+last.player.landed+'. We need more activity to get this back.':'We’re down on my card. Push the pace and give the judges a reason to look our way.';
    }else if(last.opp.takedowns>last.player.takedowns||last.scoreP<last.scoreO){
      pick='adjust';line=(last.opp.takedowns>last.player.takedowns?'They got us to the mat. ':'They took that round. ')+(plan.tactics==='adapt'?'Go back to the style you know best.':'Change the matchup. Make them adjust to us.');
    }else if(ahead&&!push){
      pick='tempo';line='We’ve got the lead. Slow it down and make them take the risks.';
    }else{
      line=last.player.kd?'That knockdown made the difference. Keep making them come to you.':ahead?'We’re ahead. Keep the same rhythm and make them chase us.':'It’s close. Keep your rhythm and make every exchange count.';
    }
    return {score,options,pick,line};
  }
  function showDecision(html){
    const box=$('#cornerChoice');setFightDecisionFocus(true);
    box.innerHTML=html;box.scrollTop=0;box.focus({preventScroll:true});
    const feed=$('#actionFeed');feed.scrollTop=feed.scrollHeight;
  }
  function showCornerChoice(){
    if(!fight||fight.ended||fight.winner||fight.mode!=='live'||fight.pausedRound||fight.cornerOptions)return;
    const next=fight.rounds.length+1,{score,options,pick,line}=cornerAdvice(fight);
    fight.cornerOptions=options;
    const buttons=options.map(option=>{
      const recommended=pick===option.id;
      return `<button type="button" class="bout-call${recommended?' recommended':''}" data-fight-plan="${option.id}">
        <b>${option.label}</b>${recommended?'<em>Vega’s pick</em>':''}<small>${fightPlanLabel(option.plan)}</small></button>`;
    }).join('');
    showDecision(`<section class="bout-decision">
      <div class="call-kicker">Round ${next} <span>Corner score · You ${score.player}–${score.opponent}</span></div>
      <div class="corner-vega"><img src="${$('#trainingRoom .coach-note img').src}" alt=""><div><h3>Coach Vega</h3><p>${line}</p></div></div>
      ${buttons}</section>`);
  }
  function chooseCornerPlan(planId){
    const choice=fight?.cornerOptions?.find(option=>option.id===planId);
    if(!choice||fight.ended||fight.winner)return;
    const next=fight.rounds.length+1;
    fight.cornerOptions=null;fight.roundPlan=choice.plan;
    trackEvent('fight_strategy_selected',{round_number:next,plan_id:planId,...choice.plan});
    setFightDecisionFocus(false);$('#cornerChoice').replaceChildren();
    simulateRound(fight,next);playFightTimeline(fightTimelineIndex);
  }
  function fightMomentChance(choice){
    const stat=choice.stat||'speed',styleBonus=choice.styles?.includes(state.fighterStyle)?.04:0;
    const condition=(fight.playerCondition-fight.oppCondition)*.001;
    return clamp(choice.base+styleBonus+(fight.player[stat]-fight.opp[stat])*.018+fightFocusModifier(fight)+condition,.22,.90);
  }
  function showFightMoment(item){
    if(!fight?.pausedRound||fight.ended||fight.pendingMoment)return;
    const def=fightMomentDefs[item.moment];fight.pendingMoment=item;
    const buttons=def.choices.map(option=>`<button type="button" class="bout-call" data-fight-moment="${option.id}">
      <b>${escapeHtml(option.label)}</b><em>${Math.round(fightMomentChance(option)*100)}%</em>
      <small>${option.risk} · ${option.stat}</small></button>`).join('');
    showDecision(`<section class="bout-decision"><div class="call-kicker">Fight moment <span>Success odds</span></div>
      <h3>${def.title}</h3><p>${def.prompt}</p>${buttons}</section>`);sfx.tap();
  }
  function addMomentStats(stats,damage,control,takedown=0){
    if(damage||takedown){stats.attempted++;stats.landed++}
    if(damage){stats.damage+=damage;if(!takedown)stats.sig++}
    stats.control+=control;stats.takedowns+=takedown;
  }
  function fightMomentEffectChips({damage=0,selfDamage=0,control=0,oppControl=0,takedown=0}={}){
    const chips=[];if(damage)chips.push(`+${damage} DAMAGE`);if(selfDamage)chips.push(`-${selfDamage} CONDITION`);if(control)chips.push(`+${control}s CONTROL`);if(oppControl)chips.push(`OPP +${oppControl}s CONTROL`);if(takedown)chips.push(`+${takedown} TAKEDOWN`);if(!chips.length)chips.push('POSITION RESET');return chips;
  }
  function pulseFightCondition(target){
    const bar=$(target==='player'?'#livePlayerCondition':'#liveOppCondition');if(!bar)return;bar.classList.remove('moment-impact');void bar.offsetWidth;bar.classList.add('moment-impact');
  }
  function resolveFightMoment(choiceId){
    if(!fight?.pendingMoment||!fight.pausedRound||fight.ended)return;
    const item=fight.pendingMoment,choice=fightMomentDefs[item.moment].choices.find(option=>option.id===choiceId);
    if(!choice)return;
    const success=Math.random()<fightMomentChance(choice),effect=success?choice.success:choice.fail;
    const {damage=0,selfDamage=0,control=0,oppControl=0,takedown=0}=effect;
    const {stats,sequence}=fight.pausedRound;
    fight.pendingMoment=null;fight.resolvedMoments.push(item.round);
    // Only the round owns these stats until its normal scoring step.
    addMomentStats(stats.player,damage,control,takedown);
    addMomentStats(stats.opp,selfDamage,oppControl);
    fight.playerCondition=clamp(fight.playerCondition-selfDamage,0,100);
    fight.oppCondition=clamp(fight.oppCondition-damage,0,100);
    if(success&&choice.id==='shell')fight.rocked.player=0;
    trackEvent('fight_moment_selected',{round_number:item.round,moment_id:item.moment,choice_id:choice.id,outcome:success?'success':'failure',player_archetype:state.fighterStyle});
    const chips=fightMomentEffectChips(effect),result=success?'Worked':'Countered';
    const event={type:'action',sound:takedown?'takedown':damage||selfDamage?'hook':null,clock:item.clock,text:choice.label+' · '+result+' · '+chips.join(' · '),className:success?'big':'opp',
      playerCondition:fight.playerCondition,oppCondition:fight.oppCondition,side:success?'player':'opp',landed:Boolean(damage||selfDamage||control||oppControl),
      healthDamage:selfDamage?LOGIC.liveFightHealthDamage({landed:true}):0};
    appendFightLine(event);updateBroadcast(event);
    if(damage||selfDamage)pulseFightCondition(damage?'opp':'player');
    showDecision(`<section class="bout-decision call-result ${success?'success':'failure'}"><div class="call-kicker">${escapeHtml(choice.label)}</div><h3>${result}</h3><p>${chips.join(' · ')}</p></section>`);
    scheduleFight(()=>{
      if(!fight||fight.ended||fight.pausedRound?.sequence!==sequence)return;
      setFightDecisionFocus(false);$('#cornerChoice').replaceChildren();
      fight.pausedRound=null;sequence.next();playFightTimeline(fightTimelineIndex+1);
    },1550);
  }
  function showLastChanceDecision(){
    if(!fight?.finalDecisionPending||fight.lastChanceResolved||fight.ended)return;
    const score=LOGIC.fightScore(fight.rounds),chance=Math.round(haymakerChance(fight)*100);
    showDecision(`<section class="bout-decision"><div class="call-kicker">Final 10 seconds <span>You ${score.player}–${score.opponent}</span></div>
      <h3>Last chance</h3><p>Vega has you behind. A missed swing means a knockout loss.</p>
      <button type="button" class="bout-call" data-last-chance="discipline"><b>Stay disciplined</b><small>Go to the judges</small></button>
      <button type="button" class="bout-call" data-last-chance="haymaker"><b>Throw the haymaker</b><em>${chance}% to land</em><small>Risk a KO to turn the fight around</small></button></section>`);
  }
  function resolveLastChance(choice){
    if(!fight||fight.ended||!fight.finalDecisionPending||fight.lastChanceResolved||!['discipline','haymaker'].includes(choice))return;const startIndex=fightTimelineIndex;fight.lastChanceResolved=true;fight.resolvedMoments.push(3);setFightDecisionFocus(false);$('#cornerChoice').innerHTML='';
    if(choice==='discipline'){trackEvent('fight_last_chance_choice',{choice:'discipline',outcome:'decision'});settleFightDecision(fight);fight.timeline.splice(startIndex+1,0,{type:'closing',round:3,clock:'0:10'});playFightTimeline(startIndex+1);return}
    fight.crisisUsed=true;const landed=Math.random()<haymakerChance(fight),round=fight.rounds[fight.rounds.length-1];trackEvent('fight_last_chance_choice',{choice:'haymaker',outcome:landed?'landed':'missed'});round.player.attempted++;fight.totals.player.attempted++;
    if(!landed){const damage=Math.max(12,Math.round(16+fight.opp.power*.65));round.opp.attempted++;round.opp.landed++;round.opp.sig++;round.opp.kd++;round.opp.damage+=damage;fight.totals.opp.attempted++;fight.totals.opp.landed++;fight.totals.opp.sig++;fight.totals.opp.kd++;fight.totals.opp.damage+=damage;fight.playerCondition=0;fight.haymakerMiss=true;fight.winner='opp';fight.method='KO';fight.finishRound=3;fight.finishClock='0:04';fight.finalDecisionPending=false;fight.timeline.splice(startIndex+1,1,{type:'action',round:3,clock:'0:07',text:`${state.name} loads up—but ${fight.o.name} reads the final swing.`,className:'opp',playerCondition:fight.playerCondition,oppCondition:fight.oppCondition,side:'opp',healthDamage:LOGIC.liveFightHealthDamage({landed:true,knockdown:true})},{type:'ko',round:3,clock:'0:04',text:`COUNTER SHOT! ${state.name} is knocked out with seconds left.`,className:'ko',playerCondition:0,oppCondition:fight.oppCondition,healthDamage:LOGIC.liveFightHealthDamage({finish:'KO'})});playFightTimeline(startIndex+1);return}
    const damage=Math.max(18,Math.round((20+fight.player.power*.78)*rand(.9,1.18)));round.player.landed++;round.player.sig++;round.player.kd++;round.player.damage+=damage;fight.totals.player.landed++;fight.totals.player.sig++;fight.totals.player.kd++;fight.totals.player.damage+=damage;fight.oppCondition=clamp(fight.oppCondition-damage,0,100);scoreRoundState(round);fight.lastChanceLanded=true;Object.assign(fight.timeline[startIndex+1],{playerCondition:fight.playerCondition,oppCondition:fight.oppCondition});const finishChance=clamp(.22+(100-fight.oppCondition)*.004,.22,.68),knockout=fight.oppCondition<=0||Math.random()<finishChance;fight.timeline.splice(startIndex+1,0,{type:'action',round:3,clock:'0:06',text:`HAYMAKER LANDS! ${state.name} drops ${fight.o.name} with the fight slipping away!`,className:'big',playerCondition:fight.playerCondition,oppCondition:fight.oppCondition,big:true,landed:true,side:'player'});if(knockout){fight.winner='player';fight.method='KO';fight.finishRound=3;fight.finishClock='0:03';fight.finalDecisionPending=false;fight.timeline.splice(startIndex+2,1,{type:'ko',round:3,clock:'0:03',text:`IT'S OVER! ${state.name} steals it in the final seconds!`,className:'ko',playerCondition:fight.playerCondition,oppCondition:fight.oppCondition})}else settleFightDecision(fight);playFightTimeline(startIndex+1);
  }

  function applyLiveFightHealthDamage(item){
    const requested=Math.max(0,Math.round(Number(item?.healthDamage)||0));if(!requested||item.healthApplied)return 0;item.healthApplied=true;const before=state.health;state.health=clamp(state.health-requested,1,state.maxHealth);const lost=Math.max(0,Number((before-state.health).toFixed(2)));if(!lost)return 0;fight.healthLost=Number(((fight.healthLost||0)+lost).toFixed(2));$('#hudHealthText').textContent=`${Math.floor(state.health)}/${state.maxHealth}`;$('#hudHealthBar').style.width=(state.health/state.maxHealth*100)+'%';flashResource('health',lost);lastShownHealth=Math.floor(state.health);saveState();return lost;
  }
  function showBloodSportBurst(item){
    const majorDamage=LOGIC.liveFightHealthDamage({landed:true,knockdown:true}),layer=$('#bloodSportBurst');if(!layer||!(Number(item?.healthDamage)>=majorDamage))return;clearTimeout(layer._clearTimer);layer.classList.remove('active');layer.replaceChildren();const particles=document.createDocumentFragment(),count=item.type==='ko'?20:14;
    for(let i=0;i<count;i++){const particle=document.createElement('i');particle.style.setProperty('--blood-x',`${rand(-145,175)}px`);particle.style.setProperty('--blood-y',`${rand(-150,125)}px`);particle.style.setProperty('--blood-size',`${rand(3,8)}px`);particle.style.setProperty('--blood-delay',`${rint(0,85)}ms`);particle.style.setProperty('--blood-rotate',`${rint(-170,170)}deg`);particles.appendChild(particle)}
    layer.appendChild(particles);void layer.offsetWidth;layer.classList.add('active');layer._clearTimer=setTimeout(()=>resetBloodSportBurst(),760);
  }
  function appendFightLine(item){
    applyLiveFightHealthDamage(item);
    showBloodSportBurst(item);
    const feed=$('#actionFeed'),eventClass=String(item.className||'').trim(),divider=eventClass==='round-divider',summary=eventClass==='unofficial-score',consequential=!divider&&!summary&&/(^|\s)(opp|big|ko|rocked|plan-edge|plan-even|plan-exposed)(\s|$)/.test(eventClass),duplicateEligible=!divider&&!summary&&!consequential&&item.type==='action',previous=feed.lastElementChild,sameAsPrevious=duplicateEligible&&previous?.classList.contains('action-line')&&previous.dataset.fightText===String(item.text||'')&&previous.dataset.fightSide===String(item.side||'')&&previous.dataset.fightClass===eventClass;
    if(sameAsPrevious){const count=Math.max(1,Number(previous.dataset.repeatCount)||1)+1;previous.dataset.repeatCount=String(count);let tally=previous.querySelector('.action-repeat');if(!tally){tally=document.createElement('span');tally.className='action-repeat';previous.appendChild(tally)}tally.textContent=`×${count}`}else{const line=document.createElement('div');line.className=`action-line ${eventClass}${consequential?' consequential':''}`;line.dataset.fightText=String(item.text||'');line.dataset.fightSide=String(item.side||'');line.dataset.fightClass=eventClass;line.dataset.repeatCount='1';line.innerHTML=`<span class="stamp">${item.clock||''}</span>${consequential?'<span class="event-icon" aria-hidden="true">&#9888;&#65038;</span>':''}${item.text}`;feed.appendChild(line)}feed.scrollTop=feed.scrollHeight;
    if(item.playerCondition!=null){const p=Math.round(item.playerCondition),o=Math.round(item.oppCondition);$('#livePlayerCondition').style.width=p+'%';$('#liveOppCondition').style.width=o+'%';$('#livePlayerConditionText').textContent=p+'% CONDITION';$('#liveOppConditionText').textContent=o+'% CONDITION'}
    if(item.big||item.type==='ko')shake(true);
    try{window.CAGE_FIGHT_AUDIO?.play(audioCtx,item,fight?.mode!=='live')}catch(error){console.warn('Fight audio unavailable.',error)}
  }

  function showFightEventToast(item){
    if(item.type==='rocked'&&fight?.mode!=='live'){toast(`${String(item.fighterName||'FIGHTER').toUpperCase()} IS ROCKED!`,'#fff','','',1900,'fight-rocked-toast');return}
    if(!['ko','submission'].includes(item.type)||!fight?.winner)return;
    const winner=fight.winner==='player'?fight.player:fight.opp,loser=fight.winner==='player'?fight.opp:fight.player,playerWon=fight.winner==='player',message=item.type==='submission'?`${fightMethodLabel(fight).toUpperCase()} · ${winner.name.toUpperCase()} FORCES ${loser.name.toUpperCase()} TO TAP`:`${fight.method} · ${winner.name.toUpperCase()} STOPS ${loser.name.toUpperCase()}`;
    toast(message,'#fff','','',2400,`fight-finish-toast ${playerWon?'fight-finish-win':'fight-finish-loss'}`);
  }

  function unofficialScoreLine(round){
    const completed=fight.rounds.filter(item=>item.round<=round),score=LOGIC.fightScore(completed),leader=score.player>score.opponent?'YOU AHEAD':score.player<score.opponent?`${fight.o.name.toUpperCase()} AHEAD`:'EVEN';appendFightLine({clock:'',text:`<b>UNOFFICIAL SCORECARD · AFTER ROUND ${round}</b><span>YOU ${score.player} · ${escapeHtml(fight.o.name.toUpperCase())} ${score.opponent} · ${escapeHtml(leader)}</span>`,className:'unofficial-score'});
  }

  function showRoundInterstitial(round,resume){
    const intro=$('#roundInterstitial');
    if(!intro){resume();return}
    $('#roundInterstitialNumber').textContent=round;
    const score=$('#roundInterstitialScore');
    if(round===1)score.textContent=fight.o.globalChampionship?'WORLD CHAMPIONSHIP':'THE FIGHT STARTS NOW';
    else{
      const totals=LOGIC.fightScore(fight.rounds.filter(item=>item.round<round));
      const read=totals.player>totals.opponent?'YOU LEAD':totals.player<totals.opponent?'YOU TRAIL':'EVEN';
      score.textContent=`CORNER SCORE · ${read} ${totals.player}–${totals.opponent}`;
    }
    intro.classList.remove('leaving');intro.classList.add('active');intro.setAttribute('aria-hidden','false');
    scheduleFight(()=>{
      intro.classList.add('leaving');intro.classList.remove('active');
      scheduleFight(()=>{intro.classList.remove('leaving');intro.setAttribute('aria-hidden','true');resume()},300);
    },2000);
  }

  function setupBroadcast(){
    const title=!!fight.o.globalChampionship,card=$('#liveStage .live-card');
    card.classList.toggle('title-bout',title);card.classList.remove('closing');
    $('#boutLabel').textContent=title?'Title fight':'Fight night';
    $('#roundBanner').textContent=title?'WORLD CHAMPIONSHIP':'FIGHT NIGHT';
    $('#liveMode').textContent=fight.tryout?'Tryout':fight.mode==='live'?'Live':'Sim';
    $('#livePlayerArt').src=currentAvatar()?.asset||$('#heroFighterArt').src;
    $('#liveOppArt').src=silhouetteForOpponent(fight.o);
    fight.recentExchanges=[];
    updateBroadcast({type:'roundStart',round:1});
  }
  function updateBroadcast(item){
    desktop.broadcast(item);
    const swings=fight.recentExchanges,bar=$('#momentumBar'),label=$('#momentumLabel');
    if(item.type==='roundStart'){
      fight.momentumSide=0;swings.length=0;
      $('#livePlayerStyle').textContent=String(fight.plans[item.round-1]||state.fighterStyle).toUpperCase();
    }
    if(item.type==='action'&&item.side&&item.landed!=null){
      swings.push(item.landed?(item.side==='player'?1:-1)*(item.big?2:1):0);
      if(swings.length>4)swings.shift();
    }
    const total=swings.reduce((a,b)=>a+b,0),value=clamp(total,-4,4);
    bar.style.width=(Math.abs(value)*12.5)+'%';
    bar.style.left=(value>0?50-value*12.5:50)+'%';
    bar.classList.toggle('opponent',value<0);
    const shift=fight.momentumSide*total<0;
    if(total)fight.momentumSide=Math.sign(total);
    const highlight=item.type==='rocked'?'Rocked':item.type==='recovery'?'Recovered':
      item.big&&item.type==='action'&&item.landed?'Knockdown':shift?'Momentum shift':'';
    if(highlight){
      const side=item.side==='player'?'You':fight.opp.name;
      label.textContent=highlight+' · '+side;
    }else label.textContent=total===0?'Momentum even':total>0?'Momentum · You':'Momentum · '+fight.opp.name;
    label.classList.toggle('highlight',!!highlight);
    if(item.round===FIGHT_ROUNDS&&item.clock?.startsWith('0:')&&Number(item.clock.slice(2))<=12)$('#liveStage .live-card').classList.add('closing');
  }
  function closeFinalRound(index){
    const ticks=Array.from({length:10},(_,index)=>'0:'+String(10-index).padStart(2,'0'));
    appendFightLine({clock:'0:10',className:'big',text:'FINAL TEN SECONDS'});
    ticks.forEach((clock,i)=>scheduleFight(()=>{$('#liveClock').textContent=clock},i*220));
    scheduleFight(()=>playFightTimeline(index+1),ticks.length*220);
  }
  function playFightTimeline(index){
    if(!fight||fight.ended)return;
    fightTimelineIndex=index;if(index>=fight.timeline.length){if(fight.winner||fight.rounds.length>=FIGHT_ROUNDS)scheduleFight(()=>finishFightSimulation(),420);else showCornerChoice();return}
    const item=fight.timeline[index];$('#liveRound').textContent=`ROUND ${item.round||1}`;$('#liveClock').textContent=item.clock||'5:00';if(item.type==='roundStart'&&!fight.roundIntros.includes(item.round)){fight.roundIntros.push(item.round);showRoundInterstitial(item.round,()=>playFightTimeline(index));return}updateBroadcast(item);
    if(item.type==='closing'){closeFinalRound(index);return}
    if(item.type==='fightMoment'){showFightMoment(item);return}if(item.type==='lastChance'){showLastChanceDecision();return}
    if(item.type==='roundStart')appendFightLine({type:'roundStart',clock:item.clock,text:`ROUND ${item.round} BEGINS`,className:'round-divider'});else if(item.type==='roundEnd'){appendFightLine({type:'roundEnd',clock:item.clock,text:`ROUND ${item.round} ENDS`,className:'round-divider',playerCondition:item.playerCondition,oppCondition:item.oppCondition});unofficialScoreLine(item.round)}else{appendFightLine(item);showFightEventToast(item)}
    const quickDelay=item.type==='roundStart'?430:item.type==='roundEnd'?560:['ko','submission'].includes(item.type)?900:item.type==='rocked'?650:300;
    const delay=fight.mode!=='live'?quickDelay:
      ['ko','submission'].includes(item.type)?1800:item.big||item.type==='rocked'?1450:
      item.type==='recovery'||item.type==='roundEnd'?1200:item.landed===false?530:850;
    scheduleFight(()=>playFightTimeline(index+1),delay);
  }

  function officialJudgeScores(f,official=LOGIC.fightScore(f.rounds)){
    if(!f.method.includes('DECISION'))return[];const playerWon=f.winner==='player',baseSupportsWinner=official.player!==official.opponent&&(official.player>official.opponent)===playerWon,winningCard=baseSupportsWinner?official:playerWon?{player:29,opponent:28}:{player:28,opponent:29},dissent={player:winningCard.opponent,opponent:winningCard.player};return f.method==='SPLIT DECISION'?[winningCard,dissent,winningCard]:[winningCard,winningCard,winningCard];
  }

  function renderOfficialJudges(f,official=LOGIC.fightScore(f.rounds)){
    const box=$('#officialJudges'),cards=officialJudgeScores(f,official);box.hidden=!cards.length;if(!cards.length){box.innerHTML='';return cards}box.innerHTML=`<div class="official-judges-title">OFFICIAL JUDGE SCORES</div><div class="official-judge-names"><span>${escapeHtml(f.player.name)}</span><span>${escapeHtml(f.opp.name)}</span></div><div class="official-judge-cards">${cards.map((card,index)=>`<div class="official-judge-card"><small>J${index+1}</small><b><span class="${card.player>card.opponent?'card-winner':''}">${card.player}</span>–<span class="${card.opponent>card.player?'card-winner':''}">${card.opponent}</span></b></div>`).join('')}</div>`;return cards;
  }

  function setResultSectionExpanded(sectionId,expanded){
    const section=$('#'+sectionId);if(!section)return;const toggle=section.querySelector('.result-section-toggle'),body=section.querySelector('.result-section-body');section.classList.toggle('expanded',expanded);toggle?.setAttribute('aria-expanded',String(expanded));if(body)body.hidden=!expanded;
  }

  function toggleResultSection(sectionId){const section=$('#'+sectionId),expanded=section?.classList.contains('expanded')===true;setResultSectionExpanded(sectionId,!expanded);sfx.tap()}

  function buildResultDetails(f){
    $('#resultMethod').textContent=`${fightMethodLabel(f)} · ROUND ${f.finishRound} · ${f.finishClock}`;
    const planAssessment=f.planAssessment||assessFightPlan(f);f.planAssessment=planAssessment;
    const planLabel=fightPlanLabel(f.gamePlan),gradeClass=planAssessment.grade.toLowerCase(),resultTape=$('#resultTape'),playerPortrait=currentAvatar()?.asset||$('#heroFighterArt').src,opponentPortrait=silhouetteForOpponent(f.o),playerTag=fighterCityCode(state.fighterCity),opponentTag=f.o.network?fighterCityCode(f.o.networkCity):opponentCountry(f.o.country).code;
    $('#resultStickyPlayer').textContent=f.player.name;$('#resultStickyOpponent').textContent=f.opp.name;const tapeSummary=$('#resultTapeSummary');tapeSummary.textContent=`${planLabel} — ${planAssessment.grade}`;tapeSummary.className=`result-section-summary ${gradeClass}`;
    resultTape.style.setProperty('--player-accent',currentAuraFightSkin().accent);resultTape.style.setProperty('--opponent-accent',f.o.network?fighterAccent(f.o.networkCity):f.o.color||DEFAULT_FIGHTER_ACCENT);resultTape.innerHTML=`<div class="rt-name rt-player">${escapeHtml(f.player.name)}</div><div class="rt-vs">VS</div><div class="rt-name rt-opponent">${escapeHtml(f.opp.name)}</div><div class="rt-portrait rt-player"><img src="${escapeHtml(playerPortrait)}" alt="${escapeHtml(f.player.name)}"></div><div class="rt-vs rt-portrait-vs">VS</div><div class="rt-portrait rt-opponent"><img src="${escapeHtml(opponentPortrait)}" alt="${escapeHtml(f.opp.name)} ${f.o.network||f.o.portraitAsset?'portrait':'silhouette'}"></div><div class="rt-stats"><div class="rt-player"><b>${formatStat(f.player.power)}/${formatStat(f.player.speed)}/${formatStat(f.player.chin)}/${formatStat(f.player.cardio)}</b><br><small>PWR · SPD · CHN · CAR</small></div><div class="rt-vs">RATINGS</div><div class="rt-opponent"><b>${formatStat(f.opp.power)}/${formatStat(f.opp.speed)}/${formatStat(f.opp.chin)}/${formatStat(f.opp.cardio)}</b><br><small>PWR · SPD · CHN · CAR</small></div></div><div class="rt-focus">FIGHT PLAN · <b>${planLabel}</b><br>PLAN GRADE · <b class="plan-grade ${gradeClass}">${planAssessment.grade}</b></div>`;
    const official=LOGIC.fightScore(f.rounds),decision=f.method.includes('DECISION'),judgeScores=renderOfficialJudges(f,official),officialWinner=f.winner==='player'?f.player.name:f.opp.name,judgeLine=judgeScores.map((card,index)=>`J${index+1} ${card.player}-${card.opponent}`).join(' · ');$('#roundStats').innerHTML=`<table class="round-table"><thead><tr><th>RD</th><th>${f.player.name}<br>LAND/DAMAGE</th><th>SCORE</th><th>${f.opp.name}<br>LAND/DAMAGE</th></tr></thead><tbody>${f.rounds.map(r=>`<tr><td>${r.round}</td><td class="${r.scoreP>r.scoreO?'winner-cell':'loser-cell'}">${r.player.landed}/${r.player.attempted} · ${r.player.damage}</td><td>${r.scoreP}-${r.scoreO}</td><td class="${r.scoreO>r.scoreP?'winner-cell':'loser-cell'}">${r.opp.landed}/${r.opp.attempted} · ${r.opp.damage}</td></tr>`).join('')}<tr class="score-total"><td>TOTAL</td><td>${official.player}</td><td>—</td><td>${official.opponent}</td></tr></tbody></table><div class="official-decision"><b>OFFICIAL RESULT</b> · ${officialWinner.toUpperCase()} · ${decision?`${judgeLine} · `:''}${f.method}</div>`;
    const p=f.totals.player,o=f.totals.opp;
    $('#fightTotals').innerHTML=`<div class="totals-grid"><div class="totals-fighter totals-tag-user">${escapeHtml(playerTag)}</div><div class="totals-vs">VS</div><div class="totals-fighter totals-tag-opponent">${escapeHtml(opponentTag)}</div><div><b>${p.landed}/${p.attempted}</b></div><div class="label">Strikes</div><div><b>${o.landed}/${o.attempted}</b></div><div><b>${p.sig}</b></div><div class="label">Significant</div><div><b>${o.sig}</b></div><div><b>${p.takedowns}</b></div><div class="label">Takedowns</div><div><b>${o.takedowns}</b></div><div><b>${p.control}s</b></div><div class="label">Control</div><div><b>${o.control}s</b></div><div><b>${p.kd}</b></div><div class="label">Knockdowns</div><div><b>${o.kd}</b></div><div><b>${p.damage}</b></div><div class="label">Damage</div><div><b>${o.damage}</b></div></div>`;
    setResultSectionExpanded('resultScorecardSection',false);setResultSectionExpanded('resultTapeSection',false);
  }

  function renderResultBonuses(notes=[],{auraInRewards=false}={}){
    const summary=$('#resultBonuses');if(!summary)return;summary.hidden=!notes.length;
    const context=[],messages=[];
    notes.forEach(note=>{
      const text=String(note.text),split=text.match(/^(CURRENT SPONSOR|AURA) · (.+)$/),ranked=text.match(/^(ROSTER FIGHT BONUS) (.+)$/),parts=split||ranked;
      if(auraInRewards&&split?.[1]==='AURA')return;
      if(parts){const icon=ranked?'🏆':parts[1]==='AURA'?'✦':'⚡';context.push(`<div class="result-context-item${note.kind==='penalty'?' non-positive':''}"><span class="result-context-icon" aria-hidden="true">${icon}</span><b>${escapeHtml(parts[2])}</b><small>${escapeHtml(parts[1])}</small></div>`)}
      else messages.push(`<div class="result-bonus-row${note.kind==='penalty'?' non-positive':''}">${escapeHtml(text)}</div>`);
    });
    summary.innerHTML=(context.length?`<div class="result-context-strip">${context.join('')}</div>`:'')+messages.join('');
    summary.hidden=!context.length&&!messages.length;
  }

  function renderDailyHeatResult({won=false,lowerLevelWin=false,rankRepeatExhausted=false,forfeited=false,dailyStreakBefore=0,dailyBonusAwarded=false}={}){
    const panel=$('#dailyHeatResult'),title=$('#dailyHeatResultTitle'),count=$('#dailyHeatResultCount'),pips=$('#dailyHeatResultPips'),detail=$('#dailyHeatResultDetail');if(!panel||!title||!count||!pips||!detail)return;
    const target=state.dailyCounters.bonusFightAwarded?10:DAILY_BONUS_WIN_STREAK,streak=clamp(state.dailyCounters.qualifyingWinStreak||0,0,target),bonusActive=state.dailyCounters.bonusFightAwarded===true;let treatment='',heading='',message='';
    if(fight?.dailyHeatAwarded){treatment='earned';heading='10-WIN HEAT COMPLETE';message='CEO SHOUTOUT · +5 AURA AWARDED (MAX 100)'}
    else if(dailyBonusAwarded){treatment='earned';heading='BONUS FIGHTS UNLOCKED';message=`+${DAILY_BONUS_FIGHTS} FIGHTS ADDED · NEXT: 10 WINS FOR CEO SHOUTOUT +5 AURA`}
    else if(rankRepeatExhausted){treatment='reset';heading='REPEAT WIN NOT ELIGIBLE';message=bonusActive?'DAILY BONUS REMAINS ACTIVE':'QUALIFYING STREAK RESET TO ZERO'}
    else if(lowerLevelWin){treatment='reset';heading='LOWER-LEVEL WIN NOT ELIGIBLE';message=dailyStreakBefore?'QUALIFYING STREAK RESET TO ZERO':bonusActive?'DAILY BONUS REMAINS ACTIVE':'WIN AT YOUR LEVEL OR HIGHER TO BUILD HEAT'}
    else if(!won){treatment='reset';heading=forfeited?'FORFEIT · STREAK RESET':'LOSS · STREAK RESET';message=bonusActive?'DAILY BONUS REMAINS ACTIVE':'WIN AT YOUR LEVEL OR HIGHER TO START AGAIN'}
    else if(state.dailyCounters.heatAuraAwarded){treatment='earned';heading='DAILY HEAT REWARDS EARNED';message='CEO SHOUTOUT +5 AURA · +3 FIGHTS · RESETS AT MIDNIGHT'}
    else if(bonusActive){heading=`10-WIN HEAT · ${streak}/10`;message=`${10-streak} MORE WINS · CEO SHOUTOUT +5 AURA`}
    else{const remaining=Math.max(0,DAILY_BONUS_WIN_STREAK-streak);heading=`${streak}-FIGHT QUALIFYING STREAK`;message=`${remaining} MORE WIN${remaining===1?'':'S'} · +${DAILY_BONUS_FIGHTS} BONUS FIGHTS`}
    pips.style.gridTemplateColumns=`repeat(${target},1fr)`;panel.className=`daily-heat-result${treatment?` ${treatment}`:''}`;title.textContent=heading;count.textContent=`${streak}/${target}`;detail.textContent=message;pips.innerHTML=Array.from({length:target},(_,index)=>`<i class="${index<streak?'active':''}"></i>`).join('');
  }

  function showVictoryPoster(bout,official){
    if(!bout.poster)return;
    const model=CAGE_POSTER.outcome(bout.poster,bout,fightMethodLabel(bout),official);
    if(state.nickname)model.player.tag='“'+state.nickname+'”';
    $('#winnerStage .tape-card').classList.toggle('title-bout',model.title);
    CAGE_POSTER.show($('#resultOutcomeStage'),model,$('#shareWinBtn'));
  }

  function showResultStage(stage='outcome'){
    if(stage==='outcome'&&fight){
      const won=fight.winner==='player',portrait=$('#resultWinnerArt');
      portrait.src=won?$('#heroFighterArt').src:silhouetteForOpponent(fight.o);
      portrait.alt=won?'Your fighter — winner':`${fight.o.networkHandle||fight.o.name} — winner`;
      $('#resultTitle').textContent='WINNER';
      $('#resultTitle').className='winner-title';
      $('#resultVerdict').textContent=won?'YOU WIN':'YOU LOSE';
      $('#resultVerdict').classList.toggle('is-loss',!won);
      $('#resultContinueBtn').textContent='COLLECT REWARDS';
      $('#detailsToggle').setAttribute('aria-expanded','false');
    }
    const rewards=stage==='rewards',rewardsStage=$('#resultRewardsStage'),card=$('#resultModal .result-card');
    showFightStage('winnerStage');
    if(!rewards&&fight?.poster)showVictoryPoster(fight);
    rewardsStage.hidden=!rewards;card.classList.toggle('showing-rewards',rewards);card.scrollTop=0;
    $('#resultDetails').classList.remove('open');
    $('#resultScorecardClose').hidden=true;
    card.setAttribute('aria-labelledby','resultRewardsTitle');
    $('#resultModal').style.display=rewards?'flex':'none';
    if(rewards){setRewardClaimReady(false);requestAnimationFrame(animateRewardMetrics)}else resetRewardAnimations();
  }

  function formatRewardMetric(value,plus=false){const amount=Math.trunc(Number(value)||0),sign=amount<0?'-':plus?'+':'';return `${sign}${fmt(Math.abs(amount))}`}
  function prepareRewardMetric(selector,value,plus=false){const metric=$(selector),amount=Math.trunc(Number(value)||0);if(!metric)return;metric.dataset.rewardValue=String(amount);metric.dataset.rewardPlus=plus?'true':'false';metric.textContent=formatRewardMetric(amount,plus)}
  function setRewardClaimReady(ready){
    const button=$('#continueBtn');
    $$('#resultModal button').forEach(action=>{action.disabled=!ready});
    button.setAttribute('aria-busy',String(!ready));
    button.classList.toggle('rewards-counting',!ready);
    if(ready&&!$('#resultRewardsStage').hidden)requestAnimationFrame(()=>{
      if($('#resultRewardsStage').hidden)return;
      ($('#spendPointsBtn').hidden?button:$('#spendPointsBtn')).focus();
    });
  }
  function resetRewardAnimations(){rewardAnimationRun++;setRewardClaimReady(true);$$('.rewardbox').forEach(box=>{box.classList.remove('reward-animating','reward-complete');box.querySelector('.reward-particles')?.remove();const metric=box.querySelector('b[data-reward-value]');if(metric)metric.textContent=formatRewardMetric(metric.dataset.rewardValue,metric.dataset.rewardPlus==='true')})}
  function rewardParticles(box,positive,index){box.querySelector('.reward-particles')?.remove();const layer=document.createElement('span');layer.className=`reward-particles ${positive?'gain':'loss'}`;layer.setAttribute('aria-hidden','true');for(let i=0;i<9;i++){const particle=document.createElement('i');particle.style.setProperty('--particle-x',`${12+((i*31+index*17)%77)}%`);particle.style.setProperty('--particle-drift',`${((i*19)%31)-15}px`);particle.style.setProperty('--particle-delay',`${(i%4)*45}ms`);layer.appendChild(particle)}box.appendChild(layer)}
  function animateRewardMetrics(){const run=++rewardAnimationRun,reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true,metrics=['#rewardPrimary','#rewardFans','#rewardXp'].map(selector=>$(selector)).filter(Boolean);let remaining=metrics.length;setRewardClaimReady(false);initAudio();const finishMetric=(box,metric,target,plus)=>{if(run!==rewardAnimationRun)return;metric.textContent=formatRewardMetric(target,plus);box.classList.remove('reward-animating');box.classList.add('reward-complete');remaining--;if(remaining===0)setRewardClaimReady(true)};if(!metrics.length){setRewardClaimReady(true);return}metrics.forEach((metric,index)=>{const box=metric.closest('.rewardbox'),target=Math.trunc(Number(metric.dataset.rewardValue)||0),plus=metric.dataset.rewardPlus==='true',positive=target>0;box.classList.remove('reward-animating','reward-complete');box.querySelector('.reward-particles')?.remove();metric.textContent=formatRewardMetric(0,plus);setTimeout(()=>{if(run!==rewardAnimationRun)return;box.classList.add('reward-animating');sfx[positive?'rewardGood':'rewardBad'](positive?index:target<0);if(!reduced)rewardParticles(box,positive,index);if(reduced){finishMetric(box,metric,target,plus);return}const started=performance.now(),duration=650+Math.min(350,Math.log10(Math.abs(target)+1)*130);const tick=now=>{if(run!==rewardAnimationRun)return;const progress=Math.min(1,(now-started)/duration),eased=1-Math.pow(1-progress,3),current=Math.round(target*eased);metric.textContent=formatRewardMetric(current,plus);if(progress<1)requestAnimationFrame(tick);else finishMetric(box,metric,target,plus)};requestAnimationFrame(tick)},index*230)})}

  function styleResultMetric(selector,value){
    const metric=$(selector),box=metric?.closest('.rewardbox'),nonPositive=Number(value)<=0;if(!box)return;box.classList.toggle('non-positive',nonPositive);box.classList.toggle('positive',!nonPositive);
  }

  function renderChampionshipSettlement(status,text){const output=$('#championshipResultStatus');if(!output)return;output.hidden=!status;output.className=`championship-result-status ${status||''}`;output.textContent=text||''}
  function authoritativeChampionshipResult(result,pending){
    return LOGIC.championshipSettlementPresentation({status:String(result?.status||''),mode:pending.mode,defenses:result?.defenses,championHandle:result?.champion_handle});
  }
  function settleChampionshipResult(pending=state.pendingChampionshipResult){
    if(!pending||championshipSettlementPromise)return championshipSettlementPromise;
    if(fight?.championshipBout?.challenge_id===pending.challengeId)renderChampionshipSettlement('pending','CONFIRMING TITLE RESULT');
    championshipSettlementPromise=(async()=>{try{
      const result=await SHARED_FEED.settleChampionshipBout(pending);
      // Interpret the settled bout from the booked side, never a cached champion flag.
      const official=authoritativeChampionshipResult(result,pending);
      if(state.careerGoals)career.titleResult(state,pending,official);
      state.pendingChampionshipResult=null;saveState();
      if(fight?.championshipBout?.challenge_id===pending.challengeId){
        renderChampionshipSettlement(`settled ${official.outcome}`,`${official.heading} · ${official.message}`);
        if(fight.poster)showVictoryPoster(fight,official);
        $('#resultTitle').textContent=official.heading;$('#resultTitle').className=official.outcome;$('#resultLine').textContent=official.message;
      }
      trackEvent('championship_result_settled',{settlement_status:String(result?.status||'unknown'),championship_mode:pending.mode});
      toast(official.heading,official.outcome==='loss'?'#ff808b':'#ffd36e','title-world','👑');
      await connectSharedSocial(true);
      // A shared refresh may have started before settlement. Fetch title state after it finishes.
      try{const championship=await SHARED_FEED.loadChampionship();landingFeature.setAvailability(championship,true,false);queueTitleLossPresentation(sharedChampionship)}catch(error){landingFeature.setAvailability(null,true,true);console.warn('Championship refresh will retry on the next sync.',error)}
      updateUI();requestAnimationFrame(showPostFightFollowup);return result;
    }catch(error){if(fight?.championshipBout?.challenge_id===pending.challengeId)renderChampionshipSettlement('pending','CONFIRMING TITLE RESULT · SAVED FOR RETRY');saveState();console.warn('Championship result settlement will retry.',error);setTimeout(()=>{if(state.pendingChampionshipResult&&!championshipSettlementPromise)settleChampionshipResult()},15000);return null}finally{championshipSettlementPromise=null}})();
    return championshipSettlementPromise;
  }

  function finalizePersistentFightDamage(f){
    const rawDamage=Math.max(0,Math.round(Number(f?.healthLost)||0)),target=LOGIC.finalFightHealthLoss({rawDamage,won:f?.winner==='player',forfeited:!!f?.forfeited,finish:f?.method}),additional=Math.max(0,target-rawDamage),before=state.health;
    if(additional>0)state.health=clamp(state.health-additional,1,state.maxHealth);
    const applied=Math.max(0,Math.round(before-state.health));f.healthLost=rawDamage+applied;return f.healthLost;
  }

  function finishFightSimulation(){
    if(fight&&!fight.resultId)fight.resultId=crypto.randomUUID();
    if(fight?.tryout){finishTryout();return}
    if(!fight||fight.ended)return;fight.ended=true;clearFightTimers();combatLocked=true;ensureDailyCounters();state.dailyCounters.fight++;

    const priorStreak=state.winStreak,opponentId=fight.o.sourceProfileId||fight.o.key;
    const priorMeeting=state.fightHistory.slice().reverse().find(b=>b.opponentId&&b.opponentId===opponentId);
    const o=fight.o,playerLevelBefore=state.level,ranks=fightRewardRanks(),win=fight.winner==='player',lowerLevelWin=win&&o.min<state.level,sameTier=LOGIC.sameFighterTier(fight.attributeRewardContext),backlashWin=lowerLevelWin&&!sameTier,calloutFight=Boolean(fight.feedChallengePostId),circuitOpponent=!o.network&&!o.rookieShowcase&&!o.firstContract&&!o.globalChampionship,firstCareerWin=win&&state.wins===0,firstContractUnlocked=LOGIC.firstContractUnlockEligible({won:win,rookieShowcase:o.rookieShowcase===true}),winsToday=opponentWinsToday(o),xpTier=fightRewardTier(o),dropEligible=LOGIC.fightDropEligible(winsToday),isRematch=(o.meetings||0)>0,rivalry=(o.meetings||0)>=2,ordinaryRival=!o.network&&!o.globalChampionship&&(o.lossesToPlayer||0)>0,playerRating=fight.player.power+fight.player.speed+fight.player.chin+fight.player.cardio,oppRating=fight.opp.power+fight.opp.chin+fight.opp.speed+fight.opp.cardio,upset=win&&oppRating>=playerRating+4,healthLoss=finalizePersistentFightDamage(fight),titleWon=!!(win&&o.globalChampionship&&!fight.championshipBout?.player_is_champion),titleDefense=!!(win&&o.globalChampionship&&fight.championshipBout?.player_is_champion),xpResult=LOGIC.fightXp({...ranks,playerLevel:state.level,opponentLevel:o.min,won:win,forfeited:!!fight.forfeited,upset,ranked:!!o.network&&!o.globalChampionship,championship:!!o.globalChampionship,titleWon,rival:ordinaryRival,opponentWinsToday:winsToday}),auraBefore=state.aura,auraTitleBefore=LOGIC.auraTitle(state.aura),auraBaseChange=LOGIC.auraFightChange({...ranks,won:win,forfeited:!!fight.forfeited,callout:calloutFight,playerLevel:state.level,opponentLevel:o.min,...fight.attributeRewardContext,upset,titleWon,titleDefense,exhausted:xpTier.tier==='exhausted',currentAura:state.aura});let fans=0,xp=xpResult.xp,auraAppliedChange=0,ceoAura=0,gearDrop=null,attributePoint=0;const lootNotes=[];o.meetings=(o.meetings||0)+1;
    const victoryPackEligible=win&&LOGIC.victoryPackWinEligible({...ranks,playerLevel:state.level,opponentLevel:o.min,repeatEligible:dropEligible}),victoryPackProgressSteps=victoryPackEligible&&(upset||rivalry||fight.method.includes('KO'))?2:victoryPackEligible?1:0;
    if(win){
      o.losses=(o.losses||0)+1;o.lossesToPlayer=(o.lossesToPlayer||0)+1;o.rematchAccepted=false;state.wins++;state.winStreak++;state.bestStreak=Math.max(state.bestStreak,state.winStreak);attributePoint=LOGIC.awardVictoryAttributePoint(state,{...ranks,opponentWinsToday:winsToday,won:true,forfeited:false,playerLevel:state.level,opponentLevel:o.min,...fight.attributeRewardContext});if(backlashWin&&!calloutFight){const penalty=LOGIC.lowerLevelFollowerPenalty(state.fans,{won:true,playerLevel:state.level,opponentLevel:o.min,...fight.attributeRewardContext});fans=changeFollowers(-penalty)}else{fans=changeFollowers(LOGIC.fightFollowerReward({opponentBaseFollowers:o.fans,aura:effectiveAura(),upset,rivalry,randomMultiplier:rand(.9,1.2),won:true}))}state.aura=clamp(state.aura+auraBaseChange,0,100);auraAppliedChange=state.aura-auraBefore;sfx.win();confettiBurst();
      if(victoryPackEligible||titleWon||firstCareerWin)gearDrop=awardDeterministicGearDrop({opponent:o,titleWon,guaranteed:firstCareerWin,progressSteps:victoryPackProgressSteps});ceoAura=awardCeoPerformanceRecognition({upset,ko:fight.method.includes('KO'),titleWon});
      if(firstCareerWin&&gearDrop)trackEvent('first_victory_pack_earned',{gear_id:gearDrop.item.id,gear_rarity:gearDrop.rarity.toLowerCase(),opponent_key:o.key});
      if(backlashWin&&!calloutFight)lootNotes.push({kind:'penalty',text:`FAN BACKLASH · ${fmt(Math.abs(fans))} FOLLOWERS LOST (5%)`});const currentSponsor=endorsementDefs.find(item=>item.id===state.activeEndorsement?.id);if(currentSponsor)lootNotes.push({kind:'sponsor',text:`CURRENT SPONSOR · ${currentSponsor.brand}`});if(firstContractUnlocked)lootNotes.push({kind:'milestone',text:'FIRST CONTRACT UNLOCKED · DIEGORAMOSBR'});if(o.globalChampionship)lootNotes.push({kind:'milestone',text:'CONFIRMING TITLE RESULT'});if(ceoAura)lootNotes.push({kind:'milestone',text:`CEO NOTICED · +${ceoAura} AURA`});if(upset)lootNotes.push({kind:'milestone',text:'UPSET VICTORY'});if(rivalry)lootNotes.push({kind:'milestone',text:'RIVALRY WIN'});if(circuitOpponent)state.circuitLossStreak=0;
      $('#resultTitle').textContent='YOU WIN';$('#resultTitle').className='win';$('#resultLine').textContent=fight.lastChanceLanded?`Ten seconds left, behind on the cards, and one haymaker changed everything.`:fight.method==='SUBMISSION'?`${o.name} taps to a ${(fight.submissionMove?.name||'submission').toLowerCase()}. Your grappling just made a statement.`:fight.method.includes('KO')?`${o.name} could not answer the damage. Your stock just jumped.`:`The scorecards are in. Your hand gets raised.`;
    }else{
      o.wins=(o.wins||0)+1;o.winsVsPlayer=(o.winsVsPlayer||0)+1;o.rematchAccepted=true;if(circuitOpponent&&!fight.forfeited){o.lastDefeatedPlayerAt=Date.now();state.circuitLossStreak++}state.losses++;state.winStreak=0;if(!fight.forfeited)fans=changeFollowers(LOGIC.fightFollowerReward({opponentBaseFollowers:o.fans,won:false}));state.aura=clamp(state.aura+auraBaseChange,0,100);auraAppliedChange=state.aura-auraBefore;sfx.lose();
      if(fight.forfeited){$('#resultTitle').textContent='FIGHT FORFEITED';$('#resultLine').textContent=`You left the cage. ${o.name} receives the win, and the loss is official.`}else{$('#resultTitle').textContent='YOU LOST';$('#resultLine').textContent=fight.cornerTowel?`Your corner protected you. ${o.name} gets the TKO win.`:fight.haymakerMiss?'The last-chance haymaker missed, and the counter ended the fight.':fight.method==='SUBMISSION'?`${o.name} forced the tap with a ${(fight.submissionMove?.name||'submission').toLowerCase()}. Rebuild your defense and come back sharper.`:fight.method.includes('KO')?'The referee saves you from more damage. Back to the gym.':'Close the scorecard, remember the lesson, and come back better.'}$('#resultTitle').className='loss';
    }
    fight.upset=upset;fight.comeback=onboarding.comeback(fight);
    state.fightHistory=globalThis.CAGE_FIGHT_HISTORY.append(state.fightHistory,fight,Date.now(),state.fighterStyle);
    recordNickname(lootNotes);
    recordCareerBout(fight,lootNotes,oppRating,playerRating);
    dailyNews.record({resultId:fight.resultId,bout:state.wins+state.losses,at:new Date().toISOString(),won:win,opponent:o.networkHandle||o.name,playerRank:ranks.playerRank||0,opponentRank:o.network?ranks.opponentRank||0:0,seedId:o.seeded?o.sourceProfileId:null,opponentId:o.network&&!o.seeded?o.sourceProfileId:null,finishMethod:fight.forfeited?'FORFEIT':fight.method,playerLevel:fight.playerLevelAtBooking,rankingSnapshot:fight.rankingSnapshot,seedRankingSnapshot:fight.seedRankingSnapshot});
    const clock=String(fight.finishClock||'0:00').split(':').map(Number),finishSeconds=(fight.finishRound-1)*300+300-(clock[0]*60+clock[1]);
    const highlights=LOGIC.careerHighlights(state.personalBests,{won:win,forfeited:fight.forfeited,lowerLevel:lowerLevelWin,finish:fight.method.includes('KO')||fight.method==='SUBMISSION',finishSeconds,ratingGap:oppRating-playerRating,streak:state.winStreak});state.personalBests=highlights.records;
    const stampBox=$('#personalBestStamps');stampBox.hidden=!highlights.stamps.length;stampBox.innerHTML=highlights.stamps.map(label=>`<span>${escapeHtml(label)}</span>`).join('');
    if(win&&!lowerLevelWin&&!fight.forfeited)publishSponsorHighlight(highlights.stamps.includes('BIGGEST UPSET')?'a personal-best upset':state.winStreak>=5&&state.winStreak%5===0?`${state.winStreak} straight wins`:highlights.stamps.includes('FASTEST FINISH')?'a new fastest finish':'');
    const dailyStreakBefore=state.dailyCounters.qualifyingWinStreak||0,dailyBonusAwarded=updateDailyBonusStreak(win,o.min,state.level,{...ranks,opponentWinsToday:winsToday});
    fight.dailyHeatAwarded=win&&LOGIC.claimDailyHeatAura(state);
    if(fight.dailyHeatAwarded){
      const pool=STRINGS.social.ceo.dailyHeat,index=rint(0,pool.length-1),key='daily_heat_'+todayKey()+'_'+index;
      state.pendingHeatPosts.push(key);state.socialCycle++;
      addSocialPosts([{profile:'ceo',text:copyText(pool[index],{name:state.name})}]);
      lootNotes.push({kind:'milestone',text:'10-WIN DAILY HEAT · +5 AURA (MAX 100) · CEO SHOUTOUT'});
      toast('10-WIN DAILY HEAT · +5 AURA · THE CEO NOTICED','#ffcf78');
    }
    fight.firstCareerWin=firstCareerWin;
    pendingPostFightText=selectPostFightText({firstCareerWin,won:win,forfeited:!!fight.forfeited,lowerLevelWin,titleWon,titleFight:!!o.globalChampionship,winStreak:state.winStreak,opponent:o.name,bout:fight,priorMeeting,priorStreak});
    if(state.debut&&state.wins+state.losses===3)lootNotes.push({kind:'milestone',text:'HOME · GOALS — Finish daily and weekly challenges for Aura.'});
    state.rankingHistory=LOGIC.appendRankingResult(state.rankingHistory,fight.rankingSnapshot,fight.resultId,win?'win':'loss');
    if(firstContractUnlocked){state.firstContractPending=true;ensureFirstContractOpponent();trackEvent('first_contract_unlocked',{opponent_key:FIRST_CONTRACT.key,source_opponent_key:o.key})}ensureRoster();state.dailyOpponentWins.wins[o.key]=LOGIC.nextOpponentXpStage(winsToday,win);
    if(calloutFight)lootNotes.push({kind:win?'milestone':'penalty',text:`CALLOUT ${win?'ANSWERED':'LOST'} · ${auraAppliedChange>0?'+':''}${auraAppliedChange} AURA`});else if(auraAppliedChange)lootNotes.push({kind:auraAppliedChange>0?'milestone':'penalty',text:`AURA · ${auraAppliedChange>0?'+':''}${auraAppliedChange}`});if(xp)gainXp(xp);xpResult.modifiers.forEach(text=>lootNotes.push({kind:'milestone',text}));if(win&&xpTier.tier==='exhausted'&&!calloutFight)lootNotes.push({kind:sameTier?'milestone':'penalty',text:sameTier?'XP USED TODAY · NO VICTORY PACK PROGRESS':`STALE MATCHUP · ${auraAppliedChange} AURA · NO VICTORY PACK PROGRESS`});const auraTitleAfter=LOGIC.auraTitle(state.aura);if(auraTitleAfter.key!==auraTitleBefore.key&&state.aura>auraBefore)lootNotes.push({kind:'milestone',text:`AURA STATUS · ${auraTitleAfter.label}`});
    if(state.debut&&playerLevelBefore<3&&state.level>=3)lootNotes.push({kind:'milestone',text:'HOME · LEGACY — See your milestones and Hall of Fame.'});
    if(state.debut&&isRematch&&!fight.forfeited&&!state.rivalsIntroduced){state.rivalsIntroduced=true;lootNotes.push({kind:'milestone',text:'HOME · RIVALS — See your head-to-head record.'})}
    const resultDamage=$('#resultDamage');resultDamage.hidden=!healthLoss;resultDamage.textContent=healthLoss?`♥ HEALTH −${healthLoss}`:'';
    $('#ceoResultSpotlight').hidden=true;
    if(consumeFeedChallenge(fight.feedChallengePostId,win?`@${state.name}`:`@${o.networkHandle||o.name}`))trackEvent('feed_challenge_completed',{opponent_id:o.sourceProfileId||'',result:win?'win':'loss',forfeited:!!fight.forfeited,aura_change:state.aura-auraBefore});
    if(!signingTryout&&LOGIC.ringsideWorthy(fight,{win,streak:state.winStreak,priorStreak,priorMeeting,meetings:o.meetings,lowerTier:backlashWin}))openSocialCycle('fight',{win,bout:fight,priorMeeting,priorStreak,opponent:o.name,method:fightMethodLabel(fight),startingHealthTier:fight.startingHealthTier,winStreak:state.winStreak,lowerLevelWin:backlashWin&&!calloutFight,followersLost:Math.abs(fans),fighterLevel:playerLevelBefore,opponentLevel:o.min});
    renderResultBonuses(lootNotes,{auraInRewards:!win});renderDailyHeatResult({won:win,lowerLevelWin,rankRepeatExhausted:false,forfeited:!!fight.forfeited,dailyStreakBefore,dailyBonusAwarded});
    const xpResultLabel=fight.forfeited?'FORFEIT · NO XP':xpTier.resultLabel,planAssessment=fight.planAssessment||assessFightPlan(fight),auraChange=state.aura-auraBefore;trackEvent('fight_completed',{result:win?'win':'loss',fight_mode:'planned',plan_pace:fight.gamePlan.pace,plan_offense:fight.gamePlan.offense,plan_tactics:fight.gamePlan.tactics,plan_grade:planAssessment.grade.toLowerCase(),plan_modifier:Number(planAssessment.modifier.toFixed(3)),health_lost:healthLoss,method:String(fight.method).toLowerCase().replace(/\s+/g,'_'),finish_round:fight.finishRound,rounds_fought:fight.rounds.length,player_archetype:state.fighterStyle,opponent_key:o.key,opponent_archetype:o.tendency,is_rematch:isRematch,is_title:!!o.globalChampionship,is_callout:calloutFight,rookie_showcase:!!o.rookieShowcase,first_contract:!!o.firstContract,title_won:titleWon,upset,rivalry,attribute_points_earned:attributePoint,followers_change:fans,aura_change:auraChange,xp_earned:xp,xp_category:xpResult.category,xp_repeat_tier:xpTier.tier,gear_rarity:gearDrop?.rarity?.toLowerCase()||'none'});
    if(signingTryout){completeSigning(gearDrop);return}
    if(o.globalChampionship&&fight.championshipBout)state.pendingChampionshipResult={challengeId:fight.championshipBout.challenge_id,challengerId:fight.championshipBout.challenger_id,challengerWon:fight.championshipBout.player_is_champion===true?!win:win,mode:fight.championshipBout.player_is_champion===true?'defense':o.titleMode==='rematch'?'rematch':'challenge'};state.pendingFight=null;pendingResultDrop=gearDrop;resultDropRevealed=false;buildResultDetails(fight);renderChampionshipSettlement(o.globalChampionship?'pending':'',o.globalChampionship?'CONFIRMING TITLE RESULT':'');prepareRewardMetric('#rewardPrimary',win?attributePoint:auraChange,win||auraChange>0);$('#rewardPrimaryLabel').textContent=win?(attributePoint===1?'ATTRIBUTE POINT':'ATTRIBUTE POINTS'):'AURA';prepareRewardMetric('#rewardFans',fans,fans>=0);$('#rewardFansLabel').textContent=fans<0?'FOLLOWERS LOST':'FOLLOWERS';prepareRewardMetric('#rewardXp',xp,true);styleResultMetric('#rewardPrimary',win?attributePoint:auraChange);styleResultMetric('#rewardFans',fans);styleResultMetric('#rewardXp',xp);const rewardXpLabel=$('#rewardXpLabel');rewardXpLabel.textContent='XP';rewardXpLabel.title=xpResultLabel;rewardXpLabel.setAttribute('aria-label',`XP · ${xpResultLabel}`);lastFightShareData=win?{opponent:o.networkHandle||o.name,method:fight.method,round:fight.finishRound,record:`${state.wins}-${state.losses}`,winStreak:state.winStreak,titleWon}:null;$('#shareWinBtn').hidden=!win;renderPostFightTutorial(win);renderAttributeAssignment();armResultAction(win);showResultStage('outcome');const lootBox=$('#lootBox');lootBox.style.display='none';lootBox.className='loot';lootBox.innerHTML='';$('#resultDetails').classList.remove('open');const detailsToggle=$('#detailsToggle');detailsToggle.style.display='';detailsToggle.textContent='VIEW SCORECARD';const card=$('#resultModal .result-card');card.classList.remove('revealing','drop-celebration','fight-win','fight-loss');card.classList.add(win?'fight-win':'fight-loss');void card.offsetWidth;card.classList.add('revealing');card.scrollTop=0;writeHistory('result','replace');saveState();if(o.globalChampionship)settleChampionshipResult();scheduleFight(()=>{requestAnimationFrame(()=>$('#resultContinueBtn').focus())},180);
    queueMicrotask(()=>connectSharedSocial(true));
    if(lastFightShareData)lastFightShareData.method=fightMethodLabel(fight);
    if(win){const victoryLoot=$('#lootBox');victoryLoot.style.display='block';victoryLoot.className='loot victory-pack-progress';victoryLoot.innerHTML=victoryPackResultHtml({earned:!!gearDrop,eligible:victoryPackEligible,steps:victoryPackProgressSteps,lowerLevel:lowerLevelWin,repeatEligible:dropEligible,titleWon,firstCareerWin})}
  }

  function armResultAction(win){
    $('#spendPointsBtn').hidden=!win||state.attributePoints<1;
    $('#continueBtn').textContent=win?'Find next fight':'Continue';
  }

  async function shareContent({button,data,text=data.text,labels,fallback,onShared}){
    if(button.disabled)return;
    clearTimeout(button._shareResetTimer);button.disabled=true;if(labels.pending)button.textContent=labels.pending;
    try{
      if(typeof navigator.share==='function'){await navigator.share(data);button.textContent=labels.shared}
      else{await navigator.clipboard.writeText(text);button.textContent=labels.copied}
      onShared();
    }catch(error){
      if(error?.name==='AbortError')button.textContent=labels.idle;
      else{openShareFallback({...fallback,text});button.textContent=labels.fallback}
    }finally{
      button.disabled=false;button._shareResetTimer=setTimeout(()=>{if(button.isConnected)button.textContent=labels.idle},1800);
    }
  }
  async function shareFightWin(){
    if(shareWinPending||!lastFightShareData)return;shareWinPending=true;const result=lastFightShareData;
    try{
      const image=await globalThis.CAGE_POSTER?.share($('#shareWinBtn'));
      if(image){
        if(image!=='cancelled')trackEvent('fight_win_shared',{method:result.method,format:'png',action:image,title_win:result.titleWon===true});
        return;
      }
      await shareContent({button:$('#shareWinBtn'),data:{title:'Cage Grind Victory',text:LOGIC.fightWinShareText(result)},
      labels:{idle:'SHARE WIN',shared:'WIN SHARED',copied:'RESULT COPIED',fallback:'SELECT RESULT TEXT'},
      fallback:{kicker:'SHARE YOUR RESULT',title:'COPY YOUR WIN',message:'Your device blocked automatic sharing. Select and copy this result.'},
      onShared:()=>trackEvent('fight_win_shared',{method:String(result.method).toLowerCase().replace(/\s+/g,'_'),title_win:result.titleWon===true})
    })}finally{shareWinPending=false}
  }
  function openShareFallback({kicker,title,message,text}){const modal=$('#shareFallbackModal'),field=$('#shareFallbackText');$('#shareFallbackKicker').textContent=kicker;$('#shareFallbackTitle').textContent=title;$('#shareFallbackMessage').textContent=message;field.value=text;modal.classList.add('open');modal.setAttribute('aria-hidden','false');field.focus();field.select()}
  function fighterInviteUrl(){const url=new URL(window.location.href);url.search='';url.hash='';url.searchParams.set('invite',state.socialProfileId);return url.toString()}
  async function shareFighterInvite(){
    if(!state.nameLocked||!normalizeReferralId(state.socialProfileId)){toast('FIGHTER NETWORK CONNECTION REQUIRED','#ffcf78');connectSharedSocial(true);return}
    const url=fighterInviteUrl(),message="I just started Cage Grind and it's brutal in the best way. Come build your fighter and throw down —";
    await shareContent({button:$('#inviteFighterBtn'),data:{title:'Join Cage Grind',text:message,url},text:`${message} ${url}`,
      labels:{idle:'INVITE',pending:'SHARING…',shared:'INVITE SENT',copied:'INVITE COPIED',fallback:'SELECT INVITE'},
      fallback:{kicker:'BRING IN A FIGHTER',title:'COPY YOUR INVITE',message:'Share this invite. Your drop unlocks after their first completed fight.'},
      onShared:()=>trackEvent('fighter_invite_shared')
    });
  }
  function closeShareFallback(){const modal=$('#shareFallbackModal');modal.classList.remove('open');modal.setAttribute('aria-hidden','true')}
  function showPendingSponsor(){if(postFightPresentationBusy())return false;const sponsor=endorsementDefs.find(item=>item.id===state.sponsorAnnouncementPending);if(!sponsor)return false;$('#sponsorAnnouncementLogo').src=sponsorLogo(sponsor);$('#sponsorAnnouncementBrand').textContent=sponsor.brand;$('#sponsorAnnouncementMilestone').textContent=`${fmt(sponsor.followersRequired)} FOLLOWERS`;const modal=$('#sponsorAnnouncementModal');modal.dataset.sponsorId=sponsor.id;modal.classList.add('open');modal.setAttribute('aria-hidden','false');sfx.win();confettiBurst();requestAnimationFrame(()=>$('#sponsorAnnouncementClose').focus());return true}
  function closeSponsorAnnouncement(){const modal=$('#sponsorAnnouncementModal');if(!modal.classList.contains('open'))return;if(state.sponsorAnnouncementPending===modal.dataset.sponsorId){state.sponsorAnnouncementPending='';saveState()}delete modal.dataset.sponsorId;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');stopConfetti();updateUI();requestAnimationFrame(showPostFightFollowup)}
  function selectPostFightText({firstCareerWin=false,won=false,forfeited=false,lowerLevelWin=false,titleWon=false,titleFight=false,winStreak=0,opponent='',bout={},priorMeeting,priorStreak=0}={}){
    const config=STRINGS.postFightTexts,contacts=config.contacts,firstWin=firstCareerWin&&won;
    const second=state.debut?.stage==='active'&&state.wins+state.losses===2;
    if(forfeited||(lowerLevelWin&&!firstWin&&!second)||!contacts.length)return null;
    const notable=titleWon||titleFight||(won&&winStreak>0&&winStreak%5===0);
    if(!firstWin&&!second&&!notable&&Math.random()>config.chance)return null;

    const recent=state.recentTexts||[],last=recent[0]?.split('/')[0];
    const method=bout.method||'',move=bout.submissionMove?.name?.toLowerCase();
    const values={name:state.name,opponent,winStreak,priorStreak,method,move};
    const choose=pool=>pool[rint(0,pool.length-1)];
    function deliver(contact,key,index,messages){
      const id=contact.id+'/'+key+'/'+index;
      state.recentTexts=[id,...recent.filter(item=>item!==id)].slice(0,50);
      return {contact,messages:messages.map(line=>copyText(line,values))};
    }
    if(firstWin)return deliver(contacts.find(c=>c.id==='mom'),'firstWin',0,config.firstWin);

    // Milestones get their own conversation. Leave room for ordinary family texts and wrong numbers.
    let scene;
    if(second)scene=won?'secondWin':'secondLoss';
    else if(titleFight&&!titleWon)scene=won?'titleDefense':'titleLoss';
    else if(!titleWon){
      if(won&&bout.lastChanceLanded)scene='lastSwing';
      else if(notable)scene='streak';
      else if(!won&&priorStreak>=3)scene='snapped';
      else if(won&&priorMeeting&&!priorMeeting.won&&priorMeeting.method!=='FORFEIT')scene='payback';
      else if(won&&bout.comeback)scene='comeback';
      else if(won&&bout.upset)scene='upset';
      else if(method==='SPLIT DECISION')scene=won?'splitWin':'splitLoss';
      else if(won&&Math.random()<.55){
        if(bout.finishRound===1&&['KO','TKO','SUBMISSION'].includes(method))scene='early';
        else if(method==='SUBMISSION'&&move)scene='submission';
        else if(method==='KO'||method==='TKO')scene='knockout';
        else if(method==='UNANIMOUS DECISION')scene='decision';
      }
    }
    const key=scene||(titleWon?'titleWin':won?'win':'loss');
    const candidates=[];
    for(const contact of contacts){
      if(!second&&contact.id===last)continue;
      const threads=scene?config.reactions[scene].filter(row=>row[0]===contact.id).map(row=>row.slice(1))
        :titleWon?contact.titleWin:contact.messages||contact[key];
      if(!threads?.length)continue;
      const category=!scene&&contact.messages?'unknown':key;
      const choices=threads.map((messages,index)=>({messages,index,age:recent.indexOf(contact.id+'/'+category+'/'+index)}));
      candidates.push({contact,category,choices});
    }
    // Pick a sender first so a larger library doesn't make one person text more often.
    const unused=candidates.filter(c=>c.choices.some(t=>t.age<0));
    if(unused.length){
      const {contact,category,choices}=choose(unused);
      const {index,messages}=choose(choices.filter(t=>t.age<0));
      return deliver(contact,category,index,messages);
    }
    // Small sets can run out before the 50-entry history turns over.
    const oldest=candidates.flatMap(c=>c.choices.map(t=>({...t,contact:c.contact,category:c.category}))).sort((a,b)=>b.age-a.age)[0];
    return oldest?deliver(oldest.contact,oldest.category,oldest.index,oldest.messages):null;
  }
  function showPendingPostFightText(){
    if(!pendingPostFightText)return false;
    const modal=$('#postFightMessageModal');
    if(modal.classList.contains('open'))return true;
    const thread=pendingPostFightText,{contact,messages}=thread;
    const list=$('#postFightMessageList'),close=$('#postFightMessageClose');
    const messageRow=message=>`<div class="post-fight-message-row in"><div class="post-fight-message-bubble">${escapeHtml(message)}</div></div>`;
    modal.dataset.contact=contact.id;
    $('#postFightMessageAvatar').src=contact.avatar;
    $('#postFightMessageName').textContent=contact.name;
    const relation=contact.relationship.toLowerCase();
    const showRelation=contact.id!=='unknown-number'&&!contact.name.toLowerCase().includes(relation);
    $('#postFightMessageStatus').textContent=showRelation?relation[0].toUpperCase()+relation.slice(1)+' · Just now':'Just now';
    list.innerHTML=messageRow(messages[0]);
    if(messages.length>1){
      // Reserve the final bubble's height so the dialog and Done button stay put.
      const rest=messages.slice(1).map(messageRow).join('');
      const pending=document.createElement('div');
      pending.className='post-fight-message-pending';
      pending.innerHTML=`<div class="text-reserve" aria-hidden="true">${rest}</div>
        <div class="post-fight-message-row in post-fight-message-typing-row" role="status" aria-label="${escapeHtml(contact.name)} is typing">
          <div class="post-fight-message-bubble post-fight-message-typing" aria-hidden="true"><i></i><i></i><i></i></div>
        </div>`;
      list.appendChild(pending);
      postFightMessageTimer=setTimeout(()=>{
        postFightMessageTimer=null;
        if(!modal.classList.contains('open')||pendingPostFightText!==thread)return;
        pending.outerHTML=rest;list.scrollTop=list.scrollHeight;sfx.tap();
      },1500);
    }
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');
    list.scrollTop=0;trackEvent('post_fight_text_received',{contact_id:contact.id});sfx.tap();
    requestAnimationFrame(()=>{if(modal.classList.contains('open'))close.focus({preventScroll:true})});
    return true;
  }
  function closePostFightText(){
    const modal=$('#postFightMessageModal');
    if(!modal.classList.contains('open'))return;
    if(postFightMessageTimer){clearTimeout(postFightMessageTimer);postFightMessageTimer=null}
    pendingPostFightText=null;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');
    $('#postFightMessageList').replaceChildren();
    sfx.tap();requestAnimationFrame(showPostFightFollowup);
  }
  function postFightPresentationBusy(){
    return !!(fight||combatLocked||pendingResultDrop||$('#resultModal').style.display==='flex'||$('#levelUpModal').classList.contains('active')||document.querySelector('.modal-overlay.open'));
  }
  function showPendingReferralDrop(){
    if(!pendingReferralDrop||pendingResultDrop||fight||document.querySelector('.modal-overlay.open'))return false;
    const reward=pendingReferralDrop;pendingReferralDrop=null;const handle=normalizeIdentityName(reward.inviteeHandle),fighter=handle?`@${handle}`:'Your invited fighter';
    return openDropClaim(reward.drop,{kind:'referral',eyebrow:'YOUR INVITE ENTERED THE CAGE',title:'REFERRAL DROP',message:`${fighter} completed their first fight. Your guaranteed collectible is ready.`});
  }
  function showPostFightFollowup(){if(postFightPresentationBusy())return false;if(showPendingSponsor())return true;if(levelUpSummary){showLevelUp(levelUpSummary);return true}if(offerFirstContractOpponent())return true;if(showPendingReferralDrop())return true;return showPendingTitleLoss()||showPendingCeoOffice()||showPendingPostFightText()}

  function openDropClaim(drop,context={}){
    if(!drop)return false;pendingResultDrop=drop;pendingDropContext=context;resultDropRevealed=false;const modal=$('#dropClaimModal');$('#dropClaimEyebrow').textContent=context.eyebrow||'SEALED CAGE GRIND PACK';$('#dropClaimTitle').textContent=context.title||'VICTORY PACK';$('#dropClaimMessage').textContent=context.message||'You earned a sealed Victory Pack.';const rewards=$('#dropClaimRewards'),rewardItems=Array.isArray(context.rewards)?context.rewards:[];rewards.hidden=!rewardItems.length;rewards.innerHTML=rewardItems.map(reward=>`<span>${escapeHtml(reward)}</span>`).join('');$('#dropClaimStage').innerHTML='<img class="drop-claim-pack" src="assets/cage-grind-drop-pack.png?v=2.7.251" alt="Sealed Cage Grind collectible pack">';$('#dropRevealBtn').hidden=false;$('#dropRevealBtn').disabled=false;$('#dropCloseBtn').hidden=true;modal.classList.add('open');modal.setAttribute('aria-hidden','false');requestAnimationFrame(()=>$('#dropRevealBtn').focus());sfx.win();return true
  }
  function revealDropClaim(){
    if(!pendingResultDrop||resultDropRevealed)return false;
    const normalized=LOGIC.normalizeGearDrop(pendingResultDrop,gearRarityOrder),item=normalized&&gearItems.find(entry=>entry.id===normalized.item.id);
    if(!normalized||!item){
      console.error('Cage Grind could not render a gear drop.',pendingResultDrop);resultDropRevealed=true;$('#dropClaimStage').innerHTML='<div class="drop-claim-saved"><b>DROP SAVED</b><span>Your reward is safe in Gear.</span></div>';$('#dropRevealBtn').hidden=true;$('#dropCloseBtn').hidden=false;$('#dropCloseBtn').focus();toast('DROP SAVED · OPEN GEAR TO VIEW IT','#f4c34a');return true;
    }
    const drop=Object.assign({},normalized,{item}),legendary=drop.rarity==='LEGENDARY';
    if(legendary){
      $('#dropClaimEyebrow').textContent=$('#dropClaimTitle').textContent;
      $('#dropClaimTitle').textContent='LEGENDARY DROP';
      $('#dropClaimMessage').textContent=item.name+' · '+item.category;
    }else{
      $('#dropClaimMessage').textContent=item.name+' · '+drop.rarity;
    }
    $('#dropClaimStage').innerHTML=collectibleCardHtml(item,{dropStatus:drop.autoEquipped?'✓ EQUIPPED':'ADDED TO GEAR'});
    $('#dropRevealBtn').hidden=true;
    $('#dropCloseBtn').hidden=false;
    resultDropRevealed=true;
    $('#dropCloseBtn').focus();
    trackEvent('gear_drop_revealed',{gear_id:item.id,gear_rarity:drop.rarity.toLowerCase(),is_new:drop.isNew,auto_equipped:drop.autoEquipped,drop_reason:drop.reason.toLowerCase().replace(/\s+/g,'_')});
    try{sfx.coin()}catch(error){console.warn('Drop sound unavailable.',error)}
    try{confettiBurst(legendary)}catch(error){console.warn('Drop celebration unavailable.',error)}
    if(drop.rarity==='EPIC'||legendary){
      const currentDrop=pendingResultDrop;
      scheduleFight(()=>{
        if(pendingResultDrop!==currentDrop||!resultDropRevealed)return;
        try{confettiBurst(legendary)}catch(error){console.warn('Bonus drop celebration unavailable.',error)}
      },650);
    }
    return true;
  }

  function closeResult(destination='fight'){
    if(!fight||$('#continueBtn').disabled)return;
    const victoryDrop=pendingResultDrop;if(!state.postFightTutorialSeen){state.postFightTutorialSeen=true;saveState()}globalThis.CAGE_POSTER?.clear();stopConfetti();clearFightTimers();$('#resultModal').style.display='none';$('#fightOverlay').classList.remove('active');fight=null;pendingResultDrop=victoryDrop;resultDropRevealed=false;combatLocked=false;
    navTo(destination,'replace');
    if(victoryDrop)openDropClaim(victoryDrop,{kind:'victory',eyebrow:'VICTORY PACK EARNED',title:'VICTORY PACK',message:'A surprise collectible pack landed after your win.'});else requestAnimationFrame(showPostFightFollowup);
  }
  function closeDropClaim(){
    const context=pendingDropContext||{};$('#dropClaimModal').classList.remove('open');$('#dropClaimModal').setAttribute('aria-hidden','true');pendingResultDrop=null;pendingDropContext=null;resultDropRevealed=false;stopConfetti();
    if(context.kind==='debut'){
      state.debut.stage='active';saveState();navTo('gym','replace');return;
    }
    if(context.kind==='daily')queueMicrotask(maybeGrantInstallReward);if(context.kind==='victory'||context.kind==='referral')requestAnimationFrame(showPostFightFollowup);if(context.kind==='referral')queueMicrotask(syncReferralRewards);
  }

  function stopConfetti(){
    confettiRun++;if(confettiFrameId!==null)cancelAnimationFrame(confettiFrameId);confettiFrameId=null;const canvas=$('#confetti'),context=canvas&&canvas.getContext('2d');if(context)context.clearRect(0,0,canvas.width,canvas.height);
  }

  function confettiBurst(gold=false){
    const c=$('#confetti');if(!c||document.hidden||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)return false;const r=c.getBoundingClientRect();if(!r.width||!r.height)return false;
    stopConfetti();const run=++confettiRun,dpr=Math.min(1.25,devicePixelRatio||1),x=c.getContext('2d');if(!x)return false;c.width=Math.ceil(r.width*dpr);c.height=Math.ceil(r.height*dpr);x.setTransform(dpr,0,0,dpr,0,0);
    const count=r.width<700?48:64,bits=[],colors=gold?['#ffb529','#fff2b2','#ffe17b','#ffeeda','#fff']:['#6ed7ff','#227cff','#5578ff','#a8e9ff','#ffffff'];for(let i=0;i<count;i++)bits.push({x:r.width/2,y:r.height*.24,vx:rand(-5,5),vy:rand(-10,-3),g:.24,w:rint(3,8),h:rint(4,12),a:rand(0,6),va:rand(-.2,.2),c:colors[rint(0,colors.length-1)]});
    const started=performance.now();let previous=started;function frame(now){if(run!==confettiRun)return;const step=Math.min(2,Math.max(.25,(now-previous)/16.67));previous=now;x.clearRect(0,0,r.width,r.height);for(const b of bits){b.x+=b.vx*step;b.y+=b.vy*step;b.vy+=b.g*step;b.a+=b.va*step;x.save();x.translate(b.x,b.y);x.rotate(b.a);x.fillStyle=b.c;x.fillRect(-b.w/2,-b.h/2,b.w,b.h);x.restore()}if(now-started<1200)confettiFrameId=requestAnimationFrame(frame);else{confettiFrameId=null;x.clearRect(0,0,r.width,r.height)}}confettiFrameId=requestAnimationFrame(frame);return true
  }

  // Unsigned tryouts have no public identity, official resources or career rewards.
  function showDebutStage(){
    const stage=state.debut?.stage,waiting=stage==='offer'||stage==='plan';
    const card=$('#tryoutCard');
    card.hidden=!waiting;
    if(waiting){
      $('#debutPortrait').src=currentAvatar().asset;
      $('#debutOffer').hidden=stage!=='offer';
      $('#debutPlan').hidden=stage!=='plan';
      const recommended=state.fighterStyle==='grappler'?'control':'pressure';
      $$('[data-approach]').forEach(b=>b.classList.toggle('recommended',b.dataset.approach===recommended));
    }
    if(!state.fighterAvatar||state.nameLocked)return;
    $('#fighterNameSetup').hidden=waiting;
    $('#progressText').textContent=stage==='contract'?'TRYOUT 1–0':'TRYOUT';
    if(waiting)return;
    const earned=stage==='contract';
    $('#contractTitle').textContent=earned?'You earned your name':'Claim your name';
    $('#contractRecord').textContent=earned?'VICTORY  ·  1–0':'PRO CONTRACT';
    $('#contractMethod').textContent=earned?(state.debut.choice==='pressure'?'TKO':'Submission')+' · Round 1 vs '+ROOKIE_SHOWCASE.name:currentStyle().name;
    $('#contractPortrait').src=currentAvatar().asset;
    $('#contractQuote').textContent=earned?'“You got my attention. I’ve got a contract for you. What do they call you?”':'“Your first fight is waiting. What do they call you?”';
    const select=$('#fighterBuildCity');
    if(!select.options.length)select.innerHTML=fighterCities.map(city=>`<option value="${city.id}">${city.name}</option>`).join('');
    select.value=state.fighterCity;select.disabled=identityPending||!earned;
    $('#contractTerms').textContent=earned?'Signing makes your name and hometown permanent. Your win is saved on this device.':'Your hometown is locked. Signing makes your name permanent.';
    $('#lockFighterNameBtn').textContent=identityPending?'Signing…':identityRetryable?'Retry signing':'Sign my contract';
  }
  function focusSetup(selector){
    const target=$(selector);
    target.tabIndex=-1;
    requestAnimationFrame(()=>{target.focus({preventScroll:true});target.scrollIntoView({block:'start'})});
  }
  function browsePortrait(step){
    const draft=ensureFighterDraft();if(!draft)return;
    const total=fighterAvatars.length;
    state.fighterDraftAvatar=fighterAvatars[(fighterAvatars.indexOf(draft.avatar)+step+total)%total].id;
    sfx.tap();renderFighterBuilder();saveState();
  }
  function editDraft(key,delta){
    const stats=state.fighterDraftStats;
    if(!stats||!(key in onboarding.presets.balanced))return;
    const points=Object.values(stats).reduce((sum,n)=>sum+n,0);
    if((delta>0&&points>=20)||stats[key]+delta<2||stats[key]+delta>8)return;
    stats[key]+=delta;renderFighterBuilder();saveState();
    const target=$(`[data-edit-stat="${key}"][data-delta="${delta}"]`);
    if(!target.disabled)target.focus({preventScroll:true});
  }
  function renderDraft(draft,index){
    viewedPortraits.add(draft.avatar.id);
    const preset=onboarding.preset(draft.stats);
    $('#portraitIndex').textContent=`${index+1} / ${fighterAvatars.length}`;
    $$('[data-preset]').forEach(b=>b.setAttribute('aria-pressed',String(preset===b.dataset.preset)));
    const remaining=20-Object.values(draft.stats).reduce((a,b)=>a+b,0);
    $('#buildBudget').textContent=remaining?`${remaining} points left to spend`:'20 / 20 points assigned';
    $('#lockFighterBuildBtn').disabled=!!remaining;
    if(remaining){
      $('#advancedBuild').open=true;
      $('#fighterBuildArchetype').textContent='CUSTOM';
      $('#fighterBuildArchetypeReason').textContent='Spend all 20 points to fight.';
    }else if(preset==='balanced'){
      $('#fighterBuildArchetype').textContent='BALANCED';
      $('#fighterBuildArchetypeReason').textContent='Even stats with Striker bonuses.';
    }
    $('#statEditor').innerHTML=Object.entries(draft.stats).map(([key,n])=>
      `<div><span>${escapeHtml(key)}</span><button type="button" data-edit-stat="${key}" data-delta="-1" aria-label="Reduce ${key}" ${n<=2?'disabled':''}>−</button><b>${n}</b><button type="button" data-edit-stat="${key}" data-delta="1" aria-label="Raise ${key}" ${n>=8||!remaining?'disabled':''}>+</button></div>`).join('');
  }
  function playTryout(choice){
    if(state.nameLocked||state.debut?.stage!=='plan'||combatLocked)return;
    state.debut.choice=choice;
    fight=createFight(rookieShowcaseOpponent());fight.tryout=true;fight.gamePlan=onboarding.plan(choice);
    combatLocked=true;$('#fightOverlay').classList.add('active');
    $('#actionFeed').replaceChildren();$('#cornerChoice').replaceChildren();
    $('#tryoutCard').inert=true;
    trackEvent('fight_started',{fight_mode:'tryout',opponent_key:fight.o.key,approach:choice});
    confirmFightPlan();
  }
  function simulateTryout(sim){
    simulateTutorialShowcase(sim);
    if(state.debut.choice!=='control')return;
    // The control route has its own finish and scorecard. A tap needs no KO damage.
    const stats=sim.rounds[0].player;
    Object.assign(stats,{attempted:1,landed:1,damage:12,takedowns:1,control:66});
    sim.totals.player={...stats};
    sim.method='SUBMISSION';sim.submissionMove={name:'Rear Naked Choke'};sim.oppCondition=88;
    const lines=['Rookie takes the center.','Vaso misses a jab.','Rookie scores a takedown.','Rookie takes the back.','Vaso tries to escape.'];
    sim.timeline.slice(1,-1).forEach((item,i)=>Object.assign(item,{text:lines[i],sound:[null,'miss','takedown',null,null][i],landed:i===0,oppCondition:88}));
    Object.assign(sim.timeline.at(-1),{type:'submission',className:'ko',oppCondition:88,text:'VASO TAPS! Rookie wins by submission!'});
  }
  function finishTryout(){
    clearFightTimers();
    state.debut={stage:'contract',choice:state.debut.choice,resultId:fight.resultId};
    fight=null;combatLocked=false;$('#fightOverlay').classList.remove('active');$('#tryoutCard').inert=false;
    identitySuggestion=randomIdentitySuggestion();
    state.fighterNameDraft=identitySuggestion;
    $('#toast').classList.remove('show-toast');
    trackEvent('tryout_won',{approach:state.debut.choice});
    updateUI();sfx.win();confettiBurst();focusSetup('#fighterNameSetup');
  }
  async function signTryout(profile){
    const handle=normalizeIdentityName(profile.handle);
    if(handle!==state.fighterNameDraft||(profile.fighter_avatar&&profile.fighter_avatar!==state.fighterAvatar)||
      (profile.city&&profile.city!==state.fighterCity)||(profile.archetype&&profile.archetype!==state.fighterStyle)||
      Number(profile.wins)>0||Number(profile.losses)>0){
      identityStatusMessage='This session already owns a different career. Your tryout is saved. Restore the existing career before signing.';
      identityRetryable=false;return;
    }
    // Referral registration checks the fresh server profile is still 0–0.
    await registerPendingReferral();
    void dailyNews.profile(profile);
    const draft=structuredClone(state);
    signingTryout=true;
    try{
      state.socialProfileId=profile.id;state.name=handle;state.nameLocked=true;
      state.rookieShowcasePending=false;clearIdentityRetry();
      state.fightPlanPreference=onboarding.plan(state.debut.choice);
      fight=createFight(rookieShowcaseOpponent());fight.resultId=state.debut.resultId;
      simulateTryout(fight);
      LOGIC.bookFight(state,fight.o.key,FIGHT_ENERGY_COST,Date.now(),MINIMUM_ACTION_ENERGY_EXCLUSIVE);
      createSocialAccount();
      finishFightSimulation();
    }catch(error){
      state=draft;fight=null;combatLocked=false;throw error;
    }finally{signingTryout=false}
    saveState();updateUI();showSigningNews();connectSharedSocial(true);
    trackEvent('career_started',{archetype:state.fighterStyle,city:state.fighterCity,avatar:state.fighterAvatar});
  }
  function completeSigning(drop){
    state.debut={stage:'signed',choice:state.debut.choice,drop:drop?.item.id||''};
    state.pendingFight=null;state.postFightTutorialSeen=true;
    combatLocked=false;fight=null;pendingPostFightText=null;
    identitySuggestion='';identityManualMode=false;identityManualValue='';
    $('#toast').classList.remove('show-toast');
  }
  function signingStory(){
    return careerHeadline('signing',{style:currentStyle().name.toLowerCase(),city:currentCity().name,finish:state.debut.choice==='pressure'?'TKO':'submission',opponent:ROOKIE_SHOWCASE.name});
  }
  function showSigningNews(){
    $('#signedName').textContent='@'+state.name;
    $('#signedPortrait').src=currentAvatar().asset;
    $('#signedStory').textContent=signingStory();
    $('#signingNews').showModal();sfx.win();confettiBurst();
  }
  function welcomePack(){
    $('#signingNews').close();
    const item=gearItems.find(g=>g.id===state.debut.drop);
    if(!item||!state.gear.includes(item.id)){state.debut.stage='active';saveState();navTo('gym','replace');return}
    state.debut.stage='pack';saveState();
    const autoEquipped=state.equippedGear.includes(item.id)||state.equippedPerks.includes(item.id);
    openDropClaim({item,rarity:item.rarity,count:1,isNew:true,autoEquipped,guaranteed:true,reason:'FIRST WIN DROP'},
      {kind:'debut',eyebrow:'YOUR FIRST WIN',title:'VICTORY PACK',message:'Open your pack and meet Coach Vega in Train.',rewards:['1–0 PRO',state.fans+' FOLLOWERS','+1 ATTRIBUTE POINT']});
  }
  function debutMatchups(){
    const panel=$('#debutOpponents');
    panel.hidden=!(state.debut&&state.wins===1&&state.losses===0);
    $('#firstWinNextFight').hidden=panel.hidden;
    if(panel.hidden)return;
    const rating=['power','speed','chin','cardio'].reduce((sum,key)=>sum+effectiveStat(key),0);
    const choices=onboarding.nextOpponents(opponents.filter(o=>o.tier>=state.level&&opponentAvailable(o)),rating);
    $('#firstWinNextFight').hidden=!choices.length;
    $('#firstWinNextName').textContent='';
    $('#firstWinNextDetail').textContent='Compared by total attributes';
    $('#firstWinNextButton').hidden=true;
    panel.innerHTML=choices.map(({label,opponent:o})=>{
      const reward=fightWinRewardPreview(o);
      return `<button type="button" data-fight-key="${escapeHtml(o.key)}"><span>${label}</span><b>${escapeHtml(o.networkHandle||o.name)}</b><small>+${reward.xp} XP · +${reward.points} AP</small></button>`;
    }).join('');
  }
  function recordNickname(notes){
    if(state.nickname)return;
    const name=onboarding.nickname(state);if(!name)return;
    state.nickname=name;
    notes.push({kind:'milestone',text:'NICKNAME EARNED · '+name});
    const text=careerHeadline('nickname',{nickname:name});
    state.socialCycle++;addSocialPosts([{profile:'media',kind:'nickname',text,targetProfileId:state.socialProfileId}]);
    queueSharedPosts([{kind:'reporter',body:text}]);
  }

  // Global events
  document.addEventListener('pointerdown',initAudio,{once:true});
  document.addEventListener('keydown',e=>{if(e.target.matches('[data-gear-filter]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();moveGearFilter(e.key)}});
  document.addEventListener('click',e=>{
    const fightMoment=e.target.closest('[data-fight-moment]');if(fightMoment){resolveFightMoment(fightMoment.dataset.fightMoment);return}
    const lastChance=e.target.closest('[data-last-chance]');if(lastChance){resolveLastChance(lastChance.dataset.lastChance);return}
    const planSetting=e.target.closest('[data-plan-setting]');if(planSetting){selectFightPlanSetting(planSetting.dataset.planSetting,planSetting.dataset.planValue);return}
    const sparTarget=e.target.closest('[data-spar-target]');if(sparTarget){selectSparTarget(sparTarget.dataset.sparTarget);return}
    const sparSetting=e.target.closest('[data-spar-setting]');if(sparSetting){selectSparSetting(sparSetting.dataset.sparSetting,sparSetting.dataset.sparValue);return}
    const fp=e.target.closest('[data-fight-plan]');if(fp){chooseCornerPlan(fp.dataset.fightPlan);return}
    if(handleCollectibleClick(e.target))return;
    const loadoutCategory=e.target.closest('[data-loadout-category]');if(loadoutCategory){setGearFilter(loadoutCategory.dataset.loadoutCategory);return}
    const gearFilterButton=e.target.closest('[data-gear-filter]');if(gearFilterButton){setGearFilter(gearFilterButton.dataset.gearFilter);return}
    const nav=e.target.closest('[data-nav]');if(nav){navTo(nav.dataset.nav);return}
    const training=e.target.closest('[data-training]');if(training){selectTraining(training.dataset.training);sfx.tap();return}
    const feedFilterButton=e.target.closest('[data-feed-filter]');if(feedFilterButton){feedFilter=feedFilterButton.dataset.feedFilter==='mentions'?'mentions':'all';renderSocial();$('#socialTimeline').scrollTop=0;sfx.tap();return}
    const feedIntent=e.target.closest('[data-feed-intent]');if(feedIntent){openFighterPostComposer(feedIntent.dataset.feedIntent);return}
    const respond=e.target.closest('[data-feed-respond]');
    if(respond){
      const profile=sharedSocialProfiles.find(item=>item.id===respond.dataset.feedRespond);
      const post=sharedSocialPosts.find(item=>String(item.id)===respond.dataset.replyPost);
      if(profile&&post&&canActOnFeedPost(post))openFighterPostComposer('respect',profile,post);
      return;
    }
    const feedChallenge=e.target.closest('[data-feed-challenge]');if(feedChallenge){openFeedChallenge(feedChallenge.dataset.feedChallenge,feedChallenge.dataset.feedChallengePost);return}
    const fighterPostProfile=e.target.closest('[data-fighter-post-target]');if(fighterPostProfile){fighterPostTarget=sharedSocialProfiles.find(item=>item.id===fighterPostProfile.dataset.fighterPostTarget)||null;fighterPostDraftOffset=0;renderFighterPostPreview();sfx.tap();return}
    const ceoProfile=e.target.closest('[data-ceo-profile]');if(ceoProfile){openCeoBio();return}
    const reporterProfile=e.target.closest('[data-reporter-profile]');if(reporterProfile){openReporterBio();return}
    const sponsorProfile=e.target.closest('[data-sponsor-profile]');if(sponsorProfile){openSponsorBio(sponsorProfile.dataset.sponsorProfile);return}
    const feedProfile=e.target.closest('[data-feed-profile]');if(feedProfile){openFighterBio(sharedSocialProfiles.find(item=>item.id===feedProfile.dataset.feedProfile));return}
    const eq=e.target.closest('[data-equip]');if(eq){toggleEquip(eq.dataset.equip,eq);return}
    const city=e.target.closest('[data-city]');if(city){chooseCity(city.dataset.city);return}
    if(e.target.closest('[data-own-fighter-profile]')){openTaleOfTape({key:'own-profile',selfProfile:true,network:true,statsReady:true,sourceProfileId:state.socialProfileId,networkHandle:state.name,networkCity:state.fighterCity,networkPortrait:currentAvatar()?.asset,name:state.name,tier:state.level,min:state.level,tag:currentStyle()?.name,tendency:state.fighterStyle,wins:state.wins,losses:state.losses,fans:0,fightSkinAura:effectiveAura(),...Object.fromEntries(['power','speed','chin','cardio'].map(key=>[key,effectiveStat(key)]))});return}
    const fi=e.target.closest('[data-fight-key]');
    if(fi){
      const opponent=opponents.find(o=>o.key===fi.dataset.fightKey);
      if(opponent){
        if(desktop.active()&&fi.closest('#rosterRows'))desktop.scout(opponent);
        else openTaleOfTape(opponent);
      }
      return;
    }
  });
  document.addEventListener('cagegrind:installchange',()=>updateUI());
  document.addEventListener('cagegrind:installed',()=>{const firstDetection=!state.installDetected;state.installDetected=true;if(firstDetection)trackEvent('game_installed');saveState();updateUI()});
  $('#installGameBtn').addEventListener('click',requestGameInstall);
  $('#inviteFighterBtn').addEventListener('click',shareFighterInvite);
  $('#startSparBtn').addEventListener('click',startSparringSession);
  $('#sparRematchBtn').addEventListener('click',prepareSparRematch);
  $('#resultScorecardClose').addEventListener('click',()=>{
    showResultStage('outcome');
    $('#detailsToggle').focus();
  });
  $('#landingEnterBtn').addEventListener('click',enterGameFromLanding);
  $('#fighterBuildCity').addEventListener('change',event=>{
    if(!state.fighterAvatar){chooseCity(event.target.value);return}
    if(state.nameLocked||identityPending||state.debut?.stage!=='contract')return;
    state.fighterCity=event.target.value;clearIdentityRetry();
    if(!identityManualMode)identitySuggestion=randomIdentitySuggestion();
    state.fighterNameDraft=identityManualMode?identityManualValue:identitySuggestion;
    state.fighterNameDraftManual=identityManualMode;updateUI();
  });
  $('#fighterSetup').addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button||state.fighterAvatar)return;
    const data=button.dataset;
    if(data.portraitStep)browsePortrait(Number(data.portraitStep));
    if(data.preset){state.fighterDraftStats={...onboarding.presets[data.preset]};sfx.tap();updateUI()}
    if(data.editStat)editDraft(data.editStat,Number(data.delta));
  });
  let portraitStart=null;
  $('#fighterBuildPortrait').addEventListener('touchstart',e=>{portraitStart=e.touches[0]},{passive:true});
  $('#fighterBuildPortrait').addEventListener('touchend',e=>{
    if(!portraitStart)return;
    const end=e.changedTouches[0],dx=end.clientX-portraitStart.clientX,dy=end.clientY-portraitStart.clientY;
    if(Math.abs(dx)>Math.max(35,Math.abs(dy)))browsePortrait(dx<0?1:-1);
    portraitStart=null;
  });
  $('#acceptTryout').addEventListener('click',()=>{
    if(state.debut?.stage!=='offer')return;
    state.debut.stage='plan';sfx.tap();updateUI();$('.debut-plan.recommended').focus();
  });
  $$('[data-approach]').forEach(button=>button.addEventListener('click',()=>playTryout(button.dataset.approach)));
  $('#viewSignedCareer').addEventListener('click',welcomePack);
  $('#signingNews').addEventListener('cancel',event=>{event.preventDefault();welcomePack()});
  window.addEventListener('online',()=>{if(identityRetryable&&!identityPending&&!state.nameLocked)lockFighterIdentity()});
  $('#dailyBtn').addEventListener('click',claimDaily);$('#dropRevealBtn').addEventListener('click',revealDropClaim);$('#dropCloseBtn').addEventListener('click',closeDropClaim);$('#resultContinueBtn').addEventListener('click',()=>{sfx.tap();showResultStage('rewards')});$('#continueBtn').addEventListener('click',()=>closeResult());
  $('#spendPointsBtn').addEventListener('click',()=>closeResult('gym'));
  $('#practicePlan').addEventListener('click',practiceCoachPlan);
  $('.attribute-assignment-grid').addEventListener('change',event=>renderUpgradePreview(event.target.value));
  $('#confirmUpgrade').addEventListener('click',()=>assignAttribute($('[name="upgradeAttribute"]:checked')?.value));
  $('#trainNextFight').addEventListener('click',()=>navTo('fight'));
  $('#levelUpContinue').addEventListener('click',closeLevelUp);
  $('#opponentProfileModal').addEventListener('click',event=>{if(event.target===$('#opponentProfileModal'))closeFightPreview()});
  $('#opponentProfileModal').addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeFightPreview()}if(event.key==='Tab'){const buttons=[$('#opponentProfileBack'),$('#opponentProfileFight')].filter(button=>!button.disabled);if(!buttons.length){event.preventDefault();return}const first=buttons[0],last=buttons[buttons.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}});
  $('#opponentProfileBack').addEventListener('click',closeFightPreview);$('#opponentProfileFight').addEventListener('click',()=>commitFight());$('#tapeFightBtn').addEventListener('click',()=>{if(combatLocked)beginFightPlan()});$('#fightPlanConfirm').addEventListener('click',()=>confirmFightPlan('live'));$('#quickSim').addEventListener('click',()=>confirmFightPlan('planned'));$('#tapeStatsToggle').addEventListener('click',openTapeStats);$('#tapeStatsClose').addEventListener('click',()=>closeTapeStats());$('#tapeStatsBackdrop').addEventListener('click',()=>closeTapeStats());$('#tapeStatsPanel').addEventListener('keydown',e=>{if(e.key==='Escape')closeTapeStats()});$('#tapeTermsToggle').addEventListener('click',openTapeBreakdown);$('#tapeBreakdownClose').addEventListener('click',()=>closeTapeBreakdown());$('#tapeBreakdownBackdrop').addEventListener('click',()=>closeTapeBreakdown());$('#tapeBreakdown').addEventListener('keydown',e=>{if(e.key==='Escape')closeTapeBreakdown()});
  $('#sharePosterBtn').addEventListener('click',async()=>{
    const action=await CAGE_POSTER.share($('#sharePosterBtn'));
    if(!action)toast('POSTER COULD NOT BE SAVED','#ffcf78');
    else if(action!=='cancelled')trackEvent('fight_poster_shared',{action});
  });
  $('#detailsToggle').addEventListener('click',()=>{resetRewardAnimations();$('#resultRewardsStage').hidden=true;$('#resultDetails').classList.add('open');$('#resultScorecardClose').hidden=false;$('#resultModal .result-card').classList.remove('showing-rewards');$('#resultModal .result-card').setAttribute('aria-labelledby','resultScorecardToggle');$('#resultModal .result-card').scrollTop=0;$('#resultModal').style.display='flex';$('#detailsToggle').setAttribute('aria-expanded','true');$('#resultScorecardClose').focus()});$('#resultScorecardToggle').addEventListener('click',()=>toggleResultSection('resultScorecardSection'));$('#resultTapeToggle').addEventListener('click',()=>toggleResultSection('resultTapeSection'));$('#shareWinBtn').addEventListener('click',shareFightWin);
  $('#shareFallbackClose').addEventListener('click',closeShareFallback);$('#shareFallbackModal').addEventListener('click',e=>{if(e.target===$('#shareFallbackModal'))closeShareFallback()});$('#sponsorAnnouncementClose').addEventListener('click',closeSponsorAnnouncement);$('#sponsorAnnouncementModal').addEventListener('click',e=>{if(e.target===$('#sponsorAnnouncementModal'))closeSponsorAnnouncement()});
  $('#postFightMessageClose').addEventListener('click',closePostFightText);$('#postFightMessageModal').addEventListener('keydown',event=>{
    if(event.key==='Escape')closePostFightText();
    if(event.key==='Tab'){event.preventDefault();$('#postFightMessageClose').focus()}
  });
  $('#randomFighterAvatarBtn').addEventListener('click',randomFighterAvatar);$('#shuffleFighterAttributesBtn').addEventListener('click',shuffleFighterAttributes);$('#lockFighterBuildBtn').addEventListener('click',lockFighterBuild);
  $('#newFighterNameBtn').addEventListener('click',rerollFighterIdentity);$('#manualFighterNameBtn').addEventListener('click',toggleManualFighterIdentity);$('#manualFighterNameInput').addEventListener('input',updateManualFighterIdentity);$('#manualFighterNameInput').addEventListener('keydown',event=>{if(event.key==='Enter')lockFighterIdentity()});$('#lockFighterNameBtn').addEventListener('click',lockFighterIdentity);
  $('#retireCareerBtn').addEventListener('click',openRetirementDialog);$('#cancelRetireBtn').addEventListener('click',closeRetirementDialog);$('#confirmRetireBtn').addEventListener('click',retireCareer);
  $('#retireCareerModal').addEventListener('click',e=>{if(e.target===$('#retireCareerModal'))closeRetirementDialog()});$('#retireCareerModal').addEventListener('keydown',e=>{if(e.key==='Escape')closeRetirementDialog()});
  $('#fighterBioClose').addEventListener('click',closeFighterBio);
  $('#fighterBioModal').addEventListener('click',e=>{if(e.target===$('#fighterBioModal'))closeFighterBio()});
  $('#fighterBioModal').addEventListener('keydown',e=>{if(e.key==='Escape')closeFighterBio()});
  $('#rosterSearch').addEventListener('input',applyRosterFilters);
  $('#rosterScope').addEventListener('change',applyRosterFilters);
  $('#resetRoster').addEventListener('click',()=>{clearRosterFilters();applyRosterFilters();$('#rosterSearch').focus()});
  $('#opponentList').addEventListener('scroll',maybeLoadMoreFightRankings,{passive:true});
  $('#fighterPostSearch').addEventListener('input',renderFighterPostResults);$('#fighterPostRedraft').addEventListener('click',()=>{fighterPostDraftOffset++;renderFighterPostPreview();sfx.tap()});$('#fighterPostSend').addEventListener('click',()=>handleFighterInteraction(currentFighterPostDraft(),fighterPostTarget));$('#fighterPostClose').addEventListener('click',cancelFighterPostComposer);$('#fighterPostModal').addEventListener('click',e=>{if(e.target===$('#fighterPostModal'))closeFighterPostComposer()});$('#fighterPostModal').addEventListener('keydown',e=>{if(e.key==='Escape')cancelFighterPostComposer()});
  $('#ceoOfficeClose').addEventListener('click',closeCeoOffice);
  $('#ceoOfficeModal').addEventListener('click',e=>{if(e.target===$('#ceoOfficeModal'))closeCeoOffice()});
  $('#ceoOfficeModal').addEventListener('keydown',e=>{if(e.key==='Escape')closeCeoOffice()});
  $('#titleLossContinue').addEventListener('click',()=>closeTitleLoss(false));$('#titleLossFight').addEventListener('click',()=>closeTitleLoss(true));
  $('#sparFighterPicker').addEventListener('click',openSparScout);
  $('#sparScoutSearch').addEventListener('input',renderOpenGym);
  $('#sparScoutClose').addEventListener('click',closeSparScout);
  $('#sparScoutModal').addEventListener('click',e=>{if(e.target===$('#sparScoutModal'))closeSparScout()});
  $('#sparScoutModal').addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();closeSparScout();return}
    if(e.key!=='Tab')return;
    const buttons=[...$('#sparScoutModal').querySelectorAll('input:not(:disabled),button:not(:disabled)')],first=buttons[0],last=buttons[buttons.length-1];
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
  });
  $('#loadoutFullOk').addEventListener('click',closeLoadoutFullDialog);
  $('#loadoutFullModal').addEventListener('click',e=>{if(e.target===$('#loadoutFullModal'))closeLoadoutFullDialog()});
  $('#loadoutFullModal').addEventListener('keydown',e=>{if(e.key==='Escape')closeLoadoutFullDialog()});
  $('#keepFightingBtn').addEventListener('click',closeForfeitFightDialog);$('#confirmForfeitBtn').addEventListener('click',forfeitFight);
  $('#forfeitFightModal').addEventListener('keydown',e=>{if(e.key==='Escape')closeForfeitFightDialog()});

  setInterval(updatePassiveRecovery,1000);


  setInterval(updateDailyResetClocks,1000);
  setInterval(updateRematchClocks,1000);

  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updatePassiveRecovery(true)});
  // Rotation changes how much of the timeline fits above a pending decision.
  window.addEventListener('resize',()=>{
    if(!$('#liveStage:not(.hidden) .decision-active'))return;
    const feed=$('#actionFeed');feed.scrollTop=feed.scrollHeight;
  });
  window.addEventListener('pageshow',()=>updatePassiveRecovery(true));
  window.addEventListener('popstate',handleHistoryNavigation);
  window.addEventListener('beforeunload',saveState);
  window.addEventListener('beforeunload',handleFightBeforeUnload);
  hydrateStaticIcons();initStickyDashboard();ensureLoadout();ensureRoster();syncCeoCareerEvents();
  recoveryReport=applyOfflineRecovery();
  updateUI();
  renderLanding();
  const resumedBuild=landingFeature.resumeBuild();
  if(!resumedBuild)observeLandingFeatures();
  writeHistory('screen','replace');
  if(state.nameLocked)connectSharedSocial(true);
  const initialLandingMode=landingFeature.status().mode;trackEvent('game_open',{returning_career:initialLandingMode==='returning',setup_complete:initialLandingMode==='returning'});if(!resumedBuild)trackEvent('landing_view',{career_state:initialLandingMode});
})();
