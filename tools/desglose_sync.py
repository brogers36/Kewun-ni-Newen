"""Apply Brandon's reviews from the review page (artifact "Kewün Newen · Revisión del desglose")
to docs/Kewun_desglose.xlsx, then run `python3 tools/desglose.py export`.

Input: a JSON file {"<n>": {"w": word, "s": seg, "g": "root · suf · suf", "ok": "si"|"no"|"", "note": ...}}
Column M (Resuelto) marks a No that has been dealt with, so the nightly resend does not undo it.
A plain No (no note, no edits) marks the word "oculto" (left out of the game). A No with a note or edits
is a correction: the script lists it, and the sync applies it and then approves the word.
read from the artifact database (collection "rev"). Rows are matched by the word (w).
English suffix glosses are refilled from the Spanish ones using the labels already in the workbook;
any Spanish label with no known English is listed so it can be translated by hand.
"""
import json, os, sys
from openpyxl import load_workbook

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
XL = os.path.join(ROOT, 'docs', 'Kewun_desglose.xlsx')

def main(path):
    rev = json.load(open(path, encoding='utf-8'))
    wb = load_workbook(XL); ws = wb.active
    rows = {str(ws.cell(r, 1).value or '').strip(): r for r in range(3, ws.max_row + 1) if ws.cell(r, 1).value}
    es2en = {}
    for r in range(3, ws.max_row + 1):
        es = [x.strip() for x in str(ws.cell(r, 5).value or '').split('·') if x.strip()]
        en = [x.strip() for x in str(ws.cell(r, 6).value or '').split('·') if x.strip()]
        if es and len(es) == len(en):
            for a, b in zip(es, en): es2en.setdefault(a, b)
    changed = si = no = 0; fixes = []; unknown = set(); mism = []
    for n, d in rev.items():
        w = str(d.get('w') or '').strip(); r = rows.get(w)
        if not r: print('not in workbook:', n, w); continue
        ok = {'si': 'sí', 'no': 'no'}.get(d.get('ok') or '', None)
        if ok == 'no' and ws.cell(r, 13).value:
            continue        # this No was already handled (column M, Resuelto); the hub resends old answers every night
        if ok == 'no' and not (d.get('note') or '').strip() and not d.get('s') and not d.get('g'):
            ok = 'oculto'   # plain No: not a game word, hide it from the breakdown
        elif ok == 'no':
            fixes.append(f"{w}: {d.get('note') or ''} (seg now {d.get('s') or ws.cell(r, 2).value})")
        if d.get('s'): ws.cell(r, 2).value = d['s'].strip()
        if d.get('g'):
            parts = [x.strip() for x in d['g'].split('·')]
            root, sufs = parts[0], [x for x in parts[1:] if x]
            if root != str(ws.cell(r, 3).value or '').strip():
                ws.cell(r, 3).value = root; ws.cell(r, 4).value = None
            if ' · '.join(sufs) != str(ws.cell(r, 5).value or '').strip():
                ws.cell(r, 5).value = ' · '.join(sufs) or None
                en = [es2en.get(x) for x in sufs]
                unknown |= {x for x, e in zip(sufs, en) if not e}
                ws.cell(r, 6).value = ' · '.join(e or x for x, e in zip(sufs, en)) or None
        seg = str(ws.cell(r, 2).value or ''); nsuf = len([x for x in str(ws.cell(r, 5).value or '').split('·') if x.strip()])
        if ok == 'sí' and len([p for p in seg.split('-') if p]) != nsuf + 1: mism.append(w)
        ws.cell(r, 10).value = ok
        if d.get('note'): ws.cell(r, 11).value = d['note']
        changed += 1; si += ok == 'sí'; no += ok == 'no'
    wb.save(XL)
    print(f'applied {changed} reviews: {si} sí, {no} no')
    if unknown: print('Spanish suffix glosses with no English yet (copied as is):', '; '.join(sorted(unknown)))
    if fixes:
        print('NO WITH A CORRECTION (apply each in columns B to F, then set Aprobado to sí):')
        for f in fixes: print('  ' + f)
    if mism: print('approved but parts and glosses differ (will be skipped):', ', '.join(mism))

if __name__ == '__main__':
    main(sys.argv[1])
