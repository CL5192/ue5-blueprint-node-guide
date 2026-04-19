/**
 * UE5 Blueprint node data loader
 *
 * Responsibilities:
 * 1. Aggregate all module `nodes` arrays
 * 2. Merge per-module subcategory → i18n key maps
 * 3. Expose globals: BLUEPRINT_NODES and SUB_CATEGORY_I18N
 *
 * Load order in index.html:
 *   1. data/categories.js
 *   2. data/movement.js, data/input.js, …
 *   3. data/data-loader.js (last — merges everything)
 */

(function() {
    'use strict';

    // Collect nodes from every registered module
    const allNodes = [];
    const allSubCategories = {};

    // Modules registered on window before this script runs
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

    // Globals (keeps older code paths working)
    window.BLUEPRINT_NODES = allNodes;
    window.SUB_CATEGORY_I18N = allSubCategories;

    // Sanity check
    console.log(`✅ Data loaded: ${allNodes.length} nodes, ${Object.keys(allSubCategories).length} subcategories`);

    // Duplicate node ids
    const nodeIds = allNodes.map(n => n.id);
    const duplicates = nodeIds.filter((id, index) => nodeIds.indexOf(id) !== index);
    if (duplicates.length > 0) {
        console.warn('⚠️ Duplicate node id(s):', duplicates);
    }
})();

