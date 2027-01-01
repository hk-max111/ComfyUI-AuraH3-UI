#!/usr/bin/env python3
"""Copy and validate Aura workflow JSON files into a ComfyUI user profile.

Run after the repository has been cloned into ComfyUI/custom_nodes:
    python scripts/install_kaggle.py --comfy-root /tmp/ComfyUI
"""

from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

WORKFLOW_NAMES = (
    "01_Aura_Face_Builder.json",
    "02_Aura_Body_Builder.json",
    "03_Aura_Character_Sheet.json",
    "04_Aura_Content_Generator.json",
)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--comfy-root", required=True, help="Path to the ComfyUI installation")
    parser.add_argument("--user", default="default", help="ComfyUI user profile (default: default)")
    parser.add_argument("--workflow-folder", default="Aura", help="Subfolder under the profile workflows directory")
    args = parser.parse_args()

    repo_root = Path(__file__).resolve().parents[1]
    source_dir = repo_root / "workflows"
    comfy_root = Path(args.comfy_root).expanduser().resolve()
    if not comfy_root.is_dir():
        parser.error(f"ComfyUI directory does not exist: {comfy_root}")
    if not source_dir.is_dir():
        parser.error(f"Repository workflows directory is missing: {source_dir}")

    node_entry = repo_root / "__init__.py"
    node_backend = repo_root / "nodes.py"
    if not node_entry.is_file() or not node_backend.is_file():
        parser.error("This script must be run from the Aura extension repository.")

    destination = comfy_root / "user" / args.user / "workflows" / args.workflow_folder
    destination.mkdir(parents=True, exist_ok=True)

    copied = []
    for filename in WORKFLOW_NAMES:
        source = source_dir / filename
        if not source.is_file():
            parser.error(f"Required workflow is missing: {source}")
        try:
            payload = json.loads(source.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            parser.error(f"Workflow is not valid JSON ({filename}): {exc}")
        if not isinstance(payload, dict) or not isinstance(payload.get("nodes"), list):
            parser.error(f"Workflow has no valid nodes array: {filename}")
        target = destination / filename
        shutil.copy2(source, target)
        copied.append(target)

    print(f"Copied {len(copied)} Aura workflows to: {destination}")
    for path in copied:
        print(f"  - {path.name}")
    print("Restart ComfyUI after installing/updating the custom node extension.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
