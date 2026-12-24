# Curious Case Club voice production

No Runway account or paid TTS API is required. A GitHub Actions runner can generate the full British English voice pack using **Kokoro-ONNX** with its open model weights.

1. The workflow `.github/workflows/curious-case-club-voices.yml` runs on relevant changes to the feature branch, or manually through GitHub Actions.
2. The Node exporter reads the actual math question bank, collects distinct question wording across three rotation rounds, and adds scripted bakery dialogue.
3. Python uses Kokoro's `bf_emma` (narrator) and `bf_isabella` (Pip), creates local MP3 files, and produces a manifest.
4. Generated MP3 assets are committed to this feature branch so they can be reviewed in PR #26 and published to GitHub Pages only upon merging.
5. Narration is opt-in. Training offers British recorded narration and an explicitly labelled Australian *device voice*. The bakery uses the recorded Pip character.

No user speech is collected or uploaded. Both voice samples are synthetic, not replicas of existing individuals. We label the audio as AI-generated. The user should listen on an iPad before considering voice quality approved.

The audio is generated as static assets at build time, not by the iPad, so no per-play inference or API charge applies. GitHub Actions compute/minutes may still count toward normal account allowances. If no audio files exist or a voice fails to load, the user can continue playing silently.

To regenerate locally, install Python 3.11, `pip install kokoro-onnx soundfile`, `ffmpeg`, and download model files from the Kokoro-ONNX v1.1 release. Run:
```bash
node scripts/curious-case-club/export-voice-lines.mjs
KOKORO_MODEL=/path/to/kokoro-v1.0.onnx KOKORO_VOICES=/path/to/voices-v1.0.bin python scripts/curious-case-club/generate-kokoro.py
```
