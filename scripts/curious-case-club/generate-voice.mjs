#!/usr/bin/env node
/**
 * Batch generates approved narration clips using an OpenAI-compatible speech
 * server (e.g. a local Kokoro server), then writes audio alongside the game.
 * Not run by the browser and never exposes credentials to the child device.
 * Node 20+. Set TTS_URL, TTS_VOICE, and optional TTS_API_KEY.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const repo=path.resolve(here,'../../..');
const input=path.join(here,'voice-lines.json');
const dest=path.join(repo,'games/curious-case-club/voice/generated');
const endpoint=process.env.TTS_URL;
const voice=process.env.TTS_VOICE;
if(!endpoint||!voice){console.error('Set TTS_URL (OpenAI-compatible /v1/audio/speech) and TTS_VOICE.');process.exit(1)}
const manifest=JSON.parse(await fs.readFile(input,'utf8'));
const allowed=/^[a-z0-9][a-z0-9_-]*$/;
const entries=[];
await fs.mkdir(dest,{recursive:true});
for(const item of manifest.lines){
 if(!allowed.test(item.id)||!allowed.test(item.character)||typeof item.text!=='string'||!item.text.trim())throw Error('Invalid narration item');
 const filename=item.character+'/'+item.id+'.mp3';
 const output=path.join(dest,filename);
 await fs.mkdir(path.dirname(output),{recursive:true});
 const body={model:process.env.TTS_MODEL||'kokoro',voice,input:item.text,response_format:'mp3'};
 const headers={'Content-Type':'application/json'};
 if(process.env.TTS_API_KEY)headers.Authorization='Bearer '+process.env.TTS_API_KEY;
 const res=await fetch(endpoint,{method:'POST',headers,body:JSON.stringify(body)});
 if(!res.ok)throw Error('Voice generation failed ('+res.status+') for '+item.id+': '+(await res.text()).slice(0,300));
 const bytes=new Uint8Array(await res.arrayBuffer());
 if(bytes.length<200)throw Error('Empty audio clip: '+item.id);
 await fs.writeFile(output,bytes);
 entries.push({id:item.id,character:item.character,src:'voice/generated/'+filename,text:item.text});
 console.log('Generated '+filename);
}
await fs.writeFile(path.join(dest,'manifest.json'),JSON.stringify({generatedAt:new Date().toISOString(),clips:entries},null,2)+'\n');
console.log('Review clips locally before checking approved audio into GitHub.');
