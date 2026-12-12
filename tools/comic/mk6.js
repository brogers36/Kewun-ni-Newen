const fs=require('fs');const {Document,Packer,Paragraph,TextRun,HeadingLevel,AlignmentType,LevelFormat,PageBreak,ImageRun}=require('docx');
const G='1E7B34',F='Arial',R=(t,o={})=>new TextRun({text:t,font:F,color:G,...o});
const P=(...r)=>new Paragraph({spacing:{after:120},children:r.map(x=>typeof x==='string'?R(x):x)});
const H1=t=>new Paragraph({heading:HeadingLevel.HEADING_1,children:[R(t,{bold:true})]});
const BL=(t,b)=>new Paragraph({numbering:{reference:'b',level:0},spacing:{after:60},children:b?[R(b,{bold:true}),R(t)]:[R(t)]});
const Q=t=>new Paragraph({spacing:{after:160},indent:{left:360},border:{left:{style:'single',size:12,color:G,space:8}},children:[R(t,{italics:true})]});
const out=[];
out.push(new Paragraph({heading:HeadingLevel.TITLE,children:[R('Kiñewün · Page 6 «Todos»: Gemini prompts',{bold:true})]}));
out.push(P(R('Dec 12, 2026. Five panels. Internal working document.',{italics:true})));
out.push(H1('How to use this'));
out.push(BL('paste the style block once, then one panel per message, attaching the references named in each prompt. All references are in the Kiñewün art bin.','Method: '));
out.push(BL('from now on the heroes\' look comes from their arrival panels on page 3 and the group panel (page 3, panel 5), not from the older sheets. Llanka: grey tunic, red patterned headband. Ayelen: dark blue küpam, red sash, barefoot. Millaray: black küpam, silver trapelakucha, magenta cape. Kallfürüngi: navy tunic with white geometric border, red headband. Carmen: light-blue küpam and cloak, green trariwe.','Clothes: '));
out.push(BL('the choñchoñ fly with their own huge ears as wings, never bat wings. Attach the choñchoñ reference (page 4, panel 3) every time.','Choñchoñ: '));
out.push(BL('the same night as pages 2 and 3: bonfire orange, moonlight blue.','Light: '));
out.push(BL('balloons and sound effects are added by me; leave the spaces each prompt asks for.','Lettering: '));
out.push(BL('save as p6_1.png … p6_5.png.','When done: '));
out.push(H1('Layout'));
out.push(new Paragraph({alignment:AlignmentType.CENTER,children:[new ImageRun({type:'png',data:fs.readFileSync('p6/page6_layout.png'),transformation:{width:260,height:401}})]}));
out.push(new Paragraph({children:[new PageBreak()]}));
out.push(H1('Style block (paste once at the start of the chat)'));
out.push(Q('I am making a full-colour comic in the same anime style as the attached reference panels: modern TV anime, clean line art, cel shading, rich natural colours, cinematic lighting. Every image is one comic panel. All the characters are Mapuche, from Wallmapu in southern Chile: brown skin, black hair, dark brown eyes. Keep each hero\'s face, hair and traditional clothes exactly as in their reference panel. Show Mapuche culture respectfully and accurately: rukas with thatched roofs, woven textiles, silver jewellery; no generic "Native American" feathers, headdresses, face paint or tipis. The setting is a lafkenche lof on the Pacific coast of southern Chile at night: rukas near a beach, a big bonfire in the middle, the sea, a full moon. No text, letters, speech bubbles or watermarks in any image. I will send one panel at a time; make only that panel.'));
const pan=[
['Panel 1 · The swarm','Wide landscape (about 16:9). Attach: the choñchoñ reference (page 4, panel 3).','Big, dramatic wide shot at night: the clouds part and the whole sky over the lof is full of choñchoñ, dozens of them, a swarm that covers the full moon. Every one looks exactly like the attached reference: a flying human head whose own huge ears are its wings, NO bat wings, dark with a faint green glow. A thick green-grey mist pours down from the swarm over the rukas and the bonfire. Below, the people of the lof look up, tiny and frightened. Eerie, not gory. Leave the upper left corner as open sky for a sound effect.'],
['Panel 2 · Silence','Landscape (about 5:4). Attach: page 2, panel 4 (the child Pichiche) for the child\'s look.','Medium shot by the bonfire, wrapped in green-grey mist: the people of the lof try to speak and no sound comes out. In front, the same small child from the attached panel (Pichiche, about six, short black hair, woollen sweater) is crying, mouth wide open but silent, tears on his cheeks; an elder woman behind him holds her throat, a man covers his mouth. Sad and eerie, not frightening. No speech balloons needed; fill the frame.'],
['Panel 3 · Chaos','Landscape (about 5:4). Attach: the arrival panels of Llanka, Ayelen and Kallfürüngi (page 3, panels 1, 2 and 4) and the choñchoñ reference.','Chaotic action shot in the mist: Llanka, Ayelen and Kallfürüngi each shout up at a DIFFERENT choñchoñ, facing different directions, golden beams of light from their voices crossing each other and missing. Dozens of choñchoñ (ears as wings, no bat wings) swirl above. All three faces visible. Leave the top third of the image as open sky with choñchoñ but no faces of the heroes there, for three speech balloons.'],
['Panel 4 · Ayelen\'s punch','Square (1:1). Attach: Ayelen\'s arrival panel and the choñchoñ reference.','Ayelen, frustrated and angry, throws a hard punch at a choñchoñ diving past her; her fist goes straight through it as if it were smoke, the choñchoñ dissolving into green mist around her arm and re-forming behind her. Dynamic, her face fully visible. Leave the top quarter as open sky for a speech balloon.'],
['Panel 5 · Too many','Square (1:1). Attach: Millaray\'s arrival panel (page 3, panel 3).','Millaray on one knee on the ground, out of breath, one hand on the ground, sweat on her brow, the pink light in her other hand flickering out. Above and behind her, the mist and the dark shapes of many choñchoñ. Her face fully visible, tired, worried. Leave the top quarter as open sky for a speech balloon.']];
for(const p of pan){out.push(new Paragraph({heading:HeadingLevel.HEADING_2,children:[R(p[0],{bold:true})]}));out.push(P(R('Shape and references: ',{bold:true}),R(p[1])));out.push(Q(p[2]))}
out.push(H1('If something comes out wrong'));
out.push(BL('"Same image, but [one change]." One change at a time.'));
out.push(BL('If clothes drift: "Match the face and clothes exactly to the attached reference panel."'));
out.push(BL('If bat wings appear: "No bat wings: the ears are the wings, exactly like the attached reference."'));
const doc=new Document({styles:{default:{document:{run:{font:F,size:22,color:G}}},paragraphStyles:[
 {id:'Title',name:'Title',basedOn:'Normal',run:{font:F,size:36,bold:true,color:G},paragraph:{spacing:{before:0,after:120},keepNext:true}},
 {id:'Heading1',name:'Heading 1',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:28,bold:true,color:G},paragraph:{spacing:{before:240,after:100},keepNext:true,outlineLevel:0}},
 {id:'Heading2',name:'Heading 2',basedOn:'Normal',next:'Normal',quickFormat:true,run:{font:F,size:24,bold:true,color:G},paragraph:{spacing:{before:200,after:80},keepNext:true,outlineLevel:1}}]},
 numbering:{config:[{reference:'b',levels:[{level:0,format:LevelFormat.BULLET,text:'•',alignment:AlignmentType.LEFT,style:{paragraph:{indent:{left:720,hanging:360}}}}]}]},
 sections:[{properties:{page:{size:{width:12240,height:15840},margin:{top:1440,bottom:1440,left:1440,right:1440}}},children:out}]});
Packer.toBuffer(doc).then(b=>fs.writeFileSync('p6/Kiñewün_page6_Gemini_prompts.docx',b));
