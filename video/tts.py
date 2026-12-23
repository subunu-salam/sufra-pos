import json, soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro("kokoro-v1.0.onnx","voices-v1.0.bin")
V={"s_sufra1":("bf_emma","en-gb"),"s_sufra2":("bf_emma","en-gb"),"s_omar1":("am_michael","en-us")}
for key,t in json.load(open("video/lines.json")).items():
    v,l=V.get(key,("af_heart","en-us"))
    a,sr=k.create(t,voice=v,speed=1.04,lang=l)
    sf.write(f"video/vo/{v}_{key}.wav",a,sr)
print("ok")
