"""Regenerate /assets/audio clips (Indonesian neural voice).

Usage: python -m pip install edge-tts && python tools/make-audio.py
Clips are optional: game.js falls back to Web Speech (id-ID) when a clip is missing.
"""
import asyncio
import pathlib

import edge_tts

VOICE = "id-ID-GadisNeural"
OUT = pathlib.Path(__file__).resolve().parent.parent / "assets" / "audio"

CLIPS = {
    "welcome": "Halo! Aku Astro. Ayo kenalan dengan planet!",
    "retry": "Belum tepat. Coba lagi ya.",
    "good1": "Hebat! Kamu pintar sekali.",
    "good2": "Wah, benar! Bintang untukmu.",
    "good3": "Keren! Lanjut lagi ya.",
    "p-matahari": "Matahari",
    "p-merkurius": "Merkurius",
    "p-venus": "Venus",
    "p-bumi": "Bumi",
    "p-mars": "Mars",
    "p-jupiter": "Jupiter",
    "p-saturnus": "Saturnus",
    "p-uranus": "Uranus",
    "p-neptunus": "Neptunus",
    "f-matahari": "Matahari, bintang pusat tata surya.",
    "f-merkurius": "Merkurius, planet paling dekat Matahari.",
    "f-venus": "Venus, terpanas, diselimuti awan tebal.",
    "f-bumi": "Bumi, rumah kita, biru dan basah.",
    "f-mars": "Mars, planet merah berdebu.",
    "f-jupiter": "Jupiter, terbesar, punya bintik raksasa.",
    "f-saturnus": "Saturnus, cincin indah dari bongkahan es.",
    "f-uranus": "Uranus, biru muda, berputar miring.",
    "f-neptunus": "Neptunus, biru tua, angin paling kencang.",
}


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for key, text in CLIPS.items():
        path = OUT / f"{key}.mp3"
        await edge_tts.Communicate(text, VOICE, rate="-5%").save(str(path))
        print(f"{path.name} {path.stat().st_size} bytes")


asyncio.run(main())
