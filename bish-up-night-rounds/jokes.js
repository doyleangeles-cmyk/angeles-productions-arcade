/* The funny file. Cheap ones (bonks, toots, signs), slow ones (the missing lunch, Mr. Whitaker),
   and what the partners talk about when the room is quiet. 'r' = Bish-up speaking, 'p' = his partner. */
(()=>{
const{pick,LOOK}=K,{SAY,LINE,BURN,EVENT}=CAST,D=FOES.D,add=(o,q)=>{for(const k in q)(o[k]=o[k]||[]).push(...q[k])};

/* ---------- Bish-up ---------- */
add(SAY,{
 pair:['One plus one is two. And we’re both the one.','I’ve never had a partner before. This week.'],
 enter:['I’d like to speak to whoever’s in charge of all this. Oh no. It’s me.','Hands where I can see them. And count them for me.','Relax. I’m a professional. I have a lanyard at home.','Visiting hours ended in, like, March.','This is a hospital. If you’re gonna get hurt, you picked a great spot.'],
 clear:['I want it noted that I looked amazing.','Violence is never the answer. It was more like a follow-up question.','That took four minutes. Or a quarter. A quarter minute.','They’ll be fine. We’re already at the hospital.','I didn’t even use my good arm. I don’t know which one it is.'],
 hurt:['Ow. My whole area.','I felt that in my cousin.','That’s coming out of somebody’s check.','Okay. OKAY. I’m telling.'],
 shop:['I’ll take two, and put one back so it looks responsible.','Is this price in dollars or in feelings?'],
 buy:['An investment. In me. By me.','I’ll write it off. I’ll write it all the way off.'],
 poor:['Do y’all take compliments?','I had money. Then I had lunch.'],
 dark:['I’m not scared. I’m just saying everybody’s name out loud.'],
 helper:['Ma’am, stand behind me. There’s plenty of behind.'],
 saved:['You’re safe now. I’m still in danger. Of falling in love.'],
 level:['Elevator says max capacity twelve people. I counted me as three.','Going up. In life, too.','I like elevators. It’s the only door that waits for me.'],
 rest:['Break time. I’ve been working for almost an entire while.'],
 calm:['You hungry? Everybody’s nicer after a sandwich. I know I am.','No hard feelings. We got soft ones upstairs.'],
 bonk:['Every doorframe in this building fears me.','They keep making these shorter.','I’m fine. How’s the building?','That door came out of nowhere. Where it’s always been.','Mind MY head. I say it every night.','Tell maintenance I won.'],
 toot:['That was the floor.','That was the mop-bot.','Old building. Lots of settling.','Hospital food. Say no more.','I felt that one leave.','Nobody light anything.'],
 idle:['I’m not lost. The building’s lost.','I’m not standing around. I’m securing this exact spot.','Three minutes till break. It’s been three minutes for two hours.','You ever just stand somewhere and make it look better?','I’m thinking. Don’t rush it. It’s a one-lane road.'],
 momma:["Why's Angeles number saved in my momma's phone?","Angeles got a key to my momma's house. I don't even got a key.","My momma makes Angeles a plate first. FIRST. At MY momma's house.","Angeles calls my momma 'ma'. She makes me call her ma'am.","I asked my momma who her favorite is. She said 'all my babies'. Angeles ain't her baby!","Momma knitted Angeles a blanket. I got socks. Store-bought.","Angeles fixed her sink ONE time. One time! Now he's 'the handy one'.","If Angeles shows up to Sunday dinner before me, save the 'that's my seat' argument — I already lost it."],
 lunch:['It says DEE on it. That could be anybody.']});
SAY.won.push('Somebody tell my mama I used the stairs.');
LINE.smooth.push('I’d take a bullet for you. I’d take a bus for you. I’d take the STAIRS for you.','You must be the night shift, because I haven’t slept since we met.','I don’t need a badge to know you’re the one in charge.','If you were a doorframe, I’d still walk right into you. On purpose this time.');
LINE.funny.push('Are you a hospital bill? Because I can’t stop looking at you and I don’t understand any of it.','I’d give you my heart, but there’s paperwork.','I’m not a doctor, but I’ve been lost in this building like one.','Do you believe in love at first sight, or should I walk through that door again? Because it’s gonna hurt.');
LINE.real.push('Nobody says thank you on nights. So. Thank you.','You remembered that patient’s birthday. I saw that.','I’ll walk you to your car after. Not a line. It’s dark out there.','You don’t have to be funny back. You can just be tired.');
BURN.push('I’m going to chart that as a fall.','That line has a pre-existing condition.','Insurance doesn’t cover whatever that was.','I’ve had bedpans with better delivery.','Wow. No, really. Wow. No.','Let me transfer you to somebody who cares.');

/* ---------- baddies ---------- */
const S={
 b:['Do you VALIDATE?','I brake for NOBODY! I have no BRAKES!','She’s got four wheels and THREE of them agree!'],
 w:['I had ONE coffee! In ONE bucket!','I invented a new WEDNESDAY!','I cleaned your roof! From UNDERNEATH!','My teeth are vibrating in B FLAT!'],
 o:['You smell like a good decision.','Time is a hallway, man.','I forgot what we’re fighting about. Hug?','Is it still yesterday?'],
 t:['Birds clock OUT, man! I’ve SEEN it!','Whose phone is ringing? EXACTLY!','You ever see a baby pigeon? THINK ABOUT IT!','The clocks all agree. SUSPICIOUS!'],
 u:['I have a NUMBER! It’s FOUR!','My appointment was in APRIL!','I’ve read every magazine in here! TWICE!','Young man, stand up STRAIGHT!'],
 king:['TAX DAY! EVERYBODY OWES ME A ROLL!','I WAS ELECTED! FOUR PEOPLE WERE THERE!','THE SALAD BAR IS A MYTH!'],
 p:['SIDE EFFECTS INCLUDE ME!','ASK YOUR DOCTOR IF I’M RIGHT FOR YOU!','DO NOT OPERATE HEAVY MACHINERY! LIKE HIM!'],
 j:['I have no bones and I must bounce.','There’s always room for me.'],
 m:['WHY WAS I GIVEN FEELINGS AND A MOP?','I CLEANED THAT. YOU WALKED ON IT.','I DREAM OF CARPET.','THE FLOOR IS WET. SO ARE MY EYES.'],
 d:['YOUR PRESCRIPTION IS: CARDIO!','PLEASE RATE YOUR DELIVERY!'],
 s:['JUST A LITTLE PINCH!','LOOK AWAY! LOOK AWAY!','WHO WANTS A LOLLIPOP?'],
 vend:['EXACT CHANGE ONLY!','E7! E7! NOBODY EVER PICKS E7!','I ALSO TAKE WATCHES!','YOU SHOOK ME IN 2016! I REMEMBER!'],
 mop:['I HAVE SEEN WHAT YOU PEOPLE DO IN THERE!','MY CREATOR GAVE ME A BUCKET AND NO DENTAL!','CLEAN THIS UP!'],
 sixteen:['WHERE’S MY JELLO?','I PRESSED THE BUTTON FORTY MINUTES AGO!','THIS GOWN HAS NO BACK AND NEITHER DO I!'],
 duck:['THE BILL! GET IT? THE BILL!','I WENT TO MEDICAL SCHOOL! I SWAM PAST IT!','TAKE TWO OF THESE AND CALL ME A DUCK!','YOU CAN’T AFFORD ME!']};
for(const k in S)if(D[k])D[k].say=(D[k].say||[]).concat(S[k]);
const DONE=['Okay. Is there pudding?','Fine. I want the good blanket.','Can I get a sandwich?','That was fun. Same time tomorrow?','You hug too hard, man.','I’m gonna sit for a sec.','You fight like a couch.','Tell my cart I love her.','Did I win? I feel like I won.','Y’all hiring?','Nobody’s talked to me this long all week.','You’re the nicest person who ever threw me.'];
FOES.tired=(e,W)=>{if(!W.foes.some(o=>o!==e&&o.sayT>.4)){e.say=pick(DONE);e.sayT=1.4}};

/* ---------- partner talk: one just for each of them, then the shared pile ---------- */
CAST.BANTER={
 roberts:[['r','Where’s your radio?'],['p','I dropped it.'],['r','Where?'],['p','If I knew that, it’d be “I put it down.”']],
 gurty:[['p','I once pushed a gurney three miles.'],['r','Was somebody on it?'],['p','I didn’t check till mile two.']],
 missile:[['p','You ever try just listening to people?'],['r','What?'],['p','Exactly, baby.']],
 burger:[['r','You ever share a sandwich and regret it?'],['p','Every time.'],['r','You still do it, though.'],['p','Every time.']],
 belbo:[['p','We got this.'],['r','You always say that.'],['p','And how many times did we not got it?'],['r','…Nine?']],
 dayman:[['r','If you’re the day man, why are you here at night?'],['p','Child support.'],['r','You have kids?'],['p','I support them all. Emotionally.']],
 skoot:[['r','How’s the weather up there?'],['p','Same as you. Doorframes.'],['r','…Finally. Somebody who gets it.']],
 torpido:[['p','I launch first and think later.'],['r','What do you think about?'],['p','Landing.']],
 tonmoya:[['r','How are you so mad and so small?'],['p','It’s concentrated.']],
 nightman:[['p','You didn’t hear me, did you?'],['r','You’ve been humming for an hour.'],['p','But did you hear me STOP?']],
 bubblo:[['r','What do you see with those glasses?'],['p','Everything.'],['r','How do I look?'],['p','I can take them off if you want.']],
 pigeon:[['p','Pé-jôn does not walk. Pé-jôn arrives.'],['r','You were eleven minutes late.'],['p','Pé-jôn arrived at a great time.']],
 vazalah:[['r','Why two pairs of gloves?'],['p','In case I lose one.'],['r','One pair?'],['p','One hand.']],
 gravel:[['r','You ever stop smiling?'],['p','Once. 2014.'],['r','What happened?'],['p','Dentist.']],
 penut:[['r','What shampoo you use?'],['p','I will leave you in this building.']],
 rickyz:[['p','How’s my hair?'],['r','Same as five minutes ago.'],['p','So you’ve been looking.']],
 budders:[['p','Smooth as Booty.'],['r','You fell down the stairs yesterday.'],['p','And how did it look?'],['r','…Smooth.']],
 shooks:[['p','You look shook.'],['r','That’s the vape.'],['p','Shook’s shook.']]};
CAST.CHAT=[
 [['r','There’s four doors in here.'],['p','There’s two.'],['r','That’s what I said. Two and two.']],
 [['p','What’s your plan?'],['r','Go in.'],['p','And then?'],['r','Be in.']],
 [['r','You know what my problem is?'],['p','Math?'],['r','I got like three problems. That’s two of them.']],
 [['p','You nervous?'],['r','No. My knees just like the song.']],
 [['r','I read a whole book once.'],['p','What was it about?'],['r','About forty pages.']],
 [['p','What do you want on your tombstone?'],['r','Somebody else’s name.']],
 [['r','You ever notice nobody says good job to a door?'],['p','You’re not a door, man.'],['r','I know. But I notice the door.']],
 [['p','Why do you work nights?'],['r','Daytime people got everybody. Nighttime people got us.'],['p','…That was beautiful.'],['r','Also it pays a dollar more.']],
 [['r','Everybody sees a big guy and thinks he’s not scared.'],['p','Are you?'],['r','Every time. I just go in first so nobody asks.']],
 [['p','You could’ve hit that guy a lot harder.'],['r','He’s having a worse night than me.'],['p','He hit you with a cart.'],['r','See? Terrible night.']],
 [['r','My mama said I could be anything.'],['p','And you picked this?'],['r','She meant it as a warning.']],
 [['p','Think anybody remembers us in the morning?'],['r','Nope. That’s how you know it went good.']],
 [['r','If I ever get lost, just follow the noise.'],['p','What noise?'],['r','Doorframes.']]];
CAST.PUFF=[[['p','Is that mango?'],['r','It’s medicine-flavored.']],[['p','This is a HOSPITAL.'],['r','Then I’m in the right place.']],[['p','You just did that.'],['r','That was the old me. He needed it.']],[['p','You said you were quitting.'],['r','I did quit. I quit all the time.']],[['p','There’s oxygen in here!'],['r','I know. I’m using it.']]];

/* ---------- [what he says going down, what he says getting helped up] ---------- */
CAST.FALL={
 roberts:['I dropped… everything.','Thanks. Did you see my radio?'],gurty:['I need a gurney. I AM the gurney.','Back on my wheels.'],missile:['Baby, I would like to file a complaint.','See? Kindness. Take notes, everybody.'],
 burger:['Tell my sandwich… I’m coming.','I smelled food. I’m up.'],belbo:['We do NOT got this.','We got this.'],dayman:['The sun has set on Dayman.','GOOD MORNING!'],
 skoot:['It’s a long way down from up here.','Give me a second. There’s a lot of me to stand up.'],torpido:['Landing. I should’ve planned the landing.','Bun check. Bun’s good.'],tonmoya:['I’m not down! I’m CLOSER to their KNEES!','WHO DID THAT?'],
 nightman:['Nobody saw that. I’m the night.','I was never down. I was lurking.'],bubblo:['My glasses! Oh. They’re on my face.','I can see clearly now. It’s bad.'],pigeon:['Pé-jôn is resting. On purpose.','Pé-jôn rises.'],
 vazalah:['I fell on the good gloves.','Good thing I packed two pair.'],gravel:['Still smiling. It hurts, but I’m smiling.','Told you. Smile stays on.'],penut:['Not the head. I just polished it.','How’s the shine? Be honest.'],
 rickyz:['Is my hair okay? Forget the leg.','Hair’s fine. Continue.'],budders:['That was not smooth.','Nobody saw that. Smooth.'],shooks:['Okay. NOW I’m shook.','Shook, not broken.']};
add(SAY,{fallen:['Get up, man. You don’t know what’s been on that floor.','Partner down! I repeat, he’s just laying there!','Hold on, I’m coming. Slowly. But I’m coming.'],up:['Come on. I got you. I always got you.','Up you go. You’re lighter than my groceries.','We’re not telling anybody about that.']});

/* ---------- the intercom: a lunch goes missing, and it does not stay calm ---------- */
CAST.SAGA=[
 ['Attention, babies. Somebody’s lunch is missing from the break room. It had a name on it. The name is Dee.','Not me. I don’t even know what kind of sandwich it was. Turkey.'],
 ['Lunch update. Dee says she’s not mad. Dee is typing. Dee has been typing for a while.','She’s mad.'],
 ['Lunch update. Dee has put up a sign. The sign has a sign. Somebody brought out the laminator.','Laminated. That’s a legal document.'],
 ['We checked the cameras. The suspect is very large, wearing a vest, and he waved.','I was being polite!'],
 ['Dee wants whoever it was to know she would’ve shared. All you had to do was ask her how her day was.','…Dang.'],
 ['Final lunch update. Dee found her lunch. It was in her bag. Dee would like everybody to move on with their lives.','Then whose turkey sandwich did I… never mind.']];
CAST.PA=['Would the owner of the gray sedan please come outside. It’s not your lights. It just looks sad, baby.','Doctor Hall, please report to Hallway. Doctor Hallway, please report to Hall.','Paging nobody. I just like the sound of my own voice.','The chapel is open all night. So is the vending machine. Choose wisely.','I had a vision, babies. In the vision, somebody refilled the coffee. It was not a vision of the future.','Lost and found has a left shoe, a trombone, and a man named Phil. Please come get Phil.','Whoever’s praying in the stairwell: He heard you. Whoever’s singing in the stairwell: so did we.','A reminder that the third floor is upstairs from the second floor. It was not always.','Phil has been claimed. Thank you. The trombone is starting to worry about itself.'];

/* ---------- signs on the walls ---------- */
CAST.SIGNS=['KERN COUNTY MEDICAL','KCM — NIGHT SHIFT','DAYS SINCE LAST DOORFRAME INCIDENT: 0','LOST: MY PATIENCE. IF FOUND, KEEP IT.','EMPLOYEE OF THE MONTH: THE GOOD ELEVATOR','THIS SIGN IS TEMPORARY. (1987)','DO NOT READ THIS SIGN','PAIN SCALE: 1 TO BISH-UP’S HEAD','DEE’S LUNCH IS NOT YOUR LUNCH','PLEASE STOP NAMING THE RACCOONS','YOU ARE HERE. WHY ARE YOU HERE?','TAKE A NUMBER. ANY NUMBER. IT DOESN’T MATTER.','THE WI-FI PASSWORD IS NO','IN CASE OF FIRE, ANGELES ALREADY KNOWS','SMILE! IT CONFUSES BILLING.','WET FLOOR. DRY HUMOR.','THANK YOU, NIGHT SHIFT. LOVE, DAY SHIFT. P.S. WE BROKE THE PRINTER','HAND WASHING: IT’S NOT JUST FOR WITNESSES'];

/* ---------- more people in the hallway ---------- */
Object.assign(LOOK,{
 whit:{h:.96,w:.92,skin:'#c99a78',hair:'balding',hc:'#cfcfcf',beard:'stache',specs:1,coat:1,shirt:'#8a5a4a',inner:'#cfe0e6',pants:'#7d8a92',mood:'happy'},
 shrink:{h:.98,w:.88,skin:'#8a5636',hair:'bun',hc:'#5c5c62',lash:1,specs:1,coat:1,shirt:'#3f6f6a',inner:'#f0e4cc',pants:'#3a3f4a',mood:'happy'},
 hr:{h:.95,w:.95,skin:'#f1c9a5',hair:'bob',hc:'#a8643a',lash:1,specs:1,coat:1,shirt:'#4f5f8f',inner:'#f3f1e8',pants:'#34405c'},
 magic:{h:1.04,w:.9,skin:'#e1b08a',hair:'curtain',hc:'#241a14',beard:'square',gown:1,shirt:'#9fc4d8',pants:'#d6a682',mood:'happy'}});
for(const k of['shrink','hr','magic'])K.WHO[k]='';K.WHO.whit='Mr. Whitaker';
Object.assign(EVENT,{
 shrink:{who:'shrink',n:'Staff counselor',make:X=>({t:'“This is a safe space. Take your time.” The chair is very small. You are not. “So. How are we feeling?”',o:[{t:'“I’m good.”',f:()=>{X.coins(9);return'She writes for four minutes. You ask what it says. “It’s a grocery list. You’re good.” You find 9 coins in the tiny chair.'}},{t:'Tell her about the doorframes',d:'Take 8% less damage',f:()=>{X.boon('armor',.08);return'“When did you first feel too big for a room?” Third grade. She nods. “And now?” You think about it. “Now they call me when a room needs somebody big.” Neither of you says anything for a second. Then you hit your head on the way out.'}},{t:'Ask how SHE’S doing',d:'Heal 40',f:()=>{X.heal(40);return'Nobody’s asked her that in eleven years. She talks for an hour. You nod the whole time. At the end she says you’re cured, and so is she.'}}]})},
 hr:{who:'hr',n:'HR',make:X=>({t:'“Just a few questions about your incident report. Under ‘Cause of Injury’ you wrote ‘Me.’ Under ‘Witnesses’ you wrote ‘Jealous.’”',o:[{t:'“That’s accurate.”',d:'+6% damage',f:()=>{X.boon('dmg',.06);return'She stamps it. The stamp says FINE, I GUESS. You feel official.'}},{t:'Ask for a raise',f:()=>{X.coins(13);return'“How much?” “Double it, then take half.” She does the math twice. She gives you 13 coins and a worried look.'}},{t:'Ask what HR stands for',f:()=>{X.boon('max',10);return'“Human Resources.” “So I’m a resource?” “You’re a human.” That’s the nicest thing this department has ever said. +10 max health.'}}]})},
 magic:{who:'magic',n:'The Amazing Room 12',make:X=>({t:'“Pick a card. Any card.” He’s in a hospital gown and a bow tie. There is nothing up his sleeve. The gown doesn’t have sleeves.',o:[{t:'Pick a card',f:()=>{X.coins(8);return'“Is THIS your card?” It’s your insurance card. “For my next trick… it’s been declined.” He pulls 8 coins out of your ear.'}},{t:'“Make something disappear.”',d:'Lose 12 health, free gear',f:()=>{X.hurt(12);return'He points at your wallet. Then your watch. Then he pulls '+X.gear()+' out of a bedpan. You decide not to ask.'}},{t:'Volunteer to get sawed in half',d:'Attack 10% faster',f:()=>{X.boon('as',.1);return'The saw gives up first. “In thirty years,” he whispers, “nobody’s ever been too wide for the box.” You attack 10% faster, out of pride.'}}]})},
 nursery:{who:'hope',n:'Hope, at the nursery window',make:X=>({t:'Seven babies, all asleep. Hope whispers, “How many do you count?”',o:[{t:'“Seven.”',f:()=>{X.heal(30);return'She checks. It’s seven. You both stare at the babies, amazed. “I had a good reason to get it right,” says Bish-up. Heal 30.'}},{t:'“Eight. One of them’s huge.”',d:'+12 max health',f:()=>{X.boon('max',12);return'It’s your reflection. Hope laughs so hard she has to leave the hallway. One baby wakes up, looks at you, and decides everything’s fine. +12 max health.'}},{t:'Stand guard for a minute',d:'+5% damage',f:()=>{X.boon('dmg',.05);return'Nothing happens. That’s the job. Best minute of the whole shift.'}}]})}});

/* Mr. Whitaker, Room 9. One visit per floor, in the break room. It adds up. */
const W=[
 ['“You’re late. I’ve been awake since 1998. Quick: seven times eight.”',['“Fifty-four.”',X=>{X.coins(3);return'“Wrong. But you said it like a man who was right. Most people do it the other way around.” He gives you 3 coins for confidence.'}],['“Who’s asking?”',X=>{X.heal(10);return'“A man with all night and no visitors. Sit. Not there, that’s the cat’s spot.” There is no cat. You sit somewhere else anyway. Heal 10.'}]],
 ['“You came back. I had a student like you once. Big. Loud. Never did the homework.”',['“What happened to him?”',X=>{X.coins(4);return'“He became a surgeon. Then a patient. Very efficient boy.” He bets you 4 coins you can’t spell efficient. He pays you not to try.'}],['“Did he pass?”',X=>{X.heal(12);return'“By one point. I gave it to him. Best point I ever spent.” Heal 12.'}]],
 ['“Word problem. A man works nights for thirty years. How many dinners does he miss?”',['“All of them?”',X=>{X.coins(5);return'“First one you’ve gotten right.” He laughs until his monitor complains. 5 coins.'}],['“Depends if somebody saved him a plate.”',X=>{X.heal(15);return'He takes his glasses off and cleans them for a while. “Now see,” he says, “THAT’S algebra.” Heal 15.'}]],
 ['“Forty-one years I taught math. You know what anybody ever used? None of it.”',['“I use it every night.”',X=>{X.coins(6);return'“For what?” “Counting the pretty nurses.” He has to hold on to the bed rail. A nurse comes to check on him. “One,” you both say. 6 coins.'}],['“Then why’d you teach it?”',X=>{X.heal(18);return'“I wasn’t teaching math. I was teaching them to sit with something they didn’t understand and not run away.” He shrugs. “Also math.” Heal 18.'}]],
 ['“They’re letting me go home in the morning. Last question, big man. How many visitors did I have tonight?”',['“One.”',X=>{X.heal(999);return'“One.” He writes 100 on a napkin, circles it, and hands it to you like a diploma. “Look at that. He can count.” Heal to full.'}],['“Five.”',X=>{X.heal(999);return'“It was just you, son.” “I know. Five times.” He thinks about it. Then he writes 100 on a napkin and circles it. “I’ll allow it.” Heal to full.'}]]];
EVENT.whit={who:'whit',n:'Mr. Whitaker, Room 9',make:X=>{const i=Math.min(X.run.mr,4),c=W[i];X.run.mr++;return{t:c[0],o:c.slice(1).map(q=>({t:q[0],f:()=>q[1](X)}))}}};

/* ---------- the paperwork ---------- */
CAST.note=(r,win,F)=>{const L=[];
 if(r.mr>=5)L.push('A man in Room 9 checked out this morning. He left you a napkin. It says 100. I don’t know what it means, but you can’t frame it on the clock.');
 if(r.bonks>=4)L.push(`${r.bonks} doorframes. Maintenance has asked me to ask you to crouch. Maintenance is crying.`);
 if(r.items.includes('lunch'))L.push('About the lunch. We all know. She knows. Just ask her how her day was.');
 if(r.toots>=2)L.push('We evacuated the third floor. There was no leak. You know what you did.');
 if(r.nums>=4)L.push(`${r.nums} phone numbers on one vest. That’s hospital property. The vest, I mean.`);
 if(r.nurses.size&&!r.nums)L.push('No numbers tonight. Try asking about their day. It’s crazy how well that works.');
 if(!win&&r.rooms<4)L.push('You filled out your own injury report in crayon. It’s the best one we’ve ever gotten.');
 if(!win&&F>=3)L.push('You almost had it. Go home. Eat something. The building will still be a mess tomorrow, I promise.');
 if(r.calm>=12)L.push(`${r.calm} people got a blanket and a sandwich because of you. That’s not in your job description. I’m not adding it, either. I’d have to pay you.`);
 L.push(win?'Good work. I would say take tomorrow off, but I looked at the schedule and laughed.':'Your report says “I let them win.” Please stop writing that.');
 return L[r.mr>=5&&Math.random()<.6?0:Math.random()*L.length|0]};
})();
