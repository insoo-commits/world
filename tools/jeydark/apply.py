# NOTE: the <style id="jeydark"> block in index.html was edited by hand after this ran (v1.160–v1.186): compare before re-running.
# puts tools/jeydark/{head.css, gen output, rules.css} into index.html as <style id="jeydark"> before </head>
import re,subprocess,sys
d='tools/jeydark/'
pal=subprocess.run(['node',d+'gen.js'],capture_output=True,text=True,check=True).stdout
css=open(d+'head.css').read()+pal+open(d+'rules.css').read()
# dark rules are written once with DK = html.lc[data-theme="dark"]
# (v1.186.0, 2026-12-16: data-theme is always light or dark, 자동 = the device's choice, so no system-dark @media copies any more)
css=css.replace('DK','html.lc[data-theme="dark"]')
s=open('index.html').read()
s=re.sub(r'<style id="jeydark">.*?</style>\n','',s,flags=re.S)
block=css.replace('@PHONE ','')+'\n'
i=s.find('</head>')
s=s[:i]+'<style id="jeydark">'+block+'</style>\n'+s[i:]
open('index.html','w').write(s)
print('ok',len(block))
