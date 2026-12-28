"""Content Security Policy for every public page (Dec 27, 2026).
The browser then runs only the scripts that were in the page when it was built (each one named by its hash) and this site's own .js files:
code that slips in some other way (a save, a link, a text) does not run, and the page cannot send data to other sites.
  python3 tools/csp.py          writes the policy into the pages (build.py runs it too)
  python3 tools/csp.py --check  fails if a page's policy is missing or out of date
Edit a script inside index.html or manual/index.html -> run it again, or that script stops working."""
import re,sys,os,base64,hashlib
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
PAGES=['www/index.html','index.html','manual/index.html','acerca/index.html','404.html']
GC='https://brogers36.goatcounter.com'
def policy(s):
    hs=[]
    for m in re.finditer(r'<script([^>]*)>(.*?)</script>',s,re.S):
        if 'src=' in m.group(1) or 'ld+json' in m.group(1):continue
        h="'sha256-"+base64.b64encode(hashlib.sha256(m.group(2).encode()).digest()).decode()+"'"
        if h not in hs:hs.append(h)
    return '; '.join(["default-src 'none'","script-src 'self' "+' '.join(hs),"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com","img-src 'self' data: blob: "+GC,"media-src 'self' data: blob:","connect-src 'self' data: blob:",
        "manifest-src 'self'","worker-src 'self'","base-uri 'none'","form-action 'none'"])
OLD=re.compile(r'<meta http-equiv="Content-Security-Policy" content="[^"]*">\n?')
def stamp(s):
    s=OLD.sub('',s,1);k=re.search(r'<meta charset="utf-8">\n',s).end()
    return s[:k]+'<meta http-equiv="Content-Security-Policy" content="'+policy(s)+'">\n'+s[k:]
if __name__=='__main__':
    bad=0
    for p in PAGES:
        f=os.path.join(ROOT,p);s=open(f,encoding='utf-8',newline='').read();n=stamp(s)
        if '--check' in sys.argv:
            if n!=s:bad=1;print('out of date:',p,'(run python3 tools/csp.py)')
        elif n!=s:open(f,'w',encoding='utf-8',newline='').write(n);print('policy written:',p)
    sys.exit(bad)
