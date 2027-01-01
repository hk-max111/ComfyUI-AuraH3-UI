# Installation

## Local ComfyUI

1. Stop ComfyUI.
2. Clone this repository into `ComfyUI/custom_nodes/ComfyUI-AuraH3-UI`, or extract the repository ZIP into that location.
3. Confirm the extension root directly contains `__init__.py`, `nodes.py`, and `web/aura_ui.js`.
4. Keep the `workflows/` folder in the repository.
5. Copy the four JSON files into `ComfyUI/user/default/workflows/Aura/` (the user folder may differ if you use a different ComfyUI profile).
6. Restart ComfyUI and check the console for import errors.
7. Search for the AuraAI nodes under `AuraAI/H3` and open Workflow 01 first.

## Kaggle

- Put ComfyUI under `/tmp/ComfyUI` as in your notebook setup.
- Store a read-only GitHub token in Kaggle Secrets as `GITHUB_TOKEN` if the repository is private.
- Clone or pull the private repository into `/tmp/ComfyUI/custom_nodes/ComfyUI-AuraH3-UI`.
- Run `python /tmp/ComfyUI/custom_nodes/ComfyUI-AuraH3-UI/scripts/install_kaggle.py --comfy-root /tmp/ComfyUI` to copy the four workflow JSONs into the ComfyUI workflow directory.
- Restart ComfyUI after installing or updating custom nodes. A browser refresh alone does not reload Python nodes.

## Models

Download the model files separately and place them in the ComfyUI model directories listed in the root README. Check that the workflow loader filenames exactly match the files you downloaded.
