import gc, json, os, random, subprocess, sys, time, torch
import numpy as np
from PIL import Image
from diffusers import StableDiffusionXLPipeline, DPMSolverMultistepScheduler, UNet2DConditionModel, AutoencoderKL
from transformers import pipeline

name = sys.argv[1]
s = json.load(open("video/scenes.json"))[name]
torch.set_num_threads(os.cpu_count())
M = "SG161222/RealVisXL_V4.0_Lightning"
NEG = "cartoon, illustration, 3d render, deformed hands, extra fingers, bad anatomy, text, watermark, logo, blurry face"
F32 = torch.float32
os.makedirs("video/scenes", exist_ok=True)
t0 = time.time()
def log(m): print(m, round(time.time() - t0), "s", flush=True)

# 1. encode the prompt, then free the text encoders
pipe = StableDiffusionXLPipeline.from_pretrained(M, unet=None, vae=None, torch_dtype=F32, add_watermarker=False)
pe, ne, pp, np_ = pipe.encode_prompt(prompt=s["p"], negative_prompt=NEG, do_classifier_free_guidance=True, device="cpu")
sched = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config, use_karras_sigmas=True, algorithm_type="sde-dpmsolver++")
te, te2, tok, tok2 = pipe.text_encoder, pipe.text_encoder_2, pipe.tokenizer, pipe.tokenizer_2
del pipe, te, te2; gc.collect(); log("prompt encoded")

# 2. denoise with only the UNet in memory
unet = UNet2DConditionModel.from_pretrained(M, subfolder="unet", torch_dtype=F32)
vae = AutoencoderKL.from_pretrained(M, subfolder="vae", torch_dtype=F32)
pipe = StableDiffusionXLPipeline(vae=vae, unet=unet, scheduler=sched, text_encoder=None, text_encoder_2=None,
                                 tokenizer=tok, tokenizer_2=tok2, add_watermarker=False)
log("unet loaded")
def step(p, i, t, kw): log(f"step {i}"); return kw
lat = pipe(prompt_embeds=pe, negative_prompt_embeds=ne, pooled_prompt_embeds=pp, negative_pooled_prompt_embeds=np_,
           width=s.get("w", 768), height=s.get("h", 1344), num_inference_steps=7, guidance_scale=1.6, output_type="latent",
           generator=torch.Generator().manual_seed(s["seed"]), callback_on_step_end=step).images
pipe.unet = None; del unet; gc.collect()

# 3. decode
vae.enable_tiling()
with torch.no_grad():
    x = vae.decode(lat / vae.config.scaling_factor, return_dict=False)[0]
im = pipe.image_processor.postprocess(x, output_type="pil")[0]
im.save(f"video/scenes/{name}.jpg", quality=95)
log("image done")
del pipe, vae; gc.collect()
d = np.array(pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Small-hf")(im)["predicted_depth"].squeeze(), dtype=np.float32)
d = (d - d.min()) / (d.max() - d.min() + 1e-6)
Image.fromarray((d * 255).astype(np.uint8)).resize(im.size).save(f"video/scenes/{name}_d.png")

def git(*a): return subprocess.run(["git", *a]).returncode
git("add", "-f", "video/scenes"); git("commit", "-qm", f"Scene {name} [assets]")
for _ in range(10):
    if git("pull", "-q", "--rebase") == 0 and git("push", "-q") == 0: log("pushed"); break
    time.sleep(random.uniform(5, 30))
else:
    sys.exit("push failed")
