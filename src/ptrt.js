/* ---------- Portuguese (Brazil) gloss: runtime (Dec 2) ----------
   PT (filled in by build.py from docs/pt/pt_br.json) maps each Spanish gloss string to Portuguese. tools/ptx.js wraps the
   Spanish strings in __pt(...) at build time. Untranslated strings stay in Spanish, so a partial table still plays.
   In the master build, misses are collected in PTMISS so they can be found and translated. */
const PTMISS=new Set();
function ptOn(){return (S?S.gloss:LANG)==='pt'}
function __pt(s){if(typeof s!=='string'||!ptOn())return s;
  let t=PT[s];if(t!==undefined)return t;
  const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/);if(m&&m[2]&&(t=PT[m[2]])!==undefined)return m[1]+t+m[3];
  if(m&&m[2]&&/[a-záéíóúñ]{3}/i.test(m[2]))PTMISS.add(m[2]);return s}
