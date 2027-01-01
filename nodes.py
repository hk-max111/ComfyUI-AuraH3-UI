import json
import os
import re

import numpy as np
import torch
from PIL import Image, ImageDraw, ImageFilter

import comfy.model_management
import comfy.utils
import folder_paths
import node_helpers
from nodes import common_ksampler


# ---------------------------------------------------------------------------
# Shared image / H3 helpers
# ---------------------------------------------------------------------------

_RESAMPLING = getattr(Image, "Resampling", Image)
_LANCZOS = _RESAMPLING.LANCZOS


def tensor_to_pil(img_tensor):
    """Convert a ComfyUI IMAGE tensor [B,H,W,C] to a PIL RGB image."""
    if not torch.is_tensor(img_tensor):
        raise TypeError("Expected a torch.Tensor IMAGE input.")
    if img_tensor.ndim == 3:
        img_tensor = img_tensor.unsqueeze(0)
    if img_tensor.ndim != 4 or img_tensor.shape[0] < 1:
        raise ValueError(f"Expected IMAGE tensor [B,H,W,C], received {tuple(img_tensor.shape)}.")
    arr = np.clip(255.0 * img_tensor[0, :, :, :3].detach().cpu().numpy(), 0, 255).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB")


def pil_to_tensor(pil_img):
    """Convert a PIL image to a ComfyUI IMAGE tensor [1,H,W,C]."""
    arr = np.asarray(pil_img.convert("RGB"), dtype=np.float32) / 255.0
    return torch.from_numpy(arr).unsqueeze(0)


def _parse_state(ui_state_json):
    try:
        state = json.loads(ui_state_json or "{}")
    except (TypeError, json.JSONDecodeError) as exc:
        raise ValueError(f"ui_state_json must be valid JSON: {exc}") from exc
    if not isinstance(state, dict):
        raise ValueError("ui_state_json must decode to a JSON object.")
    return state


def _clean_name(value, default="Aura"):
    value = str(value or default).strip()
    value = re.sub(r"[^A-Za-z0-9 _.-]+", "", value).strip(" .")
    return value or default


def _picture_tag(index):
    # Native MiniMax H3 Image conditioning refers to images as <Picture 1>, etc.
    return f"<Picture {index}>"


def _valid_image(image):
    return image is not None and torch.is_tensor(image) and image.ndim == 4 and image.shape[0] > 0


def _h3_reference_size(width, height, short_edge_min=1024, short_edge_max=1024):
    """Aspect-preserving H3 reference sizing, aligned to the model's 32px canvas grid."""
    short_edge = min(width, height)
    target = min(max(short_edge, short_edge_min), short_edge_max)
    scale = target / short_edge
    return tuple(max(32, round(side * scale / 32) * 32) for side in (width, height))


def _h3_resize_image(image, size):
    """Resize a ComfyUI IMAGE tensor [B,H,W,C] using native H3's Lanczos path."""
    if (int(image.shape[2]), int(image.shape[1])) == tuple(size):
        return image[..., :3]
    samples = image[..., :3].movedim(-1, 1)
    samples = comfy.utils.common_upscale(samples, int(size[0]), int(size[1]), "lanczos", "disabled")
    return samples.movedim(1, -1)


def _h3_encode_conditioning(clip, vae, prompt, reference_images=None):
    """
    Encode a MiniMax H3 prompt using ComfyUI's native image-conditioning contract.

    The order of reference_images must match <Picture 1>, <Picture 2>, ... in prompt.
    Qwen receives 1024px-short-edge copies; H3 VAE references use a 1024-2048px
    short-edge copy and are attached as "minimax_refs".
    """
    vision_images = []
    minimax_refs = []

    for image in reference_images or []:
        if not _valid_image(image):
            continue
        image = image[:1, :, :, :3]
        width, height = int(image.shape[2]), int(image.shape[1])
        vision_size = _h3_reference_size(width, height, 1024, 1024)
        vision_images.append(_h3_resize_image(image, vision_size))

        if vae is not None:
            vae_size = _h3_reference_size(width, height, 1024, 2048)
            vae_image = _h3_resize_image(image, vae_size)
            ref_latent = vae.encode(vae_image)
            minimax_refs.append({
                "kind": "image",
                "latent_h": int(ref_latent.shape[-2]),
                "latent_w": int(ref_latent.shape[-1]),
                "latent": ref_latent,
            })

    tokenized = clip.tokenize(
        prompt,
        images=vision_images,
        picture_label="Picture %d: ",
    )
    positive = clip.encode_from_tokens_scheduled(tokenized)

    if minimax_refs:
        positive = node_helpers.conditioning_set_values(positive, {"minimax_refs": minimax_refs})

    return positive


def _h3_negative_conditioning(clip, negative_prompt):
    tokens = clip.tokenize(negative_prompt)
    return clip.encode_from_tokens_scheduled(tokens)


def _h3_empty_latent(width, height, batch_size=1):
    """
    MiniMax H3 Image uses a 24-channel, 5D image latent with a 16x spatial scale.
    """
    if width % 16 or height % 16:
        raise ValueError(f"H3 width and height must be divisible by 16, got {width}x{height}.")
    samples = torch.zeros(
        [int(batch_size), 24, 1, int(height) // 16, int(width) // 16],
        device=comfy.model_management.intermediate_device(),
    )
    return {"samples": samples}


def _encode_h3_pair(clip, vae, prompt, negative_prompt, reference_images, width, height, batch_size):
    positive = _h3_encode_conditioning(clip, vae, prompt, reference_images)
    negative = _h3_negative_conditioning(clip, negative_prompt)
    latent = _h3_empty_latent(width, height, batch_size)
    return positive, negative, latent


# ---------------------------------------------------------------------------
# AuraAI Face Builder
# ---------------------------------------------------------------------------

class AuraAIFaceBuilder:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "model": ("MODEL",),
                "clip": ("CLIP",),
                "vae": ("VAE",),
                "ui_state_json": ("STRING", {"default": "{}", "multiline": True}),
            },
            "optional": {
                "ref_1": ("IMAGE",),
                "ref_2": ("IMAGE",),
                "ref_3": ("IMAGE",),
                "ref_4": ("IMAGE",),
                "ref_5": ("IMAGE",),
                "edit_source": ("IMAGE",),
                "mark_reference": ("IMAGE",),
            },
        }

    RETURN_TYPES = ("CONDITIONING", "CONDITIONING", "LATENT", "STRING", "STRING")
    RETURN_NAMES = ("positive", "negative", "latent", "final_prompt", "character_name")
    FUNCTION = "build_face_conditioning"
    CATEGORY = "AuraAI/H3"

    def build_face_conditioning(
        self,
        model,
        clip,
        vae,
        ui_state_json,
        ref_1=None,
        ref_2=None,
        ref_3=None,
        ref_4=None,
        ref_5=None,
        edit_source=None,
        mark_reference=None,
    ):
        state = _parse_state(ui_state_json)
        char_name = _clean_name(state.get("character_name", "Aura"))
        gender = str(state.get("gender", "WOMAN")).lower()
        mode = str(state.get("mode", "CREATE")).upper()
        frame = state.get("frame", "3:4")
        takes = max(1, min(4, int(state.get("generations", 4))))
        extra_details = str(state.get("extra_details", "")).strip()
        edit_prompt = str(state.get("edit_prompt", "add a small dark brown beauty mark on the left cheekbone")).strip()
        tags = state.get(
            "ref_tags",
            ["Face & Eyes", "Hairstyle", "Skin Texture", "Brows & Lips", "Vibe & Lighting"],
        )

        aspect_map = {
            "3:4": (896, 1152),
            "1:1": (1024, 1024),
            "9:16": (768, 1344),
        }
        width, height = aspect_map.get(frame, aspect_map["3:4"])
        negative_prompt = (
            "plastic skin, airbrushed, CGI, 3d render, cartoon, heavy makeup, blurry, "
            "distorted eyes, asymmetry errors, watermark"
        )

        if mode == "CREATE":
            available = [ref_1, ref_2, ref_3, ref_4, ref_5]
            reference_images = []
            trait_clauses = []
            for img, tag in zip(available, tags):
                if _valid_image(img):
                    reference_images.append(img)
                    trait_clauses.append(
                        f"taking the {str(tag).lower()} from {_picture_tag(len(reference_images))}"
                    )
            blended = (", " + ", ".join(trait_clauses)) if trait_clauses else ""
            prompt = (
                f"Raw candid studio portrait photograph of a young {gender}{blended}. "
                f"{(extra_details + '. ') if extra_details else ''}"
                "Neutral calm expression, looking directly at the camera, plain light grey seamless "
                "studio backdrop, soft diffused beauty dish lighting, 85mm portrait lens, f/2.8, "
                "visible skin pores, unretouched photorealistic skin."
            )
        elif mode == "EDIT":
            if not _valid_image(edit_source):
                raise ValueError("EDIT mode requires the chosen candidate image connected to edit_source.")
            reference_images = [edit_source]
            mark_clause = ""
            if _valid_image(mark_reference):
                reference_images.append(mark_reference)
                mark_clause = f" Match the mark placement in {_picture_tag(2)}."
            prompt = (
                f"Edit {_picture_tag(1)} to {edit_prompt}.{mark_clause} "
                "Keep exact facial geometry, eyes, nose, lips, hair strands, studio lighting, "
                "and neutral grey background unchanged except for the requested edit."
            )
        else:
            raise ValueError("Face Builder mode must be CREATE or EDIT.")

        positive, negative, latent = _encode_h3_pair(
            clip, vae, prompt, negative_prompt, reference_images, width, height, takes
        )
        return (positive, negative, latent, prompt, char_name)


# ---------------------------------------------------------------------------
# AuraAI Body Builder
# ---------------------------------------------------------------------------

class AuraAIBodyBuilder:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "model": ("MODEL",),
                "clip": ("CLIP",),
                "vae": ("VAE",),
                "ui_state_json": ("STRING", {"default": "{}", "multiline": True}),
            },
            "optional": {
                "face_front": ("IMAGE",),
                "edit_source": ("IMAGE",),
                "edit_reference": ("IMAGE",),
            },
        }

    RETURN_TYPES = ("CONDITIONING", "CONDITIONING", "LATENT", "STRING", "STRING")
    RETURN_NAMES = ("positive", "negative", "latent", "final_prompt", "character_name")
    FUNCTION = "build_body_conditioning"
    CATEGORY = "AuraAI/H3"

    def build_body_conditioning(
        self,
        model,
        clip,
        vae,
        ui_state_json,
        face_front=None,
        edit_source=None,
        edit_reference=None,
    ):
        state = _parse_state(ui_state_json)
        char_name = _clean_name(state.get("character_name", "Aura"))
        gender = str(state.get("gender", "WOMAN")).lower()
        mode = str(state.get("mode", "CREATE")).upper()
        frame = state.get("frame", "9:16")
        takes = max(1, min(4, int(state.get("generations", 1))))
        outfit = str(state.get("outfit", "a simple matching black cotton sports bra and leggings")).strip()
        notes = str(state.get("notes", "")).strip()
        extra_body = str(state.get("extra_body", "")).strip()
        edit_prompt = str(state.get("edit_prompt", "")).strip()
        body_parts = state.get("body_parts", {}) or {}

        width, height = (2176, 3872) if frame == "9:16" else (2560, 3424)
        negative_prompt = (
            "cropped head, cropped feet, plastic skin, airbrushed, CGI, 3d render, "
            "distorted anatomy, extra limbs, watermark"
        )

        if mode == "CREATE":
            reference_images = [face_front] if _valid_image(face_front) else []
            traits = [
                f"{str(k).lower()}: {v}"
                for k, v in body_parts.items()
                if v and str(v).lower() != "auto"
            ]
            traits_text = ", ".join(traits)
            identity_clause = (
                f"the exact {gender} person guided by {_picture_tag(1)}"
                if reference_images
                else f"a {gender} person"
            )
            prompt = (
                f"Full-body head-to-toe studio photograph of {identity_clause}, "
                "standing in a relaxed natural front-facing pose. "
                f"{('Body proportions: ' + traits_text + '. ') if traits_text else ''}"
                f"{(extra_body + '. ') if extra_body else ''}"
                f"Wearing {outfit}. {(notes + '. ') if notes else ''}"
                "Seamless light-grey studio wall and floor in soft even lighting, "
                "unretouched real photo, sharp face, hair and body edges, natural matte skin texture."
            )
        elif mode == "EDIT":
            if not _valid_image(edit_source):
                raise ValueError("EDIT mode requires an image connected to edit_source.")
            reference_images = [edit_source]
            reference_clause = ""
            if _valid_image(edit_reference):
                reference_images.append(edit_reference)
                reference_clause = f" Use {_picture_tag(2)} as a visual reference for the requested change."
            prompt = (
                f"Edit {_picture_tag(1)}: {edit_prompt}.{reference_clause} "
                "Keep face, identity, hair, skin tone, pose, framing, clothing, background, and "
                "lighting unchanged unless explicitly specified."
            )
        else:
            raise ValueError("Body Builder mode must be CREATE or EDIT.")

        positive, negative, latent = _encode_h3_pair(
            clip, vae, prompt, negative_prompt, reference_images, width, height, takes
        )
        return (positive, negative, latent, prompt, char_name)


# ---------------------------------------------------------------------------
# AuraAI Content Generator
# --------------------------------------------------------------------------------------

class AuraAIContentGenerator:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "model": ("MODEL",),
                "clip": ("CLIP",),
                "vae": ("VAE",),
                "ui_state_json": ("STRING", {"default": "{}", "multiline": True}),
            },
            "optional": {
                "face_front": ("IMAGE",),
                "angle_face": ("IMAGE",),
                "expression_face": ("IMAGE",),
                "headless_body": ("IMAGE",),
                "scene_reference": ("IMAGE",),
                "outfit_reference": ("IMAGE",),
            },
        }

    RETURN_TYPES = ("CONDITIONING", "CONDITIONING", "LATENT", "STRING", "STRING")
    RETURN_NAMES = ("positive", "negative", "latent", "final_prompt", "character_name")
    FUNCTION = "generate_content"
    CATEGORY = "AuraAI/H3"

    def generate_content(
        self,
        model,
        clip,
        vae,
        ui_state_json,
        face_front=None,
        angle_face=None,
        expression_face=None,
        headless_body=None,
        scene_reference=None,
        outfit_reference=None,
    ):
        state = _parse_state(ui_state_json)
        char_name = _clean_name(state.get("character_name", "Aura"))
        mode = str(state.get("mode", "REFERENCE")).upper()
        outfit_swap = bool(state.get("outfit_swap", False))
        frame = state.get("frame", "3:4")
        takes = max(1, min(4, int(state.get("generations", 4))))
        custom_prompt = str(state.get("custom_prompt", "")).strip()
        scene_notes = str(state.get("scene_notes", "")).strip()

        aspect_map = {
            "3:4": (2560, 3424),
            "9:16": (2176, 3872),
            "1:1": (2880, 2880),
        }
        width, height = aspect_map.get(frame, aspect_map["3:4"])

        reference_images = []

        def add_ref(img):
            if _valid_image(img):
                reference_images.append(img)
                return _picture_tag(len(reference_images))
            return None

        face_tag = add_ref(face_front)
        angle_tag = add_ref(angle_face)
        expression_tag = add_ref(expression_face)
        body_tag = add_ref(headless_body)
        scene_tag = add_ref(scene_reference) if mode == "REFERENCE" else None
        outfit_tag = add_ref(outfit_reference) if outfit_swap else None

        identity_tags = [tag for tag in (face_tag, angle_tag, expression_tag) if tag]
        identity_text = " and ".join(identity_tags) if identity_tags else "a consistent character identity"
        body_clause = f", with the body proportions and skin tone guided by {body_tag}" if body_tag else ""

        if mode == "REFERENCE" and not scene_tag:
            raise ValueError("REFERENCE mode requires scene_reference connected to the Content Generator.")
        if outfit_swap and not outfit_tag:
            raise ValueError("Outfit Swap is enabled, but outfit_reference is not connected.")

        if mode == "REFERENCE" and scene_tag:
            if outfit_swap and outfit_tag:
                prompt = (
                    f"Candid lifestyle photograph of the exact person represented by {identity_text}{body_clause}, "
                    f"in the pose, camera framing, location, and natural lighting of {scene_tag}, "
                    f"but wearing the outfit shown in {outfit_tag}. "
                    f"{(scene_notes + '. ') if scene_notes else ''}"
                    "Natural fabric folds and realistic shadows, visible skin pores, shot on a 35mm lens, "
                    "f/2.0, unedited photo aesthetic."
                )
            else:
                prompt = (
                    f"Candid lifestyle photograph of the exact person represented by {identity_text}{body_clause}, "
                    f"recreating the pose, camera framing, outfit, environment, and lighting of {scene_tag}. "
                    f"{(scene_notes + '. ') if scene_notes else ''}"
                    "Realistic skin pores, natural film grain, shot on a 35mm lens, f/2.0, "
                    "unedited social media photo aesthetic."
                )
        else:
            outfit_clause = f", wearing the outfit shown in {outfit_tag}" if outfit_tag else ""
            prompt = (
                f"Candid lifestyle photograph of the exact person represented by {identity_text}{body_clause}{outfit_clause}. "
                f"{custom_prompt}. "
                "Realistic skin pores, natural lighting, shot on a 35mm lens, f/2.0, "
                "unretouched photorealistic photography."
            )

        negative_prompt = (
            "plastic skin, airbrushed, CGI, 3d render, distorted anatomy, extra fingers, "
            "inconsistent face, watermark"
        )
        positive, negative, latent = _encode_h3_pair(
            clip, vae, prompt, negative_prompt, reference_images, width, height, takes
        )
        return (positive, negative, latent, prompt, char_name)


# ---------------------------------------------------------------------------
# AuraAI Character Sheet
# ---------------------------------------------------------------------------

ANGLE_SPECS = {
    "PROFILE_RIGHT": {
        "refs": ["FACE_FRONT"],
        "size": (896, 1152),
        "headless": False,
        "prompt": "90-degree right side profile studio portrait of the exact person from <Picture 1>, clear jawline, nose profile, ear, neutral calm expression, plain light grey seamless studio background, soft diffused lighting, 85mm portrait lens, unretouched photorealistic skin.",
    },
    "PROFILE_LEFT": {
        "refs": ["FACE_FRONT"],
        "size": (896, 1152),
        "headless": False,
        "prompt": "90-degree left side profile studio portrait of the exact person from <Picture 1>, clear jawline, nose profile, ear, and facial marks, neutral calm expression, plain light grey seamless studio background, soft diffused lighting, 85mm portrait lens.",
    },
    "BACK_OF_HEAD": {
        "refs": ["PROFILE_RIGHT", "PROFILE_LEFT"],
        "size": (896, 1152),
        "headless": False,
        "prompt": "Direct back-of-head studio portrait of the exact person from <Picture 1> and <Picture 2>, showing natural hair texture, parting, length, and neck from behind, plain light grey seamless studio background, soft even studio lighting, 85mm lens.",
    },
    "FACE_3_4_RIGHT": {
        "refs": ["FACE_FRONT", "PROFILE_RIGHT"],
        "size": (896, 1152),
        "headless": False,
        "prompt": "45-degree right three-quarter studio portrait of the exact person from <Picture 1> and <Picture 2>, neutral calm expression, plain light grey seamless studio background, soft even studio lighting, 85mm portrait lens.",
    },
    "FACE_3_4_LEFT": {
        "refs": ["FACE_FRONT", "PROFILE_LEFT"],
        "size": (896, 1152),
        "headless": False,
        "prompt": "45-degree left three-quarter studio portrait of the exact person from <Picture 1> and <Picture 2>, neutral calm expression, plain light grey seamless studio background, soft even studio lighting, 85mm portrait lens.",
    },
    "SIDE_RIGHT": {
        "refs": ["BODY_FRONT", "PROFILE_RIGHT"],
        "size": (832, 1216),
        "headless": True,
        "prompt": "Full-body head-to-toe 90-degree right side profile studio photograph of the exact person from <Picture 2>, matching the body proportions, height, outfit, and posture guided by <Picture 1>, standing straight on a seamless light grey studio floor, even softbox lighting, 50mm lens.",
    },
    "BODY_3_4_RIGHT": {
        "refs": ["BODY_FRONT", "FACE_3_4_RIGHT"],
        "size": (832, 1216),
        "headless": True,
        "prompt": "Full-body head-to-toe 45-degree right three-quarter studio photograph of the exact person from <Picture 2>, matching the body proportions, height, outfit, and posture guided by <Picture 1>, standing naturally on a seamless light grey studio floor, even softbox lighting, 50mm lens.",
    },
    "BODY_BACK": {
        "refs": ["BODY_FRONT", "BACK_OF_HEAD"],
        "size": (832, 1216),
        "headless": True,
        "prompt": "Full-body head-to-toe back-view studio photograph of the exact person from <Picture 2>, matching the outfit, silhouette, and body proportions guided by <Picture 1>, standing straight on a seamless light grey studio floor, even softbox lighting, 50mm lens.",
    },
    "BODY_3_4_LEFT": {
        "refs": ["BODY_FRONT", "FACE_3_4_LEFT"],
        "size": (832, 1216),
        "headless": True,
        "prompt": "Full-body head-to-toe 45-degree left three-quarter studio photograph of the exact person from <Picture 2>, matching the body proportions, height, outfit, and posture guided by <Picture 1>, standing naturally on a seamless light grey studio floor, even softbox lighting, 50mm lens.",
    },
    "SIDE_LEFT": {
        "refs": ["BODY_FRONT", "PROFILE_LEFT"],
        "size": (832, 1216),
        "headless": True,
        "prompt": "Full-body head-to-toe 90-degree left side profile studio photograph of the exact person from <Picture 2>, matching the body proportions, height, outfit, and posture guided by <Picture 1>, standing straight on a seamless light grey studio floor, even softbox lighting, 50mm lens.",
    },
}

EXPRESSION_SPECS = {
    "SOFT SMILE": "Close-up studio portrait of <Picture 1> with a gentle, warm closed-lip soft smile and relaxed eyes, keeping exact facial geometry, hair, lighting, and plain light grey studio background.",
    "BIG SMILE": "Close-up studio portrait of <Picture 1> with a bright, natural open-mouth smile showing natural teeth and subtle eye crinkles, keeping exact facial geometry, hair, and plain light grey studio background.",
    "LAUGHING": "Close-up studio portrait of <Picture 1> candidly laughing with joy, natural squint around eyes, keeping exact facial geometry, skin pores, and plain light grey studio background.",
    "SMIRK": "Close-up studio portrait of <Picture 1> with a subtle confident half-smirk, keeping exact facial geometry, hair, and plain light grey studio background.",
    "POUT": "Close-up studio portrait of <Picture 1> with a soft playful pout, keeping exact facial geometry, hair, and plain light grey studio background.",
    "SULTRY": "Close-up studio portrait of <Picture 1> with a calm, sultry editorial gaze and slightly parted lips, keeping exact facial geometry, hair, and plain light grey studio background.",
    "SURPRISED": "Close-up studio portrait of <Picture 1> with a natural surprised expression, slightly raised eyebrows and parted lips, keeping exact facial geometry, hair, and plain light grey studio background.",
    "TONGUE OUT": "Close-up studio portrait of <Picture 1> with a playful cheeky expression sticking tongue out slightly, keeping exact facial geometry, hair, and plain light grey studio background.",
}

ORDERED_ANGLES = [
    "PROFILE_RIGHT",
    "PROFILE_LEFT",
    "BACK_OF_HEAD",
    "FACE_3_4_RIGHT",
    "FACE_3_4_LEFT",
    "SIDE_RIGHT",
    "BODY_3_4_RIGHT",
    "BODY_BACK",
    "BODY_3_4_LEFT",
    "SIDE_LEFT",
]


class AuraAICharacterSheet:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "model": ("MODEL",),
                "clip": ("CLIP",),
                "vae": ("VAE",),
                "ui_state_json": ("STRING", {"default": "{}", "multiline": True}),
                "steps": ("INT", {"default": 26, "min": 1, "max": 100}),
                "cfg": ("FLOAT", {"default": 3.5, "min": 1.0, "max": 20.0, "step": 0.1}),
                "seed": ("INT", {"default": 42001, "min": 0, "max": 0xFFFFFFFFFFFFFFFF}),
            },
            "optional": {
                "face_front": ("IMAGE",),
                "body_front": ("IMAGE",),
            },
        }

    RETURN_TYPES = ("IMAGE", "IMAGE", "STRING")
    RETURN_NAMES = ("master_sheet", "headless_body_front", "active_queue_json")
    FUNCTION = "process_sheet"
    CATEGORY = "AuraAI/H3"

    @staticmethod
    def crop_headless(pil_img, chin_ratio=0.22):
        width, height = pil_img.size
        crop_y = int(height * chin_ratio)
        return pil_img.crop((0, crop_y, width, height))

    @staticmethod
    def apply_hair_lock(base_face_pil, expr_face_pil):
        width, height = base_face_pil.size
        expr_resized = expr_face_pil.resize((width, height), _LANCZOS)
        mask = Image.new("L", (width, height), 0)
        draw = ImageDraw.Draw(mask)
        draw.ellipse(
            [int(width * 0.26), int(height * 0.28), int(width * 0.74), int(height * 0.76)],
            fill=255,
        )
        mask = mask.filter(ImageFilter.GaussianBlur(radius=max(1, int(width * 0.03))))
        return Image.composite(expr_resized, base_face_pil, mask)

    def _run_h3_step(
        self, model, clip, vae, prompt, negative_prompt, ref_tensors,
        width, height, steps, cfg, seed,
    ):
        positive = _h3_encode_conditioning(clip, vae, prompt, ref_tensors)
        negative = _h3_negative_conditioning(clip, negative_prompt)
        latent = _h3_empty_latent(width, height, 1)
        sampled = common_ksampler(
            model=model,
            seed=int(seed),
            steps=int(steps),
            cfg=float(cfg),
            sampler_name="euler",
            scheduler="simple",
            positive=positive,
            negative=negative,
            latent=latent,
            denoise=1.0,
        )[0]
        return vae.decode(sampled["samples"])

    def _resolve_dependencies(self, target_key, needed_set):
        if target_key in ANGLE_SPECS:
            for parent in ANGLE_SPECS[target_key]["refs"]:
                if parent in ANGLE_SPECS:
                    self._resolve_dependencies(parent, needed_set)
            needed_set.add(target_key)

    @staticmethod
    def _asset_filename(key):
        return key.replace("/", "").replace(" ", "") + ".png"

    def process_sheet(
        self, model, clip, vae, ui_state_json,
        steps=26, cfg=3.5, seed=42001, face_front=None, body_front=None,
    ):
        state = _parse_state(ui_state_json)
        char_name = _clean_name(state.get("character_name", "Aura"))
        hair_lock = bool(state.get("hair_lock", True))
        selected_tile = str(state.get("selected_tile", "ALL_ANGLES")).upper()

        out_dir = os.path.join(folder_paths.get_output_directory(), f"{char_name}_Sheet")
        os.makedirs(out_dir, exist_ok=True)

        negative_prompt = (
            "plastic skin, airbrushed, CGI, 3d render, distorted anatomy, extra limbs, "
            "inconsistent face, missing marks, watermark"
        )

        tensor_bank = {}
        pil_bank = {}

        if _valid_image(face_front):
            tensor_bank["FACE_FRONT"] = face_front[:1, :, :, :3]
            pil_bank["FACE_FRONT"] = tensor_to_pil(face_front)
            pil_bank["FACE_FRONT"].save(os.path.join(out_dir, "FACE_FRONT.png"))

        if _valid_image(body_front):
            tensor_bank["BODY_FRONT"] = body_front[:1, :, :, :3]
            headless_front = self.crop_headless(tensor_to_pil(body_front))
            pil_bank["BODY_FRONT"] = headless_front
            headless_front.save(os.path.join(out_dir, "BODY_FRONT_HEADLESS.png"))

        # Reuse previously generated angles/expressions between reruns.
        for key in list(ANGLE_SPECS.keys()) + list(EXPRESSION_SPECS.keys()):
            saved_path = os.path.join(out_dir, self._asset_filename(key))
            if os.path.exists(saved_path) and key not in pil_bank:
                loaded_pil = Image.open(saved_path).convert("RGB")
                pil_bank[key] = loaded_pil
                tensor_bank[key] = pil_to_tensor(loaded_pil)

        angles_to_run = []
        expressions_to_run = []

        if selected_tile == "ALL_ANGLES":
            if "FACE_FRONT" not in tensor_bank or "BODY_FRONT" not in tensor_bank:
                raise ValueError("Generate All Angles requires both face_front and body_front connected.")
            angles_to_run = list(ORDERED_ANGLES)
        elif selected_tile == "VIEW_SHEET":
            # Compile the cached assets without starting new H3 generations.
            pass
        elif selected_tile == "ALL_EXPRESSIONS":
            expressions_to_run = list(EXPRESSION_SPECS.keys())
        elif selected_tile == "ALL":
            angles_to_run = list(ORDERED_ANGLES)
            expressions_to_run = list(EXPRESSION_SPECS.keys())
        elif selected_tile in ANGLE_SPECS:
            if selected_tile in {"SIDE_RIGHT", "BODY_3_4_RIGHT", "BODY_BACK", "BODY_3_4_LEFT", "SIDE_LEFT"} and "BODY_FRONT" not in tensor_bank:
                raise ValueError("This full-body angle requires body_front connected to the Character Sheet node.")
            if selected_tile in {"PROFILE_RIGHT", "PROFILE_LEFT", "BACK_OF_HEAD", "FACE_3_4_RIGHT", "FACE_3_4_LEFT"} and "FACE_FRONT" not in tensor_bank:
                raise ValueError("This face angle requires face_front connected to the Character Sheet node.")
            required = set()
            self._resolve_dependencies(selected_tile, required)
            angles_to_run = [
                angle for angle in ORDERED_ANGLES
                if angle == selected_tile or (angle in required and angle not in tensor_bank)
            ]
        elif selected_tile in EXPRESSION_SPECS:
            expressions_to_run = [selected_tile]
        else:
            raise ValueError(f"Unknown selected_tile: {selected_tile}")

        # Sequential angle generation: parents are prepared before their children.
        for idx, angle_key in enumerate(angles_to_run):
            spec = ANGLE_SPECS[angle_key]
            missing_refs = [ref for ref in spec["refs"] if ref not in tensor_bank]
            if missing_refs:
                continue
            ref_tensors = [tensor_bank[ref] for ref in spec["refs"]]
            width, height = spec["size"]
            out_tensor = self._run_h3_step(
                model, clip, vae, spec["prompt"], negative_prompt, ref_tensors,
                width, height, steps, cfg, int(seed) + idx * 17,
            )
            tensor_bank[angle_key] = out_tensor
            out_pil = tensor_to_pil(out_tensor)
            if spec["headless"]:
                out_pil = self.crop_headless(out_pil)
            pil_bank[angle_key] = out_pil
            out_pil.save(os.path.join(out_dir, self._asset_filename(angle_key)))

        # Expression generation starts from the locked face front.
        if expressions_to_run:
            if "FACE_FRONT" not in tensor_bank:
                raise ValueError("Expression generation requires face_front connected to the Character Sheet node.")
            base_face_pil = pil_bank["FACE_FRONT"]
            for idx, expression_key in enumerate(expressions_to_run):
                prompt = EXPRESSION_SPECS[expression_key]
                out_tensor = self._run_h3_step(
                    model, clip, vae, prompt, negative_prompt,
                    [tensor_bank["FACE_FRONT"]], 896, 1152, steps, cfg,
                    int(seed) + 500 + idx * 19,
                )
                out_pil = tensor_to_pil(out_tensor)
                if hair_lock and expression_key != "LAUGHING":
                    out_pil = self.apply_hair_lock(base_face_pil, out_pil)
                pil_bank[expression_key] = out_pil
                tensor_bank[expression_key] = pil_to_tensor(out_pil)
                out_pil.save(os.path.join(out_dir, self._asset_filename(expression_key)))

        # Compile the 20-tile master sheet (6 body, 6 head, 8 expressions).
        sheet_width, sheet_height = 2520, 1680
        sheet = Image.new("RGB", (sheet_width, sheet_height), (17, 18, 21))
        draw = ImageDraw.Draw(sheet)
        draw.text(
            (40, 26),
            f"Character sheet - {char_name} | Hair Lock: {'ON' if hair_lock else 'OFF'}",
            fill=(235, 238, 245),
        )

        body_row = ["BODY_FRONT", "BODY_3_4_LEFT", "SIDE_LEFT", "BODY_BACK", "SIDE_RIGHT", "BODY_3_4_RIGHT"]
        for col, key in enumerate(body_row):
            x = 40 + col * 410
            draw.text((x, 68), key.replace("BODY_", ""), fill=(140, 146, 158))
            if key in pil_bank:
                sheet.paste(pil_bank[key].resize((385, 440), _LANCZOS), (x, 88))

        head_row = ["FACE_FRONT", "FACE_3_4_LEFT", "PROFILE_LEFT", "BACK_OF_HEAD", "PROFILE_RIGHT", "FACE_3_4_RIGHT"]
        for col, key in enumerate(head_row):
            x = 40 + col * 410
            draw.text((x, 555), key.replace("_", " "), fill=(140, 146, 158))
            if key in pil_bank:
                sheet.paste(pil_bank[key].resize((385, 490), _LANCZOS), (x, 575))

        expression_row = list(EXPRESSION_SPECS.keys())
        for col, key in enumerate(expression_row):
            x = 40 + col * 306
            draw.text((x, 1095), key, fill=(140, 146, 158))
            if key in pil_bank:
                sheet.paste(pil_bank[key].resize((286, 365), _LANCZOS), (x, 1115))

        sheet_path = os.path.join(out_dir, f"{char_name}_Master_Sheet.png")
        sheet.save(sheet_path)

        if "BODY_FRONT" in pil_bank:
            headless_out = pil_to_tensor(pil_bank["BODY_FRONT"])
        else:
            headless_out = torch.zeros([1, 512, 512, 3], dtype=torch.float32)

        return (pil_to_tensor(sheet), headless_out, json.dumps(state))


# ---------------------------------------------------------------------------
# AuraAI Gallery
# ---------------------------------------------------------------------------

class AuraAIGallery:
    @classmethod
    def INPUT_TYPES(cls):
        return {
            "required": {
                "images": ("IMAGE",),
                "file_prefix": ("STRING", {"default": "Aura_Output"}),
            }
        }

    RETURN_TYPES = ("IMAGE",)
    RETURN_NAMES = ("selected_image",)
    OUTPUT_NODE = True
    FUNCTION = "save_and_display"
    CATEGORY = "AuraAI/H3"

    def save_and_display(self, images, file_prefix):
        output_dir = folder_paths.get_output_directory()
        prefix = _clean_name(file_prefix, "Aura_Output").replace(" ", "_")
        results = []
        batch_size = int(images.shape[0]) if images.ndim == 4 else 1
        for idx in range(batch_size):
            img_tensor = images[idx:idx + 1] if images.ndim == 4 else images.unsqueeze(0)
            pil_img = tensor_to_pil(img_tensor)
            filename = f"{prefix}_{idx + 1:02d}.png"
            pil_img.save(os.path.join(output_dir, filename))
            results.append({"filename": filename, "subfolder": "", "type": "output"})
        return {"ui": {"images": results}, "result": (images,)}


NODE_CLASS_MAPPINGS = {
    "AuraAIFaceBuilder": AuraAIFaceBuilder,
    "AuraAIBodyBuilder": AuraAIBodyBuilder,
    "AuraAICharacterSheet": AuraAICharacterSheet,
    "AuraAIContentGenerator": AuraAIContentGenerator,
    "AuraAIGallery": AuraAIGallery,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "AuraAIFaceBuilder": "AuraAI Face Builder",
    "AuraAIBodyBuilder": "AuraAI Body Builder",
    "AuraAICharacterSheet": "AuraAI Character Sheet",
    "AuraAIContentGenerator": "AuraAI Content Generator",
    "AuraAIGallery": "AuraAI Gallery",
}
