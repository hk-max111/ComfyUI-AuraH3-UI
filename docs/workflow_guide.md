# Aura workflow guide

## 01 — Face Builder

- Connect up to five reference images to `ref_1` through `ref_5`.
- Select the trait each image should influence in the Aura panel.
- Use CREATE to make face candidates.
- Use EDIT with `edit_source` for an instruction-based refinement. `mark_reference` is optional.
- The result batch is saved through AuraAI Gallery. Move the chosen image to ComfyUI's `input/` folder before loading it in another workflow.

## 02 — Body Builder

- Connect the locked face to `face_front`.
- Set height/build/waist/hips/thighs/bust/stomach/glutes descriptions, outfit, frame and take count in the panel.
- Use EDIT with `edit_source` and an optional `edit_reference` when refining an existing body image.
- Body controls are prompt descriptors, not exact physical measurements or a 3D body model.

## 03 — Character Sheet

- Connect `face_front` and `body_front`.
- Generate angles or expressions from the Character Sheet panel; generated views are saved into the character's output sheet folder.
- VIEW SHEET compiles assets already present in the character cache.
- Hair Lock is an approximate soft oval face composite, not semantic face/hair segmentation.
- The headless body output uses a fixed top crop. Inspect it before using it downstream.

## 04 — Content Generator

- Connect face front and optional face-angle/expression/headless-body references.
- In REFERENCE mode, connect a scene image to `scene_reference`.
- Enable outfit swap and connect `outfit_reference` to supply a separate clothing reference.
- In PROMPT mode, supply a text description of the intended scene.
- Set frame and generation count, then inspect results in AuraAI Gallery.

## Workflow hand-off

The four workflows are individual ComfyUI graphs. They do not automatically pass image files between one another. Save a result from one workflow, copy or upload it into ComfyUI's input directory, and select it in the next workflow's Load Image node.
