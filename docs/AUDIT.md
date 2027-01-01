# Aura H3 code audit and reconstruction notes

## What was found in the transcript

The uploaded file contains several different generations of the project:

- Early Ghost-branded workflows and a Ghost Character Swap example.
- The first Aura custom-node pack: Body Builder, an early Character Sheet placeholder, and Gallery.
- Appended Aura Content Generator backend/UI and Workflow 4.
- Appended Aura Face Builder backend/UI and Workflow 1.
- Later pre-wired Aura Workflow 2 and Workflow 3 graphs.
- A final replacement implementation of `AuraAICharacterSheet` that adds an H3 generation loop across angles and expressions.

The extracted package uses the final Aura naming and includes all four Aura workflows. The earlier Ghost workflows are intentionally not included as deliverables; they are historical references in the transcript.

## Files consolidated

### `ComfyUI-AuraH3-UI/__init__.py`

Uses the same registration pattern as the transcript:
- imports `NODE_CLASS_MAPPINGS` and `NODE_DISPLAY_NAME_MAPPINGS` from `nodes.py`;
- exposes the `web` directory.

### `ComfyUI-AuraH3-UI/nodes.py`

The final consolidated backend contains five node classes:

1. `AuraAIFaceBuilder`
2. `AuraAIBodyBuilder`
3. `AuraAICharacterSheet`
4. `AuraAIContentGenerator`
5. `AuraAIGallery`

The early Character Sheet placeholder was superseded by the later expanded version. The package retains the expanded version and removes repeated, conflicting mapping declarations.

### `ComfyUI-AuraH3-UI/web/aura_ui.js`

The transcript did not contain one complete final JavaScript file. It contained an initial shared extension followed by separate instructions to insert the Content Generator and Face Builder handlers. The fragments also contained damaged HTML/JavaScript lines caused by transcript formatting. The package provides one consolidated frontend extension registering the four builder interfaces.

The input-image cards in this recovered UI are visual guides, not independent upload widgets. Actual image inputs remain ComfyUI `IMAGE` sockets and should be connected from Load Image nodes.

## Important technical corrections

### 1. H3 image references

The transcript's earlier builder code used:
- prompt placeholders such as `@image1`;
- conditioning metadata key `reference_latents`;
- `clip.tokenize(prompt)` without the reference images.

Those are not the native MiniMax H3 Image reference-conditioning contract. The backend now follows ComfyUI's H3 implementation:
- prompt references use `<Picture 1>`, `<Picture 2>`, etc.;
- Qwen tokenization receives the corresponding images using `clip.tokenize(..., images=..., picture_label="Picture %d: ")`;
- VAE-encoded reference blocks are stored as `minimax_refs`;
- each reference block includes `kind`, `latent_h`, `latent_w`, and `latent`.

The H3 image-conditioning node in ComfyUI's own implementation uses the same sequence. It resizes the image copies separately for the Qwen vision input and the H3 VAE references.

### 2. H3 latent shape

The transcript used a 4D, 16-channel latent with an 8x spatial scale:
`[batch, 16, height // 8, width // 8]`

The native MiniMax H3 image-conditioning node uses a 5D, 24-channel still-image latent:
`[batch, 24, 1, height // 16, width // 16]`

The Aura backend now creates the H3 latent shape.

### 3. CLIP loader mode

The transcript's Aura JSON used `qwen_image` for the CLIP loader. The package uses `minimax`, matching the MiniMax H3 loader type in ComfyUI's H3 workflow examples.

### 4. Character Sheet method call

The final transcript code defined `_run_h3_step(...)` but called `self.run_h3_step(...)`. The consolidated implementation calls `self._run_h3_step(...)`.

### 5. Character Sheet indentation

The exported final replacement class lost Python indentation after the cache setup section. The package reconstructs the method body with valid indentation and compiles it.

### 6. Face workflow reference slots

The Face Builder backend and UI support five reference images, but the original pre-wired graph connected only `ref_1`, `ref_2`, and `ref_3`. The recovered Workflow 1 graph now includes two additional Load Image nodes connected to `ref_4` and `ref_5`.

### 7. Missing graph fields

The transcript contains incomplete workflow properties such as `"pos":,`, `"size":,`, `"bounding":,`, and output `"links":,`. Each graph was repaired with explicit node positions, sizes, group bounds, and output link arrays. Workflow 3 was also updated with the Character Sheet node's later `steps`, `cfg`, and `seed` widgets.

## Functional limitations still present

These are design limitations, not silent claims of completed behavior:

- Face and Body CREATE/EDIT modes are prompt- and reference-conditioned; they are not trained identity adapters or a guaranteed exact-identity system.
- Body controls are natural-language descriptors passed into the prompt; they do not create exact anatomical dimensions.
- The Character Sheet generates views sequentially inside the custom Python node using ComfyUI's sampler API. It is not a set of individual visible sampler nodes on the graph.
- Hair Lock is a soft oval face-region composite. It does not use segmentation, landmark detection, or a face parser.
- The headless body crop removes a fixed 22% from the top of the image. It is not an automatic chin detector and can remove too much or too little depending on the source framing.
- The Aura Gallery node saves and displays a generated image batch. It is not a persistent database/gallery with a true per-tile selection state.
- The separate workflows require manual image hand-off between ComfyUI input/output folders unless they are combined into one workflow.
- Optional reference and EDIT-only Load Image nodes are intentionally left unconnected in the starter graphs. Connect them to the corresponding AuraAI IMAGE sockets when those paths are required; this avoids evaluating example filenames that may not exist in the user's input folder.

## Validation performed

The package was checked for:
- Python syntax compilation of `nodes.py`;
- JavaScript syntax parsing of `aura_ui.js`;
- successful JSON parsing for all four workflow files;
- unique node/link IDs;
- source and destination socket bounds;
- agreement between the workflow link table and node input/output link arrays;
- registration names matching the workflow custom node types.

No ComfyUI server or GPU execution test was possible in this environment. Therefore the package is a syntax- and graph-validated recovery, not a guarantee of successful generation on the user's ComfyUI build.
