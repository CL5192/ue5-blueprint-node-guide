# 模块化代码结构说明

> **🤖 AI 助手必读**：此文档定义了本项目的代码组织规范。
> 
> **在添加新模块或修改现有代码时，必须严格遵循此文档的规范。**
> 
> 如果发现代码不符合此规范，请提醒用户或主动修正。
>
> **项目信息**：
> - **支持的 UE 版本**：Unreal Engine 5.3 / 5.4
> - **工具版本**：v1.0
>
> **关键规范速查**：
> - ✅ 所有新模块必须创建在 `data/` 文件夹下
> - ✅ 模块文件必须导出 `{ nodes: [], subCategories: {} }` 格式
> - ✅ 节点 ID 必须全局唯一（格式：`模块前缀_节点名`，如 `math_add`、`input_action_jump`）
> - ✅ 节点的 `category` 必须与 `data/categories.js` 中的 `id` 匹配
> - ✅ 必须在 `data/data-loader.js` 中注册新模块
> - ✅ 必须在 `index.html` 中添加模块的 script 标签（在 `data-loader.js` 之前）
> - ✅ 子分类必须在 `i18n.js` 中有对应的翻译 key
> - ✅ 删除所有节点的 `color` 字段（颜色由 `getNodeColor(type)` 计算）
> - ✅ `related` 字段使用节点 ID 数组，而非 `enName` 字符串数组

---

## 📁 目录结构

```
UEBlueprintlearningtool/
├── index.html              # 主页面
├── style.css               # 样式文件
├── i18n.js                 # 国际化
├── app.js                  # 主逻辑
│
├── data/                   # 数据模块文件夹
│   ├── categories.js       # 分类定义（所有分类的元数据）
│   ├── movement.js         # 运动模块节点数据
│   ├── input.js            # 输入模块节点数据（待完善）
│   ├── math.js             # 数学模块节点数据（待完善）
│   ├── flow.js             # 流程控制模块节点数据（待完善）
│   └── data-loader.js      # 数据加载器（合并所有模块）
│
└── nodes-data.js           # 旧数据文件（可保留作为备份）
```

## 🔄 迁移步骤

### 方案 A：渐进式迁移（推荐）

1. **保持现有 `nodes-data.js` 不变**，继续使用
2. **新增模块时**，创建 `data/xxx.js` 文件
3. **逐步迁移**：当某个模块数据稳定后，再迁移到新结构

### 方案 B：一次性迁移

1. 将 `nodes-data.js` 中的 `NODE_CATEGORIES` 提取到 `data/categories.js`
2. 将 `nodes-data.js` 中的运动节点提取到 `data/movement.js`
3. 更新 `index.html` 的加载顺序
4. 删除或重命名旧的 `nodes-data.js`

## 📝 模块文件格式

每个模块文件（如 `data/movement.js`）应遵循以下格式：

```javascript
// 1. 定义子分类映射（仅此模块使用的子分类）
const MODULE_SUB_CATEGORIES = {
    'subCategoryId': 'i18nKey',
    // ...
};

// 2. 定义节点数据
const MODULE_NODES = [
    {
        id: 'module_node_id',
        name: '节点中文名',
        enName: 'Node English Name',
        category: 'moduleName',  // 必须与 categories.js 中的 id 匹配
        subCategory: 'subCategoryId',  // 必须在此模块的 SUB_CATEGORIES 中定义
        // ... 其他字段
    },
    // ...
];

// 3. 导出（兼容浏览器和 Node.js）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        nodes: MODULE_NODES,
        subCategories: MODULE_SUB_CATEGORIES
    };
} else {
    window.MODULE_MODULENAME = {
        nodes: MODULE_NODES,
        subCategories: MODULE_SUB_CATEGORIES
    };
}
```

## 🔌 index.html 加载顺序

```html
<!-- 1. 基础库 -->
<script src="i18n.js"></script>

<!-- 2. 分类定义（必须先加载） -->
<script src="data/categories.js"></script>

<!-- 3. 各模块数据（按需加载） -->
<script src="data/movement.js"></script>
<script src="data/input.js"></script>
<!-- <script src="data/math.js"></script> -->
<!-- <script src="data/flow.js"></script> -->

<!-- 4. 数据加载器（最后加载，合并所有数据） -->
<script src="data/data-loader.js"></script>

<!-- 5. 主逻辑 -->
<script src="app.js"></script>
```

## ✅ 优势

1. **模块化**：每个分类独立文件，便于维护
2. **零构建**：仍然可以直接双击 HTML 打开
3. **按需加载**：可以注释掉不需要的模块
4. **易于扩展**：添加新模块只需创建新文件
5. **向后兼容**：可以保留旧文件，逐步迁移

## ⚠️ 注意事项

1. **节点 ID 唯一性**：确保所有模块中的节点 ID 不重复
2. **分类 ID 匹配**：节点的 `category` 必须与 `categories.js` 中的 `id` 匹配
3. **子分类映射**：每个模块的子分类必须在 `i18n.js` 中有对应的翻译 key
4. **加载顺序**：`data-loader.js` 必须在所有模块文件之后加载

## 🚀 添加新模块示例

假设要添加"数学"模块：

1. **创建 `data/math.js`**：
```javascript
const MATH_SUB_CATEGORIES = {
    'vectorMath': 'subVectorMath',
    'arithmetic': 'subArithmetic',
    // ...
};

const MATH_NODES = [
    {
        id: 'math_add',
        name: '加法',
        enName: 'Add',
        category: 'math',  // 必须与 categories.js 中的 id 匹配
        subCategory: 'arithmetic',
        // ...
    },
    // ...
];

window.MODULE_MATH = {
    nodes: MATH_NODES,
    subCategories: MATH_SUB_CATEGORIES
};
```

2. **在 `data/data-loader.js` 中添加**：
```javascript
const modules = [
    window.MODULE_MOVEMENT,
    window.MODULE_INPUT,
    window.MODULE_MATH,  // 新增
    // ...
];
```

3. **在 `index.html` 中添加加载**：
```html
<script src="data/math.js"></script>
```

4. **在 `i18n.js` 中添加子分类翻译**：
```javascript
subVectorMath: '向量运算',
subArithmetic: '算术运算',
```

完成！新模块已集成。

