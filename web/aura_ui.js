import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const AURA_CSS = `
.aura-card {
    background: #111215;
    border: 1px solid #26282e;
    border-radius: 12px;
    color: #e4e6eb;
    font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
    padding: 14px;
    box-sizing: border-box;
    user-select: none;
}
.aura-topbar {
    display: flex; align-items: center; justify-content: space-between;
    flex-wrap: wrap; gap: 8px; background: #17181c;
    border: 1px solid #26282e; border-radius: 8px; padding: 8px 12px;
    margin-bottom: 12px;
}
.aura-label {
    font-size: 10px; font-weight: 700; letter-spacing: .06em;
    color: #7c828d; text-transform: uppercase;
}
.aura-input, .aura-select, .aura-textarea, .aura-number {
    width: 100%; min-width: 0; box-sizing: border-box;
    background: #0d0e11; color: #e4e6eb; border: 1px solid #30333c;
    border-radius: 6px; padding: 7px 8px; font-size: 11px; outline: none;
}
.aura-textarea { resize: vertical; min-height: 58px; }
.aura-number { width:100%; background:#0d0e11; color:#e4e6eb; border:1px solid #30333c; border-radius:6px; padding:8px; font-size:12px; box-sizing:border-box; }
.aura-number-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
.aura-stat { border:1px solid #30333c; background:#0d0e11; border-radius:6px; padding:8px; font-size:10px; color:#cbd0d9; }
.aura-pill-group { display:flex; gap:3px; background:#0d0e11; border:1px solid #26282e; padding:2px; border-radius:7px; }
.aura-pill {
    border:0; border-radius:5px; padding:5px 9px; cursor:pointer;
    background:transparent; color:#8b909a; font-size:10px; font-weight:700;
}
.aura-pill.active { background:#e4e6eb; color:#111215; }
.aura-panel {
    background:#16171b; border:1px solid #24262c; border-radius:8px;
    padding:10px; display:flex; flex-direction:column; gap:8px; min-width:0;
}
.aura-grid { display:grid; gap:10px; }
.aura-grid.two { grid-template-columns:repeat(2,minmax(0,1fr)); }
.aura-grid.three { grid-template-columns:repeat(3,minmax(0,1fr)); }
.aura-grid.five { grid-template-columns:repeat(5,minmax(0,1fr)); }
.aura-slot {
    min-height:62px; background:#0e0f12; border:1px dashed #343843;
    border-radius:7px; display:flex; flex-direction:column;
    align-items:center; justify-content:center; gap:4px;
    text-align:center; padding:7px; color:#9aa0ab; font-size:10px;
}
.aura-run-btn {
    background:#f0f2f5; color:#0e0f12; border:0; border-radius:7px;
    padding:10px; font-size:11px; font-weight:800; cursor:pointer; width:100%;
}
.aura-run-btn:hover { background:#fff; }
.aura-muted { color:#777e89; font-size:10px; line-height:1.5; }
.aura-tile-grid { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:8px; }
.aura-tile {
    min-height:83px; border:1px solid #2d3039; border-radius:8px;
    background:#16171b; color:#c1c6d0; font-size:9px; font-weight:700;
    display:flex; align-items:center; justify-content:center; text-align:center;
    padding:6px; cursor:pointer;
}
.aura-tile:hover { border-color:#e4e6eb; color:#fff; }
.aura-tile small { display:block; color:#68707e; margin-top:4px; font-weight:500; }
.aura-toggle { display:flex; align-items:center; gap:7px; color:#cbd0d9; font-size:10px; font-weight:700; }
.aura-section-title { display:flex; justify-content:space-between; align-items:center; gap:8px; }
.aura-silhouette-wrap {
    position:relative; min-height:350px; border:1px solid #24262c; border-radius:8px;
    background:radial-gradient(ellipse at center, #1c1e23 0%, #141519 68%); overflow:hidden;
}
.aura-silhouette-wrap > svg {
    position:absolute; left:50%; top:48%; transform:translate(-50%,-50%);
    width:112px; height:286px; pointer-events:none;
}
.aura-hotspot {
    position:absolute; z-index:2; width:29%; max-width:154px; min-width:112px;
    display:flex; flex-direction:column; gap:3px;
}
.aura-hotspot.right { text-align:right; }
.aura-hotspot .aura-label { font-size:9px; }
.aura-hotspot .aura-select { font-size:9px; padding:5px 4px; }

/* ------------------------------------------------------------------
   FACE BUILDER — Ghost H3-inspired compact panel styling
   ------------------------------------------------------------------ */
.aura-card { width: 100%; min-width: 0; max-width: 100%; background:linear-gradient(180deg,#111318 0%,#0b0d11 100%); border:1px solid #2a2e37; border-radius:13px; padding:10px; box-shadow:0 8px 28px rgba(0,0,0,.22); }
.aura-topbar { min-height:48px; display:grid; grid-template-columns:minmax(120px,1fr) auto auto auto; align-items:center; gap:8px; background:#171a20; border:1px solid #292e38; border-radius:9px; padding:7px 9px; margin-bottom:9px; }
.aura-topbar > span.aura-label { white-space:nowrap; padding:8px 9px; border:1px solid #363b47; border-radius:6px; color:#d7dbe3; background:#11141a; }
.aura-label { color:#8d95a3; font-size:9px; letter-spacing:.10em; font-weight:800; }
.aura-panel { background:#15181e; border:1px solid #2a2f39; border-radius:9px; padding:8px; gap:6px; }
.aura-section-title { min-height:16px; margin-bottom:1px; }
.aura-section-index { display:inline-flex; align-items:center; justify-content:center; width:19px; height:17px; margin-right:6px; color:#f0f2f5; border:1px solid #454c59; border-radius:4px; font-size:9px; font-weight:800; background:#20242c; }
.aura-ref-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:7px; }
.aura-ref-card { min-width:0; border:1px solid #2b303a; border-radius:8px; background:#0e1116; padding:5px; display:flex; flex-direction:column; gap:4px; transition:border-color .15s,background .15s; }
.aura-ref-card:hover { border-color:#687283; background:#11151b; }
.aura-ref-preview { height:86px; width:100%; position:relative; overflow:hidden; display:flex; align-items:center; justify-content:center; background:#090b0f; border:1px solid #282e38; border-radius:6px; color:#929aa7; font-size:9px; font-weight:700; letter-spacing:.07em; line-height:1.5; text-align:center; }
.aura-ref-preview img { display:block; width:100%; height:100%; object-fit:cover; }
.aura-ref-number { position:absolute; left:6px; top:5px; padding:2px 5px; border-radius:4px; background:rgba(8,10,14,.82); border:1px solid rgba(255,255,255,.18); color:#fff; font-size:8px; font-weight:800; }
.aura-ref-actions { display:grid; grid-template-columns:1fr 1fr; gap:5px; }
.aura-mini-btn { min-width:0; border:1px solid #343a46; border-radius:5px; background:#1a1e26; color:#d1d6df; padding:5px 4px; font-size:8px; font-weight:800; letter-spacing:.04em; cursor:pointer; white-space:nowrap; }
.aura-mini-btn:hover { border-color:#aeb6c4; color:#fff; background:#252a34; }
.aura-tag-list { min-height:15px; display:flex; flex-wrap:wrap; align-items:center; gap:4px; }
.aura-tag-chip { border:1px solid #3d4654; background:#202631; color:#d9e1ec; border-radius:10px; padding:2px 6px; font-size:8px; cursor:pointer; }
.aura-tag-chip:hover { border-color:#9aa6b8; }
.aura-tag-empty { font-size:8px; color:#697382; line-height:1.25; }
.aura-select { font-size:9px; padding:5px; }
.aura-face-notes { display:grid; grid-template-columns:minmax(0,1fr) 150px; gap:8px; align-items:end; }
.aura-face-main-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:10px; align-items:start; width:100%; min-width:0; }
.aura-face-column { display:flex; flex-direction:column; gap:8px; min-width:0; }
.aura-face-main-grid .aura-panel { min-width:0; }
.aura-notes-hint { color:#858d9a; opacity:.78; font-size:9px; line-height:1.4; font-weight:500; }
@media (max-width: 720px) { .aura-face-main-grid { grid-template-columns:minmax(0,1fr); } .aura-ref-grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
.aura-frame-pills { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:4px; }
.aura-frame-pills .aura-pill { border:1px solid #343a45; background:#101319; border-radius:6px; padding:6px 4px; }
.aura-frame-pills .aura-pill.active { background:#eef0f4; border-color:#fff; color:#11141a; box-shadow:0 0 0 1px rgba(255,255,255,.12); }
.aura-number-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px; }
.aura-number { padding:6px 7px; font-variant-numeric:tabular-nums; }
.aura-ratio-preview { height:104px; width:100%; min-width:0; display:flex; align-items:center; justify-content:center; overflow:hidden; border:1px solid #29303a; border-radius:7px; background-color:#0b0e13; background-image:radial-gradient(rgba(238,242,248,.32) .75px,transparent .85px); background-size:11px 11px; }
.aura-ratio-frame { display:block; flex:0 0 auto; min-width:20px; min-height:20px; border:1.5px solid #f3f5f8; border-radius:2px; background:rgba(231,236,243,.025); box-shadow:0 0 0 1px rgba(255,255,255,.08),0 0 18px rgba(255,255,255,.05); }
.aura-inline-stat { display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:9px; color:#87909d; font-variant-numeric:tabular-nums; }
.aura-inline-stat strong { color:#e6eaf0; font-size:11px; font-weight:800; }
.aura-face-hint { color:#687383; font-size:8px; line-height:1.35; text-align:center; }
.aura-face-pipeline { display:flex; align-items:center; justify-content:center; gap:8px; padding:4px 7px; border:1px solid #2c3440; border-radius:7px; background:#10141a; color:#c7cfda; font-size:9px; font-weight:800; letter-spacing:.06em; }
.aura-face-pipeline .pipe-arrow { color:#8492a5; font-size:13px; }
.aura-face-actions { display:grid; grid-template-columns:1fr; gap:7px; margin-top:8px; }
.aura-face-actions .aura-run-btn { min-height:36px; font-size:11px; letter-spacing:.10em; }
.aura-frame-help { color:#737e8d; font-size:8px; line-height:1.4; }
.aura-ref-preview { aspect-ratio: 1.7 / 1; height:86px; }
.aura-gallery-actions:has(#ag-back) { grid-template-columns:repeat(3,minmax(0,1fr)); }
.aura-slider { appearance:none; -webkit-appearance:none; width:100%; height:5px; border-radius:5px; outline:none; background:linear-gradient(90deg,#697383,#e9edf3); margin:10px 0 7px; cursor:pointer; }
.aura-slider::-webkit-slider-thumb { appearance:none; -webkit-appearance:none; width:15px; height:15px; border-radius:50%; border:2px solid #101319; background:#f4f6f9; box-shadow:0 0 0 1px #cbd1db; }
.aura-slider::-moz-range-thumb { width:12px; height:12px; border-radius:50%; border:2px solid #101319; background:#f4f6f9; box-shadow:0 0 0 1px #cbd1db; }
.aura-sim-endpoints { display:flex; justify-content:space-between; color:#727c8b; font-size:8px; font-weight:800; letter-spacing:.07em; }
.aura-generation-pills { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:4px; }
.aura-generation-pills .aura-pill { border:1px solid #343a45; border-radius:6px; background:#101319; padding:6px 2px; }
.aura-generation-pills .aura-pill.active { background:#edf0f4; color:#101319; }
.aura-number-seed { width:100%; }
.aura-run-btn { min-height:36px; margin-top:2px; background:#f1f3f6; color:#11141a; border-radius:7px; border:0; font-size:10px; letter-spacing:.08em; font-weight:900; }
.aura-run-btn:hover { background:#fff; transform:translateY(-1px); }
.aura-stat { line-height:1.55; font-size:8px; color:#aeb6c3; text-align:center; }
.aura-muted { font-size:8px; color:#7e8795; line-height:1.45; }
.aura-tag-picker { margin-top:1px; }
.aura-ref-card.dragging { border-color:#f3f5f8; background:#1b2029; }
.aura-gallery { width:520px; background:#0e1116; border:1px solid #2b3039; border-radius:12px; padding:12px; color:#e7eaf0; font-family:Inter,-apple-system,BlinkMacSystemFont,sans-serif; box-sizing:border-box; }
.aura-gallery-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; }
.aura-gallery-card { overflow:hidden; border:1px solid #2c323e; border-radius:8px; background:#15191f; cursor:pointer; }
.aura-gallery-card:hover { border-color:#e8edf4; }
.aura-gallery-card img { width:100%; aspect-ratio:1/1; object-fit:cover; display:block; background:#080a0d; }
.aura-gallery-card span { display:block; padding:7px; text-align:center; font-size:9px; font-weight:800; color:#cbd2dd; letter-spacing:.06em; }
.aura-gallery-main { width:100%; display:flex; align-items:center; justify-content:center; min-height:260px; max-height:520px; background:#07090c; border:1px solid #292f39; border-radius:8px; overflow:hidden; }
.aura-gallery-main img { display:block; max-width:100%; max-height:510px; object-fit:contain; }
.aura-gallery-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; margin-top:9px; }
.aura-gallery-actions button { border:1px solid #373e4a; border-radius:6px; padding:8px 6px; color:#e2e6ed; background:#1a1e25; font-size:9px; font-weight:800; cursor:pointer; }
.aura-gallery-actions button.primary { background:#eef1f5; color:#11141a; border-color:#eef1f5; }
.aura-gallery-actions button:hover { border-color:#fff; }
@media (max-width:900px) {
  .aura-face-controls { grid-template-columns:1fr 1fr; }
  .aura-topbar { grid-template-columns:1fr 1fr; }
}
@media (max-width:650px) {
  .aura-face-controls { grid-template-columns:1fr; }
  .aura-ref-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
}

`;

const BODY_OPTIONS = {
    HEIGHT: ["Auto", "Petite (5'2\")", "Average (5'6\")", "Tall (5'10\")", "Model Tall (6'0\")"],
    BUILD: ["Auto", "Slim", "Athletic", "Fit curvy", "Curvy", "Full"],
    WAIST: ["Auto", "Narrow", "Toned", "Defined", "Natural", "Soft"],
    HIPS: ["Auto", "Narrow", "Slim", "Balanced", "Wide", "Hourglass"],
    THIGHS: ["Auto", "Slender", "Toned", "Athletic", "Thick", "Full"],
    BUST: ["Auto", "Small", "Medium", "Full", "Large"],
    STOMACH: ["Auto", "Flat", "Toned abs", "Soft natural"],
    GLUTES: ["Auto", "Petite", "Toned", "Round", "Full"],
};

const HOTSPOT_COORDS = {
    HEIGHT: "top: 10px; left: 8px;",
    BUILD: "top: 76px; left: 8px;",
    WAIST: "top: 142px; left: 8px;",
    HIPS: "top: 208px; left: 8px;",
    THIGHS: "top: 274px; left: 8px;",
    BUST: "top: 76px; right: 8px;",
    STOMACH: "top: 142px; right: 8px;",
    GLUTES: "top: 208px; right: 8px;",
};


const ANGLE_TILES = [
    ["PROFILE_RIGHT", "PROFILE RIGHT"], ["BACK_OF_HEAD", "BACK OF HEAD"],
    ["PROFILE_LEFT", "PROFILE LEFT"], ["FACE_3_4_RIGHT", "FACE 3/4 RIGHT"],
    ["FACE_3_4_LEFT", "FACE 3/4 LEFT"], ["SIDE_RIGHT", "SIDE RIGHT · HEADLESS"],
    ["BODY_3_4_RIGHT", "BODY 3/4 RIGHT · HEADLESS"], ["BODY_BACK", "BODY BACK · HEADLESS"],
    ["BODY_3_4_LEFT", "BODY 3/4 LEFT · HEADLESS"], ["SIDE_LEFT", "SIDE LEFT · HEADLESS"],
];
const EXPRESSION_TILES = [
    "SOFT SMILE", "BIG SMILE", "LAUGHING", "SMIRK",
    "POUT", "SULTRY", "SURPRISED", "TONGUE OUT",
];

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[ch]);
}
function pillGroup(id, items, value) {
    return `<div class="aura-pill-group" id="${id}">${items.map(([v, label]) =>
        `<button class="aura-pill ${value === v ? "active" : ""}" data-val="${esc(v)}">${esc(label)}</button>`
    ).join("")}</div>`;
}
function slot(title, subtitle) {
    return `<div class="aura-slot"><strong>${esc(title)}</strong><span class="aura-muted">${esc(subtitle)}</span></div>`;
}
function attachUI(nodeType, nodeData, kind) {
    const originalOnNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
        if (originalOnNodeCreated) originalOnNodeCreated.apply(this, arguments);

        const stateWidget = this.widgets?.find(w => w.name === "ui_state_json");
        if (stateWidget) stateWidget.type = "hidden";

        const defaults = {
            Face: {
                character_name: "Aura", gender: "WOMAN", mode: "CREATE", frame: "1:1",
                width: 2048, height: 2048, generations: 4, seed: "", notes: "",
                similarity: 85, edit_prompt: "Add a small dark beauty mark on her left cheekbone while preserving everything else.",
                reference_files: [null,null,null,null,null,null],
                ref_tags: [[],[],[],[],[],[]], edit_source_file: null, mark_reference_file: null,
            },
            Body: {
                character_name: "Aura", gender: "WOMAN", mode: "CREATE", frame: "9:16",
                generations: 1, outfit: "a simple matching black cotton bra & leggings",
                notes: "", extra_body: "", edit_prompt: "",
                body_parts: {HEIGHT:"Auto", BUILD:"Auto", WAIST:"Auto", HIPS:"Auto", THIGHS:"Auto", BUST:"Auto", STOMACH:"Auto", GLUTES:"Auto"},
            },
            Sheet: {character_name:"Aura", active_tab:"ANGLES", hair_lock:true, selected_tile:"ALL_ANGLES"},
            Content: {
                character_name:"Aura", mode:"REFERENCE", outfit_swap:false, frame:"3:4",
                generations:4, custom_prompt:"", scene_notes:"",
            },
        }[kind];

        let state = {...defaults};
        if (stateWidget?.value) {
            try { state = {...state, ...JSON.parse(stateWidget.value)}; } catch (_) {}
        }
        if (kind === "Body") state.body_parts = {...defaults.body_parts, ...(state.body_parts || {})};

        const container = document.createElement("div");
        container.className = "aura-card";
        container.style.width = kind === "Sheet" ? "820px" : (kind === "Face" ? "800px" : "790px");

        const syncState = () => {
            if (stateWidget) stateWidget.value = JSON.stringify(state);
        };
        const queue = () => {
            syncState();
            app.queuePrompt(0, 1);
        };

        const bindPills = (selector, property, rerender = true) => {
            container.querySelectorAll(`${selector} .aura-pill`).forEach(button => {
                button.addEventListener("click", () => {
                    state[property] = property === "generations" ? Number(button.dataset.val) : button.dataset.val;
                    if (rerender) render();
                    else syncState();
                });
            });
        };
        const bindInput = (selector, property, eventName = "input") => {
            const element = container.querySelector(selector);
            if (element) element.addEventListener(eventName, event => {
                state[property] = event.target.type === "checkbox" ? event.target.checked : event.target.value;
                syncState();
            });
        };

        const faceTagChoices = ["Face & Eyes","Hairstyle","Skin Texture","Brows & Lips","Vibe & Lighting","Makeup","General Appearance","Age & Expression"];
        const safeFileUrl = (meta) => {
            if (!meta || !meta.name) return "";
            const q = new URLSearchParams({filename:meta.name, subfolder:meta.subfolder||"", type:meta.type||"input"});
            return api.apiURL(`/view?${q.toString()}`);
        };
        const uploadAuraImage = async (file) => {
            const body = new FormData();
            body.append("image", file, file.name);
            body.append("overwrite", "true");
            const response = await api.fetchApi("/upload/image", {method:"POST", body});
            if (!response.ok) throw new Error(`Upload failed (${response.status})`);
            return await response.json();
        };

        const renderFace = () => {
            state.reference_files = Array.isArray(state.reference_files) ? state.reference_files : [null,null,null,null,null,null];
            while (state.reference_files.length < 6) state.reference_files.push(null);
            state.ref_tags = Array.isArray(state.ref_tags) ? state.ref_tags : [[],[],[],[],[],[]];
            while (state.ref_tags.length < 6) state.ref_tags.push([]);
            const header = `
                <div class="aura-topbar">
                    <div style="min-width:118px">
                        <div class="aura-label">CHARACTER NAME</div>
                        <input class="aura-input" id="fb-name" value="${esc(state.character_name)}">
                    </div>
                    ${pillGroup("fb-gender", [["WOMAN","♀ WOMAN"],["MAN","♂ MAN"]], state.gender)}
                    ${pillGroup("fb-mode", [["CREATE","✦ CREATE"],["EDIT","✎ EDIT THIS"]], state.mode)}
                    <span class="aura-label">QWEN 3.8 · 27B → H3</span>
                </div>`;
            let content = "";
            if (state.mode === "CREATE") {
                const refCards = [0,1,2,3,4,5].map(i => {
                    const file = state.reference_files[i];
                    const tags = Array.isArray(state.ref_tags[i]) ? state.ref_tags[i] : [];
                    const image = file ? `<img src="${esc(safeFileUrl(file))}" alt="Reference ${i+1}">` : `<span>DROP PHOTO<br>OR UPLOAD</span>`;
                    const chips = tags.length
                        ? tags.map(t => `<button class="aura-tag-chip" data-remove-tag="${i}" data-tag="${esc(t)}" title="Remove tag">${esc(t)} ×</button>`).join("")
                        : `<span class="aura-tag-empty">No tags · blends with the other references</span>`;
                    return `<div class="aura-ref-card" data-ref-card="${i}">
                        <div class="aura-ref-preview">${image}<span class="aura-ref-number">0${i+1}</span></div>
                        <div class="aura-ref-actions">
                            <button class="aura-mini-btn" data-upload-ref="${i}">${file?"REPLACE":"UPLOAD IMAGE"}</button>
                            <button class="aura-mini-btn" data-add-tag="${i}">+ ADD TAG</button>
                        </div>
                        <div class="aura-tag-list">${chips}</div>
                        <select class="aura-select" data-tag-picker="${i}" style="display:none">
                            <option value="">Choose reference role…</option>${faceTagChoices.filter(t=>!tags.includes(t)).map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join("")}
                        </select>
                        <input type="file" accept="image/*" data-ref-file="${i}" style="display:none">
                    </div>`;
                }).join("");
                const ratioPresets = [["1:1","1:1"],["4:5","4:5"],["3:4","3:4"],["2:3","2:3"]];
                const width = Number(state.width || 2048), height = Number(state.height || 2048);
                const megapixels = (width*height/1e6).toFixed(2);
                content = `
                    <div class="aura-face-main-grid">
                        <div class="aura-face-column">
                            <div class="aura-panel">
                                <div class="aura-section-title"><span class="aura-label"><span class="aura-section-index">01</span>REFERENCES · 6 SLOTS</span><button class="aura-pill" id="fb-clear-all">CLEAR ALL</button></div>
                                <div class="aura-ref-grid">${refCards}</div>
                            </div>
                            <div class="aura-panel">
                                <div class="aura-section-title"><span class="aura-label"><span class="aura-section-index">02</span>NOTES</span></div>
                                <div class="aura-notes-hint">Notes for the prompt — anything to add or avoid, e.g. matte skin, no shine, soft freckles.</div>
                                <textarea class="aura-textarea" id="fb-notes" rows="3" style="min-height:62px" placeholder="Add details to include or avoid…">${esc(state.notes||"")}</textarea>
                            </div>
                        </div>
                        <div class="aura-face-column">
                            <div class="aura-panel">
                                <div class="aura-section-title"><span class="aura-label"><span class="aura-section-index">03</span>FRAME</span><span class="aura-muted">Output canvas</span></div>
                                <div class="aura-frame-pills" id="fb-frame">${ratioPresets.map(([v,label])=>`<button class="aura-pill ${state.frame===v?"active":""}" data-val="${v}">${label}</button>`).join("")}</div>
                                <div class="aura-ratio-preview"><div class="aura-ratio-frame" id="fb-ratio-frame"></div></div>
                                <div class="aura-number-grid">
                                    <label><span class="aura-label">WIDTH · PX</span><input class="aura-number" id="fb-width" type="number" min="512" max="7680" step="32" value="${esc(width)}"></label>
                                    <label><span class="aura-label">HEIGHT · PX</span><input class="aura-number" id="fb-height" type="number" min="512" max="7680" step="32" value="${esc(height)}"></label>
                                </div>
                                <div class="aura-inline-stat"><strong id="fb-resolution-summary">${width} × ${height} · ${megapixels} MP</strong><span>H3 IMAGE</span></div>
                                <div class="aura-frame-help">Custom dimensions are snapped to a 32 px grid. H3 Image is tuned for approximately 4–20 MP canvases.</div>
                            </div>
                            <div class="aura-panel">
                                <div class="aura-section-title"><span class="aura-label"><span class="aura-section-index">04</span>SIMILARITY</span><strong class="aura-inline-stat" id="fb-sim-value">${esc(state.similarity)}%</strong></div>
                                <div class="aura-sim-endpoints"><span>MORE VARIATION</span><span>NEAR TWIN</span></div>
                                <input class="aura-slider" id="fb-similarity" type="range" min="50" max="100" step="1" value="${esc(state.similarity)}">
                                <div class="aura-stat">Higher values emphasize the face shape and distinctive traits in your references. This is prompt guidance, not a latent-strength control.</div>
                            </div>
                            <div class="aura-panel">
                                <div class="aura-section-title"><span class="aura-label"><span class="aura-section-index">05</span>GENERATIONS</span><span class="aura-muted">Independent H3 runs</span></div>
                                <div class="aura-generation-pills" id="fb-generations">${[1,2,3,4].map(v=>`<button class="aura-pill ${Number(state.generations)===v?"active":""}" data-val="${v}">${v}</button>`).join("")}</div>
                                <div class="aura-muted">Every candidate is rendered separately · batch size 1</div>
                                <div class="aura-label">BASE SEED · BLANK = RANDOM</div>
                                <input class="aura-number aura-number-seed" id="fb-seed" type="number" min="0" step="1" placeholder="Random" value="${esc(state.seed??"")}">
                            </div>
                        </div>
                    </div>
                    <div class="aura-face-actions">
                        <div class="aura-face-pipeline"><span>QWEN 3.8 · 27B PROMPT ENHANCER</span><span class="pipe-arrow">→</span><span>MINIMAX H3 IMAGE</span><span class="aura-muted">6 STEPS · CFG 1.0</span></div>
                        <button class="aura-run-btn" id="fb-run">▶ GENERATE ${esc(state.generations)} TAKE${Number(state.generations)===1?"":"S"}</button>
                    </div>`;
            } else {
                const editFile = state.edit_source_file;
                const editImage = editFile ? `<img src="${esc(safeFileUrl(editFile))}" alt="Edit source">` : `<span>UPLOAD CANDIDATE<br>OR USE EDIT THIS IN GALLERY</span>`;
                content = `
                    <div class="aura-grid two">
                        <div class="aura-panel"><div class="aura-label"><span class="aura-section-index">01</span>CHOSEN CANDIDATE</div>
                            <div class="aura-ref-preview" style="height:250px">${editImage}</div>
                            <button class="aura-run-btn" id="fb-edit-upload">REPLACE EDIT SOURCE</button>
                            <input type="file" accept="image/*" id="fb-edit-file" style="display:none">
                            <div class="aura-muted">Select a candidate from the Aura Gallery using EDIT THIS.</div>
                        </div>
                        <div class="aura-panel"><div class="aura-label"><span class="aura-section-index">02</span>IDENTITY-LOCK EDIT</div>
                            <textarea class="aura-textarea" id="fb-edit-prompt" rows="6">${esc(state.edit_prompt||"")}</textarea>
                            <div class="aura-label">MARK REFERENCE · OPTIONAL</div>
                            <button class="aura-mini-btn" id="fb-mark-upload">${state.mark_reference_file?"REPLACE MARK REFERENCE":"UPLOAD MARK REFERENCE"}</button>
                            <input type="file" accept="image/*" id="fb-mark-file" style="display:none">
                            <button class="aura-run-btn" id="fb-run">▶ RUN · EDIT THIS</button>
                        </div>
                    </div>`;
            }
            container.innerHTML = header + content;
            bindInput("#fb-name", "character_name");
            bindInput("#fb-notes", "notes");
            bindInput("#fb-edit-prompt", "edit_prompt");
            bindInput("#fb-seed", "seed");
            bindPills("#fb-gender", "gender", false);
            bindPills("#fb-mode", "mode", true);
            bindPills("#fb-generations", "generations", false);

            const frameDefaults = {"1:1":[2048,2048], "4:5":[1792,2240], "3:4":[1728,2304], "2:3":[1664,2496]};
            const snap32 = n => Math.max(512, Math.min(7680, Math.round(Number(n)/32)*32));
            const updateFramePreview = () => {
                const w = snap32(state.width || 2048), h = snap32(state.height || 2048);
                const box = container.querySelector("#fb-ratio-frame");
                if (box) {
                    const scale = Math.min(176 / w, 94 / h);
                    box.style.width = `${Math.max(20, Math.round(w*scale))}px`;
                    box.style.height = `${Math.max(20, Math.round(h*scale))}px`;
                }
                const summary = container.querySelector("#fb-resolution-summary");
                if (summary) summary.textContent = `${w} × ${h} · ${(w*h/1e6).toFixed(2)} MP`;
            };
            container.querySelectorAll("#fb-frame .aura-pill").forEach(button => button.addEventListener("click", () => {
                state.frame = button.dataset.val;
                [state.width,state.height] = frameDefaults[state.frame];
                renderFace(); syncState();
            }));
            const updateResolution = () => {
                const w = Number(container.querySelector("#fb-width")?.value);
                const h = Number(container.querySelector("#fb-height")?.value);
                if (!Number.isFinite(w) || !Number.isFinite(h) || w < 1 || h < 1) return;
                state.frame = "CUSTOM";
                state.width = w; state.height = h;
                container.querySelectorAll("#fb-frame .aura-pill").forEach(b=>b.classList.remove("active"));
                updateFramePreview(); syncState();
            };
            const commitResolution = () => {
                const w = snap32(container.querySelector("#fb-width")?.value || state.width);
                const h = snap32(container.querySelector("#fb-height")?.value || state.height);
                state.width = w; state.height = h; state.frame = "CUSTOM";
                if (container.querySelector("#fb-width")) container.querySelector("#fb-width").value = w;
                if (container.querySelector("#fb-height")) container.querySelector("#fb-height").value = h;
                updateFramePreview(); syncState();
            };
            container.querySelector("#fb-width")?.addEventListener("input", updateResolution);
            container.querySelector("#fb-height")?.addEventListener("input", updateResolution);
            container.querySelector("#fb-width")?.addEventListener("change", commitResolution);
            container.querySelector("#fb-height")?.addEventListener("change", commitResolution);
            updateFramePreview();

            container.querySelector("#fb-similarity")?.addEventListener("input", e=>{
                state.similarity=Number(e.target.value);
                const label=container.querySelector("#fb-sim-value"); if(label) label.textContent=`${state.similarity}%`;
                syncState();
            });
            container.querySelectorAll("[data-upload-ref]").forEach(button=>button.addEventListener("click",()=>{
                const i=Number(button.dataset.uploadRef); container.querySelector(`[data-ref-file="${i}"]`)?.click();
            }));
            const uploadRefAt = async (file, i) => {
                try { state.reference_files[i]=await uploadAuraImage(file); renderFace(); syncState(); }
                catch(err){ alert(`Aura reference upload failed: ${err.message}`); }
            };
            container.querySelectorAll("[data-ref-file]").forEach(input=>input.addEventListener("change",async e=>{
                const file=e.target.files?.[0]; if(file) await uploadRefAt(file, Number(e.target.dataset.refFile));
            }));
            container.querySelectorAll("[data-ref-card]").forEach(card=>{
                card.addEventListener("dragover",e=>{e.preventDefault();card.classList.add("dragging");});
                card.addEventListener("dragleave",()=>card.classList.remove("dragging"));
                card.addEventListener("drop",async e=>{
                    e.preventDefault();card.classList.remove("dragging");
                    const file=Array.from(e.dataTransfer?.files||[]).find(f=>f.type.startsWith("image/"));
                    if(file) await uploadRefAt(file, Number(card.dataset.refCard));
                });
            });
            container.querySelectorAll("[data-add-tag]").forEach(button=>button.addEventListener("click",()=>{
                const i=Number(button.dataset.addTag), picker=container.querySelector(`[data-tag-picker="${i}"]`);
                if(picker) picker.style.display=picker.style.display==="none"?"block":"none";
            }));
            container.querySelectorAll("[data-tag-picker]").forEach(select=>select.addEventListener("change",e=>{
                const i=Number(e.target.dataset.tagPicker), tag=e.target.value; if(!tag) return;
                state.ref_tags[i]=Array.isArray(state.ref_tags[i])?state.ref_tags[i]:[];
                if(!state.ref_tags[i].includes(tag)) state.ref_tags[i].push(tag);
                renderFace(); syncState();
            }));
            container.querySelectorAll("[data-remove-tag]").forEach(button=>button.addEventListener("click",()=>{
                const i=Number(button.dataset.removeTag), tag=button.dataset.tag;
                state.ref_tags[i]=(state.ref_tags[i]||[]).filter(x=>x!==tag); renderFace(); syncState();
            }));
            container.querySelector("#fb-clear-all")?.addEventListener("click",()=>{
                state.reference_files=[null,null,null,null,null,null]; state.ref_tags=[[],[],[],[],[],[]]; renderFace(); syncState();
            });
            container.querySelector("#fb-edit-upload")?.addEventListener("click",()=>container.querySelector("#fb-edit-file")?.click());
            container.querySelector("#fb-mark-upload")?.addEventListener("click",()=>container.querySelector("#fb-mark-file")?.click());
            container.querySelector("#fb-edit-file")?.addEventListener("change",async e=>{
                const file=e.target.files?.[0]; if(!file) return;
                try { state.edit_source_file=await uploadAuraImage(file); renderFace(); syncState(); }
                catch(err){ alert(`Aura edit-source upload failed: ${err.message}`); }
            });
            container.querySelector("#fb-mark-file")?.addEventListener("change",async e=>{
                const file=e.target.files?.[0]; if(!file) return;
                try { state.mark_reference_file=await uploadAuraImage(file); renderFace(); syncState(); }
                catch(err){ alert(`Aura mark-reference upload failed: ${err.message}`); }
            });
            container.querySelector("#fb-run")?.addEventListener("click",queue);
            syncState();
        };

        const renderBody = () => {
            const header = `
                <div class="aura-topbar">
                    <div><div class="aura-label">CHARACTER NAME</div><input class="aura-input" id="bb-name" value="${esc(state.character_name)}"></div>
                    ${pillGroup("bb-gender", [["WOMAN","♀ WOMAN"],["MAN","♂ MAN"]], state.gender)}
                    ${pillGroup("bb-mode", [["CREATE","✦ CREATE"],["EDIT","✎ EDIT"]], state.mode)}
                    <span class="aura-label">MINIMAX H3</span>
                </div>`;
            const bodyFields = Object.entries(BODY_OPTIONS).map(([part, options]) => `
                <label class="aura-hotspot ${["BUST","STOMACH","GLUTES"].includes(part) ? "right" : "left"}"
                       style="${HOTSPOT_COORDS[part]}">
                    <span class="aura-label">${esc(part)}</span>
                    <select class="aura-select bb-part" data-part="${esc(part)}">
                        ${options.map(option => `<option ${state.body_parts[part]===option?"selected":""}>${esc(option)}</option>`).join("")}
                    </select>
                </label>`).join("");
            let content = "";
            if (state.mode === "CREATE") {
                content = `
                    <div class="aura-grid three">
                        <div class="aura-panel">
                            <div class="aura-label">01 CHARACTER FACE</div>
                            ${slot("FACE FRONT", "Connect locked face to face_front")}
                            <div class="aura-label">02 OUTFIT</div><input class="aura-input" id="bb-outfit" value="${esc(state.outfit)}">
                            <div class="aura-label">03 NOTES</div><textarea class="aura-textarea" id="bb-notes">${esc(state.notes)}</textarea>
                        </div>
                        <div class="aura-panel" style="grid-column:span 2">
                            <div class="aura-section-title"><span class="aura-label">04 BODY PROPORTIONS · SELECT BODY HOTSPOTS</span><button class="aura-pill" id="bb-reset">RESET</button></div>
                            <div class="aura-silhouette-wrap">
                                <svg viewBox="0 0 100 260" fill="none" stroke="#697181" stroke-width="2.2" stroke-linecap="round">
                                    <circle cx="50" cy="24" r="14"/>
                                    <path d="M34 48 C30 75 36 105 34 130 C28 160 32 210 36 250 M66 48 C70 75 64 105 66 130 C72 160 68 210 64 250 M34 48 Q50 42 66 48 M34 130 Q50 136 66 130 M36 250 Q50 256 64 250"/>
                                    <path d="M34 66 L20 128 M66 66 L80 128" opacity=".55"/>
                                </svg>
                                ${bodyFields}
                            </div>
                            <div class="aura-label">ADDITIONAL BODY DETAILS</div>
                            <textarea class="aura-textarea" id="bb-extra">${esc(state.extra_body)}</textarea>
                        </div>
                    </div>
                    <div class="aura-grid three" style="margin-top:10px">
                        <div class="aura-panel"><div class="aura-label">05 FRAME</div>
                            ${pillGroup("bb-frame", [["9:16","▯ 9:16"],["3:4","▭ 3:4"]], state.frame)}
                        </div>
                        <div class="aura-panel"><div class="aura-label">06 GENERATIONS</div>
                            ${pillGroup("bb-generations", [[1,"1"],[2,"2"],[3,"3"],[4,"4"]], state.generations)}
                        </div>
                        <div class="aura-panel"><div class="aura-label">OUTPUT</div>
                            <button class="aura-run-btn" id="bb-run">▶ GENERATE BODY</button>
                        </div>
                    </div>`;
            } else {
                content = `
                    <div class="aura-grid three">
                        <div class="aura-panel"><div class="aura-label">01 IMAGE TO EDIT</div>
                            ${slot("EDIT SOURCE", "Connect edit_source IMAGE input")}
                        </div>
                        <div class="aura-panel"><div class="aura-label">02 OPTIONAL VISUAL REFERENCE</div>
                            ${slot("EDIT REFERENCE", "Connect edit_reference IMAGE input")}
                        </div>
                        <div class="aura-panel"><div class="aura-label">03 WHAT TO CHANGE</div>
                            <textarea class="aura-textarea" id="bb-edit" rows="5">${esc(state.edit_prompt)}</textarea>
                            <button class="aura-run-btn" id="bb-run">▶ REFINE BODY</button>
                        </div>
                    </div>`;
            }
            container.innerHTML = header + content;
            bindInput("#bb-name", "character_name");
            bindInput("#bb-outfit", "outfit");
            bindInput("#bb-notes", "notes");
            bindInput("#bb-extra", "extra_body");
            bindInput("#bb-edit", "edit_prompt");
            bindPills("#bb-gender", "gender");
            bindPills("#bb-mode", "mode");
            bindPills("#bb-frame", "frame");
            bindPills("#bb-generations", "generations", false);
            container.querySelectorAll(".bb-part").forEach(select => select.addEventListener("change", e => {
                state.body_parts[e.target.dataset.part] = e.target.value; syncState();
            }));
            container.querySelector("#bb-reset")?.addEventListener("click", () => {
                Object.keys(state.body_parts).forEach(key => state.body_parts[key] = "Auto"); render();
            });
            container.querySelector("#bb-run")?.addEventListener("click", queue);
        };

        const renderSheet = () => {
            const header = `
                <div class="aura-topbar">
                    <div><div class="aura-label">CHARACTER</div><input class="aura-input" id="sh-name" value="${esc(state.character_name)}"></div>
                    ${pillGroup("sh-tabs", [["ANGLES","◉ ANGLES · 10"],["EXPRESSIONS","☺ EXPRESSIONS · 8"]], state.active_tab)}
                    <label class="aura-toggle"><input type="checkbox" id="sh-hair" ${state.hair_lock ? "checked" : ""}> HAIR LOCK</label>
                    <span class="aura-label">MINIMAX H3</span>
                </div>`;
            let tiles = "";
            if (state.active_tab === "ANGLES") {
                tiles = `<div class="aura-panel">
                    <div class="aura-label">01 ANGLES · SEQUENTIAL DEPENDENCY TREE</div>
                    <div class="aura-grid two">
                        ${slot("FACE FRONT · ROOT", "Connect face_front IMAGE input")}
                        ${slot("BODY FRONT · ROOT", "Connect body_front IMAGE input")}
                    </div>
                    <div class="aura-tile-grid" style="margin-top:10px">
                        ${ANGLE_TILES.map(([key,label]) => `<button class="aura-tile" data-tile="${key}">▶ ${esc(label)}</button>`).join("")}
                    </div>
                </div>`;
            } else {
                tiles = `<div class="aura-panel">
                    <div class="aura-label">02 EXPRESSIONS · FACE FRONT IDENTITY</div>
                    <div class="aura-tile-grid">
                        ${EXPRESSION_TILES.map(key => `<button class="aura-tile" data-tile="${esc(key)}">▶ ${esc(key)}</button>`).join("")}
                    </div>
                </div>`;
            }
            container.innerHTML = header + tiles + `
                <div class="aura-grid three" style="margin-top:10px">
                    <button class="aura-run-btn" id="sh-generate">▶ GENERATE ALL ${state.active_tab}</button>
                    <button class="aura-run-btn" id="sh-view">▦ VIEW SHEET</button>
                    <div class="aura-muted">Generated images and the 20-tile master sheet are saved under ComfyUI/output/${esc(state.character_name)}_Sheet/.</div>
                </div>`;
            bindInput("#sh-name", "character_name");
            bindPills("#sh-tabs", "active_tab");
            container.querySelector("#sh-hair")?.addEventListener("change", e => { state.hair_lock = e.target.checked; syncState(); });
            container.querySelectorAll("[data-tile]").forEach(button => button.addEventListener("click", () => {
                state.selected_tile = button.dataset.tile; queue();
            }));
            container.querySelector("#sh-generate")?.addEventListener("click", () => {
                state.selected_tile = state.active_tab === "ANGLES" ? "ALL_ANGLES" : "ALL_EXPRESSIONS";
                queue();
            });
            container.querySelector("#sh-view")?.addEventListener("click", () => {
                state.selected_tile = "VIEW_SHEET";
                queue();
            });
        };

        const renderContent = () => {
            const header = `
                <div class="aura-topbar">
                    <div><div class="aura-label">CHARACTER</div><input class="aura-input" id="cg-name" value="${esc(state.character_name)}"></div>
                    ${pillGroup("cg-mode", [["REFERENCE","⧉ RECREATE REFERENCE"],["PROMPT","✎ CUSTOM PROMPT"]], state.mode)}
                    <span class="aura-label">MINIMAX H3</span>
                </div>`;
            const body = `
                <div class="aura-panel" style="margin-bottom:10px">
                    <div class="aura-label">01 CHARACTER DNA PACK</div>
                    <div class="aura-grid five">
                        ${slot("FACE FRONT", "face_front")}
                        ${slot("ANGLE FACE", "angle_face")}
                        ${slot("EXPRESSION", "expression_face")}
                        ${slot("HEADLESS BODY", "headless_body")}
                        ${slot("SCENE / OUTFIT", "scene_reference · outfit_reference")}
                    </div>
                    <div class="aura-muted">Connect the matching IMAGE inputs. Face references control identity; the headless body controls proportions.</div>
                </div>
                <div class="aura-grid three">
                    <div class="aura-panel">
                        <div class="aura-label">${state.mode === "REFERENCE" ? "02 SCENE REFERENCE" : "02 CUSTOM SCENE PROMPT"}</div>
                        ${state.mode === "REFERENCE"
                            ? slot("SCENE REFERENCE", "Connect scene_reference IMAGE input")
                            : `<textarea class="aura-textarea" id="cg-prompt" rows="7" placeholder="Describe the desired scene...">${esc(state.custom_prompt)}</textarea>`}
                        <div class="aura-label">EXTRA DIRECTION</div>
                        <textarea class="aura-textarea" id="cg-notes" rows="3">${esc(state.scene_notes)}</textarea>
                    </div>
                    <div class="aura-panel">
                        <div class="aura-section-title"><span class="aura-label">03 OUTFIT SWAP</span>
                        <label class="aura-toggle"><input type="checkbox" id="cg-swap" ${state.outfit_swap ? "checked" : ""}> ${state.outfit_swap ? "ON" : "OFF"}</label></div>
                        ${slot("OUTFIT REFERENCE", "Connect outfit_reference IMAGE input")}
                        <div class="aura-muted">When enabled, the outfit reference takes priority over the scene reference outfit.</div>
                    </div>
                    <div class="aura-panel">
                        <div class="aura-label">04 FRAME</div>
                        ${pillGroup("cg-frame", [["3:4","▭ 3:4"],["9:16","▯ 9:16"],["1:1","□ 1:1"]], state.frame)}
                        <div class="aura-label">05 GENERATIONS</div>
                        ${pillGroup("cg-generations", [[1,"1"],[2,"2"],[3,"3"],[4,"4"]], state.generations)}
                        <button class="aura-run-btn" id="cg-run">▶ GENERATE CONTENT</button>
                    </div>
                </div>`;
            container.innerHTML = header + body;
            bindInput("#cg-name", "character_name");
            bindInput("#cg-prompt", "custom_prompt");
            bindInput("#cg-notes", "scene_notes");
            bindPills("#cg-mode", "mode");
            bindPills("#cg-frame", "frame");
            bindPills("#cg-generations", "generations", false);
            container.querySelector("#cg-swap")?.addEventListener("change", e => { state.outfit_swap = e.target.checked; render(); });
            container.querySelector("#cg-run")?.addEventListener("click", queue);
        };

        const renderers = {Face:renderFace, Body:renderBody, Sheet:renderSheet, Content:renderContent};
        const render = () => { syncState(); renderers[kind](); syncState(); };
        render();

        const auraWidget = this.addDOMWidget(`aura_${kind.toLowerCase()}_ui`, "div", container, { hideInPanel: true });
        const initialWidth = kind === "Face" ? 1240 : (kind === "Sheet" ? 850 : 830);
        this.setSize([initialWidth, kind === "Face" ? 820 : (kind === "Sheet" ? 660 : 560)]);
        if (auraWidget) auraWidget.width = initialWidth - 24;
        const auraResize = this.onResize;
        this.onResize = function(size) {
            if (auraResize) auraResize.apply(this, arguments);
            const width = Math.max(560, Number(size?.[0] || this.size?.[0] || initialWidth) - 24);
            container.style.width = `${width}px`;
            if (auraWidget) auraWidget.width = width;
        };
        container.style.width = `${initialWidth - 24}px`;
    };
}


function attachGalleryUI(nodeType) {
    const originalCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function() {
        if (originalCreated) originalCreated.apply(this, arguments);
        const container = document.createElement("div");
        container.className = "aura-gallery";
        container.style.width = "520px";
        container.innerHTML = `<div class="aura-section-title"><strong>AURA AI · RESULTS</strong><span class="aura-label" id="ag-count">WAITING FOR RESULTS</span></div><div id="ag-body" class="aura-muted" style="padding:12px 0">Run Face Builder to see candidate images here.</div>`;
        const galleryWidget = this.addDOMWidget("aura_gallery_ui", "div", container, { hideInPanel: true });
        this.setSize([620, 720]);
        if (galleryWidget) galleryWidget.width = 596;
        const galleryResize = this.onResize;
        this.onResize = function(size) {
            if (galleryResize) galleryResize.apply(this, arguments);
            const width = Math.max(420, Number(size?.[0] || this.size?.[0] || 620) - 24);
            container.style.width = `${width}px`;
            if (galleryWidget) galleryWidget.width = width;
        };
        container.style.width = "596px";
        this._auraGalleryFiles = [];
        this._auraGallerySelected = 0;
        const body = () => container.querySelector("#ag-body");
        const viewUrl = file => {
            const q = new URLSearchParams({filename:file.filename,subfolder:file.subfolder||"",type:file.type||"output"});
            return api.apiURL(`/view?${q.toString()}`);
        };
        const downloadFile = async file => {
            const response = await api.fetchApi(`/view?${new URLSearchParams({filename:file.filename,subfolder:file.subfolder||"",type:file.type||"output"}).toString()}&download=1`);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob); const a=document.createElement("a");
            a.href=url; a.download=file.filename; a.click(); URL.revokeObjectURL(url);
        };
        const showGrid = () => {
            const files=this._auraGalleryFiles||[];
            container.querySelector("#ag-count").textContent=`${files.length} TAKE${files.length===1?"":"S"}`;
            if(!files.length){ body().textContent="Run Face Builder to see candidate images here."; return; }
            body().innerHTML=`<div class="aura-gallery-grid">${files.map((f,i)=>`<div class="aura-gallery-card" data-gallery-index="${i}"><img src="${viewUrl(f)}"><span>0${i+1} · SELECT</span></div>`).join("")}</div><div class="aura-gallery-actions"><button class="primary" id="ag-regenerate">REGENERATE</button><button id="ag-download-all">DOWNLOAD ALL</button></div>`;
            body().querySelectorAll("[data-gallery-index]").forEach(el=>el.addEventListener("click",()=>{this._auraGallerySelected=Number(el.dataset.galleryIndex);showDetail.call(this);}));
            body().querySelector("#ag-regenerate")?.addEventListener("click",()=>app.queuePrompt(0,1));
            body().querySelector("#ag-download-all")?.addEventListener("click",async()=>{for(const f of files) await downloadFile(f);});
        };
        const showDetail = async () => {
            const files=this._auraGalleryFiles||[]; const i=this._auraGallerySelected||0; const file=files[i];
            if(!file) return showGrid();
            body().innerHTML=`<div class="aura-gallery-main"><img src="${viewUrl(file)}"></div><div class="aura-gallery-actions"><button id="ag-back">BACK TO ALL</button><button id="ag-edit">EDIT THIS</button><button class="primary" id="ag-download">DOWNLOAD</button></div>`;
            body().querySelector("#ag-back")?.addEventListener("click",showGrid);
            body().querySelector("#ag-download")?.addEventListener("click",()=>downloadFile(file));
            body().querySelector("#ag-edit")?.addEventListener("click",async()=>{
                try {
                    const resp=await api.fetchApi(`/view?${new URLSearchParams({filename:file.filename,subfolder:file.subfolder||"",type:file.type||"output"}).toString()}`);
                    const blob=await resp.blob(); const form=new FormData(); form.append("image",blob,`Aura_Edit_${Date.now()}.png`);
                    const up=await api.fetchApi("/upload/image",{method:"POST",body:form});
                    if(!up.ok) throw new Error(`Upload failed (${up.status})`);
                    const meta=await up.json();
                    const faceNode=(app.graph?._nodes||[]).find(n=>n.type==="AuraAIFaceBuilder"||n.comfyClass==="AuraAIFaceBuilder");
                    const widget=faceNode?.widgets?.find(w=>w.name==="ui_state_json");
                    if(widget){const st=JSON.parse(widget.value||"{}");st.mode="EDIT";st.edit_source_file=meta;widget.value=JSON.stringify(st);faceNode.setDirtyCanvas?.(true,true);}
                    body().querySelector("#ag-edit").textContent="EDIT SOURCE SENT TO FACE BUILDER";
                } catch(err) { alert(`Could not send candidate to Edit mode: ${err.message}`); }
            });
        };
        this._auraShowGrid = showGrid;
        this._auraSetGalleryFiles = files => { this._auraGalleryFiles=files||[]; this._auraGallerySelected=0; showGrid(); };
    };
    const originalExecuted = nodeType.prototype.onExecuted;
    nodeType.prototype.onExecuted = function(message) {
        if (originalExecuted) originalExecuted.apply(this, arguments);
        const files = message?.images || message?.ui?.images || [];
        this._auraSetGalleryFiles?.(files);
    };
}

app.registerExtension({
    name: "AuraAI.H3.CustomUI",
    async setup() {
        const style = document.createElement("style");
        style.textContent = AURA_CSS;
        document.head.appendChild(style);
    },
    async beforeRegisterNodeDef(nodeType, nodeData) {
        const mapping = {
            AuraAIFaceBuilder: "Face",
            AuraAIBodyBuilder: "Body",
            AuraAICharacterSheet: "Sheet",
            AuraAIContentGenerator: "Content",
        };
        const kind = mapping[nodeData.name];
        if (kind) attachUI(nodeType, nodeData, kind);
        if (nodeData.name === "AuraAIGallery") attachGalleryUI(nodeType);
    },
});
