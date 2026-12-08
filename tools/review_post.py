"""After review_xlsx.py carries over a review: rows whose line already matches the reviewer's correction are OK,
the player's name kept in a corrected line is fine, and the reviewer's open suggestions become Duda."""
import re,sys
from openpyxl import load_workbook
P='docs/Kewun_revision_mapudungun.xlsx'
DUDA={'Epu kofke nielmi, eluaen!':'Sugerencia de la revisión: «Epu kofke nielmi, kine-l-en!». No la apliqué: ¿kiñelen? ¿qué forma exacta?',
 'Kof kof... Ñami ñi chaiwe mawida mew.':'La revisión pregunta «Llafe?». ¿Qué cambio quiere aquí?',
 'Epu diweñ ka kiñe kofke nieymi! Dewmayu kurantu?':'La revisión sugiere que el kurantu se hace con lafken iyael ka poñü (mariscos y papas), no con diweñ y kofke. Cambia los ingredientes del juego: decide Brandon.',
 'Epu diweñ ka kiñe kofke duamnien.':'La revisión sugiere lafken iyael ka poñü como ingredientes del kurantu. Decide Brandon.'}
k=lambda t:re.sub(r'[^a-zñüäëïöáéíóú]+',' ',str(t or '').lower()).strip()
wb=load_workbook(P)
for ws in wb.worksheets[1:]:
  for r in ws.iter_rows(min_row=5):
    if r[0].value is None:continue
    m,note=str(r[2].value or ''),str(r[7].value or '')
    if m in DUDA:r[5].value='Duda';r[7].value=DUDA[m];continue
    if note.startswith('Tu corrección todavía no está aplicada aquí: '):
      fix=note.split(': ',1)[1]
      if k(fix) and k(fix) in k(m):r[5].value='OK';r[7].value='Corregido con la forma de la revisión.'
    elif 'se mantuvo el nombre del personaje' in note:
      r[5].value='OK';r[7].value='Corregido con la forma de la revisión; [nombre] es el nombre del jugador. '+note.split('revisa. ',1)[-1]
wb.save(P)
