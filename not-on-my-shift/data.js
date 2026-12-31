/* Not On My Shift: who shows up, what every combo does, and what everybody yells. */
const byId=Object.fromEntries(CREW.map(c=>[c.id,c]));
/* ---------- combos: any order of punch (P) and kick (K), up to three. DP, DK = both buttons at once.
   s start, a active, r recover (frames), d damage, rng reach, kb shove, vy launch, dz dizzy frames, both hits behind too, dash slides forward, key pose */
const MV={
P:{n:'Jab',s:4,a:3,r:9,d:6,rng:3.3,kb:2.5,key:'jab'},
K:{n:'Shin Kick',s:6,a:3,r:11,d:8,rng:3.7,kb:3.5,key:'lk'},
PP:{n:'One-Two Flu Shot',s:5,a:3,r:10,d:9,rng:3.5,kb:4,key:'cross'},
KK:{n:'Double Dose',s:7,a:4,r:12,d:12,rng:3.9,kb:5,key:'hk'},
PK:{n:'Shot and a Chaser',s:6,a:4,r:11,d:11,rng:3.3,kb:2,key:'knee'},
KP:{n:'Foot in Mouth',s:6,a:3,r:11,d:10,rng:3.5,kb:3,key:'hook'},
PPP:{n:'BEDPAN HAYMAKER',s:10,a:5,r:19,d:30,rng:4.1,kb:21,vy:8,big:2,key:'hook',dash:7,c:'#ffd257',tip:'Launches one guy into next week'},
KKK:{n:'TRIPLE BYPASS',s:10,a:9,r:20,d:27,rng:4.5,kb:16,vy:10,big:2,key:'hk',spin:1,both:1,c:'#ff7a35',tip:'Spinning kick, hits both sides'},
PPK:{n:'TURN AND COUGH',s:8,a:4,r:15,d:19,rng:3.5,kb:1,dz:110,big:1,key:'knee',c:'#ff8ac4',tip:'Knee to the goods. He’s dizzy now'},
PKP:{n:'RECTAL THERMOMETER',s:8,a:5,r:19,d:23,rng:3.4,kb:3,vy:19,big:1,key:'upper',hop:1,c:'#ff4a3a',tip:'Straight up. Keep hitting him on the way down'},
PKK:{n:'WET FLOOR SIGN',s:6,a:13,r:15,d:16,rng:3.4,kb:6,vy:6,big:1,key:'slide',dash:19,multi:1,c:'#7ad7ff',tip:'Slides through a whole line of them'},
KPP:{n:'DOUBLE ENEMA',s:11,a:5,r:20,d:18,rng:7.6,kb:19,vy:4,big:1,key:'cast',wave:1,c:'#9dff6a',tip:'Both hands. Clears everybody in front'},
KPK:{n:'KIDNEY STONE',s:8,a:9,r:17,d:25,rng:3.9,kb:18,vy:7,big:1,key:'jk',dash:15,hop:1,c:'#c08cff',tip:'Flying kick. Goes a long way, hurts a lot'},
KKP:{n:'DISCHARGE PAPERS',s:13,a:4,r:21,d:22,rng:6,kb:9,vy:12,big:2,key:'over',both:1,quake:1,c:'#35e0d0',tip:'Ground slam. Everybody close goes up'},
DP:{tip:'Both buttons at once. Pops him in the air',n:'Bend and Snap',s:6,a:4,r:16,d:13,rng:3.2,kb:3,vy:14,key:'upper'},
DK:{tip:'Both buttons, stick sideways. Trips both sides',n:'Ankle Biter',s:6,a:4,r:14,d:9,rng:4.2,kb:3,vy:5,key:'sweep',both:1}};
/* the masked guys only know two combos. Every hit: s wind-up, d damage, low = a kick */
const FOEC={
 A:{n:'Knock and Announce',h:[{s:25,d:6,key:'jab'},{s:13,d:7,key:'cross'}],rest:52},
 B:{n:'No Warrant Special',h:[{s:28,d:6,key:'hook'},{s:17,d:7,low:1,key:'ck'},{s:27,d:13,key:'over',big:1}],rest:80},
 swat:{h:[{s:26,d:7,key:'hook'}],rest:62},pair:{h:[{s:24,d:7,key:'jab'},{s:16,d:9,key:'hook'}],rest:62},
 stomp:{h:[{s:40,d:15,key:'over',big:1,quake:1}],rest:80},ram:{h:[{s:38,d:15,key:'cast',big:1},{s:26,d:12,key:'cast',big:1}],rest:80}};
const GOWN={hair:'short',pants:'#e8b48f',boot:'#f2c230',top:'#8cc4ec'};
let BLK;
const DEF={
 gownA:{id:'gowna',h:.98,w:1.02,be:.4,...GOWN,sk:'#e8b48f',hc:'#6b4a2e',hair:'balding',face:'surprised'},
 gownB:{id:'gownb',h:1.06,w:.86,...GOWN,sk:'#8a5a3c',pants:'#8a5a3c',hc:'#17100c',hair:'curly',face:'grin',boot:'#7ad7ff'},
 gownC:{id:'gownc',h:.92,w:.98,...GOWN,sk:'#f1c9a5',pants:'#f1c9a5',hc:'#c9c4ba',hair:'shoulder',face:'grin',glasses:'thick'},
 red:{id:'reddy',h:1.12,w:1.3,ch:1.2,ar:1.3,be:.5,...GOWN,top:'#e5372b',sk:'#d9a77f',pants:'#d9a77f',hc:'#2b1a12',hair:'bald',beard:'full',face:'mean'},
 sixteen:{id:'sixteen',h:1.42,w:1.6,ch:1.2,ar:1.5,be:.95,...GOWN,top:'#a8c98a',sk:'#e0ab86',pants:'#e0ab86',hc:'#4a2c18',hair:'balding',beard:'fluffy',face:'mean'},
 grub:{id:'grubby',h:1,w:1.1,be:.5,hair:'short',beard:'full',sk:'#d9a07a',hc:'#7a6a58',top:'#6f7f4a',pants:'#5a4a3c',boot:'#8a5a2c',face:'grin'},
 cart:{id:'cartman',h:1.04,w:.9,hair:'shoulder',beard:'square',sk:'#e1a882',hc:'#b8b2a6',top:'#c8702e',pants:'#3b4a5e',boot:'#e8e4da',face:'grin',glasses:'thick'},
 wiz:{id:'wizzy',h:1.1,w:.92,hair:'shoulder',beard:'fluffy',sk:'#f1c9a5',hc:'#e4e0d6',top:'#7a4ab0',pants:'#4a2c78',boot:'#7ad7ff',face:'surprised',ex:'cape'},
 /* head to toe black, like they dressed for a movie nobody cast them in */
 iceA:{id:'agenta',h:1.05,w:1.06,ch:1.15,ar:1.1,hair:'cap',...(BLK={sk:'#dcae8c',hc:'#1a1614',top:'#191b1f',sleeves:1,pants:'#131518',boot:'#08090a',belt:1,vest:'#0e0f12',gaiter:'#0b0c0e',eye:'#2dff4a',face:'mean',ex:'vest darkgloves'}),tag:'ICE'},
 iceB:{id:'agentb',h:.99,w:1.3,be:.75,hair:'bald',...BLK,sk:'#e6bc9c',tag:'ICE',helmet:1},
 iceC:{id:'agentc',h:1.1,w:1,ch:1.2,ar:1.2,hair:'bald',...BLK,sk:'#d0a07c',tag:'BORDER\nPATROL',helmet:1},
 iceD:{id:'agentd',h:1.01,w:1.16,be:.35,hair:'cap',...BLK,sk:'#e8c3a3',tag:'BORDER\nPATROL'},
 iceBig:{id:'agentx',h:1.4,w:1.55,ch:1.35,ar:1.5,hair:'bald',...BLK,sk:'#d9a584',tag:'ICE',beret:1},
 nurseA:{id:'nursea',h:.94,w:.86,wa:.82,hair:'ponytail',sk:'#c08a5e',hc:'#1a1210',top:'#35b8ae',pants:'#2a9d9a',boot:'#ffffff',face:'smile',lashes:1,ex:'steth'},
 nurseB:{id:'nurseb',h:.97,w:.88,wa:.82,hair:'braids',sk:'#6b4430',hc:'#120c0a',top:'#7a4ab0',pants:'#6b3fa0',boot:'#ffffff',face:'smile',lashes:1,ex:'steth'},
 nurseC:{id:'nursec',h:.96,w:.85,wa:.82,hair:'shoulder',sk:'#f1c9a5',hc:'#b5482a',top:'#e0568a',pants:'#c8447a',boot:'#ffffff',face:'smile',lashes:1,ex:'steth'},
 docA:{id:'doctora',h:1,w:.88,wa:.84,hair:'bun',sk:'#d9a77f',hc:'#17100c',top:'#f6f8f7',pants:'#24507a',boot:'#20242c',face:'smirk',glasses:'thin',lashes:1,ex:'steth'},
 docB:{id:'doctorb',h:1.1,w:.96,hair:'pompadour',sk:'#a86c44',hc:'#0e0b0a',top:'#f6f8f7',pants:'#24507a',boot:'#20242c',face:'grin',ex:'steth'},
 emt:{id:'emtech',h:1.04,w:1.02,hair:'curlytop',sk:'#c08a5e',hc:'#2a1c14',top:'#1f3a6b',pants:'#1a2438',belt:1,face:'mean'},
 pat:{id:'patient',h:.96,w:.98,...GOWN,top:'#e8eef0',sk:'#c08a5e',pants:'#c08a5e',hc:'#1a1210',hair:'curly',stache:'thin',face:'surprised'}};
for(const k in DEF)DEF[k].pool=k;
/* from L: patients trying to get out. from R: people trying to get in. */
const FOE={
 gown:{n:'5150',from:'L',defs:['gownA','gownB','gownC'],hp:20,s:6,cash:50,run:1,say:['MY BUTT NEEDS FRESH AIR!','I’M NOT A PATIENT, I’M A VIBE!','I LEFT MY PANTS IN FRESNO!','THE JELLO IS LISTENING!','I GOTTA MOVE MY HORSE!'],out:['Fine. But I want pudding.','Okay okay, back to bed.','Worth it.']},
 red:{n:'5250',from:'L',defs:['red'],hp:62,s:4.6,cash:140,c:['swat','pair'],say:['I BIT A MAILBOX FOR LESS!','I HAVE A BLACK BELT IN YELLING!','WHO TOOK MY OTHER SOCK?'],out:['I respect that.','My ancestors felt that.']},
 sixteen:{n:'Room 16',from:'L',defs:['sixteen'],hp:300,s:3.1,cash:900,boss:1,c:['stomp','pair'],say:['THIS GOWN HAS NO BACK AND NEITHER DO I!','WHERE. IS. MY. JELLO.'],out:['Can I at least get a straw?']},
 grub:{n:'Sandwich Bandit',from:'R',defs:['grub'],hp:32,s:5.2,cash:70,c:['swat'],say:['I SMELL TURKEY SANDWICHES!','I’M HERE TO CHARGE MY PHONE!','I’M THE PATIENT’S LAWYER’S DENTIST!','JUST LET ME USE THE GOOD BATHROOM!'],out:['Okay but WHAT KIND of sandwich?','I’ll try the side door.']},
 cart:{n:'Cart Guy',from:'R',defs:['cart'],hp:40,s:8.6,cash:110,ram:1,say:['MY CART HAS THE RIGHT OF WAY!','BEEP BEEP, BABY!','THIS IS A LICENSED VEHICLE!'],out:['You dented my fender.','I’m calling my insurance. He’s a pigeon.']},
 wiz:{n:'Parking Lot Wizard',from:'R',defs:['wiz'],hp:46,s:4.2,cash:120,c:['swat','pair'],say:['I CAST: FREE PARKING!','I AM THE CHIEF OF SURGERY! OF MARS!','YOUR SLIDING DOORS CANNOT STOP ME!'],out:['My spell slots are empty.','Curse you and your sensible shoes.']},
 coon:{n:'Raccoon',from:'R',coon:1,hp:9,s:10.5,cash:40,run:1,say:['(screaming)','(holding somebody’s dentures)'],out:['(rude gesture)']},
 baton:{n:'ICE, baton',from:'R',defs:['iceA','iceC'],hp:52,s:4.9,cash:200,ice:1,wp:'baton',c:['A','B'],say:['PAPERS!','WE’RE NOT LOST, YOU’RE LOST!'],out:[]},
 taser:{n:'Border Patrol, taser',from:'R',defs:['iceD','iceB'],hp:44,s:4.9,cash:210,ice:1,wp:'taser',c:['A','B'],say:['I DON’T KNOW HOW THIS WORKS!','STOP RESISTING! WAIT, WHO’S RESISTING?'],out:[]},
 spray:{n:'ICE, pepper spray',from:'R',defs:['iceB','iceC'],hp:44,s:4.7,cash:210,ice:1,wp:'spray',c:['A','B'],say:['IS THE WIND BEHIND ME? NOBODY TELL ME!','THIS IS ALSO MY COLOGNE!'],out:[]},
 shield:{n:'ICE, riot shield',from:'R',defs:['iceC','iceA'],hp:58,s:3.9,cash:260,ice:1,wp:'shield',c:['A','B'],say:['MOM SAID I COULD WEAR IT!','PUNCHES DON’T COUNT!'],out:[]},
 ram:{n:'The Field Director',from:'R',defs:['iceBig'],hp:360,s:3.2,cash:1500,ice:1,boss:1,wp:'ram',c:['A','ram'],say:['I HAVE A WARRANT! IT’S A DENNY’S MENU!','I PEAKED IN HALL MONITORING!'],out:['I’m gonna put this on my podcast.']}};
const ICESAY=['WE HAVE A QUOTA AND NO HOBBIES!','NICE HOSPITAL! WHO’S IN IT?','I GOT THIS JOB FROM A FACEBOOK AD!','THE MASK IS FOR MY ACNE!','WE HAVE A WARRANT! IT’S IN CRAYON!','THE BORDER IS FOUR HOURS THAT WAY! WE GOT LOST!','THIS IS THE BORDER NOW! THE BORDER OF THE PARKING LOT!','I PAID FOR THESE BOOTS MYSELF!','DON’T FILM ME! THIS ISN’T MY GOOD MASK!'],ICEOUT=['My mask smells like my own fault!','I pooped in the tactical pants!','I only had four hours of training!','Tell my podcast I love it!','I want my mom! And my dental plan!','I handcuffed myself again!','These boots are two sizes too big!'];
const GOODSAY={nurse:['Twelve hours. Zero pee breaks.','Thanks, handsome. Duck!','If anyone asks, I died.','Bay 4 threw it. I’m wearing it.','Hit one for me.','I’m off. My feet quit at noon.'],doc:['I have a tee time.','It’s not lupus. It’s never lupus.','Page me. I will not answer.','I was here for six minutes. That’s $9,000.'],gurney:['COMING THROUGH! HE ATE A BATTERY!','WATCH YOUR TOES! AND HIS!','IT’S STUCK WHERE? DRIVE FASTER!','HE SAID “HOLD MY BEER.”']};
const GUARDICE=['No warrant, no entry.','Everybody in here is a patient. Including you, in a second.','Visiting hours are never.','This is a hospital, you walnut.'];
const ITEMS={
 donut:{n:'Break Room Donut',d:'Heals you. Angeles licked it.',c:'#f28bb4',w:4},
 burrito:{n:'Gas Station Burrito',d:'SILENT BUT DEADLY. You fart. They fall.',c:'#9dff6a',t:9,w:3},
 coffee:{n:'Night Shift Coffee',d:'Everything faster. Including your bowels.',c:'#c98a4a',t:11,w:3},
 rage:{n:'Four Pre-Workouts',d:'Double damage. You can hear colors.',c:'#ff4a3a',t:9,w:2},
 bedpan:{n:'Loaded Bedpans',d:'Your next 8 punches throw one. Don’t ask.',c:'#c9a25a',w:3},
 zap:{n:'Crash Paddles',d:'CLEAR! Your hits jump to the next guy.',c:'#8fe3ff',t:10,w:2},
 prune:{n:'Prune Juice',d:'CODE BROWN! The whole floor is slippery.',c:'#8a5a2c',w:1}};
/* the shift. Letters: count of each. gap = seconds between arrivals */
const SHIFT=[
 {t:'3 PM',gap:2.3,who:{gown:6,nurse:2},tip:['Holds are running. Nurses are clocking out.','Stop the gowns going right. Let the scrubs walk.']},
 {t:'4 PM',gap:2.1,who:{gown:4,grub:4,nurse:1,gurney:1,coon:1},tip:['Now they’re coming in, too.','Block the freeloaders on the right. EMTs with gurneys get through.']},
 {t:'5 PM',gap:1.95,who:{gown:4,cart:2,grub:2,red:2,doc:1,gurney:1,wiz:1},tip:['Red gowns hit back.','Walk up or down to dodge a swing. Cart Guy gets hit first or you get run over.']},
 {t:'6 PM',gap:2.1,who:{baton:3,taser:2,gown:3,nurse:2,gurney:1},tip:['ICE and Border Patrol are at the bay.','They grab patients and staff. Hit the one doing the grabbing.']},
 {t:'7 PM',gap:2,who:{sixteen:1,gown:4,wiz:2,coon:2,nurse:1,doc:1,gurney:1},tip:['Room 16 is awake.','Only big three-hit combos rock him.']},
 {t:'8 PM',gap:1.8,who:{spray:2,baton:2,taser:2,grub:3,gown:2,nurse:2,gurney:2},tip:['ICE brought pepper spray.','Green eyes flash right before they swing.']},
 {t:'9 PM',gap:1.7,who:{shield:3,taser:2,spray:1,red:2,cart:2,gown:3,doc:1,gurney:2,nurse:1},tip:['Riot shields.','Punches bounce off. Kick the shield until it breaks.']},
 {t:'10 PM',gap:1.7,who:{ram:1,baton:2,spray:1,shield:1,taser:1,gown:4,grub:2,wiz:1,nurse:2,gurney:1},tip:['The Field Director is here.','He brought a battering ram to a door with a motion sensor.']}];
const CB={combo:['That’s not a combo, that’s a treatment plan!','He’s adding it up like an itemized bill, baby!','Every hit is a separate charge!'],big:['OH that’s gonna need a second opinion!','I felt that in my co-pay!','HE’S LEFT HIS BODY!','Right in the deductible!'],out:['CODE GREEN! He’s halfway to Fresno!','That gown was open in the back AND the front!'],in:['Somebody’s in the cafeteria!','He’s in the good bathroom! We’ve lost the good bathroom!'],icein:['They got in! Hide the interpreters!','They’re inside! Everybody look busy!'],took:['THEY TOOK ONE! Oh I’m writing a letter!'],save:['Get your hands off my patient, baby!','Uncuffed! Unbothered! Moisturized!'],hr:['HR saw that. HR sees everything.','You hit a nurse?! She does your schedule!'],fart:['Crystal Balls predicted that. Crystal Balls regrets that.'],ko:['He’s down! Get the wet floor sign!']};
