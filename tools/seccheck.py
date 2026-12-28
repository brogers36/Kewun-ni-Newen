"""Security check of the repository (Dec 27, 2026). Runs on every push (.github/workflows/security.yml) and by hand: python3 tools/seccheck.py
Fails when: a key file or something that looks like a password or token is in the repository; a page loads a script from another site;
the game stops cleaning the text of a save. Prints file names only, never the secret itself."""
import re,subprocess,sys,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
files=subprocess.run(['git','ls-files','-z'],capture_output=True,text=True).stdout.split('\0')[:-1]
bad=[]
KEYFILE=re.compile(r'\.(jks|keystore|p12|pfx|pem|key)$|(^|/)\.env|secrets?\.(txt|json)$|google-services\.json$',re.I)
SECRET=[('GitHub token',r'gh[pousr]_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{60}'),('Google key',r'(?<![A-Za-z0-9+/])AIza[0-9A-Za-z_-]{35}(?![A-Za-z0-9+/])'),
  ('API key',r'sk-(?:ant-|proj-)[A-Za-z0-9_-]{30}'),('Amazon key',r'(?<![A-Za-z0-9+/])AKIA[0-9A-Z]{16}(?![A-Za-z0-9+/])'),('private key','BEGIN [A-Z ]*PRIVATE '+'KEY'),
  ('signing password',r'(?:ks|key)-pass pass:|(?:store|key)pass(?:word)? *[=:] *["\'][^"\'$]{4,}')]
for f in files:
    if KEYFILE.search(f):bad.append('key file: '+f)
    if f=='tools/seccheck.py' or not os.path.isfile(f):continue
    try:s=open(f,encoding='utf-8').read()
    except UnicodeDecodeError:continue
    for n,r in SECRET:
        if re.search(r,s,re.I if n=='signing password' else 0):bad.append(n+' in '+f)
    if f.endswith('.html'):
        for u in re.findall(r'<script[^>]+src="(https?:[^"]+)"',s):bad.append('script from another site in '+f+': '+u)
if 'fixSave(JSON.parse' not in open('src/state.js',encoding='utf-8').read():bad.append('saves are read without fixSave (src/state.js)')
print('\n'.join(bad) if bad else 'ok: %d files'%len(files));sys.exit(1 if bad else 0)
