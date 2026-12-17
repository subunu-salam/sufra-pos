import json, soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
for key,t in json.load(open("video/lines.json")).items():
    for v in ("af_heart","bf_emma"):
        a,sr=k.create(t,voice=v,speed=0.98,lang="en-us" if v.startswith("a") else "en-gb")
        sf.write(f"video/vo/{v}_{key}.wav",a,sr)
print("ok")
