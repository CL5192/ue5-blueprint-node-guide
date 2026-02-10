/**
 * UE5 蓝图节点学习工具 - 主逻辑
 * 功能: 分类导航、子分类筛选、节点卡片展示、详情面板、拖拽 & 复制、搜索
 */

// ============ 全局状态 ============
const state = {
    currentCategory: 'movement',   // 当前选中的大类 ID
    currentSubCategory: null,       // 当前选中的子分类 (null=全部)
    currentView: 'grid',            // 视图模式: grid | list
    selectedNode: null,             // 当前选中查看详情的节点 ID
    searchQuery: '',                // 搜索关键词
    isDragging: false               // 是否正在拖拽
};

// ============ DOM 引用 ============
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
    detailName: $('#detailName'),
    detailEnName: $('#detailEnName'),
    detailDesc: $('#detailDesc'),
    detailInputs: $('#detailInputs'),
    detailOutputs: $('#detailOutputs'),
    detailTips: $('#detailTips'),
    detailRelated: $('#detailRelated'),
    btnCopyName: $('#btnCopyName'),
    btnCopyFull: $('#btnCopyFull'),
    searchInput: $('#searchInput'),
    dragGhost: $('#dragGhost'),
    dragGhostText: $('#dragGhostText'),
    toastContainer: $('#toastContainer')
};

// ============ 初始化 ============
function init() {
    renderCategoryNav();
    renderContent();
    bindEvents();
}

// ============ 渲染左侧分类导航 ============
function renderCategoryNav() {
    const counts = {};
    BLUEPRINT_NODES.forEach(n => {
        counts[n.category] = (counts[n.category] || 0) + 1;
    });

    els.categoryNav.innerHTML = NODE_CATEGORIES.map(cat => {
        const isActive = cat.id === state.currentCategory;
        const isComing = cat.comingSoon;
        const count = counts[cat.id] || 0;
        return `
            <div class="category-item ${isActive ? 'active' : ''} ${isComing ? 'coming-soon' : ''}"
                 data-category="${cat.id}">
                <span class="cat-icon">${cat.icon}</span>
                <div class="cat-info">
                    <div class="cat-name">${cat.name}</div>
                    <div class="cat-en">${cat.enName}</div>
                </div>
                <span class="cat-count">${isComing ? '即将推出' : count}</span>
            </div>
        `;
    }).join('');
}

// ============ 渲染主内容区 ============
function renderContent() {
    const cat = NODE_CATEGORIES.find(c => c.id === state.currentCategory);
    if (!cat) return;

    // 更新标题
    els.currentCategory.textContent = `${cat.name} (${cat.enName})`;
    els.currentCategoryDesc.textContent = cat.description;

    // 渲染子分类标签
    renderSubTags(cat);

    // 渲染类型图例
    renderNodes();
}

// ============ 渲染子分类标签 ============
function renderSubTags(cat) {
    const allTag = `<button class="sub-tag ${!state.currentSubCategory ? 'active' : ''}" data-sub="__all__">全部</button>`;
    const tags = cat.subCategories.map(sub => {
        const isActive = state.currentSubCategory === sub;
        const count = BLUEPRINT_NODES.filter(n => n.category === cat.id && n.subCategory === sub).length;
        return `<button class="sub-tag ${isActive ? 'active' : ''}" data-sub="${sub}">${sub} (${count})</button>`;
    }).join('');

    els.subTags.innerHTML = allTag + tags;
}

// ============ 渲染节点卡片 ============
function renderNodes() {
    let nodes = BLUEPRINT_NODES.filter(n => n.category === state.currentCategory);

    // 子分类筛选
    if (state.currentSubCategory) {
        nodes = nodes.filter(n => n.subCategory === state.currentSubCategory);
    }

    // 搜索筛选
    if (state.searchQuery) {
        const q = state.searchQuery.toLowerCase();
        nodes = BLUEPRINT_NODES.filter(n =>
            n.name.toLowerCase().includes(q) ||
            n.enName.toLowerCase().includes(q) ||
            n.description.toLowerCase().includes(q) ||
            n.subCategory.toLowerCase().includes(q)
        );
        // 搜索时显示所有分类的结果
        els.currentCategory.textContent = `搜索: "${state.searchQuery}"`;
        els.currentCategoryDesc.textContent = `找到 ${nodes.length} 个匹配节点`;
        els.subTags.innerHTML = '';
    }

    if (nodes.length === 0) {
        els.nodeGrid.innerHTML = `
            <div class="no-results">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="48" height="48">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
                    <line x1="8" y1="11" x2="14" y2="11"/>
                </svg>
                <p>没有找到匹配的节点</p>
                <span>试试其他关键词或分类</span>
            </div>
        `;
        return;
    }

    // 按子分类分组
    const grouped = {};
    nodes.forEach(n => {
        const key = n.subCategory || '其他';
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push(n);
    });

    let html = '';

    // 类型图例
    html += `<div class="type-legend">
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-function)"></div>函数 (Function)</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-event)"></div>事件 (Event)</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-pure)"></div>纯函数 (Pure)</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-macro)"></div>宏/时间轴 (Macro)</div>
        <div class="legend-item"><div class="legend-dot" style="background:var(--node-variable)"></div>异步 (Latent)</div>
    </div>`;

    const showGroupHeaders = !state.currentSubCategory && !state.searchQuery;

    for (const [group, groupNodes] of Object.entries(grouped)) {
        if (showGroupHeaders) {
            html += `<div class="sub-group-title"><span class="group-dot"></span>${group}</div>`;
        }
        groupNodes.forEach(node => {
            html += renderNodeCard(node);
        });
    }

    els.nodeGrid.innerHTML = html;
    els.nodeGrid.className = `node-grid ${state.currentView === 'list' ? 'list-view' : ''}`;
}

// ============ 渲染单个节点卡片 ============
function renderNodeCard(node) {
    const typeClass = `type-${node.type}`;
    const typeLabel = getTypeLabel(node.type);
    const accentColor = getNodeColor(node.type);
    const inputCount = node.inputs.length;
    const outputCount = node.outputs.length;
    const isActive = state.selectedNode === node.id;

    return `
        <div class="node-card ${isActive ? 'active' : ''}"
             data-node-id="${node.id}"
             draggable="true"
             style="--card-accent: ${accentColor}"
             title="拖拽到 UE5 蓝图编辑器，或点击查看详情">
            <div class="card-header">
                <span class="card-type ${typeClass}">${typeLabel}</span>
                <button class="card-copy-btn" data-copy="${node.enName}" title="复制节点名">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                </button>
            </div>
            <div class="card-name">${node.name}</div>
            <div class="card-en-name">${node.enName}</div>
            <div class="card-desc">${node.description}</div>
            <div class="card-pins">
                ${inputCount > 0 ? `<span class="pin-summary"><span class="pin-dot input"></span>${inputCount} 输入</span>` : ''}
                ${outputCount > 0 ? `<span class="pin-summary"><span class="pin-dot output"></span>${outputCount} 输出</span>` : ''}
                ${inputCount === 0 && outputCount === 0 ? '<span class="pin-summary" style="color:var(--text-muted)">无引脚</span>' : ''}
            </div>
        </div>
    `;
}

// ============ 渲染详情面板 ============
function renderDetail(nodeId) {
    const node = BLUEPRINT_NODES.find(n => n.id === nodeId);
    if (!node) return;

    state.selectedNode = nodeId;

    els.detailPlaceholder.classList.add('hidden');
    els.detailContent.classList.remove('hidden');

    // 标记类型
    const typeClass = `type-${node.type}`;
    const typeLabel = getTypeLabel(node.type);
    els.detailBadge.className = `detail-badge card-type ${typeClass}`;
    els.detailBadge.textContent = typeLabel;

    els.detailName.textContent = node.name;
    els.detailEnName.textContent = node.enName;
    els.detailDesc.textContent = node.description;
    els.detailTips.textContent = node.tips;

    // 输入引脚
    els.detailInputs.innerHTML = node.inputs.length > 0
        ? node.inputs.map(pin => renderPinItem(pin, 'input')).join('')
        : '<p style="color:var(--text-muted); font-size:0.82rem;">无输入引脚（事件节点自动触发）</p>';

    // 输出引脚
    els.detailOutputs.innerHTML = node.outputs.length > 0
        ? node.outputs.map(pin => renderPinItem(pin, 'output')).join('')
        : '<p style="color:var(--text-muted); font-size:0.82rem;">无输出引脚（纯执行节点）</p>';

    // 关联节点
    els.detailRelated.innerHTML = node.related.map(r =>
        `<span class="related-tag" data-search="${r}">${r}</span>`
    ).join('');

    // 更新卡片高亮
    $$('.node-card').forEach(card => {
        card.classList.toggle('active', card.dataset.nodeId === nodeId);
    });

    // 绑定复制按钮
    els.btnCopyName.onclick = () => {
        copyToClipboard(node.enName);
        showToast(`已复制: ${node.enName}`, 'success');
    };

    els.btnCopyFull.onclick = () => {
        const info = formatFullInfo(node);
        copyToClipboard(info);
        showToast('已复制完整信息', 'success');
    };
}

// ============ 渲染引脚条目 ============
function renderPinItem(pin, direction) {
    const color = getPinColor(pin.type);
    return `
        <div class="pin-item">
            <div class="pin-color" style="background:${color}"></div>
            <div class="pin-info">
                <span class="pin-name">${pin.name}</span>
                <span class="pin-type">${pin.type}</span>
                <div class="pin-desc">${pin.desc}</div>
            </div>
        </div>
    `;
}

// ============ 事件绑定 ============
function bindEvents() {
    // 分类导航点击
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

    // 子分类标签点击
    els.subTags.addEventListener('click', (e) => {
        const tag = e.target.closest('.sub-tag');
        if (!tag) return;
        const sub = tag.dataset.sub;
        state.currentSubCategory = sub === '__all__' ? null : sub;
        renderSubTags(NODE_CATEGORIES.find(c => c.id === state.currentCategory));
        renderNodes();
    });

    // 节点卡片点击 & 复制按钮
    els.nodeGrid.addEventListener('click', (e) => {
        // 复制按钮
        const copyBtn = e.target.closest('.card-copy-btn');
        if (copyBtn) {
            e.stopPropagation();
            const name = copyBtn.dataset.copy;
            copyToClipboard(name);
            showToast(`已复制: ${name}`, 'success');
            return;
        }

        // 卡片点击 → 显示详情
        const card = e.target.closest('.node-card');
        if (card) {
            renderDetail(card.dataset.nodeId);
        }
    });

    // 关闭详情
    els.closeDetail.addEventListener('click', closeDetail);

    // 视图切换
    $$('.btn-view').forEach(btn => {
        btn.addEventListener('click', () => {
            state.currentView = btn.dataset.view;
            $$('.btn-view').forEach(b => b.classList.toggle('active', b === btn));
            els.nodeGrid.className = `node-grid ${state.currentView === 'list' ? 'list-view' : ''}`;
        });
    });

    // 搜索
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

    // Ctrl+K 快捷键聚焦搜索
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            els.searchInput.focus();
            els.searchInput.select();
        }
        if (e.key === 'Escape') {
            els.searchInput.blur();
            if (state.searchQuery) {
                state.searchQuery = '';
                els.searchInput.value = '';
                renderContent();
            }
        }
    });

    // 关联节点标签点击 → 搜索
    els.detailRelated.addEventListener('click', (e) => {
        const tag = e.target.closest('.related-tag');
        if (!tag) return;
        const searchTerm = tag.dataset.search;
        // 查找是否在当前数据中
        const found = BLUEPRINT_NODES.find(n => n.enName === searchTerm);
        if (found) {
            renderDetail(found.id);
            // 滚动到对应卡片
            const cardEl = $(`.node-card[data-node-id="${found.id}"]`);
            if (cardEl) {
                cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        } else {
            showToast(`"${searchTerm}" 将在后续版本中添加`, 'info');
        }
    });

    // ============ 拖拽功能 ============
    els.nodeGrid.addEventListener('dragstart', (e) => {
        const card = e.target.closest('.node-card');
        if (!card) return;

        const nodeId = card.dataset.nodeId;
        const node = BLUEPRINT_NODES.find(n => n.id === nodeId);
        if (!node) return;

        state.isDragging = true;
        card.classList.add('dragging');

        // 设置拖拽数据 - 节点英文名（可粘贴到蓝图搜索栏）
        e.dataTransfer.setData('text/plain', node.enName);
        e.dataTransfer.effectAllowed = 'copy';

        // 自定义拖拽图标
        els.dragGhost.classList.remove('hidden');
        els.dragGhostText.textContent = node.enName;
        e.dataTransfer.setDragImage(els.dragGhost, 0, 0);

        // 延迟隐藏 ghost (浏览器已经截图)
        requestAnimationFrame(() => {
            els.dragGhost.classList.add('hidden');
        });
    });

    els.nodeGrid.addEventListener('dragend', (e) => {
        state.isDragging = false;
        $$('.node-card.dragging').forEach(c => c.classList.remove('dragging'));
        els.dragGhost.classList.add('hidden');
        showToast('💡 提示: 在 UE5 蓝图编辑器中右键 → 粘贴节点名搜索', 'info');
    });

    // 阻止拖拽到自身
    document.addEventListener('dragover', (e) => {
        if (state.isDragging) e.preventDefault();
    });
}

// ============ 关闭详情面板 ============
function closeDetail() {
    state.selectedNode = null;
    els.detailPlaceholder.classList.remove('hidden');
    els.detailContent.classList.add('hidden');
    $$('.node-card.active').forEach(c => c.classList.remove('active'));
}

// ============ 工具函数 ============

/** 获取节点类型中文标签 */
function getTypeLabel(type) {
    const labels = {
        function: '函数',
        event: '事件',
        pure: '纯函数',
        macro: '宏',
        variable: '异步'
    };
    return labels[type] || type;
}

/** 获取节点类型对应颜色 */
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

/** 根据引脚类型获取颜色 */
function getPinColor(type) {
    const t = type.toLowerCase();
    if (t === 'exec') return 'var(--pin-exec)';
    if (t === 'boolean' || t === 'bool') return 'var(--pin-bool)';
    if (t === 'float') return 'var(--pin-float)';
    if (t === 'int' || t === 'integer') return 'var(--pin-int)';
    if (t === 'string' || t === 'name' || t === 'text') return 'var(--pin-string)';
    if (t === 'vector') return 'var(--pin-vector)';
    if (t === 'rotator') return 'var(--pin-rotator)';
    // Object 类型 (Actor, Character, Component 等)
    return 'var(--pin-object)';
}

/** 复制到剪贴板 */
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

/** 格式化完整节点信息 (文本格式) */
function formatFullInfo(node) {
    let info = `=== ${node.name} (${node.enName}) ===\n`;
    info += `类型: ${getTypeLabel(node.type)}\n`;
    info += `分类: ${node.subCategory}\n\n`;
    info += `📝 功能描述:\n${node.description}\n\n`;

    if (node.inputs.length) {
        info += `📥 输入引脚:\n`;
        node.inputs.forEach(p => {
            info += `  • ${p.name} (${p.type}): ${p.desc}\n`;
        });
        info += '\n';
    }

    if (node.outputs.length) {
        info += `📤 输出引脚:\n`;
        node.outputs.forEach(p => {
            info += `  • ${p.name} (${p.type}): ${p.desc}\n`;
        });
        info += '\n';
    }

    info += `💡 使用提示:\n${node.tips}\n\n`;
    info += `🔗 常搭配: ${node.related.join(', ')}\n`;
    info += `\n在 UE5 蓝图编辑器中搜索: ${node.enName}`;

    return info;
}

/** 显示 Toast 提示 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    els.toastContainer.appendChild(toast);

    setTimeout(() => {
        if (toast.parentNode) toast.remove();
    }, 3000);
}

// ============ 启动 ============
document.addEventListener('DOMContentLoaded', init);

