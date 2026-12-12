const fs=require('fs');const {Document,Packer,Paragraph,TextRun,HeadingLevel,AlignmentType,LevelFormat,PageBreak,ImageRun}=require('docx');
const G='1E7B34',F='Arial',R=(t,o={})=>new TextRun({text:t,font:F,color:G,...o});
const P=(...r)=>new Paragraph({spacing:{after:120},children:r.map(x=>typeof x==='string'?R(x):x)});
const H1=t=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[R(t,{bold:true})]});
const BL=(t,b)=>new Paragraph({numbering:{reference:'b',level:0},spacing:{after:60},children:b?[R(b,{bold:true}),R(t)]:[R(t)]});
const Q=t=>new Paragraph({spacing:{after:160},indent:{left:360},border:{left:{style:'single',size:12,color:G,space:8}},children:[R(t,{italics:true})]});
const out=[];
out.push(new Paragraph({heading:HeadingLevel.TITLE,children:[R('Kiñewün · Page 4 «Uno»: Gemini prompts',{bold:true})]}));
out.push(P(R('Dec 12, 2026. Five panels. Internal working document.',{italics:true})));
out.push(H1('How to use this'));
out.push(BL('paste the style block once, then one panel per message, attaching the references named in each prompt. All references are in the Kiñewün art bin.','Method: '));
out.push(BL('from now on the heroes\' look comes from their arrival panels on page 3 and the group panel (page 3, panel 5), not from the older sheets. Llanka: grey tunic, red patterned headband. Ayelen: dark blue küpam, red sash, barefoot. Millaray: black küpam, silver trapelakucha, magenta cape. Kallfürüngi: navy tunic with white geometric border, red headband. Carmen: light-blue küpam and cloak, green trariwe.','Clothes: '));
out.push(BL('the choñchoñ must look like the one on page 2, panel 2 (attach it whenever it appears).','Choñchoñ: '));
out.push(BL('the same night as pages 2 and 3: bonfire orange, moonlight blue.','Light: '));
out.push(BL('balloons and sound effects are added by me; leave the spaces each prompt asks for.','Lettering: '));
out.push(BL('save as p4_1.png … p4_5.png.','When done: '));
out.push(H1('Layout'));
out.push(new Paragraph({alignment:AlignmentType.CENTER,children:[new ImageRun({type:'png',data:fs.readFileSync('p4/page4_layout.png'),transformation:{width:260,height:401}})]}));
out.push(new Paragraph({children:[new PageBreak()]}));
out.push(H1('Style block (paste once at the start of the chat)'));
out.push(Q('I am making a full-colour comic in the same anime style as the attached reference panels: modern TV anime, clean line art, cel shading, rich natural colours, cinematic lighting. Every image is one comic panel. All the characters are Mapuche, from Wallmapu in southern Chile: brown skin, black hair, dark brown eyes. Keep each hero\'s face, hair and traditional clothes exactly as in their reference panel. Show Mapuche culture respectfully and accurately: rukas with thatched roofs, woven textiles, silver jewellery; no generic "Native American" feathers, headdresses, face paint or tipis. The setting is a lafkenche lof on the Pacific coast of southern Chile at night: rukas near a beach, a big bonfire in the middle, the sea, a full moon. No text, letters, speech bubbles or watermarks in any image. I will send one panel at a time; make only that panel.'));
const pan=[
['Panel 1 · The choñchoñ dives at the fire','Wide landscape (about 2:1). Attach: page 2, panel 2 (the choñchoñ against the moon).','Wide shot at night: the choñchoñ (a flying human head whose very large ears flap like wings, dark with a faint sickly green glow, exactly like the attached panel) swoops low over the bonfire, and the fire bursts upward in a shower of sparks and embers. A thin grey mist trails from the choñchoñ and drifts over the people of the lof sitting around the fire. Those it touches cover their mouths with their hands, eyes wide in fear, unable to speak. Eerie, not gory: no blood. Leave the upper left and upper right corners as open sky for sound effects.'],
['Panel 2 · Llanka points his spear','Nearly square, slightly taller than wide. Attach: Llanka\'s arrival panel (page 3, panel 1).','Medium shot, slightly low angle: Llanka steps forward in front of the bonfire, feet planted, and points his wooden spear straight up at the night sky, shouting with determination, mouth open. His face is fully visible. Sparks drift around him; far behind and above, the tiny dark shape of the choñchoñ. Leave the top quarter of the image as open sky for a speech balloon.'],
['Panel 3 · Too high','Nearly square, slightly taller than wide. Attach: page 2, panel 2 (the choñchoñ) and Ayelen\'s arrival panel (page 3, panel 2).','The choñchoñ high in the sky against the full moon, out of reach, grinning mockingly. Halfway up, a small burst of warm golden light (a spoken word, glowing like a spark) fizzles out and falls back, unable to climb that high. In the lower right corner, Ayelen looks up from the ground, fists clenched, frustrated. Leave the lower left area as dark sky or ground for a speech balloon.'],
['Panel 4 · Millaray raises her hand','Nearly square, slightly taller than wide. Attach: Millaray\'s arrival panel (page 3, panel 3).','Medium close-up: Millaray, calm and serene, raises one open hand toward the sky; soft pink light gathers in her palm and lights her face from below. Her magenta cape moves in the night wind, the bonfire glows behind her. Her face is fully visible. Leave the top third of the image as open sky for two speech balloons.'],
['Panel 5 · Pulled down','Nearly square, slightly taller than wide. Attach: Llanka\'s arrival panel and page 2, panel 2 (the choñchoñ).','Action shot: the choñchoñ is dragged down out of the sky as if pulled by an invisible rope, a thin pink line of light tied around it. Llanka leaps toward it with his spear, shouting, a burst of golden light coming from his voice; where the light hits, the choñchoñ starts to crumble into grey ash and smoke. Dynamic diagonal composition. Llanka\'s face is visible. Leave the top quarter as sky for a speech balloon and one side of the image empty for a sound effect.']];
for(const p of pan){out.push(new Paragraph({heading:HeadingLevel.HEADING_2,children:[R(p[0],{bold:true})]}));out.push(P(R('Shape and references: ',{bold:true}),R(p[1])));out.push(Q(p[2]))}
out.push(H1('If something comes out wrong'));
out.push(BL('"Same image, but [one change]." One change at a time.'));
out.push(BL('If clothes drift: "Match the face and clothes exactly to the attached reference panel."'));
out.push(BL('If the mist or the ash looks like gore or horror: "Soft grey mist, magical and eerie, not frightening or bloody."'));
const doc=new Document({styles:{default:{document:{run:{font:F,size:22,color:G}}},paragraphStyles:[
 {id:'Title',name:'Title',basedOn:'Normal',run:{font:F,size:36,bold:true,color:G},paragraph:{spacing:{before:0,after:120},keepNext:true}},
 {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:28,bold:true,color:G},paragraph:{spacing:{before:240,after:100},keepNext:true,outlineLevel:0}},
 {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:24,bold:true,color:G},paragraph:{spacing:{before:200,after:80},keepNext:true,outlineLevel:1}}]},
 numbering:{config:[{reference:'b',levels:[{level:0,format:LevelFormat.BULLET,text:'•',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]}]},
 sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:1440,bottom:1440,left:1440,right:1440}}},children:out}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync('p4/Kiñewün_page4_Gemini_prompts.docx',b));
