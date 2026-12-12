const fs=require('fs');const {Document,Packer,Paragraph,TextRun,HeadingLevel,AlignmentType,LevelFormat,PageBreak}=require('docx');
const G='1E7B34',F='Arial';
const R=(t,o={})=>new TextRun({text:t,font:F,color:G,...o});
const P=(...runs)=>new Paragraph({spacing:{after:120},children:runs.map(r=>typeof r==='string'?R(r):r)});
const H1=t=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[R(t,{bold:true})]});
const H2=t=>new Paragraph({heading:HeadingLevel.HEADING_2,children:[R(t,{bold:true})]});
const BL=(t,b)=>new Paragraph({numbering:{reference:'b',level:0},spacing:{after:60},children:b?[R(b,{bold:true}),R(t)]:[R(t)]});
// a panel: description, then speech lines [who, mapudungun or '', spanish, note]
const out=[];
function panel(n,size,desc,lines){out.push(new Paragraph({spacing:{before:160,after:60},keepNext:true,children:[R('Panel '+n+' ',{bold:true}),R('('+size+')',{italics:true})]}));
  out.push(new Paragraph({spacing:{after:80},indent:{left:360},children:[R(desc)]}));
  for(const [who,mp,es,note] of (lines||[])){
    const ch=[R(who+': ',{bold:true})];
    if(mp){ch.push(R(mp,{bold:true,italics:true}));ch.push(R('  /  '+es))}else ch.push(R(es));
    if(note)ch.push(R('   ['+note+']',{size:18}));
    out.push(new Paragraph({spacing:{after:40},indent:{left:720},children:ch}))}}
function page(n,title){out.push(new Paragraph({children:[new PageBreak()]}));out.push(H1('Página '+n+': '+title))}
const J='del juego';

// ---------- front matter ----------
out.push(new Paragraph({heading:HeadingLevel.TITLE,children:[R('Kewün Newen · Kiñewün',{bold:true})]}));
out.push(P(R('Comic script, second draft (Dec 11, 2026). 9 pages. Internal working document.',{italics:true})));
out.push(H1('The idea'));
out.push(P('Who they are: five wariache, Mapuche who grew up in the city, who understand a few words from their elders but hardly speak the language, and who each decide, on their own, to go back to the south to learn it. Page 1 shows that before the adventure starts, and the last page comes back to it by the fire: why each one came.'));
out.push(P('A side story that is not in the game: the five heroes, who never meet in the game, fight together for one night. A swarm of choñchoñ comes down on a lafkenche lof and steals people\'s voices. Alone, none of the heroes can drive them off; together, and once they get the grammar right, they can.'));
out.push(P('What it teaches is the same thing the game teaches, so whoever reads the comic and then plays will recognize it: the endings for one, two or many (-nge, -mu, -mün), and the rule the game already sets for choñchoñ: they fly high, so first you tell them nagtu- ("come down") and only then amutu- ("go away"). Each page goes up one step: one choñchoñ, then two, then a swarm.'));
out.push(P('No spoilers: no boss, no Ngoyman mapu, and Carmen\'s name is not revealed (she is Carmen all the way through). No sacred beings.'));
out.push(H1('Style'));
out.push(P('The anime style of the music videos works for the comic, and is probably the best choice: the four heroes\' character sheets from those videos already exist, so Gemini has references to keep the faces and clothes the same from panel to panel, which is the hardest part of making a comic with AI. It also ties the comic to the promos people have already seen.'));
out.push(BL('Full colour, not black-and-white manga: the music video sheets are in colour and the night scenes depend on the glow of the fire and the light of the words.','Colour: '));
out.push(BL('one image per panel in Gemini, with the hero sheets attached as references. The speech bubbles go in afterwards (I letter them), so the images carry no text.','Method: '));
out.push(BL('Carmen has no anime sheet yet. Her Gemini prompt is at the end of this document; make that first.','Missing: '));
out.push(BL('reading order left to right, like a western comic (it is in Spanish), 4 to 6 panels per page, one splash page (page 8).','Format: '));
out.push(H1('Language in the bubbles'));
out.push(P('Spoken commands to the wekufü and greetings: in Mapudungun, with the Spanish underneath, like in the music videos. Talk between the heroes: in Spanish (they are wariache, still learning the language, like the player). Every Mapudungun line in this script is already in the game (marked [del juego]); this draft adds no new Mapudungun. Grafemario Unificado.'));
out.push(H1('Characters'));
for(const [n,d] of [['Llanka','spear (waiki), blue tunic with woven band, blue-and-red trarilonko. Quick to act, a bit cocky.'],
 ['Millaray','magenta küpam and cape. Remembers what the elders said; the one who knows the rule about the choñchoñ.'],
 ['Ayelen','black küpam, red trarilonko, orange trariwe. Fighter; her first reflex is to punch.'],
 ['Kallfürüngi','stocky, charcoal-gray tunic with silver pattern, gray trarilonko. Strong and calm, a bit slow to speak.'],
 ['Carmen','light-blue küpam, cloak, green trariwe, silver trarilonko and trapelakucha. Born in Santiago, quieter; carries a little notebook with words her kuku taught her. She is the one who counts.'],
 ['Challwafe','the lof\'s fisherman (an NPC from the game).'],['Pichiche','the lof\'s child (an NPC from the game).']])out.push(BL(' '+d,n+':'));

// ---------- pages ----------
page(1,'Waria');
panel(1,'wide, top of the page','Santiago at dusk seen from a hill: grey blocks, a highway, the cordillera behind. No title yet.',[['(narración)','','En la waria, la ciudad, viven miles de mapuche. Muchos crecieron oyendo la lengua de sus abuelos... sin aprender a hablarla.']]);
panel(2,'small','A packed metro car. Llanka with headphones; across from him an old man answers the phone in Mapudungun, quietly, almost hiding. Llanka understands a word or two, and looks away.',[['(narración)','','Llanka entendía algunas palabras. No sabía contestar ninguna.'],['Anciano (al teléfono)','Kümelen, eymi kay?','Estoy bien, ¿y tú?',J]]);
panel(3,'small','A school classroom. A teacher reads the attendance list and stumbles over a surname. Some classmates laugh. Ayelen, at the back, grips her pencil.',[['(narración)','','A Ayelen le enseñaron a no decir su apellido muy fuerte.']]);
panel(4,'small','A small kitchen with a wood stove. Millaray\'s grandmother (her chuchu) points at things and names them; Millaray repeats, laughing at her own pronunciation.',[['(narración)','','Millaray tenía a su chuchu. Pero su chuchu no iba a estar siempre.'],['Chuchu','Kütral.','Fuego.',J],['Millaray','Kü... ¿kütral?','']]);
panel(5,'small','A fruit stall at the vega. Kallfürüngi carrying crates. His father calls him from the stall in Mapudungun; Kallfürüngi answers in Spanish without thinking.',[['(narración)','','Kallfürüngi siempre contestaba en castellano.'],['Papá','Küpange, fotüm!','¡Ven, hijo!',J],['Kallfürüngi','','¡Ya voy, papá!']]);
panel(6,'small','Night, a small apartment. Carmen at a table with an old notebook, copying words her kuku said on the phone, sounding them out.',[['(narración)','','Carmen anotaba cada palabra de su kuku en un cuaderno, para no perderlas.'],['Carmen (en voz baja)','Chaltu may... chaltu may.','Gracias... gracias.',J]]);
panel(7,'wide, bottom','A bus terminal at night. One long-distance bus heading south; the five, who do not know each other, each at a different window.',[['(narración)','','Cinco wariache que no se conocían. El mismo bus al sur. A aprender la lengua.']]);

page(2,'Wefi choñchoñ!');
panel(1,'wide, top of the page','Night on the lafkenche coast. A lof of rukas by the sea, a big kütral burning in the middle, people around it for a trawün. Full moon behind clouds. Small title over the sky: KEWÜN NEWEN · KIÑEWÜN.',[]);
panel(2,'medium','In the dark above the rukas, a small shape crosses the moon: a flying head with huge ears flapping like wings (the choñchoñ).',[['(sonido)','','Tue... tue...','the choñchoñ\'s cry']]);
panel(3,'medium','The Challwafe, net on his shoulder, points at the sky, shouting. People turn.',[['Challwafe','Wefi choñchoñ!','¡Apareció un choñchoñ!',J]]);
panel(4,'small','Pichiche, the child, hides behind a woman, staring at the sky.',[]);

page(3,'Cinco caminos');
panel(1,'tall, left','Llanka drops from a ruka roof, spear in hand, landing in a crouch.',[['Llanka','','¡Yo me encargo!']]);
panel(2,'small','Ayelen arrives running along the beach, fists already up.',[['Ayelen','','¿Tú? Llegué primero.']]);
panel(3,'small','Millaray walks out of the dark between the trees, cape moving in the wind.',[['Millaray','','Ninguno de los dos.']]);
panel(4,'small','Kallfürüngi, out of breath, carrying a bundle of firewood he forgot to put down.',[['Kallfürüngi','','...¿Qué me perdí?']]);
panel(5,'wide, bottom','Carmen at the edge of the light, a bit apart, notebook in hand. The four look at her, then at each other, surprised: all of them city kids.',[['Carmen','Mari mari, lamngen.','Hola, hermanos.',J],['Ayelen','','¿Y tú quién eres?'],['Carmen','','Carmen. De Santiago.'],['Llanka','','¿De Santiago? Yo también.'],['Kallfürüngi','','...Yo también.']]);

page(4,'Uno');
panel(1,'wide','The choñchoñ dives at the kütral and sends sparks flying. People cover their mouths: a grey mist comes out of the choñchoñ and the people around it can no longer speak.',[['(sonido)','','¡TUE TUE!']]);
panel(2,'medium','Llanka steps forward and points his spear at the sky.',[['Llanka','Amutunge!','¡Vete!',J]]);
panel(3,'medium','The choñchoñ just rises higher, out of reach, laughing. The word bursts below it like a spark that cannot get up there.',[['Ayelen','','¡No le llega!']]);
panel(4,'small','Millaray, calm, raises her hand. Light gathers in her palm.',[['Millaray','','Vuelan alto. Mi chuchu decía: primero se les dice que bajen.'],['Millaray','Nagtunge!','¡Baja!',J]]);
panel(5,'small','The choñchoñ drops as if pulled by a rope; Llanka, now in range:',[['Llanka','Amutunge!','¡Vete!',J],['(sonido)','','¡FFSSH!','it dissolves like ash']]);

page(5,'Dos');
panel(1,'wide','Two more choñchoñ come out of the clouds, circling each other.',[['Kallfürüngi','','Ahora yo.']]);
panel(2,'medium','Kallfürüngi plants his feet and shouts at the sky. Nothing happens. The two choñchoñ keep circling.',[['Kallfürüngi','Nagtunge!','¡Baja!',J]]);
panel(3,'small','Kallfürüngi, confused, scratches his head.',[['Kallfürüngi','','¿Por qué no bajan?']]);
panel(4,'medium','Carmen, looking at her notebook, then at the sky. Close-up on the page of the notebook: "-nge a uno · -mu a dos · -mün a tres o más".',[['Carmen','','Son dos. A dos se les dice -mu.']]);
panel(5,'wide','Kallfürüngi and Ayelen side by side, shouting up; the two choñchoñ drop, and then:',[['Kallfürüngi y Ayelen','Nagtumu!','¡Bajen (ustedes dos)!',J],['Kallfürüngi y Ayelen','Amutumu!','¡Váyanse (ustedes dos)!',J]]);

page(6,'Todos');
panel(1,'splash-width','The clouds part and the sky is full of choñchoñ, dozens, a swarm blocking the moon. The grey mist falls over the whole lof.',[['(sonido)','','¡TUE TUE TUE TUE TUE!']]);
panel(2,'medium','The lof goes silent: people open their mouths and no sound comes out. Pichiche crying without a voice.',[]);
panel(3,'medium','Chaos: each hero shouting at a different choñchoñ, bubbles crossing each other. Nothing works.',[['Llanka','Nagtunge!','',J],['Ayelen','Nagtunge!','',J],['Kallfürüngi','Nagtumu!','',J]]);
panel(4,'small','Ayelen, frustrated, punches at a choñchoñ that dives past her. Her fist goes straight through the mist.',[['Ayelen','','¡No sirve pegarles!']]);
panel(5,'small','Millaray, kneeling, out of breath.',[['Millaray','','Son demasiados...']]);

page(7,'Kiñewün');
panel(1,'medium','Carmen climbs onto a log by the kütral so they can all see her. The notebook open.',[['Carmen','','¡Escúchenme! No es uno. No son dos. Son muchos.']]);
panel(2,'medium','Close-up of the notebook: "-mün: a tres o más".',[['Carmen','','A muchos se les dice -mün. Y no basta con que lo diga uno.']]);
panel(3,'medium','The other four look at each other. Ayelen half-smiles.',[['Ayelen','','¿Todos juntos?'],['Carmen','','Todos juntos. Primero que bajen. Después, que se vayan.']]);
panel(4,'wide','The five in a line in front of the fire, shoulder to shoulder, facing the swarm. Each one\'s light starting to glow: Millaray\'s pink, Llanka\'s spear, Ayelen\'s fists, Kallfürüngi\'s feet on the ground, Carmen\'s silver.',[['Llanka','','Kiñewün, entonces.']]);
panel(5,'small','Pichiche, voiceless, holding the Challwafe\'s hand, watching them.',[]);

page(8,'Nagtumün! Amutumün!');
panel(1,'top half of the page','The five shout up at the same time. One single bubble out of five mouths. The light of the word rises like a wave and pulls the whole swarm down onto the sand.',[['Los cinco','NAGTUMÜN!','¡Bajen (todos)!',J]]);
panel(2,'bottom half of the page (splash)','The swarm on the ground, dazed. The five step forward together; the second wave of light, bigger, the colour of dawn, blows them away like ash over the sea.',[['Los cinco','AMUTUMÜN!','¡Váyanse (todos)!',J]]);

page(9,'Ayer, hoy, mañana');
panel(1,'wide','Dawn over the sea. The grey mist lifts; the people of the lof talk and laugh again.',[]);
panel(2,'medium','Pichiche runs to the five heroes.',[['Pichiche','Chaltu may!','¡Gracias!',J]]);
panel(3,'medium','The Challwafe raises his hand from the fire.',[['Challwafe','Kümey!','¡Bien!',J]]);
panel(4,'medium','The five sitting by the kütral, tired, sharing mate. Kallfürüngi finally puts down the firewood.',[['Kallfürüngi','','Mi papá me habla en mapudungun y yo le contesto en castellano. Quiero contestarle bien, aunque sea una vez.'],['Ayelen','','A mí me daba vergüenza mi apellido. Ya no.']]);
panel(5,'medium','Millaray and Llanka; Carmen with the notebook closed on her knees.',[['Millaray','','Yo quiero hablar con mi chuchu mientras pueda.'],['Llanka','','Yo quiero entender lo que dicen en el metro.'],['Carmen','','Mi kuku dice que mientras alguien la hable, la lengua no se pierde.'],['Carmen','Newentuleaimi!','¡Ánimo!',J]]);
panel(6,'wide, bottom','The five from behind, looking at the sunrise over the sea. The Kewün Newen logo.',[['(texto final)','','Kewün Newen · un RPG para aprender mapudungun. Gratis. (enlace)']]);

// ---------- back matter ----------
out.push(new Paragraph({children:[new PageBreak()]}));
out.push(H1('Mapudungun in this script'));
out.push(P('All of it comes from the game, where it has already been checked: Wefi choñchoñ!, Mari mari lamngen, Amutunge / Amutumu / Amutumün, Nagtunge / Nagtumu / Nagtumün, Kiñewün, Chaltu may, Kümey, Newentuleaimi. The choñchoñ rule (nagtu- first, then amutu-) is the Challwafe\'s explanation in the game.'));
out.push(P(R('To check: ',{bold:true}),R('whether "Kiñewün" works on its own as a word the heroes say ("all as one"); in the game it appears inside "Kiñewün ülkantuiñ". Whether you want Spanish only under the Mapudungun, or Spanish and English (for an English edition I would make a second lettering).')));
out.push(H1('Gemini prompt: Carmen\'s anime character sheet'));
out.push(P('Attach Carmen\'s sprite sheet (the one you made with Gemini) and one of the four existing anime hero sheets as a style reference.'));
out.push(P(R('Redraw this video game character in the same anime style as the attached character sheet (modern TV anime, clean line art, cel shading, rich natural colours), so she looks like part of the same production. She is Carmen, a young Mapuche woman from Wallmapu in southern Chile, born in the city: brown skin, long straight black hair, dark brown eyes, calm and a little shy. Outfit exactly as in the sprite: a light-blue küpam (wrapped dress) with a light-blue cloak over the shoulders, a green woven trariwe sash at the waist, a silver trarilonko band on her forehead and a silver trapelakucha pendant on her chest. Keep the sprite\'s colours and proportions; add realistic fabric texture and silver shine, but do not add or change design elements. Respectfully and accurately Mapuche: no generic "Native American" feathers, headdresses, face paint or tipis. Make a character design sheet: full body front view, 3/4 view and back view, plus a face close-up with three expressions (calm, determined, shouting). Plain light grey background. No text, labels or watermarks.',{italics:true})));
out.push(H1('Next steps'));
out.push(BL('You: read the script, mark changes, check the Mapudungun.'));
out.push(BL('You: make Carmen\'s sheet with the prompt above.'));
out.push(BL('Me: write the Gemini prompt for each panel (about 48), with which sheets to attach to each.'));
out.push(BL('Me: letter the bubbles and put the pages together as a PDF for print and as images for social media.'));

const doc=new Document({styles:{default:{document:{run:{font:F,size:22,color:G}}},paragraphStyles:[
 {id:'Title',name:'Title',basedOn:'Normal',run:{font:F,size:40,bold:true,color:G},paragraph:{spacing:{before:0,after:120},keepNext:true}},
 {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:30,bold:true,color:G},paragraph:{spacing:{before:280,after:120},keepNext:true,outlineLevel:0}},
 {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:26,bold:true,color:G},paragraph:{spacing:{before:200,after:100},keepNext:true,outlineLevel:1}}]},
 numbering:{config:[{reference:'b',levels:[{level:0,format:LevelFormat.BULLET,text:'•',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]}]},
 sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:1440,bottom:1440,left:1440,right:1440}}},children:out}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync('Kewun_Newen_comic_Kinewun_script.docx',b));
