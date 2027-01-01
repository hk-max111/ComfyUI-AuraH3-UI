# Aura H3 — ComfyUI Character Builder

A personal-use ComfyUI extension for MiniMax H3 with four Aura workflows:

1. **Face Builder** — assemble a face identity from up to five reference images and refine a selected result.
2. **Body Builder** — use a locked face reference with descriptive body controls and optional masked edits.
3. **Character Sheet** — generate character angles and expressions, then compile a master sheet.
4. **Content Generator** — use character references with scene recreation or prompt-driven generation, with optional outfit reference.

This repository contains the Aura custom-node extension and the matching workflow JSON files. It does **not** contain model weights.

## Repository structure

```text
ComfyUI-AuraH3-UI/
├── __init__.py
├── nodes.py
├── requirements.txt
├── README.md
├── LICENSE-NOTICE.md
├── .gitignore
├── web/
│   └── aura_ui.js
├── workflows/
│   ├── 01_Aura_Face_Builder.json
│   ├── 02_Aura_Body_Builder.json
│   ├── 03_Aura_Character_Sheet.json
│   └── 04_Aura_Content_Generator.json
├── docs/
│   ├── AUDIT.md
│   ├── SOURCE_MAP.md
│   ├── installation.md
│   └── workflow_guide.md
├── scripts/
│   └── install_kaggle.py
└── screenshots/
    └── README.md
```

## Install in ComfyUI

### Option A — Git clone (recommended)

From your ComfyUI installation directory:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/YOUR_USERNAME/ComfyUI-AuraH3-UI.git
```

For a private repository, authenticate with GitHub using a token or Git Credential Manager. Do not paste a token into a committed file or workflow.

### Option B — ZIP

Extract this repository so the extension root contains `__init__.py`, `nodes.py`, and `web/aura_ui.js`. Place the resulting `ComfyUI-AuraH3-UI` folder inside `ComfyUI/custom_nodes/`.

Restart ComfyUI after installation. The custom nodes are registered under `AuraAI/H3`.

## Install the workflows

The workflow files are stored in this repository's `workflows/` folder. Copy them to ComfyUI's user workflow folder, for example:

```text
ComfyUI/user/default/workflows/Aura/
```

You can run the included helper after cloning the repository:

```bash
python scripts/install_kaggle.py --comfy-root /tmp/ComfyUI
```

The helper copies and validates the four JSON workflows. It does not download model weights or restart ComfyUI.

## Kaggle setup

For a **private GitHub repository**, add a GitHub personal access token as a Kaggle Secret named `GITHUB_TOKEN`. Grant only read access to the repository's contents. Never hardcode the token in a notebook cell that you share or commit.

After ComfyUI has been placed at `/tmp/ComfyUI`, use a notebook cell similar to this (replace the repository URL):

```python
import os
import sys
import subprocess
from pathlib import Path
from kaggle_secrets import UserSecretsClient

COMFY = Path('/tmp/ComfyUI')
NODE_DIR = COMFY / 'custom_nodes' / 'ComfyUI-AuraH3-UI'
REPO_URL = 'https://github.com/YOUR_USERNAME/ComfyUI-AuraH3-UI.git'

# Use Git's askpass mechanism so the token is not embedded in the clone URL.
user_secrets = UserSecretsClient()
token = user_secrets.get_secret('GITHUB_TOKEN')
askpass = Path('/tmp/aura_git_askpass.sh')
askpass.write_text(
    '#!/bin/sh\\n'
    'case "$1" in\\n'
    '  *Username*) printf "%s\\n" "x-access-token" ;;\\n'
    '  *) printf "%s\\n" "$GITHUB_TOKEN" ;;\\n'
    'esac\\n'
)
askpass.chmod(0o700)

env = os.environ.copy()
env['GITHUB_TOKEN'] = token
env['GIT_ASKPASS'] = str(askpass)
env['GIT_TERMINAL_PROMPT'] = '0'

COMFY.joinpath('custom_nodes').mkdir(parents=True, exist_ok=True)
if NODE_DIR.exists():
    subprocess.run(['git', '-C', str(NODE_DIR), 'pull', '--ff-only'], env=env, check=True)
else:
    subprocess.run(['git', 'clone', REPO_URL, str(NODE_DIR)], env=env, check=True)

subprocess.run([
    sys.executable,
    str(NODE_DIR / 'scripts' / 'install_kaggle.py'),
    '--comfy-root', str(COMFY),
], check=True)

# Remove the temporary askpass helper and token from this cell's environment.
askpass.unlink(missing_ok=True)
env.pop('GITHUB_TOKEN', None)
del token
print('Aura extension and workflows are installed. Restart ComfyUI before loading a workflow.')
```

If you use a public repository, the token is not required; a normal `git clone` is enough. The extension install and workflow copy are separate from model downloads.

## Required model files

Place the model files in the matching ComfyUI directories. The exact quantization and filenames must match the loader widgets in the workflow JSON files.

| File | ComfyUI model directory |
|---|---|
| `minimax_h3_image_pruned_int8_convrot.safetensors` | `models/diffusion_models/` |
| `qwen3vl_32b_minimax_h3_nvfp4_awq.safetensors` | `models/text_encoders/` |
| `minimax_h3_image_vae_fp16.safetensors` | `models/vae/` |

Model weights are intentionally excluded from this repository because they are large and have separate licensing/distribution terms. This repository does not download them.

## Workflow order

The intended character-building path is:

**01 Face → 02 Body → 03 Character Sheet → 04 Content Generator**

The workflows are separate graphs. Copy selected outputs into ComfyUI's `input/` folder when you need to use them as inputs to the next workflow.

See [docs/installation.md](docs/installation.md) and [docs/workflow_guide.md](docs/workflow_guide.md) for additional details. See [docs/AUDIT.md](docs/AUDIT.md) for known limitations and [docs/SOURCE_MAP.md](docs/SOURCE_MAP.md) for the transcript source map.

## Dependencies and compatibility

The extension imports ComfyUI runtime components plus the Python packages already used by ComfyUI (including PyTorch, NumPy, and Pillow). `requirements.txt` is intentionally not pinning or reinstalling PyTorch: install dependencies in the ComfyUI or Kaggle ComfyUI environment, not into an unrelated system Python.

This code was syntax- and graph-validated, but it has not been verified on every ComfyUI revision or GPU. Run a low-resolution, one-take test first. Consult the audit for functional limitations such as prompt-based body descriptors, approximate Hair Lock compositing, and fixed-ratio headless cropping.

## Privacy

This project is intended for your personal use. Keep the GitHub repository **Private** unless you deliberately decide to publish the source. Do not commit model files, generated characters, personal reference images, access tokens, Kaggle secrets, or ComfyUI user data.
