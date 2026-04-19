/**
 * UE5 Blueprint Node Learning Tool — i18n
 *
 * Supports Chinese (zh) and English (en).
 * Node titles (enName) stay in English in both modes.
 *
 * Usage:
 *   i18n('key')               — string for current language
 *   i18n('key', { count: 5 }) — string with placeholders
 *   setLanguage('en')         — switch language
 *   getCurrentLang()          — current language code
 *   updateAllI18nElements()   — refresh [data-i18n] elements
 */

const I18N_DATA = {
    zh: {
        // === Page title ===
        pageTitle: 'UE5 蓝图节点学习工具',
        pageSubtitle: 'Blueprint Node Learning Tool',

        // === Top bar ===
        searchPlaceholder: '搜索节点名称、功能描述...',
        langToggle: '🌍 English',

        // === Sidebar ===
        sidebarTitle: '节点分类',
        comingSoon: '即将推出',

        // === Filters ===
        filterTitle: '筛选条件',
        difficultyFilter: '难度筛选',
        usageFilter: '使用频率',
        usageAll: '全部',
        usageThreshold: '频率 ≥ {value}',
        resetFilters: '重置筛选',

        // Difficulty levels
        essential: '必学',
        essentialDesc: '初学者必须掌握的核心节点',
        common: '常用',
        commonDesc: '日常开发经常使用',
        advanced: '进阶',
        advancedDesc: '特定场景下使用的专业节点',

        // === Content ===
        viewGrid: '网格视图',
        viewList: '列表视图',
        allSubCategories: '全部',
        noResults: '没有找到匹配的节点',
        noResultsHint: '试试其他关键词、分类或调整筛选条件',
        searchResult: '搜索',
        foundNodes: '找到 {count} 个匹配节点',
        nodeCount: '{count} 个节点',
        showingNodes: '显示 {count} 个节点',

        // Type legend
        legendFunction: '函数 (Function)',
        legendEvent: '事件 (Event)',
        legendPure: '纯函数 (Pure)',
        legendMacro: '宏/时间轴 (Macro)',
        legendLatent: '异步 (Latent)',

        // Node type labels
        typeFunction: '函数',
        typeEvent: '事件',
        typePure: '纯函数',
        typeMacro: '宏',
        typeLatent: '异步',

        // Pins
        inputPins: '输入',
        outputPins: '输出',
        noPins: '无引脚',

        // Card
        dragHint: '拖拽到 UE5 蓝图编辑器，或点击查看详情',
        copyNodeName: '复制节点名',

        // Difficulty badges
        diffEssential: '⭐ 必学',
        diffCommon: '📘 常用',
        diffAdvanced: '🔧 进阶',

        // === Detail panel ===
        detailPlaceholderTitle: '点击任意节点查看详情',
        detailPlaceholderSub: '或拖拽节点到 UE5 蓝图编辑器',
        sectionDesc: '📝 功能描述',
        sectionInputs: '📥 输入引脚',
        sectionOutputs: '📤 输出引脚',
        sectionTips: '💡 使用提示',
        sectionRelated: '🔗 常搭配节点',
        sectionVersion: '📌 版本',
        sectionDifficulty: '📊 难度与频率',
        noInputPins: '无输入引脚（事件节点自动触发）',
        noOutputPins: '无输出引脚（纯执行节点）',
        btnCopyName: '复制节点名（可粘贴到蓝图搜索）',
        btnCopyFull: '复制完整信息',
        difficultyLabel: '难度',
        frequencyLabel: '使用频率',

        // === Toast ===
        copied: '已复制',
        copiedFull: '已复制完整信息',
        dragTip: '💡 提示: 在 UE5 蓝图编辑器中右键 → 粘贴节点名搜索',
        notAvailableYet: '将在后续版本中添加',
        langSwitched: '已切换为中文',

        // === Category names ===
        catCore: '常用基础',
        catMovement: '运动',
        catInput: '输入',
        catMath: '数学',
        catFlow: '流程控制',
        catCollision: '碰撞与检测',
        catAnimation: '动画',

        // === Category descriptions ===
        catCoreDesc: 'BeginPlay、生成/销毁、引用获取、有效性判断、Cast、UI 基础等高频通用节点',
        catMovementDesc: '角色移动、旋转、跳跃等运动相关蓝图节点',
        catInputDesc: '键盘、鼠标、手柄等输入事件节点',
        catMathDesc: '向量运算、数学函数、插值等',
        catFlowDesc: 'Branch、ForLoop、Sequence 等流程控制',
        catCollisionDesc: '碰撞检测、重叠事件、射线检测',
        catAnimationDesc: '动画播放、蒙太奇、混合空间',

        // === Subcategories ===
        subBasicMovement: '基础移动',
        subCharacterControl: '角色控制',
        subRotation: '旋转',
        subJumpFly: '跳跃与飞行',
        subNavigation: '导航',
        subPhysicsForce: '物理力',
        subSpeedAccel: '速度与加速度',
        subInterpMotion: '插值运动',

        // === Input subcategories ===
        subInputPlayer: '玩家与控制器',
        subInputEnableDisable: '启用/禁用输入',
        subInputController: '视角/控制器输入',
        subInputKeyboardMouse: '键盘/鼠标',
        subInputInputMode: '输入模式',
        subInputKeys: '按键与轴值',

        // === Math subcategories ===
        subMathArithmetic: '算术运算',
        subMathVector: '向量运算',
        subMathInterpolation: '插值与平滑',
        subMathRangeClamp: '范围与限制',
        subMathRandom: '随机',

        // === Flow subcategories ===
        subFlowBranching: '分支与选择',
        subFlowLoops: '循环',
        subFlowTiming: '延迟与计时',
        subFlowStateful: '状态控制',
        subFlowDebug: '调试',

        // === Collision subcategories ===
        subCollisionTrace: '射线/扫掠检测',
        subCollisionOverlap: '重叠事件',
        subCollisionHit: '命中结果',
        subCollisionSettings: '碰撞设置',

        // === Animation subcategories ===
        subAnimAnimInstance: '动画实例',
        subAnimMontage: '蒙太奇',
        subAnimPlayback: '播放与模式',

        // === Core subcategories ===
        subCoreLifecycle: '生命周期',
        subCoreSpawning: '生成与销毁',
        subCoreReferences: '引用获取',
        subCoreValidation: '有效性与防错',
        subCoreCasting: '类型转换(Cast)',
        subCoreUI: 'UI/UMG 基础',
        subCoreActorComponent: 'Actor/组件操作',

        // === Copy / format strings ===
        fmtType: '类型',
        fmtCategory: '分类',
        fmtDesc: '功能描述',
        fmtInputPins: '输入引脚',
        fmtOutputPins: '输出引脚',
        fmtTips: '使用提示',
        fmtRelated: '常搭配',
        fmtSearchInUE: '在 UE5 蓝图编辑器中搜索',

        // === Learning mode ===
        learningTitle: '学习模式：常规节点组合',
        learningSubtitle: '用“组合”为单位理解节点关系：每一步都能一键定位到主界面',
        learningTracks: '教程轨道',
        learningSteps: '步骤',
        learningNodesInStep: '本步节点',
        learningNodeHint: '点击节点标签可跳转到主界面并打开详情',
        learningPrev: '上一步',
        learningNext: '下一步',
        learningMarkStep: '标记本步已掌握',
        learningOpened: '已打开学习模式',
        learningClosed: '已关闭学习模式',
        learningStepDone: '已标记完成',
        learningStepUndone: '已取消标记',
        learningMissingNode: '该节点暂未收录',
    },

    en: {
        // === Page Title ===
        pageTitle: 'UE5 Blueprint Node Learning Tool',
        pageSubtitle: 'Blueprint Node Learning Tool',

        // === Top Bar ===
        searchPlaceholder: 'Search nodes by name or description...',
        langToggle: '🌍 中文',

        // === Sidebar ===
        sidebarTitle: 'Categories',
        comingSoon: 'Coming soon',

        // === Filters ===
        filterTitle: 'Filters',
        difficultyFilter: 'Difficulty',
        usageFilter: 'Usage Frequency',
        usageAll: 'All',
        usageThreshold: 'Freq ≥ {value}',
        resetFilters: 'Reset Filters',

        // Difficulty levels
        essential: 'Essential',
        essentialDesc: 'Core nodes beginners must master',
        common: 'Common',
        commonDesc: 'Frequently used in daily development',
        advanced: 'Advanced',
        advancedDesc: 'Specialized nodes for specific scenarios',

        // === Content ===
        viewGrid: 'Grid View',
        viewList: 'List View',
        allSubCategories: 'All',
        noResults: 'No matching nodes found',
        noResultsHint: 'Try other keywords, categories, or adjust filters',
        searchResult: 'Search',
        foundNodes: 'Found {count} matching nodes',
        nodeCount: '{count} nodes',
        showingNodes: 'Showing {count} nodes',

        // Type legend
        legendFunction: 'Function',
        legendEvent: 'Event',
        legendPure: 'Pure Function',
        legendMacro: 'Macro / Timeline',
        legendLatent: 'Latent (Async)',

        // Node type labels
        typeFunction: 'Function',
        typeEvent: 'Event',
        typePure: 'Pure',
        typeMacro: 'Macro',
        typeLatent: 'Latent',

        // Pins
        inputPins: 'In',
        outputPins: 'Out',
        noPins: 'No Pins',

        // Card
        dragHint: 'Drag to UE5 Blueprint Editor, or click to view details',
        copyNodeName: 'Copy node name',

        // Difficulty badges
        diffEssential: '⭐ Essential',
        diffCommon: '📘 Common',
        diffAdvanced: '🔧 Advanced',

        // === Detail Panel ===
        detailPlaceholderTitle: 'Click any node to view details',
        detailPlaceholderSub: 'Or drag a node to UE5 Blueprint Editor',
        sectionDesc: '📝 Description',
        sectionInputs: '📥 Input Pins',
        sectionOutputs: '📤 Output Pins',
        sectionTips: '💡 Usage Tips',
        sectionRelated: '🔗 Related Nodes',
        sectionVersion: '📌 Version',
        sectionDifficulty: '📊 Difficulty & Frequency',
        noInputPins: 'No input pins (event auto-triggered)',
        noOutputPins: 'No output pins (execution-only node)',
        btnCopyName: 'Copy Node Name (paste in Blueprint search)',
        btnCopyFull: 'Copy Full Info',
        difficultyLabel: 'Difficulty',
        frequencyLabel: 'Usage Frequency',

        // === Toast ===
        copied: 'Copied',
        copiedFull: 'Full info copied',
        dragTip: '💡 Tip: Right-click in UE5 Blueprint Editor → paste node name to search',
        notAvailableYet: 'will be added in future versions',
        langSwitched: 'Switched to English',

        // === Category names ===
        catCore: 'Core',
        catMovement: 'Movement',
        catInput: 'Input',
        catMath: 'Math',
        catFlow: 'Flow Control',
        catCollision: 'Collision & Detection',
        catAnimation: 'Animation',

        // === Category descriptions ===
        catCoreDesc: 'High-frequency universal nodes: BeginPlay, spawn/destroy, references, IsValid, casts, basic UI',
        catMovementDesc: 'Character movement, rotation, jumping and other motion-related nodes',
        catInputDesc: 'Keyboard, mouse, gamepad input event nodes',
        catMathDesc: 'Vector math, math functions, interpolation',
        catFlowDesc: 'Branch, ForLoop, Sequence and other flow control',
        catCollisionDesc: 'Collision detection, overlap events, raycasting',
        catAnimationDesc: 'Animation playback, montage, blend spaces',

        // === Subcategories ===
        subBasicMovement: 'Basic Movement',
        subCharacterControl: 'Character Control',
        subRotation: 'Rotation',
        subJumpFly: 'Jump & Flight',
        subNavigation: 'Navigation',
        subPhysicsForce: 'Physics Forces',
        subSpeedAccel: 'Speed & Acceleration',
        subInterpMotion: 'Interpolation',

        // === Input subcategories ===
        subInputPlayer: 'Player & Controller',
        subInputEnableDisable: 'Enable/Disable Input',
        subInputController: 'Controller Look Input',
        subInputKeyboardMouse: 'Keyboard/Mouse',
        subInputInputMode: 'Input Mode',
        subInputKeys: 'Keys & Axis',

        // === Math subcategories ===
        subMathArithmetic: 'Arithmetic',
        subMathVector: 'Vector Math',
        subMathInterpolation: 'Interpolation',
        subMathRangeClamp: 'Ranges & Clamp',
        subMathRandom: 'Random',

        // === Flow subcategories ===
        subFlowBranching: 'Branching & Switch',
        subFlowLoops: 'Loops',
        subFlowTiming: 'Delay & Timing',
        subFlowStateful: 'Stateful Control',
        subFlowDebug: 'Debug',

        // === Collision subcategories ===
        subCollisionTrace: 'Traces & Sweeps',
        subCollisionOverlap: 'Overlap Events',
        subCollisionHit: 'Hit Result',
        subCollisionSettings: 'Collision Settings',

        // === Animation subcategories ===
        subAnimAnimInstance: 'Anim Instance',
        subAnimMontage: 'Montage',
        subAnimPlayback: 'Playback & Mode',

        // === Core subcategories ===
        subCoreLifecycle: 'Lifecycle',
        subCoreSpawning: 'Spawn & Destroy',
        subCoreReferences: 'References',
        subCoreValidation: 'Validation',
        subCoreCasting: 'Casting',
        subCoreUI: 'UI/UMG Basics',
        subCoreActorComponent: 'Actor/Component Actions',

        // === Format info ===
        fmtType: 'Type',
        fmtCategory: 'Category',
        fmtDesc: 'Description',
        fmtInputPins: 'Input Pins',
        fmtOutputPins: 'Output Pins',
        fmtTips: 'Usage Tips',
        fmtRelated: 'Related Nodes',
        fmtSearchInUE: 'Search in UE5 Blueprint Editor',

        // === Learning Mode ===
        learningTitle: 'Learning Mode: Common Node Combos',
        learningSubtitle: 'Learn relationships by “combos”. Each step can jump to the main view.',
        learningTracks: 'Tracks',
        learningSteps: 'Steps',
        learningNodesInStep: 'Nodes in this step',
        learningNodeHint: 'Click a node tag to jump to the main view and open details',
        learningPrev: 'Previous',
        learningNext: 'Next',
        learningMarkStep: 'Mark this step as learned',
        learningOpened: 'Learning mode opened',
        learningClosed: 'Learning mode closed',
        learningStepDone: 'Marked as learned',
        learningStepUndone: 'Unmarked',
        learningMissingNode: 'This node is not available yet',
    }
};

// Current language. Always defaults to English on every page load.
// Intentionally NOT persisted across sessions — this is a docs/tool site,
// the user can toggle to Chinese mid-session via the top-right button.
let _currentLang = 'en';
if (typeof document !== 'undefined') {
    document.documentElement.lang = 'en';
}

/**
 * Resolve a translation string for the current language
 * @param {string} key - i18n key
 * @param {Object} [params] - Placeholders, e.g. { count: 5 }
 * @returns {string}
 */
function i18n(key, params) {
    let text = I18N_DATA[_currentLang]?.[key] || I18N_DATA['zh']?.[key] || key;
    if (params) {
        Object.keys(params).forEach(k => {
            text = text.replace(`{${k}}`, params[k]);
        });
    }
    return text;
}

/**
 * Current language code
 * @returns {'zh'|'en'}
 */
function getCurrentLang() {
    return _currentLang;
}

/**
 * Switch active language
 * @param {'zh'|'en'} lang
 */
function setLanguage(lang) {
    _currentLang = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    updateAllI18nElements();
}

/**
 * Refresh all elements with a data-i18n attribute
 */
function updateAllI18nElements() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (el.tagName === 'INPUT' && el.type !== 'checkbox' && el.type !== 'radio') {
            el.placeholder = i18n(key);
        } else {
            el.textContent = i18n(key);
        }
    });
}

/**
 * Node description for current language
 * @param {Object} node - Node record
 * @returns {string}
 */
function getNodeDesc(node) {
    return _currentLang === 'en' && node.descEn ? node.descEn : node.description;
}

/**
 * Node tips for current language
 * @param {Object} node - Node record
 * @returns {string}
 */
function getNodeTips(node) {
    return _currentLang === 'en' && node.tipsEn ? node.tipsEn : node.tips;
}

/**
 * Primary/secondary display names (Chinese primary only in zh mode; enName always available)
 * @param {Object} node - Node record
 * @returns {{primary: string, secondary: string}}
 */
function getNodeDisplayName(node) {
    if (_currentLang === 'zh') {
        return { primary: node.name, secondary: node.enName };
    } else {
        return { primary: node.enName, secondary: '' };
    }
}

/**
 * Pin description for current language
 * @param {Object} pin - Pin record
 * @returns {string}
 */
function getPinDesc(pin) {
    return _currentLang === 'en' && pin.descEn ? pin.descEn : pin.desc;
}

/**
 * Category title and description for current language
 * @param {Object} cat - Category record
 * @returns {{name: string, desc: string}}
 */
function getCatDisplay(cat) {
    if (_currentLang === 'en') {
        return { 
            name: cat.enName, 
            desc: cat.i18nDescKey ? i18n(cat.i18nDescKey) : cat.descEn || cat.description 
        };
    }
    return { 
        name: cat.name, 
        desc: cat.description 
    };
}

/**
 * Localized subcategory label (falls back to id if no mapping)
 * @param {string} subCat - Subcategory id
 * @returns {string}
 */
function getSubCatDisplay(subCat) {
    const key = SUB_CATEGORY_I18N[subCat];
    return key ? i18n(key) : subCat;
}
