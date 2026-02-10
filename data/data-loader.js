/**
 * UE5 蓝图节点数据加载器
 * 
 * 功能：
 * 1. 自动加载所有模块数据
 * 2. 合并所有节点的子分类映射
 * 3. 提供统一的全局变量：BLUEPRINT_NODES 和 SUB_CATEGORY_I18N
 * 
 * 使用方式：
 * 在 index.html 中按顺序加载：
 *   1. data/categories.js
 *   2. data/movement.js
 *   3. data/input.js
 *   4. ... (其他模块)
 *   5. data/data-loader.js (最后加载，合并所有数据)
 */

(function() {
    'use strict';

    // 收集所有模块的节点
    const allNodes = [];
    const allSubCategories = {};

    // 从已加载的模块中收集数据
    const modules = [
        window.MODULE_CORE,
        window.MODULE_MOVEMENT,
        window.MODULE_INPUT,
        window.MODULE_MATH,
        window.MODULE_FLOW,
        window.MODULE_COLLISION,
        window.MODULE_ANIMATION,
    ];

    modules.forEach(module => {
        if (module && module.nodes) {
            allNodes.push(...module.nodes);
        }
        if (module && module.subCategories) {
            Object.assign(allSubCategories, module.subCategories);
        }
    });

    // 导出到全局作用域（兼容原有代码）
    window.BLUEPRINT_NODES = allNodes;
    window.SUB_CATEGORY_I18N = allSubCategories;

    // 验证数据完整性
    console.log(`✅ 数据加载完成: ${allNodes.length} 个节点, ${Object.keys(allSubCategories).length} 个子分类`);
    
    // 检查是否有重复的节点 ID
    const nodeIds = allNodes.map(n => n.id);
    const duplicates = nodeIds.filter((id, index) => nodeIds.indexOf(id) !== index);
    if (duplicates.length > 0) {
        console.warn('⚠️ 发现重复的节点 ID:', duplicates);
    }
})();

