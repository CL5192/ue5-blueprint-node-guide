/**
 * UE5 蓝图节点数据 - 运动模块 (Movement)
 * 版本: UE 5.3 / 5.4
 * 
 * 此文件包含所有运动相关的节点数据
 * 每个模块文件应导出: { nodes: [...], subCategories: [...] }
 */

// 运动模块的子分类定义（仅此模块使用的子分类）
const MOVEMENT_SUB_CATEGORIES = {
    'basicMovement': 'subBasicMovement',
    'characterControl': 'subCharacterControl',
    'rotation': 'subRotation',
    'jumpFly': 'subJumpFly',
    'navigation': 'subNavigation',
    'physicsForce': 'subPhysicsForce',
    'speedAccel': 'subSpeedAccel',
    'interpMotion': 'subInterpMotion',
};

// 运动模块的节点数据
const MOVEMENT_NODES = [
    {
        id: 'mov_add_movement_input',
        name: '添加移动输入',
        enName: 'Add Movement Input',
        type: 'function',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'essential',
        frequency: 95,
        description: '根据给定的方向和缩放值向角色添加移动输入。这是最常用的角色移动方式之一，通常与输入轴事件搭配使用。该函数会自动处理方向归一化，确保角色以一致的速度移动。',
        descEn: 'Adds movement input to the character based on a given direction and scale value. One of the most commonly used character movement methods, typically paired with input axis events. Automatically normalizes direction to ensure consistent movement speed.',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色引用，通常为 Self', descEn: 'Target character reference, usually Self' },
            { name: 'World Direction', type: 'Vector', desc: '世界空间中的移动方向向量（会被自动归一化）', descEn: 'Movement direction vector in world space (auto-normalized)' },
            { name: 'Scale Value', type: 'Float', desc: '缩放值 (0~1)，控制移动速度比例。1 = 全速，0.5 = 半速', descEn: 'Scale value (0~1), controls movement speed ratio. 1 = full speed, 0.5 = half speed' },
            { name: 'Force', type: 'Boolean', desc: '是否强制移动（忽略可移动性检查）', descEn: 'Whether to force movement (ignore mobility check)' }
        ],
        outputs: [],
        tips: '通常在 Tick 或输入事件中调用。方向向量不需要手动归一化。搭配 Get Control Rotation + Get Forward/Right Vector 可实现相机方向移动。Scale Value 可以用来实现"慢走"效果。',
        tipsEn: 'Usually called in Tick or input events. Direction vector doesn\'t need manual normalization. Combine with Get Control Rotation + Get Forward/Right Vector for camera-relative movement. Scale Value can be used for "slow walk" effect.',
        related: ['mov_get_control_rotation', 'mov_get_forward_vector', 'mov_get_right_vector']
    },
    // ... 其他运动节点（从原 nodes-data.js 中提取所有 category === 'movement' 的节点）
    // 注意：这里只展示一个示例，实际使用时需要包含所有 27 个运动节点
];

// 导出模块数据
if (typeof module !== 'undefined' && module.exports) {
    // Node.js 环境
    module.exports = {
        nodes: MOVEMENT_NODES,
        subCategories: MOVEMENT_SUB_CATEGORIES
    };
} else {
    // 浏览器环境 - 添加到全局对象
    window.MODULE_MOVEMENT = {
        nodes: MOVEMENT_NODES,
        subCategories: MOVEMENT_SUB_CATEGORIES
    };
}

