# puts tools/jeydark/{head.css, gen output, rules.css} into index.html as <style id="jeydark"> before </head>
import re,subprocess,sys
d='tools/jeydark/'
pal=subprocess.run(['node',d+'gen.js'],capture_output=True,text=True,check=True).stdout
css=open(d+'head.css').read()+pal+open(d+'rules.css').read()
# dark rules are written once with DK; expanded to both the system-dark and the chosen-dark forms
out=[]
for line in css.split('\n'):
  if 'DK' in line:
    out.append(line.replace('DK','html.lc:not([data-theme="light"])'))
    out.append(line.replace('DK','html.lc[data-theme="dark"]'))
  else: out.append(line)
css='\n'.join(out)
s=open('index.html').read()
s=re.sub(r'<style id="jeydark">.*?</style>\n','',s,flags=re.S)
# system-dark lines need the media query: wrap them
sysd=[l for l in css.split('\n') if 'not([data-theme="light"])' in l]
rest=[l for l in css.split('\n') if 'not([data-theme="light"])' not in l]
rest=[l.replace('@PHONE ','') for l in rest]
block='\n'.join(rest)+'\n@media (prefers-color-scheme:dark){\n'+'\n'.join(sysd)+'\n}\n'
i=s.find('</head>')
s=s[:i]+'<style id="jeydark">'+block+'</style>\n'+s[i:]
open('index.html','w').write(s)
print('ok',len(block))
