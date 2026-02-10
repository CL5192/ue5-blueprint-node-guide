/**
 * UE5 蓝图节点数据 - 输入模块 (Input)
 * 版本: UE 5.3 / 5.4
 * 
 * 此文件包含所有输入相关的节点数据
 * 目前为空，等待后续添加
 */

const INPUT_SUB_CATEGORIES = {
    // 未来可以添加：'keyboard', 'mouse', 'gamepad', 'touch' 等
};

const INPUT_NODES = [
    // 未来添加输入相关节点
    // 例如：
    // {
    //     id: 'inp_action_jump',
    //     name: '跳跃动作',
    //     enName: 'Action Jump',
    //     type: 'event',
    //     category: 'input',
    //     subCategory: 'keyboard',
    //     ...
    // }
];

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        nodes: INPUT_NODES,
        subCategories: INPUT_SUB_CATEGORIES
    };
} else {
    window.MODULE_INPUT = {
        nodes: INPUT_NODES,
        subCategories: INPUT_SUB_CATEGORIES
    };
}

