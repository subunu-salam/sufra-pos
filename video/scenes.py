import json, os, subprocess, time, torch
import numpy as np
from PIL import Image
from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler
from transformers import pipeline

torch.set_num_threads(os.cpu_count())
MODEL = "SG161222/RealVisXL_V4.0_Lightning"
try:
    pipe = StableDiffusionXLPipeline.from_pretrained(MODEL, variant="fp16", torch_dtype=torch.float32, add_watermarker=False)
except Exception as e:
    print("no fp16 variant", e)
    pipe = StableDiffusionXLPipeline.from_pretrained(MODEL, torch_dtype=torch.float32, add_watermarker=False)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type="sde-dpmsolver++")
pipe.vae.enable_tiling()
depth = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf")
NEG = "cartoon, illustration, 3d render, deformed hands, extra fingers, bad anatomy, text, watermark, logo, blurry face"
os.makedirs("video/scenes", exist_ok=True)

def push(name):
    def git(*a): return subprocess.run(["git", *a]).returncode
    git("add", "-f", "video/scenes")
    git("commit", "-qm", f"Scene {name} [assets]")
    for _ in range(3):
        if git("pull", "-q", "--rebase") == 0 and git("push", "-q") == 0: return
        time.sleep(10)

for name, s in json.load(open("video/scenes.json")).items():
    out = f"video/scenes/{name}.jpg"
    if os.path.exists(out): continue
    t = time.time()
    im = pipe(s["p"], negative_prompt=NEG, width=768, height=1344, num_inference_steps=7, guidance_scale=1.6,
              generator=torch.Generator().manual_seed(s["seed"])).images[0]
    im.save(out, quality=95)
    d = np.array(depth(im)["predicted_depth"].squeeze(), dtype=np.float32)
    d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    Image.fromarray((d * 255).astype(np.uint8)).resize(im.size).save(f"video/scenes/{name}_d.png")
    print(name, round(time.time() - t), "s", flush=True)
    push(name)
