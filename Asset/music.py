import numpy as np
import wave

SAMPLE_RATE = 44100

NOTES = {
    "REST": 0.0,
    "D3": 146.83, "G3": 196.00, "B3": 246.94, "C4": 261.63,
    "D4": 293.66, "E4": 329.63, "FS4": 369.99, "G4": 392.00,
    "A4": 440.00, "B4": 493.88, "C5": 523.25, "D5": 587.33,
    "E5": 659.25, "FS5": 739.99, "G5": 783.99,
}

# "We Wish You a Merry Christmas" melody in G major
MELODY = [
    ("D4", 1.0), ("G4", 1.0), ("G4", 0.5), ("A4", 0.5), ("G4", 0.5), ("FS4", 0.5),
    ("E4", 1.0), ("E4", 1.0),
    ("E4", 1.0), ("A4", 1.0), ("A4", 0.5), ("B4", 0.5), ("A4", 0.5), ("G4", 0.5),
    ("FS4", 1.0), ("D4", 1.0),
    ("D4", 1.0), ("B4", 1.0), ("B4", 0.5), ("C5", 0.5), ("B4", 0.5), ("A4", 0.5),
    ("G4", 1.0), ("E4", 1.0),
    ("D4", 1.0), ("A4", 1.0), ("A4", 0.5), ("A4", 0.5), ("B4", 1.0), ("A4", 1.0),
    ("G4", 2.0),
]

BASS = [
    ("G3", 3.0), ("C4", 3.0), ("D3", 3.0), ("G3", 3.0),
    ("G3", 3.0), ("D3", 3.0), ("G3", 3.0), ("D3", 3.0),
    ("G3", 2.0),
]

def soft_lofi_note(freq, duration, timbre="electric_piano"):
    n = int(SAMPLE_RATE * duration)
    if freq <= 0 or n <= 0:
        return np.zeros(max(n, 0), dtype=np.float64)

    t = np.arange(n) / SAMPLE_RATE
    # Subtle wow/flutter tape drift
    drift = 1.0 + 0.0028 * np.sin(2.0 * np.pi * 0.45 * t)
    phase = 2.0 * np.pi * np.cumsum(freq * drift) / SAMPLE_RATE

    if timbre == "electric_piano":
        wave_out = (
            1.00 * np.sin(phase)
            + 0.24 * np.sin(2.0 * phase) * np.exp(-t * 3.5)
            + 0.08 * np.sin(3.0 * phase) * np.exp(-t * 5.0)
        )
        env = (1.0 - np.exp(-t / 0.018)) * np.exp(-t * 2.1)
    else:
        wave_out = 0.88 * np.sin(phase) + 0.14 * np.sin(2.0 * phase)
        env = (1.0 - np.exp(-t / 0.030)) * np.exp(-t * 1.1)

    # Fade-out tail to remove clicks
    rel = min(int(0.055 * SAMPLE_RATE), n // 3)
    if rel > 0:
        env[-rel:] *= np.linspace(1.0, 0.0, rel)

    return wave_out * env

def lowpass_filter(signal, alpha=0.085):
    out = np.empty_like(signal)
    y = 0.0
    for i in range(len(signal)):
        y += alpha * (signal[i] - y)
        out[i] = y
    return out

def render_track(events, tempo_bpm=108, timbre="electric_piano"):
    beat_sec = 60.0 / tempo_bpm
    return np.concatenate([soft_lofi_note(NOTES[n], b * beat_sec, timbre) for n, b in events])

lead = render_track(MELODY, tempo_bpm=108, timbre="electric_piano")
bass = render_track(BASS, tempo_bpm=108, timbre="bass")

length = max(len(lead), len(bass))
mix = 0.55 * np.pad(lead, (0, length - len(lead))) + 0.35 * np.pad(bass, (0, length - len(bass)))

# Double low-pass filter + subtle tape saturation
mix = lowpass_filter(mix, alpha=0.095)
mix = lowpass_filter(mix, alpha=0.14)
mix = np.tanh(mix * 1.15) * 0.78

# Subtle vinyl crackle
rng = np.random.default_rng(2026)
hiss = rng.normal(0.0, 0.0022, length)
crackle = np.zeros(length)
pop_idx = rng.choice(length, size=24, replace=False)
crackle[pop_idx] = rng.uniform(-0.025, 0.025, size=24)
mix = mix + hiss + lowpass_filter(crackle, alpha=0.35)

# Normalize to -3 dB peak so it never distorts
peak = np.max(np.abs(mix))
if peak > 0:
    mix = mix * (0.70 / peak)

pcm = (mix * 32767.0).astype(np.int16)
with wave.open("we_wish_you_lofi.wav", "wb") as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(SAMPLE_RATE)
    wf.writeframes(pcm.tobytes())

print("Saved we_wish_you_lofi.wav")
