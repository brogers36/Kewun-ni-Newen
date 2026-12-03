#!/usr/bin/env python3
"""Count what the website advertises, straight from the built game, so the numbers never go stale.

  python3 tools/sitestats.py      (after python3 build.py; needs playwright + chromium)

Writes www/stats.json (read live by the website) and refreshes the fallback numbers baked into
index.html (data-stat="..."), which visitors see if the fetch fails or JavaScript is off.
Counting rules:
  maps     = entries in MAPS
  beings   = distinct enemy names in ET (a multi-form boss counts once)
  bosses   = distinct names in ET with boss:true
  konew    = distinct riddle objects placed on maps
  chillka  = TABLETS (kuyfi chillka)
  trawun   = lessons in TRAWUN + TRAWUN2
  roots    = verb roots in ROOTS
  songs    = entries in SONGS (region, battle, boss and event music, jingles included)
  heroes   = HEROES"""
import asyncio, json, os, re
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = """()=>{const kon=new Set();for(const k in MAPS){const m=MAPS[k];if(m.konew)for(const q in m.konew)kon.add(m.konew[q])}
 const ets=Object.values(ET);
 return {maps:Object.keys(MAPS).length,beings:new Set(ets.map(e=>e.name)).size,bosses:new Set(ets.filter(e=>e.boss).map(e=>e.name)).size,
  konew:kon.size,chillka:Object.keys(TABLETS).length,trawun:Object.keys(TRAWUN).length+Object.keys(TRAWUN2).length,
  roots:Object.keys(ROOTS).length,songs:Object.keys(SONGS).length,heroes:Object.keys(HEROES).length,regions:5}}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto('file://' + os.path.join(ROOT, 'www', 'index.html')); await pg.wait_for_timeout(1200)
        s = await pg.evaluate(JS); await b.close()
    open(os.path.join(ROOT, 'www', 'stats.json'), 'w').write(json.dumps(s) + '\n')
    p = os.path.join(ROOT, 'index.html'); h = open(p, encoding='utf-8').read()
    for k, v in s.items():
        h = re.sub(r'(data-stat="%s">)\d+' % k, r'\g<1>%d' % v, h)
    open(p, 'w', encoding='utf-8').write(h)
    print(s)
asyncio.run(main())
