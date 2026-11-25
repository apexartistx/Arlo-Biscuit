const fs=require('fs'),path=require('path');const Voice=require('./engine/audio/voice');const L=require('./lines');
const out=path.join(__dirname,'out');fs.mkdirSync(out,{recursive:true});
const vo=Voice.speak(L,{out,save:false});
vo.lines.forEach((l,i)=>{const n=vo.lines[i+1];console.log(L[i].id,l.t.toFixed(1),l.end.toFixed(1),'bar',(l.t/3).toFixed(2),'-',(l.end/3).toFixed(2),n&&n.t<l.end+.3?'  <<< OVERLAP':'')});
