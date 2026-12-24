#!/usr/bin/env node
// Build an original narrated line catalog from the actual math question bank.
import fs from 'node:fs';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
const source=fs.readFileSync('games/curious-case-club/training/questions.js','utf8');
const {QUESTIONS,buildQuestions}=vm.runInNewContext(source+'\n;({QUESTIONS,buildQuestions})');
const starter=JSON.parse(fs.readFileSync('scripts/curious-case-club/voice-lines.json','utf8'));
const seen=new Set(starter.lines.map(x=>x.character+'|'+x.text));
const output=starter.lines.slice();
const modules=Object.keys(QUESTIONS);
for(const module of modules){
 for(let round=0;round<3;round++){
  for(const q of buildQuestions(module,round)){
   const text=q.stem.trim();
   const key='narrator|'+text;
   if(seen.has(key))continue;
   seen.add(key);
   const hash=createHash('sha256').update(text).digest('hex').slice(0,10);
   output.push({id:'question-'+q.id+'-'+hash,character:'narrator',text});
  }
 }
}
fs.writeFileSync('scripts/curious-case-club/voice-lines.generated.json',JSON.stringify({version:1,lines:output},null,2)+'\n');
console.log('Narration lines prepared:',output.length);
