import { app } from "../../scripts/app.js";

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
.aura-input, .aura-select, .aura-textarea {
    width: 100%; min-width: 0; box-sizing: border-box;
    background: #0d0e11; color: #e4e6eb; border: 1px solid #30333c;
    border-radius: 6px; padding: 7px 8px; font-size: 11px; outline: none;
}
.aura-textarea { resize: vertical; min-height: 58px; }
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
                character_name: "Aura", gender: "WOMAN", mode: "CREATE", frame: "3:4",
                generations: 4, extra_details: "",
                edit_prompt: "add a small dark brown beauty mark on her left cheekbone",
                ref_tags: ["Face & Eyes", "Hairstyle", "Skin Texture", "Brows & Lips", "Vibe & Lighting"],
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
                    state[property] = button.dataset.val;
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

        const renderFace = () => {
            const head = `
                <div class="aura-topbar">
                    <div><div class="aura-label">CHARACTER NAME</div><input class="aura-input" id="fb-name" value="${esc(state.character_name)}"></div>
                    ${pillGroup("fb-gender", [["WOMAN","♀ WOMAN"],["MAN","♂ MAN"]], state.gender)}
                    ${pillGroup("fb-mode", [["CREATE","✦ CREATE FACE"],["EDIT","✎ EDIT THIS · LOCK"]], state.mode)}
                    <span class="aura-label">MINIMAX H3</span>
                </div>`;
            let content = "";
            if (state.mode === "CREATE") {
                const tagChoices = ["Face & Eyes","Hairstyle","Skin Texture","Brows & Lips","Vibe & Lighting"];
                content = `
                    <div class="aura-panel" style="margin-bottom:10px">
                        <div class="aura-label">01 INSPIRATION REFERENCES · UP TO 5 SLOTS</div>
                        <div class="aura-grid five">
                            ${[0,1,2,3,4].map(i => `
                                <div class="aura-panel">
                                    ${slot(`REF ${i+1}`, `Connect ref_${i+1} IMAGE input`)}
                                    <select class="aura-select fb-tag" data-index="${i}">
                                        ${tagChoices.map(tag => `<option ${state.ref_tags[i]===tag?"selected":""}>${esc(tag)}</option>`).join("")}
                                    </select>
                                </div>`).join("")}
                        </div>
                        <div class="aura-muted">Connect Load Image nodes to the matching IMAGE sockets on the AuraAI Face Builder node.</div>
                    </div>
                    <div class="aura-grid three">
                        <div class="aura-panel"><div class="aura-label">02 EXTRA FACIAL DETAILS</div>
                            <textarea class="aura-textarea" id="fb-details" rows="5" placeholder="Eye colour, freckles, brows, lips...">${esc(state.extra_details)}</textarea>
                        </div>
                        <div class="aura-panel"><div class="aura-label">03 FRAME</div>
                            ${pillGroup("fb-frame", [["3:4","▭ 3:4"],["1:1","□ 1:1"],["9:16","▯ 9:16"]], state.frame)}
                            <div class="aura-muted">Portrait candidate output. The five reference tags tell H3 which trait to prioritize from each image.</div>
                        </div>
                        <div class="aura-panel"><div class="aura-label">04 CANDIDATE OPTIONS</div>
                            ${pillGroup("fb-generations", [[1,"1"],[2,"2"],[3,"3"],[4,"4"]], state.generations)}
                            <button class="aura-run-btn" id="fb-run">▶ GENERATE CANDIDATES</button>
                        </div>
                    </div>`;
            } else {
                content = `
                    <div class="aura-grid three">
                        <div class="aura-panel"><div class="aura-label">01 CHOSEN CANDIDATE FACE</div>
                            ${slot("EDIT SOURCE", "Connect chosen candidate to edit_source")}
                        </div>
                        <div class="aura-panel"><div class="aura-label">02 MARK REFERENCE · OPTIONAL</div>
                            ${slot("MARK REFERENCE", "Connect mark_reference IMAGE input")}
                            <div class="aura-label">03 IDENTITY-LOCK INSTRUCTION</div>
                            <textarea class="aura-textarea" id="fb-edit" rows="4">${esc(state.edit_prompt)}</textarea>
                        </div>
                        <div class="aura-panel"><div class="aura-label">04 IDENTITY LOCK</div>
                            <div class="aura-muted">Keeps face geometry, eyes, nose, lips, hair strands, studio lighting and background except for the requested edit.</div>
                            <button class="aura-run-btn" id="fb-run">▶ LOCK FACE IDENTITY</button>
                        </div>
                    </div>`;
            }
            container.innerHTML = head + content;
            bindInput("#fb-name", "character_name");
            bindInput("#fb-details", "extra_details");
            bindInput("#fb-edit", "edit_prompt");
            container.querySelectorAll(".fb-tag").forEach(select => select.addEventListener("change", e => {
                state.ref_tags[Number(e.target.dataset.index)] = e.target.value; syncState();
            }));
            bindPills("#fb-gender", "gender");
            bindPills("#fb-mode", "mode");
            bindPills("#fb-frame", "frame");
            bindPills("#fb-generations", "generations", false);
            container.querySelector("#fb-run")?.addEventListener("click", queue);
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

        this.addDOMWidget(`aura_${kind.toLowerCase()}_ui`, "div", container);
        this.setSize(kind === "Sheet" ? [850, 660] : (kind === "Face" ? [830, 500] : [830, 560]));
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
    },
});
