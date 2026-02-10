/**
 * UE5 蓝图节点数据 - 运动相关 (Movement)
 * 
 * 数据结构说明:
 *   id          - 唯一标识
 *   name        - 中文名称
 *   enName      - 英文 / 蓝图中搜索用名称
 *   type        - 节点类型: function(函数), event(事件), macro(宏), variable(变量), pure(纯函数)
 *   category    - 所属大类
 *   subCategory - 子分类标签
 *   description - 中文功能描述
 *   inputs      - 输入引脚 [{name, type, desc}]
 *   outputs     - 输出引脚 [{name, type, desc}]
 *   tips        - 使用提示 / 注意事项
 *   related     - 常搭配使用的节点 enName 列表
 *   color       - 节点颜色标记 (与 UE 编辑器中颜色对应)
 */

const NODE_CATEGORIES = [
    {
        id: 'movement',
        name: '运动',
        enName: 'Movement',
        icon: '🏃',
        description: '角色移动、旋转、跳跃等运动相关蓝图节点',
        subCategories: ['基础移动', '角色控制', '旋转', '跳跃与飞行', '导航', '物理力', '速度与加速度', '插值运动']
    },
    {
        id: 'input',
        name: '输入',
        enName: 'Input',
        icon: '🎮',
        description: '键盘、鼠标、手柄等输入事件节点（即将推出）',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'math',
        name: '数学',
        enName: 'Math',
        icon: '🔢',
        description: '向量运算、数学函数、插值等（即将推出）',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'flow',
        name: '流程控制',
        enName: 'Flow Control',
        icon: '🔀',
        description: 'Branch、ForLoop、Sequence 等流程控制（即将推出）',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'collision',
        name: '碰撞与检测',
        enName: 'Collision',
        icon: '💥',
        description: '碰撞检测、重叠事件、射线检测（即将推出）',
        subCategories: [],
        comingSoon: true
    },
    {
        id: 'animation',
        name: '动画',
        enName: 'Animation',
        icon: '🎬',
        description: '动画播放、蒙太奇、混合空间（即将推出）',
        subCategories: [],
        comingSoon: true
    }
];

const BLUEPRINT_NODES = [

    // =============================================
    //  大类: 运动 (Movement) — 基础移动
    // =============================================

    {
        id: 'mov_add_movement_input',
        name: '添加移动输入',
        enName: 'Add Movement Input',
        type: 'function',
        category: 'movement',
        subCategory: '基础移动',
        description: '根据给定的方向和缩放值向角色添加移动输入。这是最常用的角色移动方式之一，通常与输入轴事件搭配使用。该函数会自动处理方向归一化，确保角色以一致的速度移动。',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色引用，通常为 Self' },
            { name: 'World Direction', type: 'Vector', desc: '世界空间中的移动方向向量（会被自动归一化）' },
            { name: 'Scale Value', type: 'Float', desc: '缩放值 (0~1)，控制移动速度比例。1 = 全速，0.5 = 半速' },
            { name: 'Force', type: 'Boolean', desc: '是否强制移动（忽略可移动性检查）' }
        ],
        outputs: [],
        tips: '通常在 Tick 或输入事件中调用。方向向量不需要手动归一化。搭配 Get Control Rotation + Get Forward/Right Vector 可实现相机方向移动。Scale Value 可以用来实现"慢走"效果。',
        related: ['Get Control Rotation', 'Get Forward Vector', 'Get Right Vector', 'InputAxis MoveForward'],
        color: '#2196F3'
    },

    {
        id: 'mov_set_actor_location',
        name: '设置Actor位置',
        enName: 'Set Actor Location',
        type: 'function',
        category: 'movement',
        subCategory: '基础移动',
        description: '直接设置 Actor 在世界空间中的位置。这是一种"瞬移"式的移动方式，不会触发物理模拟或碰撞检测（除非开启 Sweep）。常用于初始化位置、传送等场景。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' },
            { name: 'New Location', type: 'Vector', desc: '新的世界坐标位置' },
            { name: 'Sweep', type: 'Boolean', desc: '是否进行扫掠检测（检查路径上的碰撞）' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送（不触发物理状态更新）' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠时的碰撞结果（仅 Sweep=true 时有效）' }
        ],
        tips: '如果需要碰撞检测，务必开启 Sweep。直接设置位置可能穿墙，Sweep 模式可以避免这个问题。Teleport=true 时不会产生物理速度变化。',
        related: ['Get Actor Location', 'Set Actor Transform', 'Set Actor Rotation'],
        color: '#2196F3'
    },

    {
        id: 'mov_get_actor_location',
        name: '获取Actor位置',
        enName: 'Get Actor Location',
        type: 'pure',
        category: 'movement',
        subCategory: '基础移动',
        description: '获取 Actor 当前在世界空间中的位置坐标。返回一个 Vector (X, Y, Z)。这是最基础的位置查询节点，在各种运动计算中经常使用。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '当前世界坐标 (X, Y, Z)' }
        ],
        tips: '纯函数节点（绿色），可以在任何地方调用而不需要执行引脚。多次调用不会有性能问题，因为它只是读取位置。',
        related: ['Set Actor Location', 'Get Actor Rotation', 'Get Actor Transform'],
        color: '#4CAF50'
    },

    {
        id: 'mov_add_actor_world_offset',
        name: '添加Actor世界偏移',
        enName: 'Add Actor World Offset',
        type: 'function',
        category: 'movement',
        subCategory: '基础移动',
        description: '按世界坐标系方向给 Actor 添加位移偏移。与 Set Actor Location 不同，这个节点是"增量移动"——在当前位置基础上叠加偏移量。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' },
            { name: 'Delta Location', type: 'Vector', desc: '位移增量 (世界坐标系)' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞检测' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠碰撞结果' }
        ],
        tips: '适合做持续移动效果。记得乘以 Delta Seconds 来保证帧率无关的移动速度。常在 Tick 事件中使用。',
        related: ['Add Actor Local Offset', 'Set Actor Location', 'Event Tick'],
        color: '#2196F3'
    },

    {
        id: 'mov_add_actor_local_offset',
        name: '添加Actor本地偏移',
        enName: 'Add Actor Local Offset',
        type: 'function',
        category: 'movement',
        subCategory: '基础移动',
        description: '按 Actor 自身的本地坐标系方向添加位移偏移。X 轴是 Actor 前方，Y 轴是右方，Z 轴是上方。适合做"向前走"这类基于自身朝向的移动。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' },
            { name: 'Delta Location', type: 'Vector', desc: '位移增量 (本地坐标系)' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞检测' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠碰撞结果' }
        ],
        tips: '本地坐标中: X正方向=前方, Y正方向=右方, Z正方向=上方。向前移动100单位: Delta Location = (100, 0, 0)。',
        related: ['Add Actor World Offset', 'Get Actor Forward Vector', 'Get Actor Right Vector'],
        color: '#2196F3'
    },

    // =============================================
    //  大类: 运动 (Movement) — 角色控制
    // =============================================

    {
        id: 'mov_get_character_movement',
        name: '获取角色移动组件',
        enName: 'Get Character Movement',
        type: 'pure',
        category: 'movement',
        subCategory: '角色控制',
        description: '获取角色身上的 CharacterMovementComponent（角色移动组件）。这个组件控制着角色的行走、奔跑、跳跃、飞行等所有移动行为，是 UE5 角色移动系统的核心。',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色' }
        ],
        outputs: [
            { name: 'Return Value', type: 'CharacterMovementComponent', desc: '角色移动组件引用' }
        ],
        tips: '拿到移动组件后，可以设置 MaxWalkSpeed、JumpZVelocity、GravityScale 等关键属性。几乎所有角色运动参数都在这个组件上。',
        related: ['Set Max Walk Speed', 'Launch Character', 'Jump'],
        color: '#4CAF50'
    },

    {
        id: 'mov_set_max_walk_speed',
        name: '设置最大行走速度',
        enName: 'Set Max Walk Speed (CharacterMovement)',
        type: 'function',
        category: 'movement',
        subCategory: '角色控制',
        description: '设置角色移动组件的最大行走速度。默认值为 600。修改这个值可以实现"冲刺"、"减速"等效果。这是控制角色移动速度最直接的方式。',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件' },
            { name: 'Max Walk Speed', type: 'Float', desc: '最大行走速度 (cm/s)，默认 600' }
        ],
        outputs: [],
        tips: 'UE5 默认单位是厘米/秒。600 ≈ 正常行走，1200 ≈ 冲刺。可以通过变量存储原始速度，方便冲刺结束后恢复。',
        related: ['Get Character Movement', 'Add Movement Input', 'Sprint'],
        color: '#2196F3'
    },

    {
        id: 'mov_simple_move_to_location',
        name: '简单移动到位置',
        enName: 'Simple Move to Location',
        type: 'function',
        category: 'movement',
        subCategory: '角色控制',
        description: '让 AI 控制的角色沿导航网格移动到指定位置。这是最简单的 AI 寻路移动方式。角色会自动寻路绕过障碍物到达目的地。',
        inputs: [
            { name: 'Controller', type: 'Controller', desc: 'AI 控制器' },
            { name: 'Goal', type: 'Vector', desc: '目标位置 (世界坐标)' }
        ],
        outputs: [],
        tips: '需要场景中有 NavMeshBoundsVolume。只适用于 AI 控制的角色。如果需要更多控制（如移动完成回调），使用 AI MoveTo 节点。',
        related: ['AI MoveTo', 'Get Nav Agent Location', 'Find Path to Location Synchronously'],
        color: '#2196F3'
    },

    {
        id: 'mov_set_movement_mode',
        name: '设置移动模式',
        enName: 'Set Movement Mode',
        type: 'function',
        category: 'movement',
        subCategory: '角色控制',
        description: '切换角色的移动模式，如行走、飞行、游泳、下落等。每种模式有不同的物理行为和速度设置。',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件' },
            { name: 'New Movement Mode', type: 'EMovementMode', desc: '新的移动模式枚举：Walking / Flying / Swimming / Falling / None / Custom' }
        ],
        outputs: [],
        tips: 'Walking=正常行走（受重力影响）, Flying=飞行（无重力）, Swimming=游泳, Falling=下落中。切换到 Flying 模式后角色不再受重力影响。',
        related: ['Get Movement Mode', 'Get Character Movement', 'Is Falling'],
        color: '#2196F3'
    },

    // =============================================
    //  大类: 运动 (Movement) — 旋转
    // =============================================

    {
        id: 'mov_set_actor_rotation',
        name: '设置Actor旋转',
        enName: 'Set Actor Rotation',
        type: 'function',
        category: 'movement',
        subCategory: '旋转',
        description: '直接设置 Actor 的世界旋转。使用 Rotator (Pitch, Yaw, Roll) 表示。Pitch=俯仰（上下看），Yaw=偏航（左右转），Roll=翻滚。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' },
            { name: 'New Rotation', type: 'Rotator', desc: '新的旋转值 (Pitch, Yaw, Roll)' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送' }
        ],
        outputs: [],
        tips: 'Pitch = X轴旋转(点头), Yaw = Z轴旋转(摇头), Roll = Y轴旋转(歪头)。角度单位为度数。',
        related: ['Get Actor Rotation', 'Add Actor World Rotation', 'Find Look at Rotation'],
        color: '#2196F3'
    },

    {
        id: 'mov_get_actor_rotation',
        name: '获取Actor旋转',
        enName: 'Get Actor Rotation',
        type: 'pure',
        category: 'movement',
        subCategory: '旋转',
        description: '获取 Actor 当前的世界旋转值。返回一个 Rotator (Pitch, Yaw, Roll)。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '当前旋转值 (Pitch, Yaw, Roll)' }
        ],
        tips: '纯函数节点，可以自由调用。配合 Break Rotator 可以分别获取 Pitch、Yaw、Roll 分量。',
        related: ['Set Actor Rotation', 'Break Rotator', 'Get Control Rotation'],
        color: '#4CAF50'
    },

    {
        id: 'mov_add_actor_world_rotation',
        name: '添加Actor世界旋转',
        enName: 'Add Actor World Rotation',
        type: 'function',
        category: 'movement',
        subCategory: '旋转',
        description: '以世界坐标系为参考给 Actor 添加旋转增量。适合做持续旋转效果，比如风车旋转、平台旋转等。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' },
            { name: 'Delta Rotation', type: 'Rotator', desc: '旋转增量 (Pitch, Yaw, Roll)' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞检测' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠碰撞结果' }
        ],
        tips: '在 Tick 中使用时记得乘以 Delta Seconds。例如每秒旋转90度: Yaw = 90 * DeltaSeconds。',
        related: ['Add Actor Local Rotation', 'Set Actor Rotation', 'Event Tick'],
        color: '#2196F3'
    },

    {
        id: 'mov_find_look_at_rotation',
        name: '查找朝向旋转',
        enName: 'Find Look at Rotation',
        type: 'pure',
        category: 'movement',
        subCategory: '旋转',
        description: '计算从起始位置看向目标位置所需的旋转值。非常实用的节点，可以让一个 Actor 面朝另一个 Actor 或某个位置。',
        inputs: [
            { name: 'Start', type: 'Vector', desc: '起始位置（通常是自身位置）' },
            { name: 'Target', type: 'Vector', desc: '目标位置（要看向的位置）' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '从起点看向终点的旋转值' }
        ],
        tips: '常见用法：Start=自身位置, Target=敌人位置，然后将结果设为自身旋转，即可实现"面朝敌人"。可以配合 RInterp To 做平滑转向。',
        related: ['Set Actor Rotation', 'RInterp To', 'Get Actor Location'],
        color: '#4CAF50'
    },

    {
        id: 'mov_get_control_rotation',
        name: '获取控制旋转',
        enName: 'Get Control Rotation',
        type: 'pure',
        category: 'movement',
        subCategory: '旋转',
        description: '获取 Controller 的控制旋转。在玩家控制的角色中，这代表玩家的视角方向（鼠标/手柄控制的朝向）。这和 Actor 自身的旋转不同——控制旋转代表"想看的方向"。',
        inputs: [
            { name: 'Target', type: 'Controller', desc: '控制器（通常通过 Get Controller 获取）' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '控制器的朝向旋转' }
        ],
        tips: '第三人称角色中，控制旋转 ≠ 角色旋转。用这个节点获取方向后，配合 Get Forward Vector 可以得到相机朝向的前方向量，实现"朝相机方向移动"。',
        related: ['Get Forward Vector', 'Get Right Vector', 'Add Movement Input'],
        color: '#4CAF50'
    },

    {
        id: 'mov_get_forward_vector',
        name: '获取前方向量',
        enName: 'Get Forward Vector (from Rotator)',
        type: 'pure',
        category: 'movement',
        subCategory: '旋转',
        description: '从一个 Rotator 中提取前方向量 (Forward Vector)。返回该旋转方向的正前方单位向量。常与 Get Control Rotation 搭配使用，获取相机或角色面朝方向。',
        inputs: [
            { name: 'In Rot', type: 'Rotator', desc: '输入旋转值' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '前方单位向量' }
        ],
        tips: '典型用法：Get Control Rotation → Get Forward Vector → Add Movement Input，实现"朝着相机方向前进"。返回的是单位向量(长度为1)。',
        related: ['Get Control Rotation', 'Get Right Vector', 'Add Movement Input'],
        color: '#4CAF50'
    },

    {
        id: 'mov_get_right_vector',
        name: '获取右方向量',
        enName: 'Get Right Vector (from Rotator)',
        type: 'pure',
        category: 'movement',
        subCategory: '旋转',
        description: '从一个 Rotator 中提取右方向量 (Right Vector)。返回该旋转方向的正右方单位向量。用于实现左右平移（Strafe）移动。',
        inputs: [
            { name: 'In Rot', type: 'Rotator', desc: '输入旋转值' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '右方单位向量' }
        ],
        tips: '配合 Add Movement Input 的 Scale 参数：正值=向右移动，负值=向左移动。这就是 WASD 中 A/D 键的移动实现方式。',
        related: ['Get Control Rotation', 'Get Forward Vector', 'Add Movement Input'],
        color: '#4CAF50'
    },

    // =============================================
    //  大类: 运动 (Movement) — 跳跃与飞行
    // =============================================

    {
        id: 'mov_jump',
        name: '跳跃',
        enName: 'Jump',
        type: 'function',
        category: 'movement',
        subCategory: '跳跃与飞行',
        description: '让角色执行跳跃。会根据 CharacterMovementComponent 中的 JumpZVelocity 设置跳跃高度。默认跳跃速度为 420 cm/s。',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色' }
        ],
        outputs: [],
        tips: '跳跃高度由 CharacterMovement 的 JumpZVelocity 属性控制。还可以设置 AirControl（空中控制力度）和二段跳（JumpMaxCount）。需要在角色详情面板中勾选 "Can Jump"。',
        related: ['Stop Jumping', 'Launch Character', 'Is Falling', 'Set Jump Z Velocity'],
        color: '#2196F3'
    },

    {
        id: 'mov_stop_jumping',
        name: '停止跳跃',
        enName: 'Stop Jumping',
        type: 'function',
        category: 'movement',
        subCategory: '跳跃与飞行',
        description: '停止角色的跳跃状态。通常在松开跳跃键时调用，配合按键时长可以实现"长按跳更高"的效果（需配合 bPressedJump）。',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色' }
        ],
        outputs: [],
        tips: '配合 Jump 使用: 按下按键→Jump, 松开按键→Stop Jumping。这样可以实现按压时长影响跳跃高度的效果。',
        related: ['Jump', 'Is Falling', 'Launch Character'],
        color: '#2196F3'
    },

    {
        id: 'mov_launch_character',
        name: '弹射角色',
        enName: 'Launch Character',
        type: 'function',
        category: 'movement',
        subCategory: '跳跃与飞行',
        description: '以指定速度"弹射"角色。可以自由指定 XYZ 三个方向的速度。比 Jump 更灵活，适合做弹簧垫、爆炸击飞、冲刺跳等效果。',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色' },
            { name: 'Launch Velocity', type: 'Vector', desc: '发射速度向量 (X, Y, Z)，单位 cm/s' },
            { name: 'XY Override', type: 'Boolean', desc: '是否覆盖当前水平速度（而非叠加）' },
            { name: 'Z Override', type: 'Boolean', desc: '是否覆盖当前垂直速度（而非叠加）' }
        ],
        outputs: [],
        tips: 'Override=true 时会替换当前速度, false 时会叠加。做弹簧垫效果时，通常 Z Override=true（确保跳跃高度一致），XY Override=false（保留水平动量）。向上弹射: (0, 0, 1500)。',
        related: ['Jump', 'Add Impulse', 'Is Falling'],
        color: '#2196F3'
    },

    {
        id: 'mov_is_falling',
        name: '是否在下落',
        enName: 'Is Falling',
        type: 'pure',
        category: 'movement',
        subCategory: '跳跃与飞行',
        description: '判断角色是否处于下落状态（包括跳跃上升和自由下落）。只要角色不在地面上，就返回 true。常用于跳跃状态判断和落地检测。',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Boolean', desc: 'true=空中, false=地面' }
        ],
        tips: '用于阻止空中二次跳跃、切换跳跃/落地动画、实现"土狼时间"（Coyote Time）等。可以在动画蓝图中驱动跳跃/下落动画过渡。',
        related: ['Jump', 'Launch Character', 'On Landed'],
        color: '#4CAF50'
    },

    {
        id: 'mov_on_landed',
        name: '落地事件',
        enName: 'On Landed (Event)',
        type: 'event',
        category: 'movement',
        subCategory: '跳跃与飞行',
        description: '当角色从空中落地时触发的事件。可以获取落地的碰撞结果信息。适合做落地音效、落地灰尘特效、落地伤害计算等。',
        inputs: [],
        outputs: [
            { name: 'Hit Result', type: 'Hit Result', desc: '落地碰撞结果，包含落地位置、法线、碰撞的物体等信息' }
        ],
        tips: '这是一个事件节点（红色），不需要手动调用。可以通过 Hit Result 获取落地面的物理材质来播放不同音效（石头、泥土、金属等）。',
        related: ['Is Falling', 'Jump', 'Launch Character', 'Get Velocity'],
        color: '#F44336'
    },

    // =============================================
    //  大类: 运动 (Movement) — 导航
    // =============================================

    {
        id: 'mov_ai_moveto',
        name: 'AI移动到',
        enName: 'AI MoveTo',
        type: 'function',
        category: 'movement',
        subCategory: '导航',
        description: '高级 AI 寻路移动节点（异步）。让 AI 角色沿导航网格移动到指定位置或 Actor。支持到达半径设置、路径跟随、移动完成回调等功能。',
        inputs: [
            { name: 'Pawn', type: 'Pawn', desc: 'AI 控制的 Pawn' },
            { name: 'Target Actor', type: 'Actor', desc: '目标 Actor（与 Destination 二选一）' },
            { name: 'Destination', type: 'Vector', desc: '目标位置（与 Target Actor 二选一）' },
            { name: 'Acceptance Radius', type: 'Float', desc: '到达半径，距目标多近算"到达"，默认 5' },
            { name: 'Stop on Overlap', type: 'Boolean', desc: '重叠时是否停止' }
        ],
        outputs: [
            { name: 'On Success', type: 'Exec', desc: '成功到达时执行' },
            { name: 'On Fail', type: 'Exec', desc: '移动失败时执行' },
            { name: 'Result', type: 'EPathFollowingResult', desc: '移动结果枚举' }
        ],
        tips: '这是一个异步节点（Latent），会在蓝图中显示时钟图标。场景中必须有 NavMeshBoundsVolume 且导航网格已构建。Acceptance Radius 设太小可能导致角色永远到不了。',
        related: ['Simple Move to Location', 'Find Path to Location Synchronously', 'Get Nav Agent Location'],
        color: '#9C27B0'
    },

    {
        id: 'mov_get_nav_agent_location',
        name: '获取导航代理位置',
        enName: 'Get Nav Agent Location',
        type: 'pure',
        category: 'movement',
        subCategory: '导航',
        description: '获取导航代理（AI 角色）在导航网格上的投影位置。这个位置可能与 Actor 实际位置不同，因为它被限制在导航网格上。',
        inputs: [
            { name: 'Target', type: 'Controller', desc: 'AI 控制器' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '导航网格上的位置' }
        ],
        tips: '做 AI 时用这个位置比 Get Actor Location 更准确，因为它保证在导航网格上。',
        related: ['AI MoveTo', 'Simple Move to Location', 'Project Point to Navigation'],
        color: '#4CAF50'
    },

    // =============================================
    //  大类: 运动 (Movement) — 物理力
    // =============================================

    {
        id: 'mov_add_force',
        name: '添加力',
        enName: 'Add Force',
        type: 'function',
        category: 'movement',
        subCategory: '物理力',
        description: '给物理模拟的组件添加一个持续力。力会在每帧累积，产生加速效果。适合模拟风力、引力场等持续作用力。注意：目标组件必须开启物理模拟（Simulate Physics）。',
        inputs: [
            { name: 'Target', type: 'PrimitiveComponent', desc: '目标组件（需开启物理模拟）' },
            { name: 'Force', type: 'Vector', desc: '力向量 (X, Y, Z)，单位为牛顿' },
            { name: 'Bone Name', type: 'Name', desc: '骨骼名称（用于骨骼网格体，留空则作用于根部）' },
            { name: 'Accel Change', type: 'Boolean', desc: 'true=忽略质量直接设加速度, false=受质量影响' }
        ],
        outputs: [],
        tips: 'Add Force 是持续力（每帧施加），Add Impulse 是瞬间冲击。如果想让物体"被推着走"用 Add Force，想让物体"被打飞"用 Add Impulse。Accel Change=true 时，输入值直接是加速度(cm/s²)。',
        related: ['Add Impulse', 'Add Torque', 'Set Simulate Physics'],
        color: '#2196F3'
    },

    {
        id: 'mov_add_impulse',
        name: '添加冲量',
        enName: 'Add Impulse',
        type: 'function',
        category: 'movement',
        subCategory: '物理力',
        description: '给物理组件添加一个瞬间冲量。与 Add Force 不同，冲量只在调用的瞬间生效。适合做爆炸击飞、子弹推力、弹跳等瞬间效果。',
        inputs: [
            { name: 'Target', type: 'PrimitiveComponent', desc: '目标组件（需开启物理模拟）' },
            { name: 'Impulse', type: 'Vector', desc: '冲量向量 (X, Y, Z)' },
            { name: 'Bone Name', type: 'Name', desc: '骨骼名称（留空=根部）' },
            { name: 'Vel Change', type: 'Boolean', desc: 'true=忽略质量直接改变速度, false=受质量影响' }
        ],
        outputs: [],
        tips: '爆炸击飞效果: 计算从爆炸点到目标的方向，乘以冲量大小。Vel Change=true 更好控制，因为不受物体质量影响（1kg 和 100kg 的物体飞一样远）。',
        related: ['Add Force', 'Add Radial Impulse', 'Launch Character'],
        color: '#2196F3'
    },

    {
        id: 'mov_add_radial_impulse',
        name: '添加径向冲量',
        enName: 'Add Radial Impulse',
        type: 'function',
        category: 'movement',
        subCategory: '物理力',
        description: '从一个中心点向外施加径向冲量，影响范围内所有物理物体。完美适合做爆炸效果——范围内物体都会被向外推开。',
        inputs: [
            { name: 'Target', type: 'PrimitiveComponent', desc: '目标组件' },
            { name: 'Origin', type: 'Vector', desc: '冲量中心点（爆炸点）' },
            { name: 'Radius', type: 'Float', desc: '影响半径' },
            { name: 'Strength', type: 'Float', desc: '冲量强度' },
            { name: 'Falloff', type: 'ERadialImpulseFalloff', desc: '衰减方式：Constant(均匀) / Linear(线性衰减)' },
            { name: 'Vel Change', type: 'Boolean', desc: '是否忽略质量' }
        ],
        outputs: [],
        tips: 'Linear 衰减更真实——离爆炸中心越远受力越小。配合粒子特效和声音可以做出很棒的爆炸效果。',
        related: ['Add Impulse', 'Add Force', 'Apply Radial Damage with Falloff'],
        color: '#2196F3'
    },

    // =============================================
    //  大类: 运动 (Movement) — 速度与加速度
    // =============================================

    {
        id: 'mov_get_velocity',
        name: '获取速度',
        enName: 'Get Velocity',
        type: 'pure',
        category: 'movement',
        subCategory: '速度与加速度',
        description: '获取 Actor 当前的移动速度向量。返回值是一个 Vector，包含 XYZ 三个方向的速度分量 (cm/s)。可以用 Vector Length 获取速度大小。',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '速度向量 (cm/s)' }
        ],
        tips: '用 Vector Length 获取标量速度值。用于动画蓝图驱动跑步/走路混合、计算落地伤害（落地时Z轴速度）、UI 速度表等。',
        related: ['Vector Length', 'Is Falling', 'Get Character Movement'],
        color: '#4CAF50'
    },

    {
        id: 'mov_set_gravity_scale',
        name: '设置重力缩放',
        enName: 'Set Gravity Scale (CharacterMovement)',
        type: 'function',
        category: 'movement',
        subCategory: '速度与加速度',
        description: '设置角色移动组件的重力缩放系数。默认为 1.0。设为 0 = 无重力，设为 2 = 双倍重力，设为负值 = 反重力。可以做出太空漫步、低重力跳跃等效果。',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件' },
            { name: 'Gravity Scale', type: 'Float', desc: '重力缩放值（1.0=正常, 0=无重力, 2=双倍重力）' }
        ],
        outputs: [],
        tips: '月球重力 ≈ 0.16，火星 ≈ 0.38。低重力环境下别忘了也调整 AirControl 和跳跃速度以获得正确的手感。',
        related: ['Get Character Movement', 'Set Max Walk Speed', 'Jump'],
        color: '#2196F3'
    },

    // =============================================
    //  大类: 运动 (Movement) — 插值运动
    // =============================================

    {
        id: 'mov_vinterp_to',
        name: '向量插值到',
        enName: 'VInterp To',
        type: 'pure',
        category: 'movement',
        subCategory: '插值运动',
        description: '以恒定速度将一个向量插值到目标向量。常用于实现平滑的位置移动过渡。每帧调用，传入 Delta Time 即可实现匀速插值。',
        inputs: [
            { name: 'Current', type: 'Vector', desc: '当前值' },
            { name: 'Target', type: 'Vector', desc: '目标值' },
            { name: 'Delta Time', type: 'Float', desc: '帧间隔时间（通常传入 Delta Seconds）' },
            { name: 'Interp Speed', type: 'Float', desc: '插值速度（越大越快到达目标）' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '插值后的向量' }
        ],
        tips: 'Interp Speed 不是"X秒到达"，而是每秒接近目标的比例。速度越大越快。通常在 Tick 中使用，不断更新位置实现平滑移动。值为0时不移动。',
        related: ['RInterp To', 'FInterp To', 'Set Actor Location', 'Event Tick'],
        color: '#4CAF50'
    },

    {
        id: 'mov_rinterp_to',
        name: '旋转插值到',
        enName: 'RInterp To',
        type: 'pure',
        category: 'movement',
        subCategory: '插值运动',
        description: '以恒定速度将一个旋转值插值到目标旋转值。实现平滑转向效果。非常适合做角色平滑转身、炮塔追踪、相机过渡等效果。',
        inputs: [
            { name: 'Current', type: 'Rotator', desc: '当前旋转' },
            { name: 'Target', type: 'Rotator', desc: '目标旋转' },
            { name: 'Delta Time', type: 'Float', desc: '帧间隔时间' },
            { name: 'Interp Speed', type: 'Float', desc: '插值速度' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '插值后的旋转值' }
        ],
        tips: '做炮塔追踪：每帧获取目标方向(Find Look at Rotation)，然后用 RInterp To 平滑转过去。Speed 越大转越快。配合 Set Actor Rotation 使用。',
        related: ['VInterp To', 'Find Look at Rotation', 'Set Actor Rotation', 'Event Tick'],
        color: '#4CAF50'
    },

    {
        id: 'mov_finterp_to',
        name: '浮点插值到',
        enName: 'FInterp To',
        type: 'pure',
        category: 'movement',
        subCategory: '插值运动',
        description: '以恒定速度将浮点数插值到目标值。通用的平滑过渡节点。可以用于速度渐变、透明度过渡、FOV 变化等任何需要平滑变化的浮点参数。',
        inputs: [
            { name: 'Current', type: 'Float', desc: '当前值' },
            { name: 'Target', type: 'Float', desc: '目标值' },
            { name: 'Delta Time', type: 'Float', desc: '帧间隔时间' },
            { name: 'Interp Speed', type: 'Float', desc: '插值速度' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Float', desc: '插值后的值' }
        ],
        tips: '万能的平滑过渡工具！加速/减速效果: 用 FInterp To 平滑 MaxWalkSpeed。瞄准时 FOV 缩放: 平滑过渡 FOV 值。任何数值的"软切换"都可以用它。',
        related: ['VInterp To', 'RInterp To', 'Lerp', 'Event Tick'],
        color: '#4CAF50'
    },

    {
        id: 'mov_timeline',
        name: '时间轴',
        enName: 'Timeline',
        type: 'macro',
        category: 'movement',
        subCategory: '插值运动',
        description: 'Timeline (时间轴) 是一种特殊的蓝图节点，允许你用曲线来控制数值随时间的变化。双击节点可以编辑曲线。非常适合做开门动画、电梯移动、任何有时间周期的运动。',
        inputs: [
            { name: 'Play', type: 'Exec', desc: '从当前位置开始播放' },
            { name: 'Play from Start', type: 'Exec', desc: '从头开始播放' },
            { name: 'Stop', type: 'Exec', desc: '停止播放' },
            { name: 'Reverse', type: 'Exec', desc: '反向播放' },
            { name: 'Reverse from End', type: 'Exec', desc: '从结尾开始反向播放' },
            { name: 'New Time', type: 'Float', desc: '设置时间轴位置' }
        ],
        outputs: [
            { name: 'Update', type: 'Exec', desc: '每帧更新时触发' },
            { name: 'Finished', type: 'Exec', desc: '播放完成时触发' },
            { name: 'Direction', type: 'Enum', desc: '当前播放方向' },
            { name: '(自定义曲线)', type: 'Float/Vector', desc: '在时间轴编辑器中添加的曲线输出' }
        ],
        tips: '开关门经典做法: Timeline 输出 0→1 的 Float → Lerp(关门位置, 开门位置, Alpha) → Set Actor Location。勾选 Loop 可以做循环动画。曲线可以做缓入缓出效果！',
        related: ['Lerp', 'Set Actor Location', 'Set Actor Rotation', 'Play from Start'],
        color: '#FF9800'
    },

    {
        id: 'mov_lerp_vector',
        name: '线性插值 (向量)',
        enName: 'Lerp (Vector)',
        type: 'pure',
        category: 'movement',
        subCategory: '插值运动',
        description: '在两个向量之间做线性插值。Alpha=0 返回 A，Alpha=1 返回 B，Alpha=0.5 返回中点。常与 Timeline 搭配，将 0→1 的进度映射为两个位置之间的插值。',
        inputs: [
            { name: 'A', type: 'Vector', desc: '起始值 (Alpha=0 时的值)' },
            { name: 'B', type: 'Vector', desc: '结束值 (Alpha=1 时的值)' },
            { name: 'Alpha', type: 'Float', desc: '插值系数 (0~1)' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '插值结果' }
        ],
        tips: '与 Timeline 配合是做位置动画的黄金搭档: Timeline 输出 Alpha (0→1) → Lerp(起点, 终点, Alpha) → Set Location。',
        related: ['Timeline', 'VInterp To', 'Set Actor Location'],
        color: '#4CAF50'
    },

    // =============================================
    //  常用事件节点 (与运动密切相关)
    // =============================================

    {
        id: 'mov_event_tick',
        name: '每帧更新事件',
        enName: 'Event Tick',
        type: 'event',
        category: 'movement',
        subCategory: '基础移动',
        description: '每一帧都会触发的事件，是实现持续性运动逻辑的基础。在这里处理角色移动输入、插值运动等需要每帧更新的逻辑。',
        inputs: [],
        outputs: [
            { name: 'Delta Seconds', type: 'Float', desc: '上一帧到当前帧的时间间隔（秒），用于帧率无关计算' }
        ],
        tips: '⚠️ 重要：所有基于时间的运动计算都必须乘以 Delta Seconds！否则在不同帧率下速度不同。例：移动距离 = 速度 × Delta Seconds。尽量避免在 Tick 中做复杂计算。',
        related: ['Add Movement Input', 'VInterp To', 'Add Actor World Offset'],
        color: '#F44336'
    }
];

