/**
 * UE5 Blueprint Node Learning Tool — main application logic
 * Features: category nav, subcategory filters, node cards, detail panel, drag & copy, search,
 *           difficulty filter, usage frequency filter, zh/en language toggle
 */

// ============ Global state ============
const state = {
    currentCategory: 'movement',   // Current top-level category id
    currentSubCategory: null,       // Current subcategory (null = all)
    currentView: 'grid',            // View mode: grid | list
    selectedNode: null,             // Selected node id for detail panel
    searchQuery: '',                // Search query string
    isDragging: false,              // Whether a card is being dragged
    // Filter state
    activeDifficulties: new Set(['essential', 'common', 'advanced']),
    usageThreshold: 0,              // Min usage frequency (0 = all)
    // Learning mode
    learningOpen: false,
    learningTrackId: null,
    learningStepIndex: 0,
};

// ============ DOM references ============
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const els = {
    categoryNav: $('#categoryNav'),
    content: $('#content'),
    contentHeader: $('#contentHeader'),
    currentCategory: $('#currentCategory'),
    currentCategoryDesc: $('#currentCategoryDesc'),
    subTags: $('#subTags'),
    nodeGrid: $('#nodeGrid'),
    detailPanel: $('#detailPanel'),
    detailPlaceholder: $('#detailPlaceholder'),
    detailContent: $('#detailContent'),
    closeDetail: $('#closeDetail'),
    detailBadge: $('#detailBadge'),
    detailDiffBadge: $('#detailDiffBadge'),
    detailName: $('#detailName'),
    detailEnName: $('#detailEnName'),
    detailDesc: $('#detailDesc'),
    detailInputs: $('#detailInputs'),
    detailOutputs: $('#detailOutputs'),
    detailTips: $('#detailTips'),
    detailRelated: $('#detailRelated'),
    detailFreqFill: $('#detailFreqFill'),
    detailFreqPercent: $('#detailFreqPercent'),
    btnCopyName: $('#btnCopyName'),
    btnCopyFull: $('#btnCopyFull'),
    searchInput: $('#searchInput'),
    dragGhost: $('#dragGhost'),
    dragGhostText: $('#dragGhostText'),
    toastContainer: $('#toastContainer'),
    // Filters
    btnLangToggle: $('#btnLangToggle'),
    usageSlider: $('#usageSlider'),
    usageValue: $('#usageValue'),
    btnResetFilters: $('#btnResetFilters'),
    filterStats: $('#filterStats'),

    // Learning mode
    btnLearningMode: $('#btnLearningMode'),
    learningOverlay: $('#learningOverlay'),
    learningCloseBtn: $('#learningCloseBtn'),
    learningTrackList: $('#learningTrackList'),
    learningStepList: $('#learningStepList'),
    learningStepMeta: $('#learningStepMeta'),
    learningStepTitle: $('#learningStepTitle'),
    learningDiagram: $('#learningDiagram'),
    learningStepContent: $('#learningStepContent'),
    learningNodesList: $('#learningNodesList'),
    learningPrevStep: $('#learningPrevStep'),
    learningNextStep: $('#learningNextStep'),
    learningMarkStepBtn: $('#learningMarkStepBtn'),
};

// ============ Init ============
function init() {
    renderCategoryNav();
    renderContent();
    bindEvents();
    updateFilterStats();
    // Initial language from i18n
    updateAllI18nElements();
    initLearningMode();
}

// ============ Render left category nav ============
function renderCategoryNav() {
    const counts = {};
    BLUEPRINT_NODES.forEach(n => {
        counts[n.category] = (counts[n.category] || 0) + 1;
    });

    const lang = getCurrentLang();

    els.categoryNav.innerHTML = NODE_CATEGORIES.map(cat => {
        const isActive = cat.id === state.currentCategory;
        const isComing = cat.comingSoon;
        const count = counts[cat.id] || 0;
        const display = getCatDisplay(cat);
        const comingSoonText = i18n('comingSoon');

        return `
            <div class="category-item ${isActive ? 'active' : ''} ${isComing ? 'coming-soon' : ''}"
                 data-category="${cat.id}">
                <span class="cat-icon">${cat.icon}</span>
                <div class="cat-info">
                    <div class="cat-name">${display.name}</div>
                    ${lang === 'zh' ? `<div class="cat-en">${cat.enName}</div>` : ''}
                </div>
                <span class="cat-count">${isComing ? comingSoonText : count}</span>
            </div>
        `;
    }).join('');
}

// ============ Render main content ============
function renderContent() {
    const cat = NODE_CATEGORIES.find(c => c.id === state.currentCategory);
    if (!cat) return;

    const display = getCatDisplay(cat);
    const lang = getCurrentLang();

    // Update header title
    if (lang === 'zh') {
        els.currentCategory.textContent = `${cat.name} (${cat.enName})`;
    } else {
        els.currentCategory.textContent = cat.enName;
    }
    els.currentCategoryDesc.textContent = display.desc;

    // Subcategory chips
    renderSubTags(cat);

    // Node grid
    renderNodes();
}

// ============ Render subcategory chips ============
function renderSubTags(cat) {
    const allText = i18n('allSubCategories');
    const allTag = `<button class="sub-tag ${!state.currentSubCategory ? 'active' : ''}" data-sub="__all__">${allText}</button>`;
    const tags = cat.subCategories.map(sub => {
        const isActive = state.currentSubCategory === sub;
        const count = getFilteredNodesForSubCategory(cat.id, sub).length;
        const displayName = getSubCatDisplay(sub);
        return `<button class="sub-tag ${isActive ? 'active' : ''}" data-sub="${sub}">${displayName} (${count})</button>`;
    }).join('');

    els.subTags.innerHTML = allTag + tags;
}

/**
 * Count nodes in a subcategory that pass current filters
 */
function getFilteredNodesForSubCategory(catId, subCat) {
    return BLUEPRINT_NODES.filter(n => {
        if (n.category !== catId) return false;
        if (n.subCategory !== subCat) return false;
        if (!state.activeDifficulties.has(n.difficulty)) return false;
        if (n.frequency < state.usageThreshold) return false;
        return true;
    });
}

// ============ Render node cards ============
function renderNodes() {
    let nodes = BLUEPRINT_NODES.filter(n => n.category === state.currentCategory);

    // Subcategory filter
    if (state.currentSubCategory) {
        nodes = nodes.filter(n => n.subCategory === state.currentSubCategory);
    }

    // Difficulty filter
    nodes = nodes.filter(n => state.activeDifficulties.has(n.difficulty));

    // Usage frequency filter
    nodes = nodes.filter(n => n.frequency >= state.usageThreshold);

    // Search filter
    if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase();
        nodes = BLUEPRINT_NODES.filter(n => {
            // Still apply difficulty / frequency filters
            if (!state.activeDifficulties.has(n.difficulty)) return false;
            if (n.frequency < state.usageThreshold) return false;
            // Match subcategory id and localized display name
            const subCatDisplay = getSubCatDisplay(n.subCategory).toLowerCase();
            return (
                n.name.toLowerCase().includes(q) ||
                n.enName.toLowerCase().includes(q) ||
                n.description.toLowerCase().includes(q) ||
                (n.descEn && n.descEn.toLowerCase().includes(q)) ||
                n.subCategory.toLowerCase().includes(q) ||
                subCatDisplay.includes(q)
            );
        });
        // Search spans all categories in current results
        const searchLabel = i18n('searchResult');
        els.currentCategory.textContent = `${searchLabel}: "${state.searchQuery}"`;
        els.currentCategoryDesc.textContent = i18n('foundNodes', { count: nodes.length });
        els.subTags.innerHTML = '';
    }

    if (nodes.length === 0) {
        els.nodeGrid.innerHTML = `
            <div class="no-results">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
                    <line x1="8" y1="11" x2="14" y2="11"/>
                </svg>
                <p>${i18n('noResults')}</p>
                <span>${i18n('noResultsHint')}</span>
            </div>
        `;
        updateFilterStats();
        return;
    }

    // Group by subcategory
    const grouped = {};
    nodes.forEach(n => {
        const key = n.subCategory || '其他';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(n);
    });

    let html = '';

    // Type legend
    html += `<div class="type-legend">
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-function)"></div>${i18n('legendFunction')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-event)"></div>${i18n('legendEvent')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-pure)"></div>${i18n('legendPure')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-macro)"></div>${i18n('legendMacro')}</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-variable)"></div>${i18n('legendLatent')}</div>
    </div>`;

    const showGroupHeaders = !state.currentSubCategory && !state.searchQuery;

    for (const [group, groupNodes] of Object.entries(grouped)) {
        if (showGroupHeaders) {
            const groupDisplay = getSubCatDisplay(group);
            html += `<div class="sub-group-title"><span class="group-dot"></span>${groupDisplay}</div>`;
        }
        groupNodes.forEach(node => {
            html += renderNodeCard(node);
        });
    }

    els.nodeGrid.innerHTML = html;
    els.nodeGrid.className = `node-grid ${state.currentView === 'list' ? 'list-view' : ''}`;

    updateFilterStats();
}

// ============ Render a single node card ============
function renderNodeCard(node) {
    const typeClass = `type-${node.type}`;
    const typeLabel = getTypeLabel(node.type);
    const accentColor = getNodeColor(node.type);
    const inputCount = node.inputs.length;
    const outputCount = node.outputs.length;
    const isActive = state.selectedNode === node.id;
    const lang = getCurrentLang();
    const displayName = getNodeDisplayName(node);

    // Difficulty badge
    const diffLabel = getDifficultyLabel(node.difficulty);

    // Frequency bar color
    const freqClass = node.frequency >= 80 ? 'freq-high' : node.frequency >= 50 ? 'freq-mid' : 'freq-low';

    // Pin labels (i18n)
    const inputText = i18n('inputPins');
    const outputText = i18n('outputPins');
    const noPinsText = i18n('noPins');

    return `
        <div class="node-card ${isActive ? 'active' : ''}"
             data-node-id="${node.id}"
             draggable="true"
             style="--card-accent: ${accentColor}"
             title="${i18n('dragHint')}">
            <div class="card-header">
                <div>
                    <span class="card-type ${typeClass}">${typeLabel}</span>
                    <span class="card-diff-badge ${node.difficulty}">${diffLabel}</span>
                </div>
                <button class="card-copy-btn" data-copy="${node.enName}" title="${i18n('copyNodeName')}">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                </button>
            </div>
            <div class="card-name">${displayName.primary}</div>
            ${displayName.secondary ? `<div class="card-en-name">${displayName.secondary}</div>` : `<div class="card-en-name" style="margin-bottom:8px"></div>`}
            <div class="card-desc">${getNodeDesc(node)}</div>
            <div class="card-freq-bar">
                <div class="card-freq-fill ${freqClass}" style="width:${node.frequency}%"></div>
            </div>
            <div class="card-pins">
                ${inputCount > 0 ? `<span class="pin-summary"><span class="pin-dot input"></span>${inputCount} ${inputText}</span>` : ''}
                ${outputCount > 0 ? `<span class="pin-summary"><span class="pin-dot output"></span>${outputCount} ${outputText}</span>` : ''}
                ${inputCount === 0 && outputCount === 0 ? `<span class="pin-summary" style="color:var(--text-muted)">${noPinsText}</span>` : ''}
            </div>
        </div>
    `;
}

// ============ Render detail panel ============
function renderDetail(nodeId) {
    const node = BLUEPRINT_NODES.find(n => n.id === nodeId);
    if (!node) return;

    state.selectedNode = nodeId;

    els.detailPlaceholder.classList.add('hidden');
    els.detailContent.classList.remove('hidden');

    // Type badge
    const typeClass = `type-${node.type}`;
    const typeLabel = getTypeLabel(node.type);
    els.detailBadge.className = `detail-badge card-type ${typeClass}`;
    els.detailBadge.textContent = typeLabel;

    // Difficulty badge
    const diffLabel = getDifficultyLabel(node.difficulty);
    els.detailDiffBadge.className = `detail-diff-badge ${node.difficulty}`;
    els.detailDiffBadge.textContent = diffLabel;

    // Names
    const displayName = getNodeDisplayName(node);
    els.detailName.textContent = displayName.primary;
    els.detailEnName.textContent = displayName.secondary || node.enName;

    // Description & tips
    els.detailDesc.textContent = getNodeDesc(node);
    els.detailTips.textContent = getNodeTips(node);

    // Frequency bar
    els.detailFreqFill.style.width = node.frequency + '%';
    els.detailFreqPercent.textContent = node.frequency + '%';

    // Input pins
    els.detailInputs.innerHTML = node.inputs.length > 0
        ? node.inputs.map(pin => renderPinItem(pin, 'input')).join('')
        : `<p style="color:var(--text-muted); font-size:0.82rem;">${i18n('noInputPins')}</p>`;

    // Output pins
    els.detailOutputs.innerHTML = node.outputs.length > 0
        ? node.outputs.map(pin => renderPinItem(pin, 'output')).join('')
        : `<p style="color:var(--text-muted); font-size:0.82rem;">${i18n('noOutputPins')}</p>`;

    // Related nodes (`related` is an array of node ids)
    els.detailRelated.innerHTML = node.related.map(relatedId => {
        const relatedNode = BLUEPRINT_NODES.find(n => n.id === relatedId);
        if (!relatedNode) return '';
        return `<span class="related-tag" data-node-id="${relatedId}">${relatedNode.enName}</span>`;
    }).filter(html => html).join('');

    // Highlight active card
    $$('.node-card').forEach(card => {
        card.classList.toggle('active', card.dataset.nodeId === nodeId);
    });

    // Copy button handlers
    els.btnCopyName.onclick = () => {
        copyToClipboard(node.enName);
        showToast(`${i18n('copied')}: ${node.enName}`, 'success');
    };

    els.btnCopyFull.onclick = () => {
        const info = formatFullInfo(node);
        copyToClipboard(info);
        showToast(i18n('copiedFull'), 'success');
    };
}

// ============ Render pin row ============
function renderPinItem(pin, direction) {
    const color = getPinColor(pin.type);
    const desc = getPinDesc(pin);
    return `
        <div class="pin-item">
            <div class="pin-color" style="background:${color}"></div>
            <div class="pin-info">
                <span class="pin-name">${pin.name}</span>
                <span class="pin-type">${pin.type}</span>
                <div class="pin-desc">${desc}</div>
            </div>
        </div>
    `;
}

// ============ Event bindings ============
function bindEvents() {
    // Category nav
    els.categoryNav.addEventListener('click', (e) => {
        const item = e.target.closest('.category-item');
        if (!item || item.classList.contains('coming-soon')) return;
        state.currentCategory = item.dataset.category;
        state.currentSubCategory = null;
        state.searchQuery = '';
        els.searchInput.value = '';
        renderCategoryNav();
        renderContent();
        closeDetail();
    });

    // Subcategory chip click
    els.subTags.addEventListener('click', (e) => {
        const tag = e.target.closest('.sub-tag');
        if (!tag) return;
        const sub = tag.dataset.sub;
        state.currentSubCategory = sub === '__all__' ? null : sub;
        renderSubTags(NODE_CATEGORIES.find(c => c.id === state.currentCategory));
        renderNodes();
    });

    // Node card click & copy button
    els.nodeGrid.addEventListener('click', (e) => {
        // Copy button
        const copyBtn = e.target.closest('.card-copy-btn');
        if (copyBtn) {
            e.stopPropagation();
            const name = copyBtn.dataset.copy;
            copyToClipboard(name);
            showToast(`${i18n('copied')}: ${name}`, 'success');
            return;
        }

        // Card click → open detail
        const card = e.target.closest('.node-card');
        if (card) {
            renderDetail(card.dataset.nodeId);
        }
    });

    // Close detail
    els.closeDetail.addEventListener('click', closeDetail);

    // Grid / list toggle
    $$('.btn-view').forEach(btn => {
        btn.addEventListener('click', () => {
            state.currentView = btn.dataset.view;
            $$('.btn-view').forEach(b => b.classList.toggle('active', b === btn));
            els.nodeGrid.className = `node-grid ${state.currentView === 'list' ? 'list-view' : ''}`;
        });
    });

    // Search input
    let searchTimer;
    els.searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
            state.searchQuery = e.target.value.trim();
            if (state.searchQuery) {
                renderNodes();
            } else {
                renderContent();
            }
        }, 250);
    });

    // Ctrl+K focuses search
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            els.searchInput.focus();
            els.searchInput.select();
        }
        // Ctrl+L opens learning mode
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
            e.preventDefault();
            openLearningMode();
        }
        if (e.key === 'Escape') {
            if (state.learningOpen) {
                closeLearningMode();
                return;
            }
            els.searchInput.blur();
            if (state.searchQuery) {
                state.searchQuery = '';
                els.searchInput.value = '';
                renderContent();
            }
        }
    });

    // Related-node tag → jump to that node’s detail
    els.detailRelated.addEventListener('click', (e) => {
        const tag = e.target.closest('.related-tag');
        if (!tag) return;
        const nodeId = tag.dataset.nodeId;
        const found = BLUEPRINT_NODES.find(n => n.id === nodeId);
        if (found) {
            renderDetail(found.id);
            const cardEl = $(`.node-card[data-node-id="${found.id}"]`);
            if (cardEl) {
                cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else {
            showToast(i18n('notAvailableYet'), 'info');
        }
    });

    // ============ Language toggle ============
    els.btnLangToggle.addEventListener('click', () => {
        const newLang = getCurrentLang() === 'zh' ? 'en' : 'zh';
        setLanguage(newLang);
        // Re-render everything
        renderCategoryNav();
        renderContent();
        // Refresh detail if a node is selected
        if (state.selectedNode) {
            renderDetail(state.selectedNode);
        }
        showToast(i18n('langSwitched'), 'info');
    });

    // ============ Difficulty checkboxes ============
    $$('.diff-checkbox').forEach(cb => {
        cb.addEventListener('change', () => {
            if (cb.checked) {
                state.activeDifficulties.add(cb.value);
            } else {
                state.activeDifficulties.delete(cb.value);
            }
            renderContent();
        });
    });

    // ============ Usage frequency slider ============
    els.usageSlider.addEventListener('input', () => {
        state.usageThreshold = parseInt(els.usageSlider.value);
        if (state.usageThreshold === 0) {
            els.usageValue.textContent = i18n('usageAll');
        } else {
            els.usageValue.textContent = i18n('usageThreshold', { value: state.usageThreshold });
        }
        renderContent();
    });

    // ============ Reset filters ============
    els.btnResetFilters.addEventListener('click', () => {
        state.activeDifficulties = new Set(['essential', 'common', 'advanced']);
        state.usageThreshold = 0;
        els.usageSlider.value = 0;
        els.usageValue.textContent = i18n('usageAll');
        $$('.diff-checkbox').forEach(cb => { cb.checked = true; });
        renderContent();
    });

    // ============ Drag & drop ============
    els.nodeGrid.addEventListener('dragstart', (e) => {
        const card = e.target.closest('.node-card');
        if (!card) return;

        const nodeId = card.dataset.nodeId;
        const node = BLUEPRINT_NODES.find(n => n.id === nodeId);
        if (!node) return;

        state.isDragging = true;
        card.classList.add('dragging');

        // Drag payload: node enName (paste into Blueprint search)
        e.dataTransfer.setData('text/plain', node.enName);
        e.dataTransfer.effectAllowed = 'copy';

        // Custom drag image
        els.dragGhost.classList.remove('hidden');
        els.dragGhostText.textContent = node.enName;
        e.dataTransfer.setDragImage(els.dragGhost, 0, 0);

        // Hide ghost after one frame (browser captured drag image)
        requestAnimationFrame(() => {
            els.dragGhost.classList.add('hidden');
        });
    });

    els.nodeGrid.addEventListener('dragend', (e) => {
        state.isDragging = false;
        $$('.node-card.dragging').forEach(c => c.classList.remove('dragging'));
        els.dragGhost.classList.add('hidden');
        showToast(i18n('dragTip'), 'info');
    });

    // Allow drop target handling while dragging
    document.addEventListener('dragover', (e) => {
        if (state.isDragging) e.preventDefault();
    });
}

// ============ Learning mode ============
const LEARNING_STORAGE_KEY = 'ue5tool_learning_progress_v1';

function initLearningMode() {
    if (!els.btnLearningMode || !els.learningOverlay) return;

    // Default track: last session or first track
    const tracks = getLearningTracks();
    const progress = loadLearningProgress();
    state.learningTrackId = progress.lastTrackId || tracks[0]?.id || null;
    state.learningStepIndex = Math.max(0, progress.lastStepIndex || 0);

    renderLearningUI();

    els.btnLearningMode.addEventListener('click', () => openLearningMode());
    els.learningCloseBtn?.addEventListener('click', closeLearningMode);

    // Click backdrop to close (not inner shell)
    els.learningOverlay.addEventListener('click', (e) => {
        if (e.target === els.learningOverlay) closeLearningMode();
    });

    els.learningPrevStep?.addEventListener('click', () => moveLearningStep(-1));
    els.learningNextStep?.addEventListener('click', () => moveLearningStep(1));
    els.learningMarkStepBtn?.addEventListener('click', toggleLearningStepDone);

    // Track / step list delegation
    els.learningTrackList?.addEventListener('click', (e) => {
        const item = e.target.closest('.learning-track-item');
        if (!item) return;
        const trackId = item.dataset.trackId;
        if (!trackId) return;
        selectLearningTrack(trackId);
    });

    els.learningStepList?.addEventListener('click', (e) => {
        const item = e.target.closest('.learning-step-item');
        if (!item) return;
        const idx = parseInt(item.dataset.stepIndex);
        if (Number.isNaN(idx)) return;
        selectLearningStep(idx);
    });

    // Node pill → main view + detail
    els.learningNodesList?.addEventListener('click', (e) => {
        const pill = e.target.closest('.learning-node-pill');
        if (!pill) return;
        const nodeId = pill.dataset.nodeId;
        if (!nodeId) return;
        const ok = jumpToNode(nodeId, { closeLearning: true });
        if (!ok) showToast(i18n('learningMissingNode'), 'info');
    });
}

function getLearningTracks() {
    return Array.isArray(window.LEARNING_TRACKS) ? window.LEARNING_TRACKS : [];
}

function loadLearningProgress() {
    try {
        const raw = localStorage.getItem(LEARNING_STORAGE_KEY);
        if (!raw) return { completed: {}, lastTrackId: null, lastStepIndex: 0 };
        const parsed = JSON.parse(raw);
        return {
            completed: parsed.completed || {},
            lastTrackId: parsed.lastTrackId || null,
            lastStepIndex: parsed.lastStepIndex || 0,
        };
    } catch {
        return { completed: {}, lastTrackId: null, lastStepIndex: 0 };
    }
}

function saveLearningProgress(next) {
    localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(next));
}

function openLearningMode(opts = { silent: false }) {
    if (!els.learningOverlay) return;
    state.learningOpen = true;
    els.learningOverlay.classList.remove('hidden');
    els.learningOverlay.setAttribute('aria-hidden', 'false');
    renderLearningUI();
    if (!opts.silent) showToast(i18n('learningOpened'), 'info');
}

function closeLearningMode(opts = { silent: false }) {
    if (!els.learningOverlay) return;
    state.learningOpen = false;
    els.learningOverlay.classList.add('hidden');
    els.learningOverlay.setAttribute('aria-hidden', 'true');
    if (!opts.silent) showToast(i18n('learningClosed'), 'info');
}

function selectLearningTrack(trackId) {
    const tracks = getLearningTracks();
    const found = tracks.find(t => t.id === trackId);
    if (!found) return;
    state.learningTrackId = trackId;
    state.learningStepIndex = 0;
    persistLearningCursor();
    renderLearningUI();
}

function selectLearningStep(stepIndex) {
    const track = getCurrentLearningTrack();
    if (!track) return;
    const clamped = Math.max(0, Math.min(stepIndex, track.steps.length - 1));
    state.learningStepIndex = clamped;
    persistLearningCursor();
    renderLearningUI();
}

function moveLearningStep(delta) {
    const track = getCurrentLearningTrack();
    if (!track) return;
    selectLearningStep(state.learningStepIndex + delta);
}

function getCurrentLearningTrack() {
    const tracks = getLearningTracks();
    return tracks.find(t => t.id === state.learningTrackId) || tracks[0] || null;
}

function getCurrentLearningStep() {
    const track = getCurrentLearningTrack();
    if (!track) return null;
    return track.steps[state.learningStepIndex] || null;
}

function persistLearningCursor() {
    const progress = loadLearningProgress();
    saveLearningProgress({
        ...progress,
        lastTrackId: state.learningTrackId,
        lastStepIndex: state.learningStepIndex,
    });
}

function isLearningStepDone(trackId, stepIndex) {
    const progress = loadLearningProgress();
    const arr = progress.completed?.[trackId] || [];
    return Array.isArray(arr) && arr.includes(stepIndex);
}

function toggleLearningStepDone() {
    const track = getCurrentLearningTrack();
    if (!track) return;
    const progress = loadLearningProgress();
    const arr = Array.isArray(progress.completed?.[track.id]) ? progress.completed[track.id] : [];
    const idx = state.learningStepIndex;
    const exists = arr.includes(idx);
    const nextArr = exists ? arr.filter(i => i !== idx) : [...arr, idx].sort((a, b) => a - b);
    const next = {
        ...progress,
        completed: { ...(progress.completed || {}), [track.id]: nextArr },
        lastTrackId: track.id,
        lastStepIndex: idx,
    };
    saveLearningProgress(next);
    showToast(exists ? i18n('learningStepUndone') : i18n('learningStepDone'), 'success');
    renderLearningUI();
}

function renderLearningUI() {
    const tracks = getLearningTracks();
    const track = getCurrentLearningTrack();
    const step = getCurrentLearningStep();

    if (!els.learningTrackList || !els.learningStepList || !els.learningStepContent) return;

    // Tracks
    els.learningTrackList.innerHTML = tracks.map(t => {
        const active = t.id === track?.id;
        const title = getCurrentLang() === 'en' ? (t.titleEn || t.title) : t.title;
        const desc = getCurrentLang() === 'en' ? (t.descEn || t.desc) : t.desc;
        return `
            <div class="learning-track-item ${active ? 'active' : ''}" data-track-id="${t.id}">
                <div class="learning-track-title">${title}</div>
                <div class="learning-track-desc">${desc}</div>
            </div>
        `;
    }).join('');

    if (!track || !step) {
        els.learningStepList.innerHTML = '';
        els.learningStepTitle.textContent = '';
        els.learningStepMeta.textContent = '';
        els.learningDiagram.innerHTML = '';
        els.learningStepContent.innerHTML = `<p style="color:var(--text-muted)">${i18n('notAvailableYet')}</p>`;
        els.learningNodesList.innerHTML = '';
        return;
    }

    // Steps list
    els.learningStepList.innerHTML = track.steps.map((s, idx) => {
        const active = idx === state.learningStepIndex;
        const done = isLearningStepDone(track.id, idx);
        const title = getCurrentLang() === 'en' ? (s.titleEn || s.title) : s.title;
        return `
            <div class="learning-step-item ${active ? 'active' : ''}" data-step-index="${idx}">
                <span class="learning-step-check ${done ? 'done' : ''}">${done ? '✓' : ''}</span>
                <span class="learning-step-text">${idx + 1}. ${title}</span>
            </div>
        `;
    }).join('');

    // Step meta/title/body
    const stepTitle = getCurrentLang() === 'en' ? (step.titleEn || step.title) : step.title;
    els.learningStepTitle.textContent = stepTitle;
    els.learningStepMeta.textContent = `${track.steps.length ? (state.learningStepIndex + 1) : 0} / ${track.steps.length}`;

    const body = getCurrentLang() === 'en' ? (step.bodyEn || step.bodyZh || '') : (step.bodyZh || '');
    els.learningStepContent.innerHTML = body;

    // Diagram
    els.learningDiagram.innerHTML = renderLearningDiagram(step.diagram || step.nodeIds || []);

    // Node pills
    els.learningNodesList.innerHTML = (step.nodeIds || []).map(id => {
        const node = BLUEPRINT_NODES.find(n => n.id === id);
        const label = node ? node.enName : id;
        const missing = !node;
        return `<span class="learning-node-pill ${missing ? 'missing' : ''}" data-node-id="${id}" title="${missing ? i18n('learningMissingNode') : i18n('dragHint')}">${label}</span>`;
    }).join('');

    // Prev/Next enable
    if (els.learningPrevStep) els.learningPrevStep.disabled = state.learningStepIndex <= 0;
    if (els.learningNextStep) els.learningNextStep.disabled = state.learningStepIndex >= track.steps.length - 1;
}

function renderLearningDiagram(nodeIds) {
    const parts = (nodeIds || []).map((id, idx) => {
        const node = BLUEPRINT_NODES.find(n => n.id === id);
        const label = node ? node.enName : id;
        const klass = node ? `type-${node.type}` : 'missing';
        const pill = `<span class="learning-diagram-pill ${klass}" data-node-id="${id}">${label}</span>`;
        const arrow = idx < nodeIds.length - 1 ? `<span class="learning-diagram-arrow">→</span>` : '';
        return pill + arrow;
    }).join('');
    return `<div class="learning-diagram-row">${parts}</div>`;
}

/**
 * Jump to a node: switch category, render, open detail, scroll into view
 */
function jumpToNode(nodeId, opts = { closeLearning: false }) {
    const node = BLUEPRINT_NODES.find(n => n.id === nodeId);
    if (!node) return false;

    // Optionally exit learning mode
    if (opts.closeLearning) closeLearningMode({ silent: true });

    // Clear search; switch to node’s category
    state.searchQuery = '';
    els.searchInput.value = '';
    state.currentCategory = node.category;
    state.currentSubCategory = null;
    renderCategoryNav();
    renderContent();

    // Open detail and scroll card into view
    renderDetail(node.id);
    const cardEl = document.querySelector(`.node-card[data-node-id="${node.id}"]`);
    if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return true;
}

// ============ Close detail panel ============
function closeDetail() {
    state.selectedNode = null;
    els.detailPlaceholder.classList.remove('hidden');
    els.detailContent.classList.add('hidden');
    $$('.node-card.active').forEach(c => c.classList.remove('active'));
}

// ============ Filter stats label ============
function updateFilterStats() {
    const totalNodes = BLUEPRINT_NODES.filter(n => n.category === state.currentCategory).length;
    const visibleCards = els.nodeGrid.querySelectorAll('.node-card').length;
    els.filterStats.textContent = i18n('showingNodes', { count: visibleCards }) + ` / ${totalNodes}`;
}

// ============ Helpers ============

/** Localized node type label */
function getTypeLabel(type) {
    const keyMap = {
        function: 'typeFunction',
        event: 'typeEvent',
        pure: 'typePure',
        macro: 'typeMacro',
        variable: 'typeLatent'
    };
    return i18n(keyMap[type] || type);
}

/** Localized difficulty label */
function getDifficultyLabel(difficulty) {
    const keyMap = {
        essential: 'diffEssential',
        common: 'diffCommon',
        advanced: 'diffAdvanced'
    };
    return i18n(keyMap[difficulty] || difficulty);
}

/** Accent color for node type */
function getNodeColor(type) {
    const colors = {
        function: 'var(--node-function)',
        event: 'var(--node-event)',
        pure: 'var(--node-pure)',
        macro: 'var(--node-macro)',
        variable: 'var(--node-variable)'
    };
    return colors[type] || 'var(--node-function)';
}

/** Pin color by pin type string */
function getPinColor(type) {
    const t = type.toLowerCase();
    if (t === 'exec') return 'var(--pin-exec)';
    if (t === 'boolean' || t === 'bool') return 'var(--pin-bool)';
    if (t === 'float') return 'var(--pin-float)';
    if (t === 'int' || t === 'integer') return 'var(--pin-int)';
    if (t === 'string' || t === 'name' || t === 'text') return 'var(--pin-string)';
    if (t === 'vector') return 'var(--pin-vector)';
    if (t === 'rotator') return 'var(--pin-rotator)';
    return 'var(--pin-object)';
}

/** Copy text to clipboard */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
    }
}

/** Build plain-text summary for copy */
function formatFullInfo(node) {
    const lang = getCurrentLang();
    const displayName = getNodeDisplayName(node);
    const desc = getNodeDesc(node);
    const tips = getNodeTips(node);

    let info = `=== ${displayName.primary}${displayName.secondary ? ' (' + displayName.secondary + ')' : ''} ===\n`;
    info += `${i18n('fmtType')}: ${getTypeLabel(node.type)}\n`;
    info += `${i18n('fmtCategory')}: ${getSubCatDisplay(node.subCategory)}\n`;
    info += `${i18n('difficultyLabel')}: ${getDifficultyLabel(node.difficulty)}\n`;
    info += `${i18n('frequencyLabel')}: ${node.frequency}%\n\n`;

    info += `📝 ${i18n('fmtDesc')}:\n${desc}\n\n`;

    if (node.inputs.length) {
        info += `📥 ${i18n('fmtInputPins')}:\n`;
        node.inputs.forEach(p => {
            info += `  • ${p.name} (${p.type}): ${getPinDesc(p)}\n`;
        });
        info += '\n';
    }

    if (node.outputs.length) {
        info += `📤 ${i18n('fmtOutputPins')}:\n`;
        node.outputs.forEach(p => {
            info += `  • ${p.name} (${p.type}): ${getPinDesc(p)}\n`;
        });
        info += '\n';
    }

    info += `💡 ${i18n('fmtTips')}:\n${tips}\n\n`;
    // `related` is node ids → resolve to enNames
    const relatedNames = node.related.map(id => {
        const relatedNode = BLUEPRINT_NODES.find(n => n.id === id);
        return relatedNode ? relatedNode.enName : id;
    }).filter(Boolean);
    info += `🔗 ${i18n('fmtRelated')}: ${relatedNames.join(', ')}\n`;
    info += `\n${i18n('fmtSearchInUE')}: ${node.enName}`;

    return info;
}

/** Toast notification */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
        if (toast.parentNode) toast.remove();
    }, 3000);
}

// ============ Boot ============
document.addEventListener('DOMContentLoaded', init);
