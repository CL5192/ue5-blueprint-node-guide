# UE5 蓝图节点学习工具

> 一个交互式的 UE5 Blueprint 节点学习工具，支持中英文切换、难度筛选、使用频率筛选，以及拖拽复制到蓝图编辑器。

![Version](https://img.shields.io/badge/version-1.0-blue)
![UE Version](https://img.shields.io/badge/UE-5.3%2F5.4-green)
![License](https://img.shields.io/badge/license-MIT-orange)

**支持的 UE 版本**：Unreal Engine 5.3 / 5.4

## ✨ 特性

- 🎯 **结构化分类**：按功能模块组织节点（运动、输入、数学、流程控制等）
- 🔍 **智能搜索**：支持中英文搜索，快速定位节点
- 🎚️ **多维度筛选**：按难度（必学/常用/进阶）和使用频率筛选
- 🌍 **双语支持**：完整的中英文界面切换
- 📋 **拖拽复制**：直接拖拽节点名到 UE5 蓝图编辑器
- 📱 **响应式设计**：适配不同屏幕尺寸
- 🎨 **UE5 风格 UI**：深色主题，模拟蓝图编辑器界面

## 🚀 快速开始

### 方式一：直接打开（推荐）

1. 下载或克隆项目
2. 双击 `index.html` 即可在浏览器中打开
3. 无需任何构建工具或服务器

### 方式二：本地服务器

```bash
# 使用 Python
python -m http.server 8000

# 或使用 Node.js
npx http-server

# 然后访问 http://localhost:8000
```

## 📚 重要文档

### 开发规范

- **[MODULE_STRUCTURE.md](./MODULE_STRUCTURE.md)** - **代码组织规范（添加新模块前必读）**
  - 模块化结构说明
  - 添加新模块的标准流程
  - 代码格式规范

### 项目结构

```
UEBlueprintlearningtool/
├── index.html              # 主页面
├── style.css               # 样式文件
├── i18n.js                 # 国际化
├── app.js                  # 主逻辑
│
├── data/                   # 数据模块文件夹
│   ├── categories.js       # 分类定义
│   ├── movement.js         # 运动模块
│   ├── input.js            # 输入模块（待完善）
│   ├── math.js             # 数学模块（待完善）
│   └── data-loader.js      # 数据加载器
│
└── nodes-data.js           # 旧数据文件（备份）
```

## 🛠️ 添加新模块

**⚠️ 重要：添加新模块前，请先阅读 [MODULE_STRUCTURE.md](./MODULE_STRUCTURE.md)**

### 快速步骤

1. **创建模块文件**：在 `data/` 文件夹下创建 `模块名.js`
2. **定义节点数据**：按照规范格式编写节点数据
3. **注册模块**：在 `data/data-loader.js` 中添加模块引用
4. **更新 HTML**：在 `index.html` 中添加 script 标签
5. **添加翻译**：在 `i18n.js` 中添加子分类翻译

### 示例请求（给 AI 助手）

```
请按照 MODULE_STRUCTURE.md 中的规范，添加数学模块（Math）：
1. 创建 data/math.js 文件
2. 添加至少 5 个常用数学节点（Add, Subtract, Multiply, Divide, Vector Length）
3. 更新 data/data-loader.js
4. 更新 index.html 的加载顺序
5. 在 i18n.js 中添加必要的翻译
```

## 📦 当前模块

| 模块 | 状态 | 节点数 | 说明 |
|------|------|--------|------|
| 🏃 Movement | ✅ 完成 | 27 | 运动相关节点（移动、旋转、跳跃等） |
| 🎮 Input | 🚧 待完善 | 0 | 输入事件节点 |
| 🔢 Math | 🚧 待完善 | 0 | 数学运算节点 |
| 🔀 Flow Control | 🚧 待完善 | 0 | 流程控制节点 |
| 💥 Collision | 🚧 待完善 | 0 | 碰撞检测节点 |
| 🎬 Animation | 🚧 待完善 | 0 | 动画相关节点 |

## 🎯 使用技巧

### 搜索节点
- 使用 `Ctrl+K` 快速聚焦搜索框
- 支持搜索节点名称、描述、子分类
- 支持中英文搜索

### 筛选节点
- **难度筛选**：左侧边栏勾选"必学"、"常用"、"进阶"
- **频率筛选**：拖动滑块设置最低使用频率阈值
- **重置筛选**：点击"重置筛选"按钮恢复默认

### 查看详情
- 点击任意节点卡片查看详细信息
- 点击关联节点标签可跳转到相关节点
- 复制节点名可直接粘贴到 UE5 蓝图编辑器搜索

### 拖拽使用
- 拖拽节点卡片到 UE5 蓝图编辑器
- 在蓝图中右键 → 粘贴节点名进行搜索

## 🔧 技术栈

- **纯原生 JavaScript**：无框架依赖，零构建
- **HTML5 Drag & Drop API**：拖拽功能
- **CSS3**：现代样式和动画
- **LocalStorage**：语言偏好存储

## 📝 开发规范

### 代码规范

1. **节点 ID 命名**：`模块前缀_节点名`（如 `mov_add_movement_input`、`math_add`）
2. **子分类 ID**：使用英文标识符（如 `basicMovement`、`characterControl`）
3. **关联节点**：使用节点 ID 数组，而非 `enName` 字符串
4. **颜色字段**：已删除，由 `getNodeColor(type)` 函数计算

### 数据格式

每个节点必须包含以下字段：

```javascript
{
    id: '模块_节点名',           // 全局唯一 ID
    name: '中文名称',            // 中文显示名
    enName: 'English Name',      // 英文名（用于蓝图搜索）
    type: 'function',            // 节点类型
    category: 'movement',        // 所属大类
    subCategory: 'basicMovement', // 子分类 ID
    difficulty: 'essential',      // 难度等级
    frequency: 95,               // 使用频率 0-100
    description: '...',          // 中文描述
    descEn: '...',               // 英文描述
    inputs: [...],               // 输入引脚
    outputs: [...],              // 输出引脚
    tips: '...',                 // 中文提示
    tipsEn: '...',               // 英文提示
    related: ['node_id_1', ...]  // 关联节点 ID 数组
}
```

## 🤝 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/新模块`)
3. 按照 [MODULE_STRUCTURE.md](./MODULE_STRUCTURE.md) 规范添加内容
4. 提交更改 (`git commit -m '添加新模块'`)
5. 推送到分支 (`git push origin feature/新模块`)
6. 创建 Pull Request

## 📄 许可证

MIT License

## 🙏 致谢

- Unreal Engine 5 官方文档
- 所有贡献者和用户反馈

---

**💡 提示**：如果使用 AI 助手添加新内容，请明确要求它"先阅读 MODULE_STRUCTURE.md，然后按照规范添加"。

