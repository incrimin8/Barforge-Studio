const $=id=>document.getElementById(id);

/* ==================== ICONS ==================== */
const paths={
  book:'M4 4h6c2 0 2 1 2 1s1-1 3-1h5v15h-5c-2 0-3 1-3 1s-1-1-3-1H4z M12 5v15',
  edit:'m4 16 10-10 4 4L8 20l-5 1z M14 6l2-2q1-1 2 0l2 2q1 1 0 2l-2 2',
  wave:'M2 12h3l2-7 3 14 3-16 3 16 2-7h4',
  bookmark:'M6 3h12v18l-6-4-6 4z',
  play:'M7 5l12 7-12 7z',
  stop:'M6 6h12v12H6z',
  moon:'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  sun:'M12 4v2m0 12v2M4 12h2m12 0h2m-2.3-5.7-1.4 1.4M7.7 16.3l-1.4 1.4m0-11.4 1.4 1.4m8.6 8.6 1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  export:'M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2',
  spark:'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  layers:'M12 3l9 4.5-9 4.5-9-4.5z M3 12l9 4.5 9-4.5 M3 16.5l9 4.5 9-4.5',
  search:'M11 4a7 7 0 1 0 4.95 11.95L20 20',
  chev:'M6 9l6 6 6-6',
  copy:'M9 9h10v11H9z M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
  dup:'M8 8h11v11H8z M5 15H4V4h11v1',
  up:'M12 19V5m0 0-6 6m6-6 6 6',
  down:'M12 5v14m0 0-6-6m6 6 6-6',
  trash:'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3'
};
function iconSvg(name){return '<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[name]||'')+'"/></svg>'}
function hydrateIcons(root=document){root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=iconSvg(el.dataset.icon)})}
hydrateIcons();

/* ==================== PHONETIC INDEX ==================== */
const VOWELS=new Set(['aa','ae','ah','ao','aw','ax','ay','eh','er','ey','ih','iy','ow','oy','uh','uw']);
const groups=new Map(), sounds=new Map(), byVowel=new Map(), byCoda=new Map();
for(const [sound,packed] of Object.entries(rawGroups)){
  const words=packed.split(' ');
  groups.set(sound,words);
  for(const word of words) sounds.set(word,sound);
  const parts=sound.split('.');
  const v=parts[0];
  if(!byVowel.has(v)) byVowel.set(v,[]);
  byVowel.get(v).push(sound);
  const coda=parts.slice(1).join('.');
  if(coda){
    if(!byCoda.has(coda)) byCoda.set(coda,[]);
    byCoda.get(coda).push(sound);
  }
}
let byInitial=null;
function ensurePrefixIndex(){
  if(byInitial) return;
  byInitial=new Map();
  for(const word of sounds.keys()){
    if(word.length<2) continue;
    const ch=word[0];
    let arr=byInitial.get(ch);
    if(!arr){arr=[];byInitial.set(ch,arr)}
    arr.push(word);
  }
}

const phrases=[
  'late night','stage fright','first light','street light','out of sight','ignite the night','neon light','city lights',
  'bass hit','quick wit','loose grip','last shift','heart rate','too late','clean slate','dead weight','back gate','front page','off stage',
  'switch lanes','window panes','break chains','last train','pouring rain','back lane','fast lane','paper planes',
  'old scars','eight bars','parked cars','after dark','last spark','half heart','fresh start','shooting stars',
  'same street','concrete feet','back seat','off beat','on repeat','cheap seats','lose sleep','buried deep','dark dreams','split seams','ripped jeans','behind the scenes',
  'ice cold','pure gold','lose control','down low','front row','let go','go slow','long road','postcode','flight mode','dial tone','ride home','on my own','cracked phone','unknown zone',
  'hard times','crossed lines','last sign','bassline','rewind time','state of mind','late grind','left behind','fine line','headline','double time',
  'no doubt','burnt out','too loud','grey cloud','home ground','lost and found','last round','ghost town','back down','sundown',
  'rough cut','bad luck','lost touch','too much','stayed true','broke through','old crew','long queue','all the way','yesterday','fade away','break of day',
  'heavy weather','under pressure','hidden treasure','bad decisions','split visions','false conclusions','mass confusion','wrong direction','lost connection','pure fiction','new edition',
  'late arrival','street survival','good intentions','mixed emotions','slow motion','raw devotion','bare bones','headphones','fight back','off track','all black','flashback','top shelf','by myself',
  'broken glass','moving fast','built to last','shadows cast','burning bright','midnight flight','holding tight','outta sight',
  'heavy crown','shut it down','underground','echo sound','heartbeat loud','above the crowd','silver lining','keep on climbing','silver screen','in between','living clean','smoke machine',
  'cold sweat','no regret','sunset','silhouette','paper thin','sink or swim','chase the wind','start again','till the end','never bend'
];

const featured=(
  'night light write fight bite sight flight ignite midnight bright tight white might height right street beat heat concrete repeat seat sweet meet feet '+
  'back track black attack stack crack pack jack pressure measure treasure pleasure scars stars cars bars heart start part dark spark park '+
  'dreams schemes streams teams rain pain chain train stain drain explain remain lane plane insane brain grind mind blind find behind rewind kind '+
  'time rhyme climb grime crime sublime prime line sign mine shine design decline skyline bassline alive drive survive dive five overdrive collide pride side tide '+
  'cold gold fold hold told sold bold old soul goal roll control whole glow flow show throw slow blow snow low know go road load code mode '+
  'alone phone stone zone known throne bone home chrome dome foam hope cope scope rope lost cost frost crossed trust dust rust must just bust '+
  'truth booth proof roof blue true crew through knew flew grew view sound ground round found bound crown down town drown brown clown '+
  'fire wire higher tire choir power tower flower hour heart art smart start chart love above dove glove blood flood mud ' +
  'firelight spotlight headlight starlight daylight shadow window echo radio studio stereo tempo melody memory energy history mystery'
).split(' ');
const rank=new Map(featured.map((w,i)=>[w,i]));
const score=w=>rank.has(w)?rank.get(w):300+w.length*4;
const normal=w=>w.toLowerCase().replaceAll('’',"'");
const tokenRe=/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*(?:['’](?![A-Za-z0-9]))?/g;
const unique=items=>Array.from(new Set(items));

const STOP_WORDS=new Set(['a','an','the','and','or','but','if','in','on','at','to','for','of','by','as','is','it','be','am','are','was','were','so','no','my','me','we','us','he','she','they','you','your','our','his','her','its','this','that','with','from','into','onto','up','out','off','all','not','just','like','then','than','when','what','who','how','got','get','had','has','have','did','do','does','can','will']);

function soundFor(w){
  const word=normal(w).replace(/^[^a-z]+|[^a-z']+$/g,'');
  if(!word) return null;
  const direct=sounds.get(word)
    || (/in'?$/.test(word)?sounds.get(word.replace(/'$/,'')+'g'):null)
    || sounds.get(word.replace(/'$/,''));
  if(direct) return direct;
  // Compound fallback: try longest matching suffix (min 3 chars)
  if(word.length>=5){
    for(let i=1;i<=word.length-3;i++){
      const sub=word.slice(i);
      if(sounds.has(sub)) return sounds.get(sub);
    }
  }
  return null;
}

function guessSound(w){
  const exact=soundFor(w);
  if(exact) return {key:exact,guessed:false};
  const word=normal(w).replace(/[^a-z]/g,'');
  if(word.length<2) return null;
  // Try stripping common inflections
  const tries=[
    word.replace(/s$/,''),
    word.replace(/es$/,''),
    word.replace(/ed$/,''),
    word.replace(/ing$/,'')
  ];
  for(const t of tries){
    if(t.length>=3 && sounds.has(t)) return {key:sounds.get(t),guessed:true};
  }
  // Suffix match against known dictionary words
  for(let len=Math.min(word.length-1,5);len>=2;len--){
    const suf=word.slice(-len);
    if(sounds.has(suf)) return {key:sounds.get(suf),guessed:true};
  }
  return null;
}

function nearWords(key){
  const parts=key.split('.');
  const variants=(byVowel.get(parts[0])||[]).filter(s=>s!==key);
  const distance=s=>{
    const b=s.split('.');
    let same=0;
    for(let i=1;i<Math.min(parts.length,b.length);i++){
      if(parts.at(-i)!==b.at(-i)) break;
      same++;
    }
    return 2*Math.abs(parts.length-b.length)-same;
  };
  variants.sort((a,b)=>distance(a)-distance(b));
  const top=variants.slice(0,42);
  return unique(top.flatMap((s,i)=>groups.get(s).slice(0,40).map(w=>({w,n:score(w)/300+i/10}))).sort((a,b)=>a.n-b.n).map(o=>o.w));
}

function familyWords(key){
  const parts=key.split('.');
  const coda=parts.slice(1).join('.');
  if(!coda) return nearWords(key);
  const variants=(byCoda.get(coda)||[]).filter(s=>s!==key);
  const pool=[];
  for(const s of variants.slice(0,40)){
    const arr=groups.get(s)||[];
    for(const w of arr.slice(0,28)) pool.push(w);
  }
  return unique(pool).sort((a,b)=>score(a)-score(b));
}

function alliterationWords(word){
  ensurePrefixIndex();
  const clean=normal(word).replace(/[^a-z]/g,'');
  if(!clean) return [];
  const p3=clean.slice(0,3), p2=clean.slice(0,2), p1=clean[0];
  const list=(byInitial.get(p1)||[]).filter(w=>w!==clean);
  const scored=[];
  for(const w of list){
    const tier=w.startsWith(p3)&&clean.length>=3?0:w.startsWith(p2)&&clean.length>=2?1:2;
    const sc=score(w)+tier*120;
    if(tier<2 || rank.has(w) || w.length<=7) scored.push({w,sc});
  }
  scored.sort((a,b)=>a.sc-b.sc);
  return scored.slice(0,160).map(o=>o.w);
}

/* ==================== SYLLABLE ENGINE ==================== */
const SYL_EXCEPTIONS={
  a:1,i:1,o:1,the:1,and:1,are:1,were:1,you:1,your:1,our:1,hour:2,hours:2,fire:2,fires:2,fired:2,hire:2,wire:2,wired:2,tire:2,tired:2,choir:2,
  every:2,everyday:3,everyone:3,everything:3,everywhere:3,different:2,business:2,wednesday:2,comfortable:3,vegetable:3,
  beautiful:3,area:3,areas:3,idea:3,ideas:3,quiet:2,quietly:3,poem:2,poems:2,poet:2,chaos:2,real:1,really:2,create:2,created:3,
  people:2,rhythm:2,rhythms:2,queue:1,colonel:2,orange:2,camera:2,family:3,memory:3,chocolate:2,favorite:3,favourite:3,
  interesting:3,evening:2,general:3,several:3,natural:3,history:3,mystery:3,actually:4,usually:4,finally:3,probably:3,
  definitely:4,literally:4,basically:3,especially:4,suddenly:3,maybe:2,through:1,though:1,thought:1,cough:1,laugh:1,
  enough:2,rough:1,tough:1,radio:3,studio:3,video:3,audio:3,stereo:3,piano:3,emoji:3,savage:2,garage:2,mirage:2,
  collage:2,courage:2,message:2,village:2,language:2,avenue:3,revenue:3,statue:2,virtue:2,tissue:2,issue:2,rescue:2,
  argue:2,menu:2,venue:2,value:2,continue:3,barbecue:3,tongue:1,league:1,vague:1,rogue:1,vogue:1,plague:1,gauge:1,
  dialogue:3,catalogue:3,epilogue:3,prologue:2,fatigue:2,intrigue:2,unique:2,antique:2,technique:2,boutique:2,
  physique:2,critique:2,clique:1,mosque:1,cheque:1,ache:1,headache:2,heartache:2,niche:1,cache:1,psyche:2,recipe:3,
  epitome:4,catastrophe:4,hyperbole:4,apostrophe:4,karaoke:4,coyote:3,adobe:3,finale:3,morale:2,rationale:3,
  cafe:2,latte:2,cliche:2,naive:2,coupe:1,route:1,suite:1,bruise:1,cruise:1,juice:1,fruit:1,suit:1,built:1,guilt:1,
  quilt:1,biscuit:2,circuit:2,conduit:2,diamond:2,silence:2,violence:3,science:2,giant:2,lion:2,riot:2,fluid:2,
  ruin:2,cruel:2,fuel:2,jewel:2,towel:2,power:2,flower:2,tower:2,shower:2,sour:2,higher:2,liar:2,buyer:2,player:2,
  layer:2,prayer:1,mayor:2,toward:1,towards:1,world:1,girl:1,pearl:1,swirl:1,whirl:1,wild:1,child:1,smile:1,while:1,
  mile:1,style:1,smiled:1,breathe:1,breathed:1,clothes:1,months:1,twelfth:1,strengths:1,lengths:1,
  gonna:2,wanna:2,gotta:2,kinda:2,sorta:2,outta:2,tryna:2,finna:2,imma:2,lemme:2,gimme:2,dunno:2,
  "y'all":1,"c'mon":2,"o'clock":2,"'cause":1,"'til":1,"'bout":1,"'round":1,"ain't":1,"can't":1,"won't":1,"don't":1,
  "isn't":2,"aren't":1,"wasn't":2,"weren't":1,"didn't":2,"doesn't":2,"couldn't":2,"wouldn't":2,"shouldn't":2,
  "haven't":2,"hasn't":2,"hadn't":2,"you're":1,"they're":1,"we're":1,"i'm":1,"i've":1,"i'll":1,"i'd":1,"it's":1,"that's":1,"what's":1,"who's":1,"there's":1,"here's":1,"let's":1,
  servo:2,arvo:2,barbie:2,totzy:2,lyric:2,lyrics:2,chorus:2,melody:3,symphony:3,harmony:3,energy:3,
  dj:2,vip:3,nyc:3,og:2,la:2,uk:2,us:2,bpm:3,id:2,tv:2,ok:2,sos:3,diy:3,am:2,pm:2,atm:3,mvp:3,ceo:3,dna:3,fyi:3,
  seven:2,eleven:3,zero:2,hundred:2,thousand:2,million:2
};

function numberSyllables(numStr){
  if(numStr==='808') return 3;
  if(numStr==='911') return 3;
  if(numStr==='24/7') return 5;
  const n=parseInt(numStr,10);
  if(isNaN(n)) return 1;
  if(n===0) return 1;
  const ones=[0,1,1,1,1,1,1,2,1,1,1,3,1,2,2,2,2,3,2,2];
  const tens=[0,1,2,2,2,2,2,3,2,2];
  if(n<20) return ones[n];
  if(n<100) return tens[Math.floor(n/10)] + ones[n%10];
  if(n<1000){
    const h=Math.floor(n/100), rem=n%100;
    return ones[h]+2+(rem?numberSyllables(String(rem)):0);
  }
  if(n<10000){
    if(n>=1900 && n<=2099 && n!==2000){
      const a=Math.floor(n/100), b=n%100;
      return numberSyllables(String(a))+(b<10?1+ones[b]:numberSyllables(String(b)));
    }
    const th=Math.floor(n/1000), rem=n%1000;
    return ones[th]+2+(rem?numberSyllables(String(rem)):0);
  }
  return numStr.length;
}

const sylCache=new Map();

function heuristicSyllables(rawWord){
  const w=rawWord.toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g,'');
  if(!w) return 0;
  if(/^\d+$/.test(w)) return numberSyllables(w);
  if(SYL_EXCEPTIONS[w]!==undefined) return SYL_EXCEPTIONS[w];
  const clean=w.replace(/'/g,'');
  if(SYL_EXCEPTIONS[clean]!==undefined) return SYL_EXCEPTIONS[clean];
  if(clean.length<=2) return 1;

  let s=clean;
  let add=0;

  // Handle common contractions like didn't / couldn't
  if(/n't$/.test(w) && !/^(can't|won't|don't|ain't|shan't|aren't|weren't)$/.test(w)){
    s=w.slice(0,-3);
    add+=1;
  } else {
    s=clean;
  }

  // Strip possessive/plural 's
  if(w.endsWith("'s") && !/(s|x|z|ch|sh|ge|ce)'s$/.test(w)) s=w.slice(0,-2);

  // Prefix mc-
  if(/^mc[a-z]/.test(s)){add+=1;s=s.slice(2)}

  // Silent trailing e (not -le after consonant)
  const hadConsLe=/[^aeiouy]le$/.test(s);
  const hadConsLes=/[^aeiouy]les$/.test(s);
  if(hadConsLe){add+=1;s=s.slice(0,-2)}
  else if(hadConsLes){add+=1;s=s.slice(0,-3)}
  else if(s.endsWith('ed') && s.length>3){
    if(/(t|d)ed$/.test(s) || /[^aeiouy]led$/.test(s)){add+=1;s=s.slice(0,-2)}
    else s=s.slice(0,-2);
  } else if(s.endsWith('es') && s.length>3){
    if(/(s|x|z|ch|sh|ge|ce)es$/.test(s)){add+=1;s=s.slice(0,-2)}
    else if(!/[aeiouy]es$/.test(s)) s=s.slice(0,-2);
    else s=s.slice(0,-1);
  } else if(s.endsWith('e') && !/(ee|ie|ye|oe|ue|ae)$/.test(s) && s.length>2){
    s=s.slice(0,-1);
  }

  // Count vowel groups
  const groupsFound=s.match(/[aeiouy]+/g);
  let count=groupsFound?groupsFound.length:0;

  // Adjust hiatus vowel pairs that split into 2 syllables
  const splits=s.match(/(ia|io|iu|eo|ua|uo|ii|ao|oeu)/g);
  if(splits) count+=splits.length;

  // Subtract false splits in -tion, -sion, -cious, -tious, -cial, -tial, -giou, -qu+vowel, -gu+vowel
  const merges=s.match(/((t|s|c)io(n|us)|(t|c)ia(l|n)|[qg]u[aeiouy])/g);
  if(merges) count-=merges.length;

  // -ism / -asm endings (prism, rhythm, chasm)
  if(/[^aeiouy]sm$/.test(clean)) count+=1;

  count+=add;

  // Phonetic floor from embedded 105k Flite dictionary!
  const phKey=sounds.get(clean);
  if(phKey){
    const tailVowels=phKey.split('.').filter(p=>VOWELS.has(p)).length;
    if(tailVowels>count) count=tailVowels;
  }

  return Math.max(1,count);
}

function countWordSyllables(word){
  const norm=normal(word).replace(/^[^a-z0-9']+|[^a-z0-9']+$/g,'');
  if(!norm) return 0;
  if(state && state.sylOverrides && state.sylOverrides[norm]!==undefined){
    return state.sylOverrides[norm];
  }
  if(word.includes('-')){
    return word.split('-').reduce((sum,p)=>sum+countWordSyllables(p),0);
  }
  if(sylCache.has(norm)) return sylCache.get(norm);
  // All-caps 2-4 letter acronyms
  if(/^[A-Z]{2,4}$/.test(word) && !/[AEIOU]/.test(word)){
    const c=word.length;
    sylCache.set(norm,c);
    return c;
  }
  const c=heuristicSyllables(word);
  sylCache.set(norm,c);
  return c;
}

function countPhraseSyllables(phrase){
  let n=0;
  for(const m of phrase.matchAll(tokenRe)) n+=countWordSyllables(m[0]);
  return n;
}

/* ==================== BUILT-IN SONGWRITER THESAURUS ==================== */
const THESAURUS_CLUSTERS=[
  {mood:'Night & Sky',words:['night','midnight','dark','darkness','shadow','moon','star','stars','sky','neon','twilight','dusk','eclipse','horizon','dawn','sunrise','daylight','spotlight','streetlight','blackout']},
  {mood:'Heart & Emotion',words:['love','heart','soul','pain','ache','scar','scars','tears','cry','bleed','break','broken','shatter','heal','numb','feel','passion','desire','longing','devotion','regret','forgive','lonely','alone']},
  {mood:'Fire & Energy',words:['fire','flame','burn','spark','ignite','blaze','heat','smoke','ash','ashes','ember','electric','lightning','thunder','storm','wild','fierce','rush','surge','pulse','explode','glow','shine','bright']},
  {mood:'Street & Hustle',words:['street','road','lane','concrete','city','town','block','grind','hustle','chase','climb','fight','battle','survive','war','pressure','weight','heavy','hard','rough','tough','real','raw','truth']},
  {mood:'Crown & Victory',words:['gold','crown','king','queen','throne','win','victory','glory','shine','rise','peak','top','great','legend','champion','rich','wealth','diamond','jewel','bright','proud','strong','unbreakable']},
  {mood:'Motion & Escape',words:['run','fly','soar','drive','ride','drift','glide','race','speed','fast','slow','fall','drop','sink','swim','escape','leave','fade','vanish','disappear','chase','follow','turn','rewind']},
  {mood:'Shadow & Mystery',words:['ghost','phantom','smoke','mirror','mask','secret','hidden','whisper','silence','quiet','echo','hollow','empty','cold','ice','frost','freeze','lost','maze','trap','cage','chains','prison']},
  {mood:'Time & Memory',words:['time','clock','hour','moment','second','forever','always','never','yesterday','tomorrow','memory','flashback','dream','dreams','vision','future','past','fade','linger','stay','wait','late']}
];

const THESAURUS_MAP={
  night:{syn:['midnight','darkness','dusk','twilight','afterhours','blackout'],img:['neon','moonlight','shadow','streetlight','silhouette','eclipse'],opp:['daylight','dawn','sunrise','morning']},
  light:{syn:['glow','shine','beam','spark','radiance','flash'],img:['spotlight','headlight','neon','flare','beacon','halo'],opp:['shadow','dark','blackout','eclipse']},
  dark:{syn:['dim','black','shadowy','bleak','murky','pitch'],img:['midnight','eclipse','obsidian','void','smoke','velvet'],opp:['bright','radiant','lit','golden']},
  love:{syn:['devotion','passion','warmth','affection','grace','desire'],img:['heartbeat','firelight','shelter','anchor','alchemy','spark'],opp:['hate','venom','frost','apathy']},
  pain:{syn:['ache','agony','sting','hurt','torment','grief'],img:['scar','bruise','thorn','splinter','static','storm'],opp:['relief','peace','balm','euphoria']},
  heart:{syn:['soul','chest','core','spirit','pulse','center'],img:['drum','compass','ember','engine','vault','glass'],opp:['mind','steel','stone']},
  fire:{syn:['flame','blaze','inferno','heat','spark','ember'],img:['wildfire','gasoline','smoke','ash','torch','lava'],opp:['ice','frost','rain','water']},
  cold:{syn:['icy','frozen','chill','frigid','numb','bitter'],img:['frost','winter','glacier','steel','marble','shiver'],opp:['warm','burning','molten','fierce']},
  gold:{syn:['amber','gilded','precious','pure','rich','luxe'],img:['crown','trophy','sunlight','halo','treasure','honey'],opp:['rust','dust','lead','ash']},
  dream:{syn:['vision','mirage','fantasy','reverie','wish','illusion'],img:['cloud','horizon','skyline','cinema','halo','starlight'],opp:['reality','nightmare','concrete']},
  street:{syn:['road','avenue','lane','alley','strip','boulevard'],img:['asphalt','concrete','curb','headlights','traffic','pavement'],opp:['home','haven','sanctuary']},
  time:{syn:['clock','hour','era','moment','season','pace'],img:['hourglass','pendulum','rewind','ticking','calendar','tempo'],opp:['eternity','stillness']},
  mind:{syn:['head','thought','brain','focus','sense','memory'],img:['labyrinth','static','radio','radar','canvas','mirror'],opp:['heart','instinct']},
  fight:{syn:['battle','clash','brawl','struggle','scrap','resist'],img:['gloves','ring','armor','sparks','scars','thunder'],opp:['surrender','truce','peace']},
  run:{syn:['sprint','dash','bolt','rush','flee','chase'],img:['footsteps','engine','jet','wind','blur','throttle'],opp:['freeze','crawl','stay','halt']},
  fall:{syn:['drop','sink','plunge','tumble','slip','crash'],img:['gravity','waterfall','avalanche','freefall','rain','feather'],opp:['rise','soar','climb','ascend']},
  rain:{syn:['storm','downpour','drizzle','shower','deluge','mist'],img:['thunder','puddles','windowpane','umbrella','clouds','teardrops'],opp:['sunshine','drought','clear']},
  loud:{syn:['deafening','booming','blaring','fierce','roaring','heavy'],img:['subwoofer','thunder','siren','amplifier','riot','bassline'],opp:['quiet','whisper','mute','hush']},
  quiet:{syn:['silent','hushed','still','mute','soft','calm'],img:['whisper','vacuum','midnight','snowfall','ghost','echo'],opp:['loud','thunder','chaos','noise']},
  lost:{syn:['adrift','stray','gone','missing','wandering','dazed'],img:['compass','fog','labyrinth','shipwreck','static','ghost'],opp:['found','grounded','anchored','home']},
  alone:{syn:['solo','lonely','isolated','apart','single','unseen'],img:['island','echo','silhouette','empty seat','one-way','ghost'],opp:['together','united','crowd']},
  broken:{syn:['shattered','cracked','fractured','torn','wrecked','bent'],img:['glass','mirror','fragments','static','ruins','seams'],opp:['whole','healed','solid','unbroken']},
  strong:{syn:['solid','fierce','mighty','steady','tough','resilient'],img:['iron','granite','concrete','titan','anchor','fortress'],opp:['fragile','weak','hollow','brittle']},
  fast:{syn:['quick','swift','rapid','brisk','sharp','instant'],img:['lightning','bullet','blur','turbo','jet','flash'],opp:['slow','crawl','still','heavy']},
  slow:{syn:['steady','easy','calm','lazy','unhurried','smooth'],img:['honey','molasses','drift','glacier','slow-mo','lullaby'],opp:['fast','frantic','rush','blur']},
  home:{syn:['haven','shelter','base','roots','harbor','sanctuary'],img:['porchlight','key','fireplace','postcode','driveway','roof'],opp:['exile','road','nowhere']},
  truth:{syn:['fact','honesty','reality','proof','clarity','gospel'],img:['mirror','glass','daylight','receipts','blade','blueprint'],opp:['lie','fiction','illusion','mask']},
  lie:{syn:['bluff','myth','fiction','deceit','facade','mirage'],img:['smoke','mask','velvet','paper','shadow','illusion'],opp:['truth','proof','honesty']},
  money:{syn:['cash','paper','wealth','fortune','bread','green'],img:['vault','mint','gold','crown','stack','check'],opp:['broke','empty','debt']},
  ghost:{syn:['phantom','spirit','shadow','specter','echo','memory'],img:['mist','smoke','whisper','silhouette','mirror','hollow'],opp:['flesh','alive','solid']},
  fly:{syn:['soar','glide','float','ascend','hover','rise'],img:['wings','skyline','clouds','jetstream','horizon','feather'],opp:['sink','crawl','crash','grounded']},
  shine:{syn:['glow','gleam','sparkle','blaze','radiate','flash'],img:['diamond','chrome','neon','starlight','spotlight','prism'],opp:['fade','dim','rust','dull']},
  fade:{syn:['vanish','dim','dissolve','melt','drift','wither'],img:['smoke','sunset','polaroid','echo','mist','shadow'],opp:['bloom','blaze','stay','burn']},
  beat:{syn:['rhythm','pulse','groove','tempo','cadence','bounce'],img:['kick','snare','heartbeat','metronome','808','subwoofer'],opp:['silence','static','flatline']},
  voice:{syn:['sound','tone','call','cry','melody','words'],img:['echo','microphone','anthem','whisper','choir','radio'],opp:['silence','mute']}
};
// Build reverse lookup so searching any synonym finds its rich cluster!
const THES_REVERSE=new Map();
for(const [head,data] of Object.entries(THESAURUS_MAP)){
  THES_REVERSE.set(head,head);
  for(const w of [...data.syn,...data.img]){
    if(!THES_REVERSE.has(w)) THES_REVERSE.set(w,head);
  }
}

/* ==================== STATE & STORAGE ==================== */
const KEY_NEW='totzy.barforge.studio.2';
const KEY_OLD='totzy.barforge.mobile.1';

const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const part=(name,text='')=>({id:uid(),name,text,collapsed:false});

function sectionKind(name){
  const n=name.toLowerCase();
  if(n.includes('pre')) return 'pre';
  if(n.includes('chorus')) return 'chorus';
  if(n.includes('hook')) return 'hook';
  if(n.includes('verse')) return 'verse';
  if(n.includes('bridge')) return 'bridge';
  return 'other';
}

function newSong(title){
  const sections=[part('Verse 1'),part('Hook'),part('Chorus'),part('Verse 2')];
  return {
    id:uid(),
    title,
    bpm:92,
    key:'Am',
    targetSyl:0,
    sections,
    active:sections[0].id,
    bank:[],
    scratchpad:'',
    snapshots:[],
    updated:Date.now()
  };
}

function initial(){
  const ex=newSong('Soundcheck');
  ex.bpm=94;
  ex.key='Am';
  ex.targetSyl=9;
  ex.sections[0].text=
    'Servo lights flick on at night\n'+
    'Kick hits twice at the traffic light\n'+
    'One more loop on the passenger side\n'+
    'Counting every bar for the midnight ride';
  ex.sections[1].text=
    'Turn it up loud till the windows shake\n'+
    'Every small step is a move we make\n'+
    'Hands on the wheel and the skyline glows\n'+
    'Riding on the rhythm wherever it goes';
  ex.sections[2].text=
    'We came from the static, found our sound\n'+
    'Bassline heavy shaking underground\n'+
    'No backing off while the skyline shines\n'+
    'Writing our truth in the neon lines';
  ex.sections[3].text='';
  ex.bank=['spotlight','skyline','baseline','midnight','overdrive'];
  ex.scratchpad='Stray hook idea:\nEchoes bounce off concrete walls\nCatch the rhythm before it falls';
  ex.demo=true;
  return {
    songs:[ex],
    active:ex.id,
    theme:'light',
    hlMode:'end',     // 'end' | 'all' | 'off'
    viewMode:'all',   // 'all' | 'single'
    sylOverrides:{}
  };
}

function normalizeSong(s){
  if(!s.bpm) s.bpm=92;
  if(s.key===undefined) s.key='';
  if(s.targetSyl===undefined) s.targetSyl=0;
  if(!Array.isArray(s.bank)) s.bank=[];
  if(typeof s.scratchpad!=='string') s.scratchpad='';
  if(!Array.isArray(s.snapshots)) s.snapshots=[];
  if(!Array.isArray(s.sections)||!s.sections.length) s.sections=[part('Verse 1'),part('Hook'),part('Chorus')];
  for(const p of s.sections){
    if(!p.id) p.id=uid();
    if(typeof p.text!=='string') p.text='';
    if(p.collapsed===undefined) p.collapsed=false;
  }
  if(!s.active || !s.sections.some(p=>p.id===s.active)) s.active=s.sections[0].id;
  return s;
}

let state, storageOk=true;
const DESKTOP=(typeof window!=='undefined' && window.__BARFORGE_DESKTOP__ && typeof window.__BARFORGE_DESKTOP__==='object')?window.__BARFORGE_DESKTOP__:null;
let desktopSaveTimer=null;
let desktopSaveOk=true;
let desktopStatusText=DESKTOP?(DESKTOP.storageLabel||'Saved next to app (barforge-data.json)'):'';

function normalizeStateObj(parsed){
  if(!parsed || !Array.isArray(parsed.songs) || !parsed.songs.length) return null;
  parsed.songs=parsed.songs.map(normalizeSong);
  if(!parsed.active || !parsed.songs.some(s=>s.id===parsed.active)) parsed.active=parsed.songs[0].id;
  if(!parsed.theme) parsed.theme='light';
  if(!parsed.hlMode) parsed.hlMode='end';
  if(!parsed.viewMode) parsed.viewMode='all';
  if(!parsed.sylOverrides) parsed.sylOverrides={};
  return parsed;
}

function loadState(){
  // 1. Portable desktop save file (barforge-data.json) takes priority when running as .exe
  if(DESKTOP && DESKTOP.initialData){
    const parsed=normalizeStateObj(DESKTOP.initialData);
    if(parsed) return parsed;
  }
  try{
    const rawNew=localStorage.getItem(KEY_NEW);
    if(rawNew){
      const parsed=normalizeStateObj(JSON.parse(rawNew));
      if(parsed) return parsed;
    }
    // Migrate from original BarForge mobile state if present
    const rawOld=localStorage.getItem(KEY_OLD);
    if(rawOld){
      const old=JSON.parse(rawOld);
      if(old && Array.isArray(old.songs) && old.songs.length){
        const migrated=initial();
        migrated.songs=old.songs.map(normalizeSong);
        // Ensure a Chorus section exists on untouched demo or let user keep exact songs
        if(migrated.songs.length===1 && migrated.songs[0].demo && !migrated.songs[0].sections.some(p=>p.name.toLowerCase().includes('chorus'))){
          const demoFresh=initial().songs[0];
          migrated.songs[0]=demoFresh;
          migrated.active=demoFresh.id;
        } else {
          migrated.active=old.active || migrated.songs[0].id;
        }
        return migrated;
      }
    }
  }catch{
    storageOk=false;
  }
  return initial();
}
state=loadState();

function song(){return state.songs.find(s=>s.id===state.active)||state.songs[0]}
function activeSection(){return song().sections.find(p=>p.id===song().active)||song().sections[0]}

function postDesktop(msg){
  if(DESKTOP && window.ipc && typeof window.ipc.postMessage==='function'){
    try{
      window.ipc.postMessage(JSON.stringify(msg));
      return true;
    }catch{}
  }
  return false;
}

function flushDesktopSave(){
  if(desktopSaveTimer){clearTimeout(desktopSaveTimer);desktopSaveTimer=null}
  if(!DESKTOP) return;
  postDesktop({type:'save',payload:state});
}

window.__barforgeSaveResult=function(ok,label,pathStr){
  desktopSaveOk=Boolean(ok);
  if(label) desktopStatusText=label;
  if(DESKTOP && pathStr) DESKTOP.storagePath=pathStr;
  savedStatus();
};
window.__barforgeNotify=function(text){
  if(text) info(text);
};

if(DESKTOP){
  window.addEventListener('beforeunload',flushDesktopSave);
  window.addEventListener('pagehide',flushDesktopSave);
  window.addEventListener('blur',flushDesktopSave);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) flushDesktopSave()});
}

function save(immediate=false){
  song().updated=Date.now();
  try{
    localStorage.setItem(KEY_NEW,JSON.stringify(state));
    storageOk=true;
  }catch{
    storageOk=false;
  }
  if(DESKTOP){
    if(immediate){
      flushDesktopSave();
    } else {
      if(desktopSaveTimer) clearTimeout(desktopSaveTimer);
      desktopSaveTimer=setTimeout(flushDesktopSave,120);
    }
  }
  savedStatus();
}
function savedStatus(){
  const dot=$('saveDot');
  if(DESKTOP){
    $('status').textContent=desktopSaveOk?(desktopStatusText||'Saved next to app (barforge-data.json)'):'Save failed · check drive permissions';
    if(dot) dot.style.background=desktopSaveOk?'var(--mint)':'var(--over)';
    return;
  }
  $('status').textContent=storageOk?'Saved on this device':'Storage unavailable · copy your lyrics';
  if(dot) dot.style.background=storageOk?'var(--mint)':'var(--over)';
}
function info(text){$('msg').textContent=text}

/* ==================== DOM HELPERS ==================== */
function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function button(label,fn,cls='btn'){const b=make('button',cls,label);b.type='button';b.onclick=fn;return b}
function escHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

/* ==================== SECTION ANALYSIS (SYLLABLES + RHYME SCHEME) ==================== */
const LETTERS='ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function analyzeSection(text){
  const rawLines=text.split('\n');
  const lineData=rawLines.map(line=>{
    const tokens=[];
    let syl=0;
    for(const m of line.matchAll(tokenRe)){
      const w=m[0];
      const sc=countWordSyllables(w);
      syl+=sc;
      tokens.push({word:w,norm:normal(w),a:m.index,b:m.index+w.length,syl:sc});
    }
    const lastTok=tokens.length?tokens[tokens.length-1]:null;
    const endKey=lastTok?(guessSound(lastTok.word)?.key||null):null;
    return {text:line,tokens,syl,endKey,scheme:'',colorIdx:-1};
  });

  // Count phonetic end-keys to identify rhyming families
  const keyCounts=new Map();
  for(const l of lineData){
    if(l.endKey) keyCounts.set(l.endKey,(keyCounts.get(l.endKey)||0)+1);
  }

  // Assign scheme letters and rhyme colors
  const keyToScheme=new Map();
  let nextSchemeIdx=0;
  let nextColor=0;
  const keyToColor=new Map();

  for(const l of lineData){
    if(!l.text.trim()){l.scheme='';l.colorIdx=-1;continue}
    if(!l.endKey){l.scheme='·';l.colorIdx=-1;continue}
    if(!keyToScheme.has(l.endKey)){
      const ch=LETTERS[nextSchemeIdx%LETTERS.length];
      nextSchemeIdx++;
      keyToScheme.set(l.endKey,ch);
      if(keyCounts.get(l.endKey)>=2){
        keyToColor.set(l.endKey,nextColor%8);
        nextColor++;
      } else {
        keyToColor.set(l.endKey,-1);
      }
    }
    l.scheme=keyToScheme.get(l.endKey);
    l.colorIdx=keyToColor.get(l.endKey);
  }

  // Also map internal rhymes if hlMode==='all'
  const allKeyCounts=new Map();
  if(state.hlMode==='all'){
    for(const l of lineData){
      for(const t of l.tokens){
        if(STOP_WORDS.has(t.norm) || t.norm.length<3) continue;
        const k=soundFor(t.word);
        if(k) allKeyCounts.set(k,(allKeyCounts.get(k)||0)+1);
      }
    }
    for(const [k,cnt] of allKeyCounts){
      if(cnt>=2 && !keyToColor.has(k)){
        keyToColor.set(k,nextColor%8);
        nextColor++;
      }
    }
  }

  const nonEmpty=lineData.filter(l=>l.text.trim());
  const totalLines=nonEmpty.length;
  const totalSyl=nonEmpty.reduce((a,b)=>a+b.syl,0);
  const avgSyl=totalLines?(totalSyl/totalLines):0;
  const schemeStr=nonEmpty.map(l=>l.scheme==='·'?'-':l.scheme).join('');

  return {lineData,totalLines,totalSyl,avgSyl,schemeStr,keyToColor,allKeyCounts};
}

function buildBackdropHtml(analysis){
  const mode=state.hlMode;
  return analysis.lineData.map(l=>{
    if(!l.text) return '<div class="b-line">&#8203;</div>';
    if(mode==='off' || !l.tokens.length) return '<div class="b-line">'+escHtml(l.text)+'</div>';
    let out='', pos=0;
    const lastIdx=l.tokens.length-1;
    for(let i=0;i<l.tokens.length;i++){
      const t=l.tokens[i];
      out+=escHtml(l.text.slice(pos,t.a));
      let cIdx=-1;
      if(i===lastIdx && l.colorIdx>=0){
        cIdx=l.colorIdx;
      } else if(mode==='all' && !STOP_WORDS.has(t.norm) && t.norm.length>=3){
        const k=soundFor(t.word);
        if(k && analysis.keyToColor.has(k) && analysis.keyToColor.get(k)>=0){
          cIdx=analysis.keyToColor.get(k);
        }
      }
      if(cIdx>=0){
        out+='<mark class="rh-c'+cIdx+'">'+escHtml(t.word)+'</mark>';
      } else {
        out+=escHtml(t.word);
      }
      pos=t.b;
    }
    out+=escHtml(l.text.slice(pos));
    return '<div class="b-line">'+(out||'&#8203;')+'</div>';
  }).join('');
}

/* ==================== RENDERING ALL SECTIONS ON ONE PAGE ==================== */
let selected=null;       // {sectionId, a, b, word, lineIdx}
let searchWord='';       // Active query in Studio
let chosen='';           // Selected rhyme/word pill
let mode='exact';        // exact | near | family | phrase | allit
let sylFilter=0;         // 0=all, 1, 2, 3, 4(4+)
let limit=18;
let activeTab='rhymes';  // rhymes | thesaurus | bank | stats
let composing=false;
const cardRefs=new Map();// sectionId -> {card, textarea, backdrop, gutterL, gutterR, metrics, foot}

const resizeObserver=new ResizeObserver(entries=>{
  for(const e of entries){
    const secId=e.target.dataset.secId;
    if(secId) syncGutterHeights(secId);
  }
});

function syncGutterHeights(secId){
  const ref=cardRefs.get(secId);
  if(!ref) return;
  const bLines=ref.backdrop.children;
  const lRows=ref.gutterL.children;
  const rRows=ref.gutterR.children;
  const n=Math.min(bLines.length,lRows.length,rRows.length);
  for(let i=0;i<n;i++){
    const h=bLines[i].offsetHeight;
    if(h>0){
      const px=h+'px';
      if(lRows[i].style.height!==px) lRows[i].style.height=px;
      if(rRows[i].style.height!==px) rRows[i].style.height=px;
    }
  }
}

function cadenceClass(syl,avgSyl){
  if(!syl) return 'empty';
  const target=Number(song().targetSyl)||0;
  const ref=target>0?target:Math.round(avgSyl);
  if(!ref) return '';
  const diff=Math.abs(syl-ref);
  if(diff<=1) return 'hit';
  if(diff<=3) return 'near';
  return 'over';
}

function updateSectionView(secId){
  const s=song();
  const p=s.sections.find(x=>x.id===secId);
  const ref=cardRefs.get(secId);
  if(!p || !ref) return;

  const analysis=analyzeSection(p.text);
  ref.lastAnalysis=analysis;
  ref.backdrop.innerHTML=buildBackdropHtml(analysis);

  // Determine cursor line index if focused
  let curLine=-1;
  if(document.activeElement===ref.textarea){
    const pos=ref.textarea.selectionStart||0;
    curLine=p.text.slice(0,pos).split('\n').length-1;
  }

  // Left gutter: Bar # + Syllable count
  const fragL=document.createDocumentFragment();
  const fragR=document.createDocumentFragment();
  let barNum=0;

  analysis.lineData.forEach((l,idx)=>{
    const rowL=make('div','g-row'+(idx===curLine?' cur-line':''));
    const hasTxt=l.text.trim().length>0;
    if(hasTxt) barNum++;
    const numSpan=make('span','g-bar',hasTxt?String(barNum).padStart(2,'0'):'·');
    const cls=cadenceClass(l.syl,analysis.avgSyl);
    const sylSpan=make('span','g-syl'+(cls?' '+cls:''),hasTxt?String(l.syl):'0');
    sylSpan.title=hasTxt?`${l.syl} syllable${l.syl===1?'':'s'} on line ${idx+1}`:'Empty line';
    rowL.append(numSpan,sylSpan);
    fragL.append(rowL);

    const rowR=make('div','g-row'+(idx===curLine?' cur-line':''));
    const scSpan=make('span','g-scheme'+(l.colorIdx>=0?' has-rh rh-c'+l.colorIdx:''),l.scheme||'');
    if(l.endKey) scSpan.title=`Rhyme group ${l.scheme} (${l.endKey})`;
    rowR.append(scSpan);
    fragR.append(rowR);
  });

  ref.gutterL.replaceChildren(fragL);
  ref.gutterR.replaceChildren(fragR);
  syncGutterHeights(secId);

  // Header metrics
  const avgTxt=analysis.totalLines?analysis.avgSyl.toFixed(1)+' avg syl':'0 syl';
  ref.metrics.replaceChildren(
    make('span','',`${analysis.totalLines} ${analysis.totalLines===1?'bar':'bars'} · ${avgTxt} · ${analysis.totalSyl} syl`),
    analysis.schemeStr?make('span','scheme-pill',analysis.schemeStr.slice(0,16)+(analysis.schemeStr.length>16?'…':'')):''
  );

  // Update footer line syllable breakdown
  renderLineBreakdown(secId,analysis,curLine);

  // Update rail chip bar count & global song meta
  const chipMeta=document.querySelector(`.chip[data-sec="${secId}"] .chip-meta`);
  if(chipMeta) chipMeta.textContent=analysis.totalLines?`${analysis.totalLines}b`:'0';

  updateSongMeta();
  if(activeTab==='stats') renderStats();
}

function renderLineBreakdown(secId,analysis,lineIdx){
  const ref=cardRefs.get(secId);
  if(!ref) return;
  const foot=ref.foot;
  const idx=lineIdx>=0?lineIdx:(analysis.lineData.findIndex(l=>l.text.trim())>=0?analysis.lineData.findIndex(l=>l.text.trim()):0);
  const line=analysis.lineData[idx];
  foot.replaceChildren();

  if(!line || !line.tokens.length){
    foot.append(make('span','wb-hint','Write a bar — click any word for rhymes & syllable tuning'));
    return;
  }

  const p=song().sections.find(x=>x.id===secId);
  const linesBefore=p?p.text.split('\n').slice(0,idx):[];
  const base=linesBefore.reduce((sum,s)=>sum+s.length+1,0);

  const wrap=make('div','line-breakdown');
  wrap.append(make('span','micro',`Line ${idx+1}:`));
  for(const t of line.tokens){
    const absA=base+t.a, absB=base+t.b;
    const isSel=selected && selected.sectionId===secId && selected.a===absA && selected.b===absB;
    const isCustom=state.sylOverrides && state.sylOverrides[t.norm]!==undefined;
    const b=make('button','wb-chip'+(isSel?' sel':'')+(isCustom?' custom':''));
    b.type='button';
    b.title='Click to find rhymes · Shift+Click to adjust syllable count';
    b.innerHTML=escHtml(t.word)+' <b>'+t.syl+'</b>';
    b.onclick=ev=>{
      if(ev.shiftKey){
        openSyllableOverrideDialog(t.word);
        return;
      }
      selected={sectionId:secId,a:absA,b:absB,word:t.word,lineIdx:idx};
      song().active=secId;
      setSearchWord(t.word);
      if(window.innerWidth<=920) document.body.classList.add('studio-open');
      renderLineBreakdown(secId,analysis,idx);
    };
    wrap.append(b);
  }
  wrap.append(make('span','wb-total',`= ${line.syl} syl`));

  const tuneBtn=button('Tune syl',()=>{
    const w=(selected && selected.word) || line.tokens[line.tokens.length-1].word;
    openSyllableOverrideDialog(w);
  },'textbtn');
  tuneBtn.title='Customize syllable count for words you bend in your flow';

  foot.append(wrap,tuneBtn);
}

function openSyllableOverrideDialog(word){
  const norm=normal(word).replace(/^[^a-z0-9']+|[^a-z0-9']+$/g,'');
  const cur=countWordSyllables(word);
  const box=dialog(`Syllable count · “${word}”`);
  box.append(make('p','help','Adjust how many syllables you pronounce for this word across all your songs (useful for bent words like “fire”, “every”, or slang).'));
  const row=make('div','actions');
  for(let n=1;n<=6;n++){
    const b=button(n+(n===1?' syl':' syls'),()=>{
      state.sylOverrides[norm]=n;
      sylCache.delete(norm);
      save();
      close();
      refreshAllSectionViews();
      renderRhymes();
      info(`Set “${word}” to ${n} syllable${n===1?'':'s'}.`);
    },n===cur?'btn primary':'btn');
    row.append(b);
  }
  if(state.sylOverrides[norm]!==undefined){
    row.append(button('Reset default',()=>{
      delete state.sylOverrides[norm];
      sylCache.delete(norm);
      save();
      close();
      refreshAllSectionViews();
      renderRhymes();
      info(`Reset “${word}” to automatic syllable count.`);
    },'textbtn'));
  }
  box.append(row);
}

function buildSectionCard(p,index,total){
  const kind=sectionKind(p.name);
  const card=make('article','sec-card'+(p.id===song().active?' active-sec':'')+(p.collapsed?' collapsed':''));
  card.id='sec-'+p.id;
  card.dataset.kind=kind;
  card.dataset.secId=p.id;

  // Header
  const head=make('div','sec-head');
  const left=make('div','sec-head-left');

  const colBtn=make('button','sec-collapse');
  colBtn.type='button';
  colBtn.setAttribute('aria-label','Toggle '+p.name);
  colBtn.innerHTML=iconSvg('chev');
  colBtn.onclick=()=>{
    p.collapsed=!p.collapsed;
    card.classList.toggle('collapsed',p.collapsed);
    save();
    if(!p.collapsed) requestAnimationFrame(()=>syncGutterHeights(p.id));
  };

  const tag=make('span','sec-tag',kind==='pre'?'PRE':kind.toUpperCase());
  const titleBtn=button(p.name,()=>fieldDialog('Rename section','Section name',p.name,'Save name',v=>{
    p.name=v;save();render();
  }),'sec-title-btn');
  titleBtn.title='Click to rename section';
  left.append(colBtn,tag,titleBtn);

  const right=make('div','sec-head-right');
  const metrics=make('div','sec-metrics');

  const dupBtn=make('button','sec-icon');
  dupBtn.type='button';
  dupBtn.title='Duplicate section (great for repeating Hook or Chorus)';
  dupBtn.innerHTML=iconSvg('dup');
  dupBtn.onclick=()=>{
    const copySec=part(nextSectionName(p.name.replace(/\s+\d+$/,'')),p.text);
    song().sections.splice(index+1,0,copySec);
    song().active=copySec.id;
    save();render();
    scrollToSection(copySec.id);
    info(`Duplicated “${p.name}” → “${copySec.name}”.`);
  };

  const copyBtn=make('button','sec-icon');
  copyBtn.type='button';
  copyBtn.title='Copy section lyrics';
  copyBtn.innerHTML=iconSvg('copy');
  copyBtn.onclick=()=>copyText(p.text,`${p.name} copied.`);

  const upBtn=make('button','sec-icon');
  upBtn.type='button';upBtn.title='Move section up';upBtn.disabled=index===0;
  upBtn.innerHTML=iconSvg('up');
  upBtn.onclick=()=>{moveSection(index,-1)};

  const downBtn=make('button','sec-icon');
  downBtn.type='button';downBtn.title='Move section down';downBtn.disabled=index===total-1;
  downBtn.innerHTML=iconSvg('down');
  downBtn.onclick=()=>{moveSection(index,1)};

  const delBtn=make('button','sec-icon danger');
  delBtn.type='button';delBtn.title='Remove section';delBtn.disabled=total<=1;
  delBtn.innerHTML=iconSvg('trash');
  delBtn.onclick=()=>confirmRemoveSection(index);

  right.append(metrics,dupBtn,copyBtn,upBtn,downBtn,delBtn);
  head.append(left,right);

  // Body: 3-column pixel-synced grid
  const body=make('div','sec-body');
  const grid=make('div','ed-grid');
  const gutterL=make('div','gutter-left');
  gutterL.setAttribute('aria-hidden','true');
  const stage=make('div','editor-stage');
  stage.dataset.secId=p.id;
  const backdrop=make('div','backdrop');
  backdrop.setAttribute('aria-hidden','true');

  const ta=make('textarea','lyrics-input');
  ta.value=p.text;
  ta.setAttribute('aria-label',p.name+' lyrics');
  ta.spellcheck=true;
  ta.placeholder=
    kind==='hook'?'Write a catchy hook…':
    kind==='chorus'?'Write the chorus anchor lines…':
    kind==='bridge'?'Switch up the rhythm or perspective…':
    'Write your bars… (each line counts syllables & detects rhymes live)';

  const gutterR=make('div','gutter-right');
  gutterR.setAttribute('aria-hidden','true');

  stage.append(backdrop,ta);
  grid.append(gutterL,stage,gutterR);
  body.append(grid);

  // Footer: active line syllable inspector
  const foot=make('div','sec-foot');

  card.append(head,body,foot);

  // Events for this textarea
  ta.oncompositionstart=()=>{composing=true};
  ta.oncompositionend=()=>{composing=false;onEditorCursor(p.id,ta)};
  ta.onfocus=()=>{setActiveSectionUI(p.id);onEditorCursor(p.id,ta)};
  ta.oninput=()=>{
    p.text=ta.value;
    save();
    updateSectionView(p.id);
    if(!composing) onEditorCursor(p.id,ta);
  };
  ['click','keyup','select','pointerup'].forEach(ev=>{
    ta.addEventListener(ev,()=>{
      if(!composing) requestAnimationFrame(()=>onEditorCursor(p.id,ta));
    });
  });

  resizeObserver.observe(stage);
  cardRefs.set(p.id,{card,textarea:ta,backdrop,gutterL,gutterR,metrics,foot,stage});
  return card;
}

function setActiveSectionUI(secId){
  if(song().active===secId){
    document.querySelectorAll('.sec-card').forEach(c=>c.classList.toggle('active-sec',c.dataset.secId===secId));
    document.querySelectorAll('.chip[data-sec]').forEach(c=>c.setAttribute('aria-current',String(c.dataset.sec===secId)));
    return;
  }
  song().active=secId;
  save();
  document.querySelectorAll('.sec-card').forEach(c=>c.classList.toggle('active-sec',c.dataset.secId===secId));
  document.querySelectorAll('.chip[data-sec]').forEach(c=>c.setAttribute('aria-current',String(c.dataset.sec===secId)));
}

function onEditorCursor(secId,ta){
  const str=ta.value, pos=ta.selectionStart, end=ta.selectionEnd;
  const lineIdx=str.slice(0,pos).split('\n').length-1;
  let found=null;
  for(const m of str.matchAll(tokenRe)){
    const a=m.index, b=a+m[0].length;
    if((a<=pos&&pos<b&&end<=b)||(a<pos&&pos===b&&end===pos)){
      found={sectionId:secId,a,b,word:m[0],lineIdx};
      break;
    }
  }
  selected=found;

  // Update active line highlighting in gutter + footer
  const ref=cardRefs.get(secId);
  if(ref){
    const lRows=ref.gutterL.children, rRows=ref.gutterR.children;
    for(let i=0;i<lRows.length;i++){
      lRows[i].classList.toggle('cur-line',i===lineIdx);
      if(rRows[i]) rRows[i].classList.toggle('cur-line',i===lineIdx);
    }
    if(ref.lastAnalysis) renderLineBreakdown(secId,ref.lastAnalysis,lineIdx);
    else {
      const p=song().sections.find(x=>x.id===secId);
      if(p) renderLineBreakdown(secId,analyzeSection(p.text),lineIdx);
    }
  }

  const w=found?.word||'';
  if(w && normal(w)!==normal(searchWord)){
    setSearchWord(w,false);
  }
}

function scrollToSection(secId){
  const el=$('sec-'+secId);
  if(el){
    el.scrollIntoView({behavior:'smooth',block:'start'});
    const ref=cardRefs.get(secId);
    if(ref){
      const p=song().sections.find(x=>x.id===secId);
      if(p && p.collapsed){
        p.collapsed=false;
        el.classList.remove('collapsed');
        requestAnimationFrame(()=>syncGutterHeights(secId));
      }
      ref.textarea.focus({preventScroll:true});
    }
  }
}

function renderRail(){
  const s=song();
  const rail=$('sections');
  rail.replaceChildren();
  const colorMap={verse:'var(--acc-verse)',hook:'var(--acc-hook)',chorus:'var(--acc-chorus)',pre:'var(--acc-pre)',bridge:'var(--acc-bridge)',other:'var(--acc-other)'};
  for(const item of s.sections){
    const lines=item.text.split('\n').filter(l=>l.trim()).length;
    const b=make('button','chip');
    b.type='button';
    b.dataset.sec=item.id;
    b.setAttribute('aria-current',String(item.id===s.active));
    const dot=make('span','chip-dot');
    dot.style.background=colorMap[sectionKind(item.name)];
    const lbl=make('span','',item.name);
    const meta=make('span','chip-meta',lines?`${lines}b`:'0');
    b.append(dot,lbl,meta);
    b.onclick=()=>{
      s.active=item.id;
      save();
      if(state.viewMode==='single'){
        render();
      } else {
        setActiveSectionUI(item.id);
        scrollToSection(item.id);
      }
    };
    rail.append(b);
  }
  const plus=button('＋',addPart,'chipadd');
  plus.setAttribute('aria-label','Add section');
  plus.title='Add a new song section';
  rail.append(plus);
}

function fullLyrics(withLabels=false,withSyl=false){
  return song().sections
    .filter(p=>p.text.trim())
    .map(p=>{
      const header=withLabels?`[${p.name}]\n`:'';
      if(!withSyl) return header+p.text.trimEnd();
      const lines=p.text.trimEnd().split('\n').map(l=>{
        if(!l.trim()) return '';
        let syl=0;
        for(const m of l.matchAll(tokenRe)) syl+=countWordSyllables(m[0]);
        return `${l}  (${syl})`;
      }).join('\n');
      return header+lines;
    })
    .join('\n\n');
}

function songTotals(){
  const s=song();
  let bars=0, words=0, syls=0, chars=0;
  for(const p of s.sections){
    const lines=p.text.split('\n');
    for(const l of lines){
      if(!l.trim()) continue;
      bars++;
      for(const m of l.matchAll(tokenRe)){
        words++;
        syls+=countWordSyllables(m[0]);
      }
    }
    chars+=p.text.length;
  }
  // Rough musical duration: 1 line ≈ 1 bar (4 beats) at current BPM
  const bpm=Math.max(40,Number(s.bpm)||92);
  const secs=Math.round((bars*4/bpm)*60);
  const mins=Math.floor(secs/60), rem=secs%60;
  const dur=`~${mins}:${String(rem).padStart(2,'0')}`;
  return {bars,words,syls,chars,dur};
}

function updateSongMeta(){
  const s=song(), t=songTotals();
  const avg=t.bars?(t.syls/t.bars).toFixed(1):'0';
  $('songmeta').textContent=`${s.demo?'Demo · ':''}${s.sections.length} sections · ${t.bars} bars · ${t.syls} syl (${avg}/bar) · ${t.dur}`;
  const fullLen=Array.from(fullLyrics()).length;
  $('count').textContent=`${t.words.toLocaleString()} words · ${t.syls.toLocaleString()} syllables · ${fullLen.toLocaleString()} chars`;
}

function refreshAllSectionViews(){
  for(const secId of cardRefs.keys()) updateSectionView(secId);
}

function render(){
  applyTheme();
  const s=song();
  $('title').textContent=s.title;
  $('bpmInput').value=s.bpm||92;
  $('songKey').value=s.key||'';
  $('targetSyl').value=String(s.targetSyl||0);
  $('scratchpad').value=s.scratchpad||'';
  updateScratchCount();

  $('hlLabel').textContent='Rhymes: '+(state.hlMode==='end'?'End':state.hlMode==='all'?'All':'Off');
  $('hlToggle').classList.toggle('active',state.hlMode!=='off');
  $('viewLabel').textContent=state.viewMode==='all'?'All Sections':'Single Focus';
  $('viewToggle').classList.toggle('active',state.viewMode==='all');

  renderRail();

  // Build section cards
  resizeObserver.disconnect();
  cardRefs.clear();
  const container=$('sectionsContainer');
  container.replaceChildren();
  const list=state.viewMode==='single'?[activeSection()]:s.sections;
  list.forEach(p=>{
    const realIdx=s.sections.indexOf(p);
    container.append(buildSectionCard(p,realIdx,s.sections.length));
  });
  for(const p of list) updateSectionView(p.id);

  savedStatus();
  updateSongMeta();
  renderRhymes();
  renderBank();
  if(activeTab==='thesaurus') renderThesaurus();
  if(activeTab==='stats') renderStats();
}

/* ==================== WORD & RHYME STUDIO ==================== */
function setSearchWord(w,focusInput=false){
  searchWord=w.trim();
  if($('rhymeSearch').value!==searchWord) $('rhymeSearch').value=searchWord;
  if($('thesSearch').value!==searchWord) $('thesSearch').value=searchWord;
  chosen='';
  limit=18;
  renderRhymes();
  if(activeTab==='thesaurus') renderThesaurus();
  if(focusInput) $('rhymeSearch').focus();
}

function renderRhymes(){
  const w=searchWord;
  const sylBadge=$('searchSylBadge');
  if(w){
    const sc=countPhraseSyllables(w);
    sylBadge.textContent=`${sc} syl`;
    sylBadge.hidden=false;
  } else {
    sylBadge.hidden=true;
  }

  const infoSound=w?guessSound(w):null;
  const key=infoSound?infoSound.key:null;
  const guessed=infoSound?infoSound.guessed:false;

  $('target').textContent=w
    ? (guessed?`Sounds like “${w}” (estimated)`:`Rhymes for “${w}”`)
    : 'Type a word above or tap any word in your lyrics';

  document.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));
  document.querySelectorAll('.sf-btn').forEach(b=>b.setAttribute('aria-pressed',String(sylFilter===Number(b.dataset.syl))));

  $('choices').replaceChildren();
  $('useword').replaceChildren();
  $('more').hidden=true;
  $('rhelp').textContent='';

  if(!w){
    $('rhelp').textContent='Pick any word from Verse, Hook, or Chorus — or type one in the search box — to explore 105,000+ phonetic rhymes filtered by syllable count.';
    return;
  }

  let matches=[];
  if(mode==='allit'){
    matches=alliterationWords(w);
  } else if(!key){
    $('rhelp').textContent='Pronunciation not in dictionary. Map a word that sounds like it:';
    $('choices').append(button('Sounds like…',soundAlike,'btn sm'));
    return;
  } else if(mode==='exact'){
    matches=(groups.get(key)||[]).slice().sort((a,b)=>score(a)-score(b));
  } else if(mode==='near'){
    matches=nearWords(key);
  } else if(mode==='family'){
    matches=familyWords(key);
  } else if(mode==='phrase'){
    matches=phrases.filter(ph=>ph.includes(' ')&&soundFor(ph.split(' ').at(-1))===key);
  }

  const nw=normal(w);
  matches=matches.filter(x=>normal(x)!==nw);

  // Filter by syllable count if active
  if(sylFilter>0){
    matches=matches.filter(m=>{
      const c=countPhraseSyllables(m);
      return sylFilter===4?c>=4:c===sylFilter;
    });
  }

  for(const match of matches.slice(0,limit)){
    const sc=countPhraseSyllables(match);
    const b=make('button','pill');
    b.type='button';
    b.setAttribute('aria-pressed',String(match===chosen));
    b.innerHTML=`<span>${escHtml(match)}</span><sup>${sc}</sup>`;
    b.title=`${match} (${sc} syl) · Double-click to insert`;
    b.onclick=()=>{chosen=match;renderRhymes()};
    b.ondblclick=()=>{chosen=match;canReplaceSelected()?replaceWord(match):insertAtCursor(match)};
    $('choices').append(b);
  }

  $('more').hidden=matches.length<=limit;
  if(!matches.length){
    $('rhelp').textContent=sylFilter>0
      ? `No ${sylFilter===4?'4+':sylFilter}-syllable matches here. Try “All” syllables or switch to Near / Family.`
      : (mode==='near'?'No close slant sounds found.':'No '+mode+' matches found. Try Near or Family.');
  }

  if(chosen){
    const use=$('useword');
    if(canReplaceSelected()){
      use.append(button('Replace “'+selected.word+'”',()=>replaceWord(chosen),'btn sm primary'));
    }
    use.append(button('Insert at cursor',()=>insertAtCursor(chosen),canReplaceSelected()?'btn sm':'btn sm primary'));
    const inBank=song().bank.includes(chosen);
    use.append(button(inBank?'Saved ✓':'＋ Save to bank',()=>{
      if(!song().bank.includes(chosen)){song().bank.push(chosen);save();renderBank();renderRhymes()}
    },'btn sm'));
    use.append(button('Copy',()=>copyText(chosen,`Copied “${chosen}”.`),'btn sm'));
  }
}

function canReplaceSelected(){
  if(!selected) return false;
  const ref=cardRefs.get(selected.sectionId);
  if(!ref) return false;
  return ref.textarea.value.slice(selected.a,selected.b)===selected.word;
}

function replaceWord(replacement){
  if(!canReplaceSelected()) return;
  const ref=cardRefs.get(selected.sectionId);
  const ta=ref.textarea;
  let value=replacement;
  if(/^[A-Z]/.test(selected.word)) value=value[0].toUpperCase()+value.slice(1);
  const {a,b,sectionId}=selected;
  ta.focus();
  ta.setRangeText(value,a,b,'end');
  const p=song().sections.find(x=>x.id===sectionId);
  if(p) p.text=ta.value;
  save();
  updateSectionView(sectionId);
  selected=null;
  onEditorCursor(sectionId,ta);
}

function insertAtCursor(text){
  const p=activeSection();
  const ref=cardRefs.get(p.id);
  if(!ref) return;
  const ta=ref.textarea;
  const pos=ta.selectionStart ?? ta.value.length;
  const end=ta.selectionEnd ?? pos;
  const before=ta.value.slice(0,pos);
  const needSpace=before.length>0 && !/[\s\n]$/.test(before);
  const ins=(needSpace?' ':'')+text;
  ta.focus();
  ta.setRangeText(ins,pos,end,'end');
  p.text=ta.value;
  save();
  updateSectionView(p.id);
  onEditorCursor(p.id,ta);
  info(`Inserted “${text}” into ${p.name}.`);
}

/* ==================== THESAURUS TAB ==================== */
function renderThesaurus(){
  const box=$('thesBody');
  box.replaceChildren();
  const q=normal($('thesSearch').value.trim() || searchWord).replace(/[^a-z\s-]/g,'');

  const head=q?THES_REVERSE.get(q):null;
  if(head && THESAURUS_MAP[head]){
    const entry=THESAURUS_MAP[head];
    box.append(make('p','rlabel',`Word explorer for “${q}”`+(head!==q?` (via ${head})`:'')));
    const addGroup=(label,words)=>{
      if(!words.length) return;
      const g=make('div','thes-group');
      g.append(make('span','micro',label));
      const row=make('div','choices');
      for(const w of words){
        const sc=countPhraseSyllables(w);
        const b=make('button','pill');
        b.type='button';
        b.innerHTML=`<span>${escHtml(w)}</span><sup>${sc}</sup>`;
        b.title='Click to insert or double-click to find rhymes';
        b.onclick=()=>{
          if(canReplaceSelected()) replaceWord(w);
          else insertAtCursor(w);
        };
        b.oncontextmenu=e=>{e.preventDefault();switchTab('rhymes');setSearchWord(w)};
        row.append(b);
      }
      g.append(row);
      box.append(g);
    };
    addGroup('Synonyms & Swaps',entry.syn);
    addGroup('Vivid Imagery & Metaphors',entry.img);
    addGroup('Contrasts / Opposites',entry.opp);
    const tip=make('p','help','Click any word to swap/insert it directly while keeping an eye on its syllable count. ');
    const rhLink=button(`Find rhymes for “${head}” →`,()=>{switchTab('rhymes');setSearchWord(head)},'textbtn');
    tip.append(rhLink);
    box.append(tip);
    return;
  }

  if(q){
    // Fallback: search across all mood clusters for partial matches
    const hits=[];
    for(const c of THESAURUS_CLUSTERS){
      for(const w of c.words){
        if(w.includes(q)) hits.push({w,mood:c.mood});
      }
    }
    if(hits.length){
      box.append(make('p','rlabel',`Matches for “${q}”`));
      const row=make('div','choices');
      for(const h of hits.slice(0,24)){
        const sc=countPhraseSyllables(h.w);
        const b=make('button','pill');
        b.type='button';
        b.innerHTML=`<span>${escHtml(h.w)}</span><sup>${sc}</sup>`;
        b.onclick=()=>{$('thesSearch').value=h.w;renderThesaurus()};
        row.append(b);
      }
      box.append(row);
    } else {
      box.append(make('p','help',`No direct thesaurus entry for “${q}”. Pick a mood pack below to spark fresh imagery:`));
    }
  } else {
    box.append(make('p','help','Type a core word (e.g. night, fire, heart, rain, street, gold, dream) or browse songwriting mood packs:'));
  }

  // Mood packs
  for(const cluster of THESAURUS_CLUSTERS){
    const g=make('div','thes-group');
    g.style.marginTop='10px';
    g.append(make('span','micro',cluster.mood));
    const row=make('div','mood-grid');
    for(const w of cluster.words){
      const sc=countPhraseSyllables(w);
      const b=make('button','pill');
      b.type='button';
      b.innerHTML=`<span>${escHtml(w)}</span><sup>${sc}</sup>`;
      b.onclick=()=>{
        if(THES_REVERSE.has(w)){
          $('thesSearch').value=w;
          renderThesaurus();
        } else {
          insertAtCursor(w);
        }
      };
      row.append(b);
    }
    g.append(row);
    box.append(g);
  }
}

/* ==================== BANK & SCRATCHPAD TAB ==================== */
function renderBank(){
  const list=$('bankList');
  list.replaceChildren();
  const bank=song().bank;
  if(!bank.length){
    list.append(make('p','help','Save favorite rhymes here so they stay handy across Verse, Hook, and Chorus.'));
    return;
  }
  for(const w of bank){
    const sc=countPhraseSyllables(w);
    const b=make('button','pill');
    b.type='button';
    b.innerHTML=`<span>${escHtml(w)}</span><sup>${sc}</sup>`;
    b.title='Click for actions';
    b.onclick=()=>{
      const box=dialog(`Word bank · “${w}”`);
      const act=make('div','actions');
      act.append(
        button('Insert into active section',()=>{close();insertAtCursor(w)},'btn primary'),
        button('Find rhymes',()=>{close();switchTab('rhymes');setSearchWord(w)},'btn'),
        button('Copy',()=>copyText(w,`Copied “${w}”.`),'btn'),
        button('Remove',()=>{song().bank=song().bank.filter(x=>x!==w);save();close();renderBank();renderRhymes()},'btn')
      );
      box.append(act);
    };
    list.append(b);
  }
}

function updateScratchCount(){
  const txt=song().scratchpad||'';
  const lines=txt.split('\n').filter(l=>l.trim()).length;
  $('scratchCount').textContent=lines?`${lines} ${lines===1?'line':'lines'}`:'';
}

/* ==================== ANALYZE / STATS TAB ==================== */
function renderStats(){
  const box=$('statsBody');
  box.replaceChildren();
  const s=song(), t=songTotals();

  // Vocabulary richness & top words
  const freq=new Map();
  let allWords=0;
  for(const p of s.sections){
    for(const m of p.text.matchAll(tokenRe)){
      const nw=normal(m[0]);
      allWords++;
      freq.set(nw,(freq.get(nw)||0)+1);
    }
  }
  const uniquePct=allWords?Math.round((freq.size/allWords)*100):0;

  const grid=make('div','stat-grid');
  const addCard=(lbl,val,sub)=>{
    const c=make('div','stat-card');
    c.append(make('div','micro',lbl),make('div','stat-val',val),make('div','stat-sub',sub));
    grid.append(c);
  };
  addCard('Total Bars',String(t.bars),`${s.sections.length} sections · ${t.dur} @ ${s.bpm} BPM`);
  addCard('Syllables',t.syls.toLocaleString(),t.bars?`${(t.syls/t.bars).toFixed(1)} avg / bar`:'0 avg / bar');
  addCard('Words',t.words.toLocaleString(),`${freq.size} unique (${uniquePct}%)`);
  addCard('Target Meter',s.targetSyl?`${s.targetSyl} syl`:'Auto',s.key?`Key of ${s.key}`:'No key set');
  box.append(grid);

  // Per-section meter & rhyme scheme breakdown
  box.append(make('span','micro','Section Breakdown'));
  const secWrap=make('div','');
  secWrap.style.marginTop='7px';
  for(const p of s.sections){
    const a=analyzeSection(p.text);
    const syls=a.lineData.filter(l=>l.text.trim()).map(l=>l.syl);
    const minS=syls.length?Math.min(...syls):0;
    const maxS=syls.length?Math.max(...syls):0;
    // Consistency score: 100% if all lines within ±1 of avg
    let consistent=100;
    if(syls.length>1){
      const avg=a.avgSyl;
      const inPocket=syls.filter(x=>Math.abs(x-avg)<=1.5).length;
      consistent=Math.round((inPocket/syls.length)*100);
    }
    const row=make('div','sec-stat-row');
    const top=make('div','sec-stat-top');
    top.append(
      make('span','',p.name),
      make('span','scheme-pill',a.schemeStr||'—')
    );
    const sub=make('div','sub',
      syls.length
        ? `${a.totalLines} bars · ${minS}–${maxS} syl (avg ${a.avgSyl.toFixed(1)}) · ${consistent}% pocket consistency`
        : 'Empty section'
    );
    const bar=make('div','meter-bar');
    const fill=make('div','meter-fill');
    fill.style.width=(syls.length?consistent:0)+'%';
    bar.append(fill);
    row.append(top,sub,bar);
    secWrap.append(row);
  }
  box.append(secWrap);

  // Top repeated content words
  const topWords=[...freq.entries()]
    .filter(([w,c])=>c>=2 && !STOP_WORDS.has(w) && w.length>=3)
    .sort((a,b)=>b[1]-a[1])
    .slice(0,12);
  if(topWords.length){
    const h=make('span','micro','Most repeated motifs');
    h.style.display='block';h.style.margin='12px 0 6px';
    box.append(h);
    const pills=make('div','choices');
    for(const [w,c] of topWords){
      const b=make('button','pill');
      b.type='button';
      b.innerHTML=`<span>${escHtml(w)}</span><sup>×${c}</sup>`;
      b.onclick=()=>{switchTab('rhymes');setSearchWord(w)};
      pills.append(b);
    }
    box.append(pills);
  }
}

/* ==================== TAB SWITCHING & STUDIO EVENTS ==================== */
function switchTab(tab){
  activeTab=tab;
  document.querySelectorAll('.stab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===tab)));
  ['rhymes','thesaurus','bank','stats'].forEach(t=>{
    $('pane-'+t).hidden=(t!==tab);
  });
  if(tab==='thesaurus') renderThesaurus();
  if(tab==='bank') renderBank();
  if(tab==='stats') renderStats();
}

document.querySelectorAll('.stab').forEach(b=>{b.onclick=()=>switchTab(b.dataset.tab)});
$('rhymeSearch').oninput=e=>{selected=null;searchWord=e.target.value.trim();chosen='';limit=18;renderRhymes()};
$('thesSearch').oninput=()=>renderThesaurus();
$('modes').onclick=e=>{const m=e.target.dataset.mode;if(m){mode=m;chosen='';limit=18;renderRhymes()}};
$('sylFilter').onclick=e=>{
  const btn=e.target.closest('.sf-btn');
  if(!btn) return;
  sylFilter=Number(btn.dataset.syl);
  limit=18;
  renderRhymes();
};
$('more').onclick=()=>{limit+=24;renderRhymes()};

// Keep textarea focus when clicking rhyme studio buttons on desktop
$('studioPanel').addEventListener('mousedown',e=>{
  if(e.target.closest('button') && document.activeElement?.classList.contains('lyrics-input')){
    e.preventDefault();
  }
});

// Scratchpad & bank handlers
$('scratchpad').oninput=e=>{song().scratchpad=e.target.value;save();updateScratchCount()};
$('sendScratch').onclick=()=>{
  const txt=(song().scratchpad||'').trim();
  if(!txt){info('Scratchpad is empty.');return}
  const p=activeSection();
  p.text=(p.text.trimEnd()?p.text.trimEnd()+'\n':'')+txt;
  save();
  const ref=cardRefs.get(p.id);
  if(ref) ref.textarea.value=p.text;
  updateSectionView(p.id);
  info(`Appended scratchpad notes to ${p.name}.`);
};
$('clearScratch').onclick=()=>{
  if(!song().scratchpad) return;
  song().scratchpad='';
  $('scratchpad').value='';
  save();updateScratchCount();
};
$('addBankWord').onclick=()=>fieldDialog('Add to word bank','Word or phrase','','Save',v=>{
  if(!song().bank.includes(v)) song().bank.push(v);
  save();close();renderBank();
});

// Mobile studio drawer
$('mobileStudioBtn').onclick=()=>document.body.classList.add('studio-open');
$('compactClose').onclick=()=>document.body.classList.remove('studio-open');

/* ==================== METRONOME (WEB AUDIO) ==================== */
let audioCtx=null, metroTimer=null, metroRunning=false, metroBeat=0;
const tapTimes=[];

function playClick(accent){
  try{
    if(!audioCtx) audioCtx=new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state==='suspended') audioCtx.resume();
    const osc=audioCtx.createOscillator();
    const gain=audioCtx.createGain();
    osc.type='triangle';
    osc.frequency.value=accent?1180:780;
    const now=audioCtx.currentTime;
    gain.gain.setValueAtTime(accent?0.26:0.14,now);
    gain.gain.exponentialRampToValueAtTime(0.001,now+0.045);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now+0.05);
  }catch{}
}

function tickMetro(){
  const beat=metroBeat%4;
  playClick(beat===0);
  const dots=$('metroDots').children;
  for(let i=0;i<dots.length;i++){
    dots[i].classList.toggle('on',i===beat);
    dots[i].classList.toggle('accent',i===0);
  }
  metroBeat++;
}

function startMetro(){
  stopMetro();
  metroRunning=true;
  metroBeat=0;
  document.body.classList.add('metro-on');
  $('metroPlay').setAttribute('aria-pressed','true');
  $('metroPlay').innerHTML=iconSvg('stop');
  const bpm=Math.max(40,Math.min(220,Number(song().bpm)||92));
  tickMetro();
  metroTimer=setInterval(tickMetro,Math.round(60000/bpm));
}

function stopMetro(){
  metroRunning=false;
  if(metroTimer){clearInterval(metroTimer);metroTimer=null}
  document.body.classList.remove('metro-on');
  $('metroPlay').setAttribute('aria-pressed','false');
  $('metroPlay').innerHTML=iconSvg('play');
  Array.from($('metroDots').children).forEach(d=>d.classList.remove('on'));
}

$('metroPlay').onclick=()=>metroRunning?stopMetro():startMetro();
$('bpmInput').onchange=e=>{
  const v=Math.max(40,Math.min(220,parseInt(e.target.value,10)||92));
  e.target.value=v;
  song().bpm=v;
  save();
  updateSongMeta();
  if(metroRunning) startMetro();
};
$('metroTap').onclick=()=>{
  const now=performance.now();
  if(tapTimes.length && now-tapTimes[tapTimes.length-1]>2200) tapTimes.length=0;
  tapTimes.push(now);
  if(tapTimes.length>6) tapTimes.shift();
  if(tapTimes.length>=2){
    let sum=0;
    for(let i=1;i<tapTimes.length;i++) sum+=tapTimes[i]-tapTimes[i-1];
    const bpm=Math.max(40,Math.min(220,Math.round(60000/(sum/(tapTimes.length-1)))));
    $('bpmInput').value=bpm;
    song().bpm=bpm;
    save();
    updateSongMeta();
    if(metroRunning) startMetro();
  }
};

/* ==================== HEADER CONTROLS & THEME ==================== */
function applyTheme(){
  const dark=state.theme==='dark';
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('themeBtn').innerHTML=iconSvg(dark?'sun':'moon');
}
$('themeBtn').onclick=()=>{
  state.theme=state.theme==='dark'?'light':'dark';
  save();
  applyTheme();
};
$('songKey').onchange=e=>{song().key=e.target.value;save();if(activeTab==='stats')renderStats()};
$('targetSyl').onchange=e=>{song().targetSyl=Number(e.target.value)||0;save();refreshAllSectionViews()};
$('hlToggle').onclick=()=>{
  const order=['end','all','off'];
  state.hlMode=order[(order.indexOf(state.hlMode)+1)%order.length];
  save();
  $('hlLabel').textContent='Rhymes: '+(state.hlMode==='end'?'End':state.hlMode==='all'?'All':'Off');
  $('hlToggle').classList.toggle('active',state.hlMode!=='off');
  refreshAllSectionViews();
};
$('viewToggle').onclick=()=>{
  state.viewMode=state.viewMode==='all'?'single':'all';
  save();
  render();
};

/* ==================== SECTIONS MANAGEMENT ==================== */
function nextSectionName(base){
  const names=new Set(song().sections.map(p=>p.name));
  if(base==='Verse' || names.has(base)){
    let n=1;
    while(names.has(base+' '+n)) n++;
    return base+' '+n;
  }
  return base;
}

function addNamed(name){
  const p=part(name);
  song().sections.push(p);
  song().active=p.id;
  save();
  close();
  render();
  scrollToSection(p.id);
}

function addPart(){
  const box=dialog('Add a section');
  const row=make('div','actions');
  for(const type of ['Intro','Verse','Pre-Chorus','Hook','Chorus','Bridge','Outro','Custom…']){
    row.append(button(type,()=>{
      if(type==='Custom…'){
        fieldDialog('Custom section','Section name','','Add section',addNamed);
        return;
      }
      addNamed(nextSectionName(type));
    }));
  }
  box.append(row);
}

function moveSection(index,delta){
  const arr=song().sections;
  const target=index+delta;
  if(target<0||target>=arr.length) return;
  [arr[index],arr[target]]=[arr[target],arr[index]];
  save();
  render();
}

function confirmRemoveSection(index){
  const s=song(), p=s.sections[index];
  if(s.sections.length<=1) return;
  const b=dialog('Remove '+p.name+'?');
  b.append(make('p','help','This removes the section and its lyrics. Tip: save a Draft first if you might want it back.'));
  const act=make('div','actions');
  act.append(
    button('Keep section',close),
    button('Remove section',()=>{
      s.sections.splice(index,1);
      if(s.active===p.id) s.active=s.sections[0].id;
      save();close();render();
    },'btn primary')
  );
  b.append(act);
}

document.querySelectorAll('.qbtn[data-add]').forEach(b=>{
  b.onclick=()=>addNamed(nextSectionName(b.dataset.add));
});
$('addCustomBtn').onclick=()=>fieldDialog('Custom section','Section name','','Add section',addNamed);

function arrange(){
  const s=song(), box=dialog('Arrange sections'), list=make('div','list');
  for(const [i,p] of s.sections.entries()){
    const item=make('div','listitem songrow');
    const name=button(p.name,()=>fieldDialog('Rename section','Section name',p.name,'Save',v=>{p.name=v;save();render();arrange()}),'songbtn');
    const move=d=>{moveSection(i,d);arrange()};
    const up=button('↑',()=>move(-1),'ico'), down=button('↓',()=>move(1),'ico');
    up.disabled=i===0; down.disabled=i===s.sections.length-1;
    const rem=button('×',()=>{confirmRemoveSection(i)},'ico');
    rem.disabled=s.sections.length===1;
    item.append(name,up,down,rem);
    list.append(item);
  }
  const foot=make('div','actions');
  foot.append(button('＋ Add section',addPart,'btn primary'));
  box.append(list,foot);
}
$('arrange').onclick=arrange;

/* ==================== DIALOGS, DRAFTS, SONGBOOK, EXPORT/IMPORT ==================== */
function dialog(title){
  document.body.classList.remove('studio-open');
  const d=$('modal');
  $('dlgtitle').textContent=title;
  $('inside').replaceChildren();
  if(!d.open) d.showModal();
  return $('inside');
}
function close(){$('modal').close()}
$('close').onclick=close;
$('modal').addEventListener('click',e=>{
  if(e.target===$('modal')){
    const r=$('modal').getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close();
  }
});

function fieldDialog(title,label,value,action,fn){
  const box=dialog(title);
  const form=make('form');
  const lab=make('label','fieldlabel',label);
  const input=make('input','field');
  input.id='dialogField';lab.htmlFor=input.id;input.value=value;input.required=true;input.maxLength=100;
  const actions=make('div','actions');
  const submit=make('button','btn primary',action);
  submit.type='submit';
  actions.append(submit);
  form.append(lab,input,actions);
  box.append(form);
  form.onsubmit=e=>{e.preventDefault();const v=input.value.trim();if(v)fn(v)};
  input.focus();input.select();
}

function soundAlike(){
  fieldDialog('Sound lookup','Word with a similar ending','','Find rhymes',v=>{
    const k=soundFor(v);
    if(!k){
      const i=$('dialogField');
      i.setCustomValidity('Try another word in the dictionary.');
      i.reportValidity();
      i.oninput=()=>i.setCustomValidity('');
      return;
    }
    close();
    if(!searchWord) return;
    sounds.set(normal(searchWord),k);
    renderRhymes();
    refreshAllSectionViews();
    info(`Sound lookup for “${searchWord}” mapped to “${v}”.`);
  });
}

function createSong(){
  fieldDialog('New song','Song title','','Start writing',v=>{
    const s=newSong(v);
    state.songs.unshift(s);
    state.active=s.id;
    save();close();render();
  });
}
$('rename').onclick=()=>fieldDialog('Rename song','Song title',song().title,'Save title',v=>{song().title=v;save();close();render()});
$('new').onclick=createSong;

// Drafts / Snapshots
$('snapshotBtn').onclick=()=>{
  const s=song(), box=dialog('Song Drafts · '+s.title);
  box.append(make('p','help','Save a point-in-time snapshot of all your sections so you can experiment freely without losing earlier bars.'));
  const saveRow=make('div','actions');
  saveRow.append(button('＋ Save current draft',()=>{
    fieldDialog('Save draft','Draft label','Draft '+(s.snapshots.length+1),'Save snapshot',lbl=>{
      s.snapshots.unshift({
        id:uid(),
        label:lbl,
        ts:Date.now(),
        sections:s.sections.map(p=>({id:p.id,name:p.name,text:p.text,collapsed:false}))
      });
      if(s.snapshots.length>20) s.snapshots.pop();
      save();close();$('snapshotBtn').onclick();
      info(`Saved draft “${lbl}”.`);
    });
  },'btn primary'));
  box.append(saveRow);

  const list=make('div','list');
  list.style.marginTop='12px';
  if(!s.snapshots.length){
    list.append(make('p','help','No saved drafts for this song yet.'));
  } else {
    for(const snap of s.snapshots){
      const card=make('div','listitem');
      const d=new Date(snap.ts);
      const bars=snap.sections.reduce((n,p)=>n+p.text.split('\n').filter(l=>l.trim()).length,0);
      card.append(
        make('div','songrow',undefined)
      );
      const top=card.lastChild;
      top.append(make('strong','',snap.label),make('span','stats',d.toLocaleString()));
      card.append(make('p','sub',`${snap.sections.length} sections · ${bars} bars`));
      const act=make('div','actions');
      act.append(
        button('Restore draft',()=>{
          s.sections=snap.sections.map(p=>({id:uid(),name:p.name,text:p.text,collapsed:false}));
          s.active=s.sections[0].id;
          save();close();render();
          info(`Restored draft “${snap.label}”.`);
        },'btn sm primary'),
        button('Delete',()=>{
          s.snapshots=s.snapshots.filter(x=>x.id!==snap.id);
          save();$('snapshotBtn').onclick();
        },'btn sm')
      );
      card.append(act);
      list.append(card);
    }
  }
  box.append(list);
};

// Songbook with Import/Backup
$('library').onclick=()=>{
  const box=dialog('Songbook'), list=make('div','list');
  for(const s of state.songs){
    const card=make('div','listitem');
    const row=make('div','songrow');
    const b=button(s.title,()=>{state.active=s.id;save();close();render()},'songbtn');
    if(s.id===state.active) b.textContent='● '+s.title;
    const del=button('×',()=>{
      if(state.songs.length<=1) return;
      state.songs=state.songs.filter(x=>x.id!==s.id);
      if(state.active===s.id) state.active=state.songs[0].id;
      save();$('library').onclick();render();
    },'ico');
    del.disabled=state.songs.length<=1;
    del.title='Delete song';
    row.append(b,del);
    const words=(s.sections.map(p=>p.text).join(' ').match(/\S+/g)||[]).length;
    card.append(row,make('p','sub',`${s.demo?'Demo · ':''}${s.sections.length} sections · ${words} words · ${s.bpm||92} BPM${s.key?' · '+s.key:''}`));
    list.append(card);
  }

  const actions=make('div','actions');
  actions.append(
    button('＋ New song',createSong,'btn primary'),
    button('Import .txt / .json',triggerImport,'btn'),
    button('Backup Songbook (.json)',()=>{
      downloadFile(JSON.stringify(state,null,2),'barforge-songbook-backup.json','application/json');
    },'btn')
  );
  if(DESKTOP){
    actions.append(button('Open Save Folder',()=>{postDesktop({type:'openSaveFolder'})},'btn'));
  }

  const creditBox=make('div','credit-box');
  creditBox.innerHTML='BarForge Studio · Built by <a class="credit-link" href="https://n8s.com.au" target="_blank" rel="noopener noreferrer" data-external="https://n8s.com.au">n8s.com.au</a>';
  if(DESKTOP && DESKTOP.storagePath){
    const sp=make('span','storage-path','Portable save file: '+DESKTOP.storagePath);
    creditBox.append(sp);
  }

  const credits=make('details');
  credits.append(make('summary','','Dictionary credits & licenses (105,412 words offline)'),make('pre','',licenses));
  box.append(list,actions,creditBox,credits);
};

function triggerImport(){
  const inp=document.createElement('input');
  inp.type='file';
  inp.accept='.txt,.md,.json';
  inp.onchange=async()=>{
    const f=inp.files?.[0];
    if(!f) return;
    const txt=await f.text();
    if(f.name.endsWith('.json')){
      try{
        const parsed=JSON.parse(txt);
        if(parsed.songs && Array.isArray(parsed.songs) && parsed.songs.length){
          const existingIds=new Set(state.songs.map(s=>s.id));
          let added=0;
          for(const s of parsed.songs){
            const ns=normalizeSong(s);
            if(existingIds.has(ns.id)) ns.id=uid();
            state.songs.unshift(ns);
            added++;
          }
          state.active=state.songs[0].id;
          save();close();render();
          info(`Imported ${added} song${added===1?'':'s'} from backup.`);
          return;
        }
      }catch{}
      info('Invalid JSON backup file.');
      return;
    }
    // Import plain text: split by [Section] headers if present
    const title=f.name.replace(/\.[^.]+$/,'')||'Imported Song';
    const s=newSong(title);
    const headerRe=/^\s*\[([^\]]+)\]\s*$/;
    const lines=txt.replace(/\r\n/g,'\n').split('\n');
    const parsedSecs=[];
    let cur=null;
    for(const l of lines){
      const m=l.match(headerRe);
      if(m){
        cur=part(m[1].trim(),'');
        parsedSecs.push(cur);
      } else {
        if(!cur){cur=part('Verse 1','');parsedSecs.push(cur)}
        cur.text+=(cur.text?'\n':'')+l;
      }
    }
    for(const p of parsedSecs) p.text=p.text.trim();
    if(parsedSecs.length){
      s.sections=parsedSecs;
      s.active=s.sections[0].id;
    }
    state.songs.unshift(s);
    state.active=s.id;
    save();close();render();
    info(`Imported “${title}” (${s.sections.length} sections).`);
  };
  inp.click();
}

function downloadFile(content,filename,mime='text/plain'){
  if(DESKTOP && postDesktop({type:'saveFile',filename,content,mime})){
    return;
  }
  if(ANDROID && window.AndroidBridge && typeof window.AndroidBridge.saveFile==='function'){
    window.AndroidBridge.saveFile(filename,content,mime);
    return;
  }
  const a=make('a');
  const url=URL.createObjectURL(new Blob([content],{type:mime}));
  a.href=url;
  a.download=filename;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

// Intercept external links (e.g. n8s.com.au credit links) in Desktop .exe and Android modes
document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-external]');
  if(a && DESKTOP){
    e.preventDefault();
    postDesktop({type:'openExternal',url:a.dataset.external||a.href});
  } else if(a && ANDROID && window.AndroidBridge && typeof window.AndroidBridge.openExternal==='function'){
    e.preventDefault();
    window.AndroidBridge.openExternal(a.dataset.external||a.href);
  }
});

// Allow Android hardware/gesture Back button to close modals or the mobile Rhyme Studio drawer first
window.__barforgeHandleBack=function(){
  const modal=$('modal');
  if(modal && modal.open){
    close();
    return true;
  }
  if(document.body.classList.contains('studio-open')){
    document.body.classList.remove('studio-open');
    return true;
  }
  return false;
};

async function copyText(val,msgText='Copied.'){
  let ok=false;
  try{if(navigator.clipboard){await navigator.clipboard.writeText(val);ok=true}}catch{}
  if(!ok){
    const temp=make('textarea','');
    temp.value=val;temp.style.position='fixed';temp.style.opacity='0';
    document.body.append(temp);temp.select();
    try{ok=document.execCommand('copy')}catch{}
    temp.remove();
  }
  info(ok?msgText:'Copy blocked — open Full lyrics to select & copy manually.');
}

function openExportDialog(){
  const box=dialog('Full lyrics & Export · '+song().title);
  const opts=make('div','row');
  opts.style.flexWrap='wrap';opts.style.gap='14px';opts.style.marginBottom='8px';

  const lab1=make('label','row');
  const chkLabels=make('input');chkLabels.type='checkbox';chkLabels.checked=true;
  lab1.append(chkLabels,document.createTextNode('Section headers [Verse / Hook / Chorus]'));

  const lab2=make('label','row');
  const chkSyl=make('input');chkSyl.type='checkbox';chkSyl.checked=false;
  lab2.append(chkSyl,document.createTextNode('Include syllable counts'));

  opts.append(lab1,lab2);

  const t=make('textarea','plainarea');
  t.readOnly=true;
  t.setAttribute('aria-label','Full lyrics');
  const refresh=()=>t.value=fullLyrics(chkLabels.checked,chkSyl.checked);
  refresh();
  chkLabels.onchange=refresh;
  chkSyl.onchange=refresh;

  const actions=make('div','actions');
  actions.append(button('Copy lyrics',()=>copyText(t.value,'Full lyrics copied.'),'btn primary'));
  const safeName=(song().title.replace(/[\\/:*?"<>|]/g,'_')||'Lyrics');
  if(ANDROID){
    actions.append(
      button('Share lyrics',()=>{
        if(!t.value) return;
        if(window.AndroidBridge && typeof window.AndroidBridge.shareText==='function'){
          window.AndroidBridge.shareText(song().title||'BarForge Lyrics',t.value);
        } else {
          location.href='barforge://share?text='+encodeURIComponent(t.value);
        }
      },'btn'),
      button('Save .txt',()=>downloadFile(t.value,safeName+'.txt'),'btn'),
      button('Save .md',()=>downloadFile(`# ${song().title}\n\n${song().bpm} BPM${song().key?' · '+song().key:''}\n\n`+t.value,safeName+'.md','text/markdown'),'btn')
    );
  } else {
    actions.append(
      button('Save .txt',()=>downloadFile(t.value,safeName+'.txt'),'btn'),
      button('Save .md',()=>downloadFile(`# ${song().title}\n\n${song().bpm} BPM${song().key?' · '+song().key:''}\n\n`+t.value,safeName+'.md','text/markdown'),'btn'),
      button('Print sheet',()=>{close();setTimeout(()=>window.print(),150)},'btn')
    );
  }
  box.append(opts,t,actions);
}
$('whole').onclick=openExportDialog;
$('exportBtn').onclick=openExportDialog;

/* ==================== KEYBOARD SHORTCUTS ==================== */
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey) && e.key.toLowerCase()==='k'){
    e.preventDefault();
    document.body.classList.add('studio-open');
    switchTab('rhymes');
    $('rhymeSearch').focus();
    $('rhymeSearch').select();
  } else if((e.ctrlKey||e.metaKey) && e.shiftKey && e.key.toLowerCase()==='e'){
    e.preventDefault();
    openExportDialog();
  } else if(e.altKey && e.key.toLowerCase()==='m'){
    e.preventDefault();
    metroRunning?stopMetro():startMetro();
  } else if(e.altKey && e.key.toLowerCase()==='h'){
    e.preventDefault();
    $('hlToggle').click();
  }
});

/* ==================== BOOT ==================== */
render();
if(DESKTOP || storageOk) save(true);
