/* The people: guards you can partner with, nurses and PCTs, hallway events, and everything Bish-up says.
   Guard looks and quotes come from the KM Crew Database. X is the toolbox night.js hands to every ability. */
const CAST=(()=>{
const{pick,fx,sfx,LOOK}=K;
const G=(o)=>({badge:1,...o});
Object.assign(LOOK,{
 burger:G({h:1.04,w:1.28,skin:'#d9a07a',hair:'cap',hc:'#3b2416',beard:'big',belly:.8}),
 belbo:G({h:1.05,w:1.05,skin:'#b57a4c',hair:'pomp',hc:'#0e0b0a',shirt:'#17171b',mood:'happy'}),
 dayman:G({h:1.06,w:1.26,skin:'#9a6440',hair:'curly',hc:'#0e0b0a',belly:.45,mask:'#e8862e'}),
 skoot:G({h:1.2,w:.95,skin:'#f6dfcf',hair:'short',hc:'#6b4a2e',specs:1}),
 torpido:G({h:1.14,w:1.36,skin:'#b57a4c',hair:'bun',hc:'#2b1a12',mood:'happy'}),
 tonmoya:G({h:.83,w:1.02,skin:'#e6b98f',hair:'short',hc:'#141012'}),
 nightman:G({h:.88,w:1.03,skin:'#c98d5e',hair:'edgar',hc:'#141012',specs:1}),
 bubblo:G({h:1,w:1.05,skin:'#f1c9a5',hair:'curly',hc:'#6b3f22',specs:1}),
 pigeon:G({h:.93,w:1.28,skin:'#b98058',hair:'curly',hc:'#111014',belly:.8}),
 vazalah:G({h:1.14,w:1.15,skin:'#b57a4c',hair:'short',hc:'#141012',beard:'square',belly:.6,glove:'#c8281e'}),
 gravel:G({h:1,w:1.22,skin:'#f1c9a5',hair:'short',hc:'#9a6f45',mood:'happy'}),
 penut:G({h:1.02,w:1.08,skin:'#d9a77f',hair:'bald',hc:'#b98a66'}),
 rickyz:G({h:1.11,w:1.18,skin:'#c08a5e',hair:'curtain',hc:'#050505',belly:.55}),
 budders:G({h:1.16,w:.86,skin:'#f1c9a5',hair:'curly',hc:'#d9b45a'}),
 shooks:G({h:1.2,w:1.02,skin:'#f3d2b8',hair:'cap',hc:'#b5482a',curl:1})});
/* q = what he says on the radio, d = radio move, p = what he does just by being there */
const CREW={
 roberts:{n:'Roberts',q:'Hold on, I dropped my radio. Again.',d:'Drops his radio. The squeal stuns the whole room.',p:'You find 2 extra coins in every cleared room.',s:s=>{s.clr+=2},go(X){sfx.squawk();X.squeal();for(const e of X.live()){X.strike(e,X.s.dmg*1.5,0,0,'radio');X.stun(e,3.2)}}},
 gurty:{n:'Gurty',q:'Faster than a speeding gurney.',d:'Runs a gurney straight through everybody.',p:'+25 max health.',s:s=>{s.max+=25},go(X){sfx.charge();X.gurney()}},
 missile:{n:'Missile',q:'Baby, let’s talk about it before anybody gets hurt.',d:'Talks them down. Everyone slows and stops attacking.',p:'You take 12% less damage.',s:s=>{s.armor*=.88},go(X){for(const e of X.live())e.calm=e.d.boss?4:7;X.clearShots()}},
 burger:{n:'Burger Man',q:'I’m gonna need a sandwich after this one.',d:'Splits his sandwich with you. Heals 40.',p:'Food heals 50% more.',s:s=>{s.food*=1.5},go(X){X.heal(40);for(const e of X.live())X.away(e,X.s.dmg,350)}},
 belbo:{n:'Monteztrum',q:'Relax. I got this. We got this.',d:'Thumbs up freezes everybody. Then Ballstrum lands on one of them.',p:'Shops cost 15% less.',s:s=>{s.price*=.85},go(X){for(const e of X.live())X.stun(e,3);X.bomb(5,90)}},
 dayman:{n:'Day Rayman',q:'DAYMAN! Fighter of the night shift!',d:'Clear! Paddles shock every enemy in the room.',p:'Radio charges 30% faster.',s:s=>{s.rad*=1.3},go(X){sfx.smash();fx.shake(12);for(const e of X.live()){fx.burst(...X.at(e.x,e.y-40),10,['#ffd86b','#8fe3ff'],{v:360});X.strike(e,X.s.dmg*3.2,0,0,'radio');X.stun(e,.8)}}},
 skoot:{n:'Skoot',q:'Long legs. Big strides. Skoot skoots.',d:'Lights Out. His flashlight burns the whole row you’re standing in.',p:'Hits reach 15% further.',s:s=>{s.reach*=1.15},go(X){X.beam();for(const e of X.live())if(Math.abs(e.y-X.R.y)<85){X.strike(e,X.s.dmg*4.5,0,0,'radio');X.stun(e,2)}}},
 torpido:{n:'Torpido',q:'Torpido launched. Bun secured.',d:'Launches himself through the four closest enemies.',p:'Charge comes back 20% faster.',s:s=>{s.cd*=.8},go(X){X.dash(4,3,480)}},
 tonmoya:{n:'Tonmoya',q:'I’m small but I’m FURIOUS.',d:'Mandatory Overtime. Eleven kicks, whoever’s closest.',p:'You attack 12% faster.',s:s=>{s.as*=1.12},go(X){X.dash(11,1.15,60)}},
 nightman:{n:'Night Rayman',q:'You won’t hear me coming. You’ll hear me breathing, though. Cardio.',d:'You both vanish for 5 seconds. Nobody attacks and every hit is double.',p:'+8% chance to hit for double.',s:s=>{s.crit+=.08},go(X){X.buff('ghost',5);for(const e of X.live())e.calm=5;X.clearShots()}},
 bubblo:{n:'Bubblo',q:'These glasses aren’t for style. Okay, they’re a LITTLE for style.',d:'Drops six alarm mines around you.',p:'Shows the whole floor on the map.',s:s=>{s.map=1},go(X){X.mines(6)}},
 pigeon:{n:'Pé-jôn',q:'Pé-jôn has never lost a chase. Pé-jôn has lost a lot of sandwiches.',d:'Dive-bombs the toughest thing in the room.',p:'You move 10% faster.',s:s=>{s.spd*=1.1},go(X){X.bomb(6.5,150)}},
 vazalah:{n:'Vazalah',q:'Two pairs of gloves, one pair of legs. Let’s go.',d:'Lends you his spare gloves. Double damage for 7 seconds.',p:'+10% damage.',s:s=>{s.dmg*=1.1},go(X){X.buff('gloves',7)}},
 gravel:{n:'Grav’el',q:'The smile stays on. You don’t.',d:'Throws gravel in every direction. Smiles the whole time.',p:'Slams hit 25% harder.',s:s=>{s.slamd*=1.25},go(X){X.spray(20)}},
 penut:{n:'Penut',q:'No hair, no problem. Nothing to grab.',d:'Head Shine. The glare blinds the room and sends shots back.',p:'You take 10% less damage.',s:s=>{s.armor*=.9},go(X){X.shine();for(const e of X.live()){X.strike(e,X.s.dmg,0,0,'radio');X.stun(e,2.4)}}},
 rickyz:{n:'Reakez',q:'Fix the hair first. Then we fight.',d:'Z Slam. Belly first, right on top of everyone near you.',p:'Slams are 20% wider.',s:s=>{s.slam*=1.2},go(X){X.slam(210,4.2)}},
 budders:{n:'Booty',q:'Smooth as Booty.',d:'Butters the floor. Everybody but you goes down.',p:'Your charge goes 20% further.',s:s=>{s.clen*=1.2},go(X){X.butter();for(const e of X.live()){X.strike(e,X.s.dmg*1.6,0,0,'radio');X.stun(e,2.6)}}},
 shooks:{n:'Shooks',q:'You’re shook. I can tell.',d:'All Shook Up. Throws every enemy at the nearest wall.',p:'Hits shove 50% harder.',s:s=>{s.kb*=1.5},go(X){sfx.stomp();fx.shake(16);for(const e of X.live())X.away(e,X.s.dmg*2.8,900)}}};

/* ---------- nurses and PCTs ---------- */
Object.assign(LOOK,Object.fromEntries(Object.entries({
 ana:{h:.95,skin:'#b57a4c',hair:'pony',hc:'#2b1a12',shirt:'#2a9d9a',pants:'#1f7a74',ncap:1},bea:{h:.93,skin:'#e8b48f',hair:'bob',hc:'#3a2210',shirt:'#a8325a',pants:'#7a1f3a'},
 cici:{h:.96,skin:'#6b4430',hair:'puffs',hc:'#17100c',shirt:'#e07a9c',pants:'#b9557a',ncap:1},dee:{h:.98,skin:'#d6a682',hair:'bun',hc:'#17100c',shirt:'#7a5fa8',pants:'#573f80'},
 eve:{h:.94,skin:'#8a5636',hair:'braids',hc:'#17100c',shirt:'#4f8fd0',pants:'#36649a',ncap:1},fay:{h:.95,skin:'#f1c9a5',hair:'pony',hc:'#b5562a',shirt:'#d9743a',pants:'#a4501f',bow:'#4fc4bd'},
 gia:{h:.97,skin:'#4f3020',hair:'afro2',hc:'#120c0a',shirt:'#e7b94a',pants:'#a87f22',ncap:1},hope:{h:.92,skin:'#e8c39a',hair:'bob',hc:'#141012',shirt:'#5b9a4b',pants:'#3c6d31'}}).map(([k,v])=>[k,{w:.86,lash:1,cute:1,mood:'happy',...v}])));
/* like = the kind of line she falls for: smooth, funny or real */
const NURSE={
 ana:{n:'Ana',j:'ER nurse',like:'real',h:'Twelve hours in. Nobody has asked how she’s doing.',b:'Patches you up for 45 health.',f:(X,m)=>X.heal(45*m),y:'You’re the first person to ask me that since Tuesday.'},
 bea:{n:'Bea',j:'PCT',like:'funny',h:'Has heard every joke on this floor. Wants a new one.',b:'+15 max health.',f:(X,m)=>X.boon('max',Math.round(15*m)),y:'That was so dumb. Say it again.'},
 cici:{n:'Cici',j:'ICU nurse',like:'smooth',h:'Knows she looks good. Would like it confirmed.',b:'+10% damage.',f:(X,m)=>X.boon('dmg',.1*m),y:'Okay, vest. I see you.'},
 dee:{n:'Dee',j:'PCT',like:'real',h:'Has turned nine patients tonight. By herself.',b:'12 coins and a full radio.',f:(X,m)=>{X.coins(Math.round(12*m));X.run.radio=100},y:'You’d really help me lift Room 9? Marry me. Kidding. Maybe.'},
 eve:{n:'Eve',j:'ER nurse',like:'funny',h:'Laughs at everything. Snorts at the good ones.',b:'You move 8% faster.',f:(X,m)=>X.boon('spd',.08*m),y:'I snorted. You heard nothing.'},
 fay:{n:'Fay',j:'PCT',like:'smooth',h:'Romantic. Reads the paperbacks from the gift shop.',b:'+8% chance to hit for double.',f:(X,m)=>X.boon('crit',.08*m),y:'That’s chapter four material, right there.'},
 gia:{n:'Gia',j:'charge nurse, nights',like:'real',h:'Runs this floor. No time for nonsense.',b:'You take 8% less damage.',f:(X,m)=>X.boon('armor',.08*m),y:'A man who listens. Somebody chart that.'},
 hope:{n:'Hope',j:'PCT',like:'smooth',h:'Shy. Smiles at her clipboard when you walk by.',b:'You attack 9% faster.',f:(X,m)=>X.boon('as',.09*m),y:'Oh. Um. Wow. Hi.'}};
const LINE={
 smooth:['They told me to secure the building. Nobody told me it had you in it.','I walked into a doorframe looking at you. Worth it.','Is this the heart ward? Because mine just checked in.','I guard this door. But you can walk past me any time you want.'],
 funny:['I’m not good at math, but you plus me is at least three.','I’d give you a ten out of ten. That’s, what, fifty percent?','I counted every star in the sky once. Got to six. Then you walked in.','They say beauty is only skin deep. That’s like four feet.'],
 real:['How’s your night going? For real, though.','You eaten yet? I got half a sandwich and no plans.','You’ve been on your feet all night. Sit. I got the door.','Need a hand lifting anybody? I’m basically a crane.']};
const TAG={smooth:'Smooth',funny:'Funny',real:'Sincere'};
const BURN=['Aww. That’s cute. No.','Did you practice that in the elevator?','Sir, this is a nurses’ station.','I’m going to go stand over there now.','I’ve had catheters go smoother than that.','Points for confidence. None for the line.'];

/* ---------- what he says ---------- */
const SAY={
 pair:['Me and you? That’s three legends right there.','Stay behind me. Everybody can. I’m wide.','You take the left half. I’ll take the bigger half.'],
 enter:['Evening. Y’all picked the wrong hallway.','Don’t mind me, I’m just here to look good and win.','Somebody call maintenance. Matter of fact, call an ambulance.','I count four of them. Or nine.','Mind your heads. Actually, mind MY head.','Everybody gets a blanket. Everybody. Just quit swinging.','Sir. Sir. That is not your IV pole.'],
 rest:['Break room! Nobody look for me for two to nine minutes.','I smell somebody else’s lunch.'],
 calm:['There you go. Sit down, get you a sandwich.','See? We’re all friends. I’m the big one.','He’s not bad. He’s just been up since Tuesday.'],
 clear:['Too easy. And I was hardly even flexing.','That’s what, a hundred? Hundred and two?','Put that on my highlight reel.','Room’s clean. I’m clean. We good.','I’d take a bow but there’s a light fixture.'],
 hurt:['Not the face! People need this face.','Hey! Watch the braids!','That’s gonna bruise beautifully.'],
 shop:['Fourteen coins? That’s basically ten. And ten’s basically free.','Let me do the math. Okay. I’m not gonna do the math.','I got a coupon. It’s my smile.'],
 buy:['Keep the change. How much change was it?','I saved like two hundred percent.'],
 poor:['My money’s on its way. It’s walking.','I’m rich in other areas.'],
 dark:['Y’all can’t see me. I can’t see me. Smooth.'],
 helper:['Stay right there, beautiful. I got this whole room.','Don’t you worry, ma’am. Nobody gets past this vest.'],
 saved:['Anytime. I mean that. Any time. I get off at seven.','All good? Good. That’s the whole job.'],
 level:['Next floor. I’m not out of breath. You’re out of breath.','Elevator’s low. Everything’s low.'],
 won:['Tell the ladies I made it.']};
const count=n=>[`${n} pretty women in this room. I counted once. Didn’t need twice.`,`One, two${n>2?', three':''}. See? I can count. When it matters.`,`Math is hard. But that’s ${n}. That’s exactly ${n}.`][Math.random()*3|0];
const wrong=()=>pick(['a hundred','twelvety','a dozen, so about twenty','all of them','seven. Or eleven','at least pi']);

/* ---------- hallway events: each option returns what happens ---------- */
const EVENT={
 math:{who:'gia',n:'Gia, charge nurse',make(X){const a=3+(Math.random()*6|0),b=4+(Math.random()*6|0),r=a*b,bad=+(''+a+b),o=[r,bad,r+(Math.random()<.5?a:-b)];
   return{t:`“I need a pill count. ${a} cups, ${b} pills each. How many?” Bish-up whispers: “Easy. ${bad}. You just push them together.”`,o:o.sort(()=>Math.random()-.5).map(v=>({t:String(v),f:()=>v===r?(X.coins(14),'“Correct.” She slides you 14 coins. Bish-up is stunned. “I would have said seventy.”'):v===bad?(X.coins(4),'“…You just pushed them together.” She gives you 4 coins for making her laugh.'):'“No.” She takes the clipboard back. Slowly.'}))}}},
 kevin:{who:'kevin',n:'Kevin',make:X=>({t:'“BRO. Arm wrestle me. Ten coins. I’ve had four pre-workouts, bro. I can hear colors.”',o:[{t:'Bet 10 coins',off:X.run.coins<10,f:()=>{X.coins(-10);return Math.random()<.65?(X.coins(25),'You win 25 coins. Kevin says it was his off hand. Both of them were his off hand.'):'He wins. He runs a lap around the room. He is still running.'}},{t:'Ask for a sip of the pre-workout',d:'Attack 12% faster, lose 15 health',f:()=>{X.hurt(15);X.boon('as',.12);return'Your left eye is moving on its own. You feel incredible.'}},{t:'Walk away',f:()=>'“That’s fear, bro.”'}]})},
 kim:{who:'kim',n:'Grandma Kim',make:X=>({t:'“You’re too skinny. Sit. Eat.” Nobody has ever said that to Bish-up before.',o:[{t:'Eat everything she made',d:'Heal to full',f:()=>{X.heal(999);return'You eat for eleven minutes. She calls you handsome twice. You tear up a little.'}},{t:'Help her find her scooter keys',d:'Free gear',f:()=>'They were in her hand. She gives you something from her purse anyway: '+X.gear()+'.'}]})},
 psychic:{who:'crystal',n:'Crystal Balls',make:X=>({t:'“I see… a tall, dark stranger. Wait, that’s you, baby. For a little health, I’ll see something useful.”',o:[{t:'Pay 20 health for a vision',d:'Free gear',off:X.run.hp<=25,f:()=>{X.hurt(20);return'“I predict you’re about to receive '+X.gear()+'.” It falls out of his afro.'}},{t:'Ask about your love life',f:()=>{X.boon('crit',.04);return'“I see eight women, baby. Every one of them is at work.” Your confidence goes up. +4% double damage.'}},{t:'Ask for the lottery numbers',f:()=>{X.coins(6);return'“Four. Eight. Purple.” He gives you 6 coins so you’ll stop asking.'}}]})},
 vending:{who:'vend',n:'Vending machine',make:X=>({t:'It hums. It blinks. It has a sign that says OUT OF ORDER in what looks like its own handwriting.',o:[{t:'Put in 6 coins',off:X.run.coins<6,f:()=>{X.coins(-6);const r=Math.random();return r<.45?'CLUNK. That is not chips. That’s '+X.gear()+'.':r<.8?(X.heal(35),'A sandwich! Dated this year! Heal 35.'):'It keeps the money. It makes a little happy noise.'}},{t:'Shoulder it',d:'He’s wider than it is',f:()=>Math.random()<.6?(X.coins(11),'11 coins and a warm soda. “I got it up to like forty,” says Bish-up.'):(X.hurt(14),'It shoulders back. Lose 14 health.')},{t:'Leave it alone',f:()=>'It watches you go.'}]})},
 angeles:{who:'angeles',n:'Angeles',make:X=>({t:'“It looks nice and calm today, want a donut?” Behind him, something is on fire.',o:[{t:'Take the donut',d:'+12 max health',f:()=>{X.boon('max',12);return'It’s maple. It’s perfect. You both ignore the fire.'}},{t:'Ask for overtime',d:'+15% damage, take 8% more damage',f:()=>{X.boon('dmg',.15);X.boon('armor',-.08);return'“Approved.” He didn’t even look up. You feel stronger and more tired.'}},{t:'Mention the doorframes',f:()=>{X.coins(8);return'He sighs for a full minute, then hands you 8 coins. “Just… duck.”'}}]})},
 tacos:{who:'fox',n:'Fox',make:X=>({t:'“I’m not mad. I’m… okay, I’m a little mad. Who wants tacos?” He is holding eleven tacos.',o:[{t:'Take three tacos',d:'Heal 45',f:()=>{X.heal(45);return'You take five. You say it was three. Fox lets it go. He is a good boss.'}},{t:'Ask for a pep talk',d:'+8% damage',f:()=>{X.boon('dmg',.08);return'“I run a tight ship. A loving, tight ship.” He tears up. You tear up. The tacos are getting cold.'}},{t:'Help him find his keys',f:()=>{X.coins(12);return'They were under the tacos. He gives you 12 coins and a very long hug.'}}]})},
 yard:{who:'b0',n:'Cart Man (off duty)',make:X=>({t:'“Cart’s closed for fighting. Cart’s open for BUSINESS.” He pulls back a tarp like it’s a jewelry store.',o:[{t:'Buy something from the top shelf',d:'12 coins',off:X.run.coins<12,f:()=>{X.coins(-12);return'He wraps it in newspaper from 1987. It’s '+X.gear()+'.'}},{t:'Give him your sandwich',d:'Lose 10 health',f:()=>{X.hurt(10);return'He stares at it for a while. “Nobody ever brings the good bread.” He hands you '+X.gear()+' and won’t take no for an answer.'}},{t:'Compliment the cart',f:()=>{X.boon('spd',.05);return'“She pulls a little to the left.” He oils your boots for free. Move 5% faster.'}}]})},
 foil:{who:'t0',n:'Foil Hat Man (on break)',make:X=>({t:'“They put a number in my head. It’s seven. Quick, think of a number. NOT seven.”',o:[{t:'“Seven.”',f:()=>{X.boon('crit',.05);return'He screams. You scream. He makes you your own tiny hat. +5% chance to hit for double.'}},{t:'“Eleventy.”',f:()=>{X.coins(11);return'“That’s not a number.” “It is where I’m from.” He gives you 11 coins to stop.'}},{t:'Ask what the pudding said',f:()=>{X.heal(25);return'“It says you look tired.” You sit down for a minute. Heal 25. The pudding was right.'}}]})},
 rest:{who:'couch',n:'Break room couch',make:X=>({t:'It’s brown. It used to be blue. It is the most comfortable thing in this hospital.',o:[{t:'Take a nap',d:'Heal 45% of your health',f:()=>{X.heal(X.s.max*.45);return'You sleep for nine minutes. You tell everybody it was two hours. “Same thing,” says Bish-up.'}},{t:'Do push-ups next to it',d:'+7% damage',f:()=>{X.boon('dmg',.07);return'You do twelve. You count nineteen. A nurse walks by at exactly the right time.'}},{t:'Check the cushions',d:'Coins, probably',f:()=>{const n=9+(Math.random()*9|0);X.coins(n);return n+' coins, a fork, and somebody’s badge from 1994.'}}]})},
 swap:{who:'skeeter',n:'Skeeter',make:X=>{const k=X.run.items[Math.random()*X.run.items.length|0];return{t:'“Psst. I’m a patient, but I’m also a business.” He opens his gown. It’s lined with merchandise. Thankfully.',o:[{t:k?'Trade him '+X.name(k):'Trade something',d:'Get two random things back',off:!k,f:()=>{X.drop(k);return'You get '+X.gear()+' and '+X.gear()+'. “No refunds. No doctors.”'}},{t:'Buy whatever’s in the sock',d:'9 coins',off:X.run.coins<9,f:()=>{X.coins(-9);return'It’s '+X.gear()+'. And also a sock.'}},{t:'Walk him back to his room',f:()=>{X.heal(20);return'He leaves with dignity and no pants. The nurses clap. Heal 20.'}}]}}}};
for(const k of['b','w','o','t','u'])K.WHO[k+'0']='';for(const k in CREW)K.WHO[k]=CREW[k].n;for(const k in NURSE)K.WHO[k]=NURSE[k].n;
return{CREW,NURSE,LINE,TAG,BURN,SAY,EVENT,count,wrong};
})();
ITEMS.CREW=CAST.CREW;
