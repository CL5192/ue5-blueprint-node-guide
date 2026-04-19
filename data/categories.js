/**
 * Top-level category metadata for the tool
 * UE version: 5.3 / 5.4
 */

const NODE_CATEGORIES = [
    {
        id: 'core',
        name: '常用基础',
        enName: 'Core',
        icon: '🧩',
        description: 'BeginPlay、生成/销毁、引用获取、有效性判断、Cast、UI 基础等高频通用节点',
        descEn: 'High-frequency universal nodes: BeginPlay, spawn/destroy, references, IsValid, casts, basic UI nodes',
        i18nKey: 'catCore',
        i18nDescKey: 'catCoreDesc',
        subCategories: ['lifecycle', 'spawning', 'references', 'validation', 'casting', 'ui', 'actorComponent']
    },
    {
        id: 'movement',
        name: '运动',
        enName: 'Movement',
        icon: '🏃',
        description: '角色移动、旋转、跳跃等运动相关蓝图节点',
        descEn: 'Character movement, rotation, jumping and other motion-related Blueprint nodes',
        i18nKey: 'catMovement',
        i18nDescKey: 'catMovementDesc',
        subCategories: ['basicMovement', 'characterControl', 'rotation', 'jumpFly', 'navigation', 'physicsForce', 'speedAccel', 'interpMotion']
    },
    {
        id: 'input',
        name: '输入',
        enName: 'Input',
        icon: '🎮',
        description: '键盘、鼠标、手柄、控制器输入相关节点',
        descEn: 'Keyboard, mouse, gamepad and controller input related nodes',
        i18nKey: 'catInput',
        i18nDescKey: 'catInputDesc',
        subCategories: ['player', 'enableDisable', 'controller', 'keyboardMouse', 'inputMode', 'keys']
    },
    {
        id: 'math',
        name: '数学',
        enName: 'Math',
        icon: '🔢',
        description: '数学运算、向量运算、范围映射与插值等常用计算节点',
        descEn: 'Math operations, vector math, range mapping and interpolation nodes',
        i18nKey: 'catMath',
        i18nDescKey: 'catMathDesc',
        subCategories: ['arithmetic', 'vector', 'interpolation', 'rangeClamp', 'random']
    },
    {
        id: 'flow',
        name: '流程控制',
        enName: 'Flow Control',
        icon: '🔀',
        description: 'Branch、Loop、Delay、Gate 等流程控制与调试节点',
        descEn: 'Branch, loops, delay, gate and other flow control & debug nodes',
        i18nKey: 'catFlow',
        i18nDescKey: 'catFlowDesc',
        subCategories: ['branching', 'loops', 'timing', 'stateful', 'debug']
    },
    {
        id: 'collision',
        name: '碰撞与检测',
        enName: 'Collision',
        icon: '💥',
        description: '射线检测、重叠事件、命中结果与碰撞设置等',
        descEn: 'Traces, overlap events, hit results and collision settings',
        i18nKey: 'catCollision',
        i18nDescKey: 'catCollisionDesc',
        subCategories: ['trace', 'overlap', 'hit', 'settings']
    },
    {
        id: 'animation',
        name: '动画',
        enName: 'Animation',
        icon: '🎬',
        description: 'AnimInstance、Montage 播放与动画模式等常用节点',
        descEn: 'AnimInstance, montage playback and common animation control nodes',
        i18nKey: 'catAnimation',
        i18nDescKey: 'catAnimationDesc',
        subCategories: ['animInstance', 'montage', 'playback']
    }
];

