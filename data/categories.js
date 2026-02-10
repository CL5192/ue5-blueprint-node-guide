/**
 * UE5 蓝图节点分类定义
 * 版本: UE 5.3 / 5.4
 * 
 * 所有分类的元数据定义
 */

const NODE_CATEGORIES = [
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
        description: '键盘、鼠标、手柄等输入事件节点（即将推出）',
        descEn: 'Keyboard, mouse, gamepad input event nodes (Coming soon)',
        i18nKey: 'catInput',
        i18nDescKey: 'catInputDesc',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'math',
        name: '数学',
        enName: 'Math',
        icon: '🔢',
        description: '向量运算、数学函数、插值等（即将推出）',
        descEn: 'Vector math, math functions, interpolation (Coming soon)',
        i18nKey: 'catMath',
        i18nDescKey: 'catMathDesc',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'flow',
        name: '流程控制',
        enName: 'Flow Control',
        icon: '🔀',
        description: 'Branch、ForLoop、Sequence 等流程控制（即将推出）',
        descEn: 'Branch, ForLoop, Sequence and other flow control (Coming soon)',
        i18nKey: 'catFlow',
        i18nDescKey: 'catFlowDesc',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'collision',
        name: '碰撞与检测',
        enName: 'Collision',
        icon: '💥',
        description: '碰撞检测、重叠事件、射线检测（即将推出）',
        descEn: 'Collision detection, overlap events, raycasting (Coming soon)',
        i18nKey: 'catCollision',
        i18nDescKey: 'catCollisionDesc',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'animation',
        name: '动画',
        enName: 'Animation',
        icon: '🎬',
        description: '动画播放、蒙太奇、混合空间（即将推出）',
        descEn: 'Animation playback, montage, blend spaces (Coming soon)',
        i18nKey: 'catAnimation',
        i18nDescKey: 'catAnimationDesc',
        subCategories: [],
        comingSoon: true
    }
];

