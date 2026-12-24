#!/usr/bin/env python3
"""Offline Kokoro-ONNX voice generator. Runs inside a GitHub Actions CPU runner."""
import json
import os
import subprocess
import tempfile
from pathlib import Path
from kokoro_onnx import Kokoro
import soundfile as sf

ROOT=Path(__file__).resolve().parents[2]
MODEL=Path(os.environ.get("KOKORO_MODEL", "/tmp/kokoro-v1.0.onnx"))
VOICES=Path(os.environ.get("KOKORO_VOICES", "/tmp/voices-v1.0.bin"))
CATALOG=ROOT/"scripts/curious-case-club/voice-lines.generated.json"
OUTPUT=ROOT/"games/curious-case-club/voice/generated"
NARRATOR="bf_emma"
PIP="bf_isabella"
data=json.loads(CATALOG.read_text(encoding="utf8"))
tts=Kokoro(str(MODEL),str(VOICES))
clips=[]
for i,line in enumerate(data["lines"],1):
    ident=line["id"]
    char=line["character"]
    text=line["text"]
    if not ident.replace("-","").replace("_","").isalnum() or char not in ("narrator","pip") or not text.strip():
        raise ValueError("Invalid audio item")
    voice=PIP if char=="pip" else NARRATOR
    folder=OUTPUT/char
    folder.mkdir(parents=True,exist_ok=True)
    out=folder/(ident+".mp3")
    samples,sample_rate=tts.create(text,voice=voice,speed=0.97,lang="en-gb")
    with tempfile.TemporaryDirectory() as tmp:
        wav=Path(tmp)/"line.wav"
        sf.write(wav,samples,sample_rate)
        subprocess.run(["ffmpeg","-nostdin","-y","-loglevel","error","-i",str(wav),"-codec:a","libmp3lame","-qscale:a","5",str(out)],check=True)
    if out.stat().st_size<1000:raise RuntimeError("Empty output "+str(out))
    clips.append({"id":ident,"character":char,"src":char+"/"+ident+".mp3","text":text})
    print(f"{i}/{len(data['lines'])} {char}/{ident}",flush=True)
manifest={"version":1,"model":"Kokoro-82M","locale":"en-GB","aiGenerated":True,"clips":clips}
(OUTPUT/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf8")
print(f"Generated {len(clips)} MP3 files",flush=True)
