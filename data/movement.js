/**
 * UE5 Blueprint node data — Movement module
 * UE version: 5.3 / 5.4
 *
 * Movement-related nodes. Each module file exports { nodes, subCategories }.
 */

// Subcategory id → i18n key (movement-only)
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

// Movement node records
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
    {
        id: 'mov_set_actor_location',
        name: '设置Actor位置',
        enName: 'Set Actor Location',
        type: 'function',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'essential',
        frequency: 90,
        description: '直接设置 Actor 在世界空间中的位置。这是一种"瞬移"式的移动方式，不会触发物理模拟或碰撞检测（除非开启 Sweep）。常用于初始化位置、传送等场景。',
        descEn: 'Directly sets the Actor\'s position in world space. This is a "teleport" style movement that doesn\'t trigger physics or collision (unless Sweep is enabled). Commonly used for position initialization and teleportation.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' },
            { name: 'New Location', type: 'Vector', desc: '新的世界坐标位置', descEn: 'New world coordinate position' },
            { name: 'Sweep', type: 'Boolean', desc: '是否进行扫掠检测（检查路径上的碰撞）', descEn: 'Whether to sweep (check collision along path)' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送（不触发物理状态更新）', descEn: 'Whether to treat as teleport (no physics state update)' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠时的碰撞结果（仅 Sweep=true 时有效）', descEn: 'Sweep collision result (only valid when Sweep=true)' }
        ],
        tips: '如果需要碰撞检测，务必开启 Sweep。直接设置位置可能穿墙，Sweep 模式可以避免这个问题。Teleport=true 时不会产生物理速度变化。',
        tipsEn: 'Enable Sweep if collision detection is needed. Direct position setting may cause wall clipping; Sweep mode prevents this. Teleport=true won\'t cause physics velocity changes.',
        related: ['mov_get_actor_location', 'mov_set_actor_rotation']
    },
    {
        id: 'mov_get_actor_location',
        name: '获取Actor位置',
        enName: 'Get Actor Location',
        type: 'pure',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'essential',
        frequency: 98,
        description: '获取 Actor 当前在世界空间中的位置坐标。返回一个 Vector (X, Y, Z)。这是最基础的位置查询节点，在各种运动计算中经常使用。',
        descEn: 'Gets the Actor\'s current position in world space. Returns a Vector (X, Y, Z). The most fundamental position query node, frequently used in various movement calculations.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '当前世界坐标 (X, Y, Z)', descEn: 'Current world coordinates (X, Y, Z)' }
        ],
        tips: '纯函数节点（绿色），可以在任何地方调用而不需要执行引脚。多次调用不会有性能问题，因为它只是读取位置。',
        tipsEn: 'Pure function node (green), can be called anywhere without execution pins. Multiple calls have no performance issues as it only reads position.',
        related: ['mov_set_actor_location', 'mov_get_actor_rotation']
    },
    {
        id: 'mov_add_actor_world_offset',
        name: '添加Actor世界偏移',
        enName: 'Add Actor World Offset',
        type: 'function',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'common',
        frequency: 75,
        description: '按世界坐标系方向给 Actor 添加位移偏移。与 Set Actor Location 不同，这个节点是"增量移动"——在当前位置基础上叠加偏移量。',
        descEn: 'Adds a positional offset to the Actor in world coordinate direction. Unlike Set Actor Location, this is "incremental movement" — adding offset on top of current position.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' },
            { name: 'Delta Location', type: 'Vector', desc: '位移增量 (世界坐标系)', descEn: 'Position delta (world coordinates)' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞检测', descEn: 'Whether to sweep for collision' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送', descEn: 'Whether to treat as teleport' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠碰撞结果', descEn: 'Sweep collision result' }
        ],
        tips: '适合做持续移动效果。记得乘以 Delta Seconds 来保证帧率无关的移动速度。常在 Tick 事件中使用。',
        tipsEn: 'Great for continuous movement effects. Remember to multiply by Delta Seconds for frame-rate independent movement. Commonly used in Tick events.',
        related: ['mov_add_actor_local_offset', 'mov_set_actor_location', 'mov_event_tick']
    },
    {
        id: 'mov_add_actor_local_offset',
        name: '添加Actor本地偏移',
        enName: 'Add Actor Local Offset',
        type: 'function',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'common',
        frequency: 70,
        description: '按 Actor 自身的本地坐标系方向添加位移偏移。X 轴是 Actor 前方，Y 轴是右方，Z 轴是上方。适合做"向前走"这类基于自身朝向的移动。',
        descEn: 'Adds a positional offset in the Actor\'s local coordinate direction. X-axis is forward, Y-axis is right, Z-axis is up. Great for "walk forward" type movement based on the Actor\'s own facing.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' },
            { name: 'Delta Location', type: 'Vector', desc: '位移增量 (本地坐标系)', descEn: 'Position delta (local coordinates)' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞检测', descEn: 'Whether to sweep for collision' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送', descEn: 'Whether to treat as teleport' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠碰撞结果', descEn: 'Sweep collision result' }
        ],
        tips: '本地坐标中: X正方向=前方, Y正方向=右方, Z正方向=上方。向前移动100单位: Delta Location = (100, 0, 0)。',
        tipsEn: 'In local space: +X = forward, +Y = right, +Z = up. Move forward 100 units: Delta Location = (100, 0, 0).',
        related: ['mov_add_actor_world_offset']
    },
    {
        id: 'mov_get_character_movement',
        name: '获取角色移动组件',
        enName: 'Get Character Movement',
        type: 'pure',
        category: 'movement',
        subCategory: 'characterControl',
        difficulty: 'essential',
        frequency: 88,
        description: '获取角色身上的 CharacterMovementComponent（角色移动组件）。这个组件控制着角色的行走、奔跑、跳跃、飞行等所有移动行为，是 UE5 角色移动系统的核心。',
        descEn: 'Gets the CharacterMovementComponent from the character. This component controls all movement behavior including walking, running, jumping, and flying — the core of UE5\'s character movement system.',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色', descEn: 'Target character' }
        ],
        outputs: [
            { name: 'Return Value', type: 'CharacterMovementComponent', desc: '角色移动组件引用', descEn: 'Character movement component reference' }
        ],
        tips: '拿到移动组件后，可以设置 MaxWalkSpeed、JumpZVelocity、GravityScale 等关键属性。几乎所有角色运动参数都在这个组件上。',
        tipsEn: 'Once you have the movement component, you can set key properties like MaxWalkSpeed, JumpZVelocity, GravityScale, etc. Almost all character movement parameters are on this component.',
        related: ['mov_set_max_walk_speed', 'mov_launch_character', 'mov_jump']
    },
    {
        id: 'mov_set_max_walk_speed',
        name: '设置最大行走速度',
        enName: 'Set Max Walk Speed (CharacterMovement)',
        type: 'function',
        category: 'movement',
        subCategory: 'characterControl',
        difficulty: 'essential',
        frequency: 85,
        description: '设置角色移动组件的最大行走速度。默认值为 600。修改这个值可以实现"冲刺"、"减速"等效果。这是控制角色移动速度最直接的方式。',
        descEn: 'Sets the maximum walking speed of the character movement component. Default is 600. Modifying this value enables "sprint" and "slow down" effects. The most direct way to control character movement speed.',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件', descEn: 'Character movement component' },
            { name: 'Max Walk Speed', type: 'Float', desc: '最大行走速度 (cm/s)，默认 600', descEn: 'Maximum walk speed (cm/s), default 600' }
        ],
        outputs: [],
        tips: 'UE5 默认单位是厘米/秒。600 ≈ 正常行走，1200 ≈ 冲刺。可以通过变量存储原始速度，方便冲刺结束后恢复。',
        tipsEn: 'UE5 default unit is cm/s. 600 ≈ normal walking, 1200 ≈ sprinting. Store original speed in a variable for easy restoration after sprint ends.',
        related: ['mov_get_character_movement', 'mov_add_movement_input']
    },
    {
        id: 'mov_simple_move_to_location',
        name: '简单移动到位置',
        enName: 'Simple Move to Location',
        type: 'function',
        category: 'movement',
        subCategory: 'characterControl',
        difficulty: 'common',
        frequency: 60,
        description: '让 AI 控制的角色沿导航网格移动到指定位置。这是最简单的 AI 寻路移动方式。角色会自动寻路绕过障碍物到达目的地。',
        descEn: 'Moves an AI-controlled character to a specified location along the navigation mesh. The simplest AI pathfinding method. The character automatically navigates around obstacles.',
        inputs: [
            { name: 'Controller', type: 'Controller', desc: 'AI 控制器', descEn: 'AI Controller' },
            { name: 'Goal', type: 'Vector', desc: '目标位置 (世界坐标)', descEn: 'Target position (world coordinates)' }
        ],
        outputs: [],
        tips: '需要场景中有 NavMeshBoundsVolume。只适用于 AI 控制的角色。如果需要更多控制（如移动完成回调），使用 AI MoveTo 节点。',
        tipsEn: 'Requires NavMeshBoundsVolume in the scene. Only works with AI-controlled characters. Use AI MoveTo node for more control (e.g., movement completion callbacks).',
        related: ['mov_ai_moveto', 'mov_get_nav_agent_location']
    },
    {
        id: 'mov_set_movement_mode',
        name: '设置移动模式',
        enName: 'Set Movement Mode',
        type: 'function',
        category: 'movement',
        subCategory: 'characterControl',
        difficulty: 'common',
        frequency: 55,
        description: '切换角色的移动模式，如行走、飞行、游泳、下落等。每种模式有不同的物理行为和速度设置。',
        descEn: 'Switches the character\'s movement mode such as walking, flying, swimming, falling, etc. Each mode has different physics behavior and speed settings.',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件', descEn: 'Character movement component' },
            { name: 'New Movement Mode', type: 'EMovementMode', desc: '新的移动模式枚举：Walking / Flying / Swimming / Falling / None / Custom', descEn: 'New movement mode enum: Walking / Flying / Swimming / Falling / None / Custom' }
        ],
        outputs: [],
        tips: 'Walking=正常行走（受重力影响）, Flying=飞行（无重力）, Swimming=游泳, Falling=下落中。切换到 Flying 模式后角色不再受重力影响。',
        tipsEn: 'Walking = normal walking (affected by gravity), Flying = flight (no gravity), Swimming = swimming, Falling = falling. Switching to Flying mode removes gravity from the character.',
        related: ['mov_get_character_movement', 'mov_is_falling']
    },
    {
        id: 'mov_set_actor_rotation',
        name: '设置Actor旋转',
        enName: 'Set Actor Rotation',
        type: 'function',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'essential',
        frequency: 85,
        description: '直接设置 Actor 的世界旋转。使用 Rotator (Pitch, Yaw, Roll) 表示。Pitch=俯仰（上下看），Yaw=偏航（左右转），Roll=翻滚。',
        descEn: 'Directly sets the Actor\'s world rotation using Rotator (Pitch, Yaw, Roll). Pitch = look up/down, Yaw = turn left/right, Roll = tilt.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' },
            { name: 'New Rotation', type: 'Rotator', desc: '新的旋转值 (Pitch, Yaw, Roll)', descEn: 'New rotation value (Pitch, Yaw, Roll)' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送', descEn: 'Whether to treat as teleport' }
        ],
        outputs: [],
        tips: 'Pitch = X轴旋转(点头), Yaw = Z轴旋转(摇头), Roll = Y轴旋转(歪头)。角度单位为度数。',
        tipsEn: 'Pitch = X-axis rotation (nodding), Yaw = Z-axis rotation (shaking head), Roll = Y-axis rotation (tilting head). Angle unit is degrees.',
        related: ['mov_get_actor_rotation', 'mov_add_actor_world_rotation', 'mov_find_look_at_rotation']
    },
    {
        id: 'mov_get_actor_rotation',
        name: '获取Actor旋转',
        enName: 'Get Actor Rotation',
        type: 'pure',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'essential',
        frequency: 88,
        description: '获取 Actor 当前的世界旋转值。返回一个 Rotator (Pitch, Yaw, Roll)。',
        descEn: 'Gets the Actor\'s current world rotation. Returns a Rotator (Pitch, Yaw, Roll).',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '当前旋转值 (Pitch, Yaw, Roll)', descEn: 'Current rotation value (Pitch, Yaw, Roll)' }
        ],
        tips: '纯函数节点，可以自由调用。配合 Break Rotator 可以分别获取 Pitch、Yaw、Roll 分量。',
        tipsEn: 'Pure function node, freely callable. Use with Break Rotator to get individual Pitch, Yaw, Roll components.',
        related: ['mov_set_actor_rotation', 'mov_get_control_rotation']
    },
    {
        id: 'mov_add_actor_world_rotation',
        name: '添加Actor世界旋转',
        enName: 'Add Actor World Rotation',
        type: 'function',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'common',
        frequency: 60,
        description: '以世界坐标系为参考给 Actor 添加旋转增量。适合做持续旋转效果，比如风车旋转、平台旋转等。',
        descEn: 'Adds a rotation delta to the Actor in world coordinate space. Great for continuous rotation effects like windmills, rotating platforms, etc.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' },
            { name: 'Delta Rotation', type: 'Rotator', desc: '旋转增量 (Pitch, Yaw, Roll)', descEn: 'Rotation delta (Pitch, Yaw, Roll)' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞检测', descEn: 'Whether to sweep for collision' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送', descEn: 'Whether to treat as teleport' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠碰撞结果', descEn: 'Sweep collision result' }
        ],
        tips: '在 Tick 中使用时记得乘以 Delta Seconds。例如每秒旋转90度: Yaw = 90 * DeltaSeconds。',
        tipsEn: 'When using in Tick, remember to multiply by Delta Seconds. E.g., rotate 90 degrees per second: Yaw = 90 * DeltaSeconds.',
        related: ['mov_set_actor_rotation', 'mov_event_tick']
    },
    {
        id: 'mov_find_look_at_rotation',
        name: '查找朝向旋转',
        enName: 'Find Look at Rotation',
        type: 'pure',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'essential',
        frequency: 82,
        description: '计算从起始位置看向目标位置所需的旋转值。非常实用的节点，可以让一个 Actor 面朝另一个 Actor 或某个位置。',
        descEn: 'Calculates the rotation needed to look from a start position to a target position. Very practical node for making an Actor face another Actor or position.',
        inputs: [
            { name: 'Start', type: 'Vector', desc: '起始位置（通常是自身位置）', descEn: 'Start position (usually self location)' },
            { name: 'Target', type: 'Vector', desc: '目标位置（要看向的位置）', descEn: 'Target position (position to look at)' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '从起点看向终点的旋转值', descEn: 'Rotation from start to target' }
        ],
        tips: '常见用法：Start=自身位置, Target=敌人位置，然后将结果设为自身旋转，即可实现"面朝敌人"。可以配合 RInterp To 做平滑转向。',
        tipsEn: 'Common usage: Start = self location, Target = enemy location, then set result as self rotation for "face enemy" effect. Combine with RInterp To for smooth turning.',
        related: ['mov_set_actor_rotation', 'mov_rinterp_to', 'mov_get_actor_location']
    },
    {
        id: 'mov_get_control_rotation',
        name: '获取控制旋转',
        enName: 'Get Control Rotation',
        type: 'pure',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'essential',
        frequency: 90,
        description: '获取 Controller 的控制旋转。在玩家控制的角色中，这代表玩家的视角方向（鼠标/手柄控制的朝向）。这和 Actor 自身的旋转不同——控制旋转代表"想看的方向"。',
        descEn: 'Gets the Controller\'s control rotation. For player-controlled characters, this represents the player\'s view direction (mouse/gamepad controlled facing). Different from the Actor\'s own rotation — control rotation represents "the direction you want to look".',
        inputs: [
            { name: 'Target', type: 'Controller', desc: '控制器（通常通过 Get Controller 获取）', descEn: 'Controller (usually obtained via Get Controller)' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '控制器的朝向旋转', descEn: 'Controller\'s facing rotation' }
        ],
        tips: '第三人称角色中，控制旋转 ≠ 角色旋转。用这个节点获取方向后，配合 Get Forward Vector 可以得到相机朝向的前方向量，实现"朝相机方向移动"。',
        tipsEn: 'In third-person characters, control rotation ≠ character rotation. After getting direction with this node, use Get Forward Vector to get camera-facing forward vector for "move toward camera direction".',
        related: ['mov_get_forward_vector', 'mov_get_right_vector', 'mov_add_movement_input']
    },
    {
        id: 'mov_get_forward_vector',
        name: '获取前方向量',
        enName: 'Get Forward Vector (from Rotator)',
        type: 'pure',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'essential',
        frequency: 88,
        description: '从一个 Rotator 中提取前方向量 (Forward Vector)。返回该旋转方向的正前方单位向量。常与 Get Control Rotation 搭配使用，获取相机或角色面朝方向。',
        descEn: 'Extracts the forward vector from a Rotator. Returns the unit vector pointing in the forward direction of that rotation. Commonly used with Get Control Rotation to get camera or character facing direction.',
        inputs: [
            { name: 'In Rot', type: 'Rotator', desc: '输入旋转值', descEn: 'Input rotation value' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '前方单位向量', descEn: 'Forward unit vector' }
        ],
        tips: '典型用法：Get Control Rotation → Get Forward Vector → Add Movement Input，实现"朝着相机方向前进"。返回的是单位向量(长度为1)。',
        tipsEn: 'Typical usage: Get Control Rotation → Get Forward Vector → Add Movement Input for "move toward camera direction". Returns a unit vector (length = 1).',
        related: ['mov_get_control_rotation', 'mov_get_right_vector', 'mov_add_movement_input']
    },
    {
        id: 'mov_get_right_vector',
        name: '获取右方向量',
        enName: 'Get Right Vector (from Rotator)',
        type: 'pure',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'essential',
        frequency: 85,
        description: '从一个 Rotator 中提取右方向量 (Right Vector)。返回该旋转方向的正右方单位向量。用于实现左右平移（Strafe）移动。',
        descEn: 'Extracts the right vector from a Rotator. Returns the unit vector pointing to the right of that rotation. Used to implement strafing (left/right) movement.',
        inputs: [
            { name: 'In Rot', type: 'Rotator', desc: '输入旋转值', descEn: 'Input rotation value' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '右方单位向量', descEn: 'Right unit vector' }
        ],
        tips: '配合 Add Movement Input 的 Scale 参数：正值=向右移动，负值=向左移动。这就是 WASD 中 A/D 键的移动实现方式。',
        tipsEn: 'With Add Movement Input Scale parameter: positive = move right, negative = move left. This is how A/D keys (strafe) are implemented in WASD movement.',
        related: ['mov_get_control_rotation', 'mov_get_forward_vector', 'mov_add_movement_input']
    },
    {
        id: 'mov_jump',
        name: '跳跃',
        enName: 'Jump',
        type: 'function',
        category: 'movement',
        subCategory: 'jumpFly',
        difficulty: 'essential',
        frequency: 92,
        description: '让角色执行跳跃。会根据 CharacterMovementComponent 中的 JumpZVelocity 设置跳跃高度。默认跳跃速度为 420 cm/s。',
        descEn: 'Makes the character perform a jump. Jump height is determined by JumpZVelocity in CharacterMovementComponent. Default jump velocity is 420 cm/s.',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色', descEn: 'Target character' }
        ],
        outputs: [],
        tips: '跳跃高度由 CharacterMovement 的 JumpZVelocity 属性控制。还可以设置 AirControl（空中控制力度）和二段跳（JumpMaxCount）。需要在角色详情面板中勾选 "Can Jump"。',
        tipsEn: 'Jump height is controlled by CharacterMovement\'s JumpZVelocity. You can also set AirControl and double-jump (JumpMaxCount). "Can Jump" must be enabled in character details panel.',
        related: ['mov_stop_jumping', 'mov_launch_character', 'mov_is_falling']
    },
    {
        id: 'mov_stop_jumping',
        name: '停止跳跃',
        enName: 'Stop Jumping',
        type: 'function',
        category: 'movement',
        subCategory: 'jumpFly',
        difficulty: 'common',
        frequency: 65,
        description: '停止角色的跳跃状态。通常在松开跳跃键时调用，配合按键时长可以实现"长按跳更高"的效果（需配合 bPressedJump）。',
        descEn: 'Stops the character\'s jump state. Usually called when releasing the jump key. Combined with press duration, enables "hold to jump higher" effect (requires bPressedJump).',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色', descEn: 'Target character' }
        ],
        outputs: [],
        tips: '配合 Jump 使用: 按下按键→Jump, 松开按键→Stop Jumping。这样可以实现按压时长影响跳跃高度的效果。',
        tipsEn: 'Use with Jump: press key → Jump, release key → Stop Jumping. This enables press-duration-based jump height.',
        related: ['mov_jump', 'mov_is_falling', 'mov_launch_character']
    },
    {
        id: 'mov_launch_character',
        name: '弹射角色',
        enName: 'Launch Character',
        type: 'function',
        category: 'movement',
        subCategory: 'jumpFly',
        difficulty: 'common',
        frequency: 68,
        description: '以指定速度"弹射"角色。可以自由指定 XYZ 三个方向的速度。比 Jump 更灵活，适合做弹簧垫、爆炸击飞、冲刺跳等效果。',
        descEn: '"Launches" the character at a specified velocity in XYZ directions. More flexible than Jump — great for bounce pads, explosion knockback, dash jumps, etc.',
        inputs: [
            { name: 'Target', type: 'Character', desc: '目标角色', descEn: 'Target character' },
            { name: 'Launch Velocity', type: 'Vector', desc: '发射速度向量 (X, Y, Z)，单位 cm/s', descEn: 'Launch velocity vector (X, Y, Z) in cm/s' },
            { name: 'XY Override', type: 'Boolean', desc: '是否覆盖当前水平速度（而非叠加）', descEn: 'Override current horizontal velocity (vs. additive)' },
            { name: 'Z Override', type: 'Boolean', desc: '是否覆盖当前垂直速度（而非叠加）', descEn: 'Override current vertical velocity (vs. additive)' }
        ],
        outputs: [],
        tips: 'Override=true 时会替换当前速度, false 时会叠加。做弹簧垫效果时，通常 Z Override=true（确保跳跃高度一致），XY Override=false（保留水平动量）。向上弹射: (0, 0, 1500)。',
        tipsEn: 'Override=true replaces current velocity, false adds to it. For bounce pads: Z Override=true (consistent jump height), XY Override=false (preserve horizontal momentum). Upward launch: (0, 0, 1500).',
        related: ['mov_jump', 'mov_add_impulse', 'mov_is_falling']
    },
    {
        id: 'mov_is_falling',
        name: '是否在下落',
        enName: 'Is Falling',
        type: 'pure',
        category: 'movement',
        subCategory: 'jumpFly',
        difficulty: 'essential',
        frequency: 85,
        description: '判断角色是否处于下落状态（包括跳跃上升和自由下落）。只要角色不在地面上，就返回 true。常用于跳跃状态判断和落地检测。',
        descEn: 'Checks whether the character is in a falling state (including jumping up and free falling). Returns true whenever the character is not on the ground. Commonly used for jump state detection and landing detection.',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件', descEn: 'Character movement component' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Boolean', desc: 'true=空中, false=地面', descEn: 'true = in air, false = on ground' }
        ],
        tips: '用于阻止空中二次跳跃、切换跳跃/落地动画、实现"土狼时间"（Coyote Time）等。可以在动画蓝图中驱动跳跃/下落动画过渡。',
        tipsEn: 'Used to prevent double jumping in air, switch jump/land animations, implement "coyote time", etc. Can drive jump/fall animation transitions in Animation Blueprint.',
        related: ['mov_jump', 'mov_launch_character', 'mov_on_landed']
    },
    {
        id: 'mov_on_landed',
        name: '落地事件',
        enName: 'On Landed (Event)',
        type: 'event',
        category: 'movement',
        subCategory: 'jumpFly',
        difficulty: 'common',
        frequency: 70,
        description: '当角色从空中落地时触发的事件。可以获取落地的碰撞结果信息。适合做落地音效、落地灰尘特效、落地伤害计算等。',
        descEn: 'Event triggered when the character lands from the air. Provides landing collision result info. Great for landing sound effects, dust particles, fall damage calculation, etc.',
        inputs: [],
        outputs: [
            { name: 'Hit Result', type: 'Hit Result', desc: '落地碰撞结果，包含落地位置、法线、碰撞的物体等信息', descEn: 'Landing collision result containing position, normal, hit object info, etc.' }
        ],
        tips: '这是一个事件节点（红色），不需要手动调用。可以通过 Hit Result 获取落地面的物理材质来播放不同音效（石头、泥土、金属等）。',
        tipsEn: 'This is an event node (red), not manually called. Use Hit Result to get the landing surface\'s physical material for different sound effects (stone, dirt, metal, etc.).',
        related: ['mov_is_falling', 'mov_jump', 'mov_launch_character', 'mov_get_velocity']
    },
    {
        id: 'mov_ai_moveto',
        name: 'AI移动到',
        enName: 'AI MoveTo',
        type: 'function',
        category: 'movement',
        subCategory: 'navigation',
        difficulty: 'advanced',
        frequency: 50,
        description: '高级 AI 寻路移动节点（异步）。让 AI 角色沿导航网格移动到指定位置或 Actor。支持到达半径设置、路径跟随、移动完成回调等功能。',
        descEn: 'Advanced AI pathfinding movement node (async). Moves AI character along nav mesh to a specified location or Actor. Supports acceptance radius, path following, and movement completion callbacks.',
        inputs: [
            { name: 'Pawn', type: 'Pawn', desc: 'AI 控制的 Pawn', descEn: 'AI-controlled Pawn' },
            { name: 'Target Actor', type: 'Actor', desc: '目标 Actor（与 Destination 二选一）', descEn: 'Target Actor (alternative to Destination)' },
            { name: 'Destination', type: 'Vector', desc: '目标位置（与 Target Actor 二选一）', descEn: 'Target position (alternative to Target Actor)' },
            { name: 'Acceptance Radius', type: 'Float', desc: '到达半径，距目标多近算"到达"，默认 5', descEn: 'Acceptance radius — how close to target counts as "arrived", default 5' },
            { name: 'Stop on Overlap', type: 'Boolean', desc: '重叠时是否停止', descEn: 'Whether to stop on overlap' }
        ],
        outputs: [
            { name: 'On Success', type: 'Exec', desc: '成功到达时执行', descEn: 'Executes when successfully arrived' },
            { name: 'On Fail', type: 'Exec', desc: '移动失败时执行', descEn: 'Executes when movement fails' },
            { name: 'Result', type: 'EPathFollowingResult', desc: '移动结果枚举', descEn: 'Movement result enum' }
        ],
        tips: '这是一个异步节点（Latent），会在蓝图中显示时钟图标。场景中必须有 NavMeshBoundsVolume 且导航网格已构建。Acceptance Radius 设太小可能导致角色永远到不了。',
        tipsEn: 'This is a latent node (shows clock icon in Blueprint). Requires NavMeshBoundsVolume in scene with built navigation mesh. Setting Acceptance Radius too small may prevent arrival.',
        related: ['mov_simple_move_to_location', 'mov_get_nav_agent_location']
    },
    {
        id: 'mov_get_nav_agent_location',
        name: '获取导航代理位置',
        enName: 'Get Nav Agent Location',
        type: 'pure',
        category: 'movement',
        subCategory: 'navigation',
        difficulty: 'advanced',
        frequency: 35,
        description: '获取导航代理（AI 角色）在导航网格上的投影位置。这个位置可能与 Actor 实际位置不同，因为它被限制在导航网格上。',
        descEn: 'Gets the navigation agent\'s (AI character) projected position on the navigation mesh. This position may differ from actual Actor position as it\'s constrained to the nav mesh.',
        inputs: [
            { name: 'Target', type: 'Controller', desc: 'AI 控制器', descEn: 'AI Controller' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '导航网格上的位置', descEn: 'Position on navigation mesh' }
        ],
        tips: '做 AI 时用这个位置比 Get Actor Location 更准确，因为它保证在导航网格上。',
        tipsEn: 'More accurate than Get Actor Location for AI, as it\'s guaranteed to be on the navigation mesh.',
        related: ['mov_ai_moveto', 'mov_simple_move_to_location']
    },
    {
        id: 'mov_add_force',
        name: '添加力',
        enName: 'Add Force',
        type: 'function',
        category: 'movement',
        subCategory: 'physicsForce',
        difficulty: 'common',
        frequency: 55,
        description: '给物理模拟的组件添加一个持续力。力会在每帧累积，产生加速效果。适合模拟风力、引力场等持续作用力。注意：目标组件必须开启物理模拟（Simulate Physics）。',
        descEn: 'Adds a continuous force to a physics-simulating component. Force accumulates each frame, producing acceleration. Great for simulating wind, gravity fields, etc. Note: target component must have Simulate Physics enabled.',
        inputs: [
            { name: 'Target', type: 'PrimitiveComponent', desc: '目标组件（需开启物理模拟）', descEn: 'Target component (must have physics simulation enabled)' },
            { name: 'Force', type: 'Vector', desc: '力向量 (X, Y, Z)，单位为牛顿', descEn: 'Force vector (X, Y, Z) in Newtons' },
            { name: 'Bone Name', type: 'Name', desc: '骨骼名称（用于骨骼网格体，留空则作用于根部）', descEn: 'Bone name (for skeletal meshes, leave empty for root)' },
            { name: 'Accel Change', type: 'Boolean', desc: 'true=忽略质量直接设加速度, false=受质量影响', descEn: 'true = ignore mass (set acceleration directly), false = affected by mass' }
        ],
        outputs: [],
        tips: 'Add Force 是持续力（每帧施加），Add Impulse 是瞬间冲击。如果想让物体"被推着走"用 Add Force，想让物体"被打飞"用 Add Impulse。Accel Change=true 时，输入值直接是加速度(cm/s²)。',
        tipsEn: 'Add Force is continuous (applied each frame), Add Impulse is instant. Use Add Force for "push along" effects, Add Impulse for "knock away" effects. With Accel Change=true, input is directly acceleration (cm/s²).',
        related: ['mov_add_impulse']
    },
    {
        id: 'mov_add_impulse',
        name: '添加冲量',
        enName: 'Add Impulse',
        type: 'function',
        category: 'movement',
        subCategory: 'physicsForce',
        difficulty: 'common',
        frequency: 65,
        description: '给物理组件添加一个瞬间冲量。与 Add Force 不同，冲量只在调用的瞬间生效。适合做爆炸击飞、子弹推力、弹跳等瞬间效果。',
        descEn: 'Adds an instant impulse to a physics component. Unlike Add Force, impulse is only applied at the instant of call. Great for explosion knockback, bullet impact, bounce effects, etc.',
        inputs: [
            { name: 'Target', type: 'PrimitiveComponent', desc: '目标组件（需开启物理模拟）', descEn: 'Target component (must have physics simulation enabled)' },
            { name: 'Impulse', type: 'Vector', desc: '冲量向量 (X, Y, Z)', descEn: 'Impulse vector (X, Y, Z)' },
            { name: 'Bone Name', type: 'Name', desc: '骨骼名称（留空=根部）', descEn: 'Bone name (empty = root)' },
            { name: 'Vel Change', type: 'Boolean', desc: 'true=忽略质量直接改变速度, false=受质量影响', descEn: 'true = ignore mass (change velocity directly), false = affected by mass' }
        ],
        outputs: [],
        tips: '爆炸击飞效果: 计算从爆炸点到目标的方向，乘以冲量大小。Vel Change=true 更好控制，因为不受物体质量影响（1kg 和 100kg 的物体飞一样远）。',
        tipsEn: 'Explosion knockback: calculate direction from explosion to target, multiply by impulse magnitude. Vel Change=true gives better control as it\'s mass-independent (1kg and 100kg objects fly the same distance).',
        related: ['mov_add_force', 'mov_add_radial_impulse', 'mov_launch_character']
    },
    {
        id: 'mov_add_radial_impulse',
        name: '添加径向冲量',
        enName: 'Add Radial Impulse',
        type: 'function',
        category: 'movement',
        subCategory: 'physicsForce',
        difficulty: 'advanced',
        frequency: 40,
        description: '从一个中心点向外施加径向冲量，影响范围内所有物理物体。完美适合做爆炸效果——范围内物体都会被向外推开。',
        descEn: 'Applies a radial impulse outward from a center point, affecting all physics objects within range. Perfect for explosion effects — objects in range get pushed outward.',
        inputs: [
            { name: 'Target', type: 'PrimitiveComponent', desc: '目标组件', descEn: 'Target component' },
            { name: 'Origin', type: 'Vector', desc: '冲量中心点（爆炸点）', descEn: 'Impulse center point (explosion origin)' },
            { name: 'Radius', type: 'Float', desc: '影响半径', descEn: 'Effect radius' },
            { name: 'Strength', type: 'Float', desc: '冲量强度', descEn: 'Impulse strength' },
            { name: 'Falloff', type: 'ERadialImpulseFalloff', desc: '衰减方式：Constant(均匀) / Linear(线性衰减)', descEn: 'Falloff type: Constant (uniform) / Linear (distance-based)' },
            { name: 'Vel Change', type: 'Boolean', desc: '是否忽略质量', descEn: 'Whether to ignore mass' }
        ],
        outputs: [],
        tips: 'Linear 衰减更真实——离爆炸中心越远受力越小。配合粒子特效和声音可以做出很棒的爆炸效果。',
        tipsEn: 'Linear falloff is more realistic — force decreases with distance from explosion center. Combine with particle effects and sound for great explosion effects.',
        related: ['mov_add_impulse', 'mov_add_force']
    },
    {
        id: 'mov_get_velocity',
        name: '获取速度',
        enName: 'Get Velocity',
        type: 'pure',
        category: 'movement',
        subCategory: 'speedAccel',
        difficulty: 'essential',
        frequency: 80,
        description: '获取 Actor 当前的移动速度向量。返回值是一个 Vector，包含 XYZ 三个方向的速度分量 (cm/s)。可以用 Vector Length 获取速度大小。',
        descEn: 'Gets the Actor\'s current movement velocity vector. Returns a Vector with XYZ velocity components (cm/s). Use Vector Length to get speed magnitude.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '速度向量 (cm/s)', descEn: 'Velocity vector (cm/s)' }
        ],
        tips: '用 Vector Length 获取标量速度值。用于动画蓝图驱动跑步/走路混合、计算落地伤害（落地时Z轴速度）、UI 速度表等。',
        tipsEn: 'Use Vector Length for scalar speed value. Useful for Animation Blueprint run/walk blending, fall damage calculation (Z velocity on landing), speed UI display, etc.',
        related: ['mov_is_falling', 'mov_get_character_movement']
    },
    {
        id: 'mov_set_gravity_scale',
        name: '设置重力缩放',
        enName: 'Set Gravity Scale (CharacterMovement)',
        type: 'function',
        category: 'movement',
        subCategory: 'speedAccel',
        difficulty: 'common',
        frequency: 45,
        description: '设置角色移动组件的重力缩放系数。默认为 1.0。设为 0 = 无重力，设为 2 = 双倍重力，设为负值 = 反重力。可以做出太空漫步、低重力跳跃等效果。',
        descEn: 'Sets the gravity scale of the character movement component. Default is 1.0. Set to 0 = no gravity, 2 = double gravity, negative = reverse gravity. Enables space walk, low-gravity jumping effects.',
        inputs: [
            { name: 'Target', type: 'CharacterMovementComponent', desc: '角色移动组件', descEn: 'Character movement component' },
            { name: 'Gravity Scale', type: 'Float', desc: '重力缩放值（1.0=正常, 0=无重力, 2=双倍重力）', descEn: 'Gravity scale value (1.0=normal, 0=no gravity, 2=double gravity)' }
        ],
        outputs: [],
        tips: '月球重力 ≈ 0.16，火星 ≈ 0.38。低重力环境下别忘了也调整 AirControl 和跳跃速度以获得正确的手感。',
        tipsEn: 'Moon gravity ≈ 0.16, Mars ≈ 0.38. In low-gravity environments, also adjust AirControl and jump velocity for proper feel.',
        related: ['mov_get_character_movement', 'mov_set_max_walk_speed', 'mov_jump']
    },
    {
        id: 'mov_vinterp_to',
        name: '向量插值到',
        enName: 'VInterp To',
        type: 'pure',
        category: 'movement',
        subCategory: 'interpMotion',
        difficulty: 'common',
        frequency: 72,
        description: '以恒定速度将一个向量插值到目标向量。常用于实现平滑的位置移动过渡。每帧调用，传入 Delta Time 即可实现匀速插值。',
        descEn: 'Interpolates a vector towards a target at a constant speed. Commonly used for smooth position transitions. Call each frame with Delta Time for constant-speed interpolation.',
        inputs: [
            { name: 'Current', type: 'Vector', desc: '当前值', descEn: 'Current value' },
            { name: 'Target', type: 'Vector', desc: '目标值', descEn: 'Target value' },
            { name: 'Delta Time', type: 'Float', desc: '帧间隔时间（通常传入 Delta Seconds）', descEn: 'Frame delta time (usually Delta Seconds)' },
            { name: 'Interp Speed', type: 'Float', desc: '插值速度（越大越快到达目标）', descEn: 'Interpolation speed (higher = faster to reach target)' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '插值后的向量', descEn: 'Interpolated vector' }
        ],
        tips: 'Interp Speed 不是"X秒到达"，而是每秒接近目标的比例。速度越大越快。通常在 Tick 中使用，不断更新位置实现平滑移动。值为0时不移动。',
        tipsEn: 'Interp Speed is not "X seconds to arrive" but the rate of approach per second. Higher = faster. Usually used in Tick, continuously updating position for smooth movement. Value of 0 means no movement.',
        related: ['mov_rinterp_to', 'mov_finterp_to', 'mov_set_actor_location', 'mov_event_tick']
    },
    {
        id: 'mov_rinterp_to',
        name: '旋转插值到',
        enName: 'RInterp To',
        type: 'pure',
        category: 'movement',
        subCategory: 'interpMotion',
        difficulty: 'common',
        frequency: 70,
        description: '以恒定速度将一个旋转值插值到目标旋转值。实现平滑转向效果。非常适合做角色平滑转身、炮塔追踪、相机过渡等效果。',
        descEn: 'Interpolates a rotation towards a target at a constant speed. Creates smooth turning effects. Great for smooth character turning, turret tracking, camera transitions, etc.',
        inputs: [
            { name: 'Current', type: 'Rotator', desc: '当前旋转', descEn: 'Current rotation' },
            { name: 'Target', type: 'Rotator', desc: '目标旋转', descEn: 'Target rotation' },
            { name: 'Delta Time', type: 'Float', desc: '帧间隔时间', descEn: 'Frame delta time' },
            { name: 'Interp Speed', type: 'Float', desc: '插值速度', descEn: 'Interpolation speed' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Rotator', desc: '插值后的旋转值', descEn: 'Interpolated rotation value' }
        ],
        tips: '做炮塔追踪：每帧获取目标方向(Find Look at Rotation)，然后用 RInterp To 平滑转过去。Speed 越大转越快。配合 Set Actor Rotation 使用。',
        tipsEn: 'Turret tracking: get target direction each frame (Find Look at Rotation), then smooth-turn with RInterp To. Higher Speed = faster turning. Use with Set Actor Rotation.',
        related: ['mov_vinterp_to', 'mov_find_look_at_rotation', 'mov_set_actor_rotation', 'mov_event_tick']
    },
    {
        id: 'mov_finterp_to',
        name: '浮点插值到',
        enName: 'FInterp To',
        type: 'pure',
        category: 'movement',
        subCategory: 'interpMotion',
        difficulty: 'common',
        frequency: 75,
        description: '以恒定速度将浮点数插值到目标值。通用的平滑过渡节点。可以用于速度渐变、透明度过渡、FOV 变化等任何需要平滑变化的浮点参数。',
        descEn: 'Interpolates a float towards a target at a constant speed. A universal smooth transition node. Can be used for speed ramping, opacity transitions, FOV changes — any float parameter needing smooth transition.',
        inputs: [
            { name: 'Current', type: 'Float', desc: '当前值', descEn: 'Current value' },
            { name: 'Target', type: 'Float', desc: '目标值', descEn: 'Target value' },
            { name: 'Delta Time', type: 'Float', desc: '帧间隔时间', descEn: 'Frame delta time' },
            { name: 'Interp Speed', type: 'Float', desc: '插值速度', descEn: 'Interpolation speed' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Float', desc: '插值后的值', descEn: 'Interpolated value' }
        ],
        tips: '万能的平滑过渡工具！加速/减速效果: 用 FInterp To 平滑 MaxWalkSpeed。瞄准时 FOV 缩放: 平滑过渡 FOV 值。任何数值的"软切换"都可以用它。',
        tipsEn: 'Universal smooth transition tool! Acceleration/deceleration: smooth MaxWalkSpeed with FInterp To. Aiming FOV zoom: smooth FOV value transitions. Any "soft switch" of numeric values can use this.',
        related: ['mov_vinterp_to', 'mov_rinterp_to', 'mov_lerp_vector', 'mov_event_tick']
    },
    {
        id: 'mov_timeline',
        name: '时间轴',
        enName: 'Timeline',
        type: 'macro',
        category: 'movement',
        subCategory: 'interpMotion',
        difficulty: 'essential',
        frequency: 88,
        description: 'Timeline (时间轴) 是一种特殊的蓝图节点，允许你用曲线来控制数值随时间的变化。双击节点可以编辑曲线。非常适合做开门动画、电梯移动、任何有时间周期的运动。',
        descEn: 'Timeline is a special Blueprint node that lets you control value changes over time using curves. Double-click to edit curves. Perfect for door animations, elevator movement, any time-based motion.',
        inputs: [
            { name: 'Play', type: 'Exec', desc: '从当前位置开始播放', descEn: 'Start playing from current position' },
            { name: 'Play from Start', type: 'Exec', desc: '从头开始播放', descEn: 'Start playing from beginning' },
            { name: 'Stop', type: 'Exec', desc: '停止播放', descEn: 'Stop playing' },
            { name: 'Reverse', type: 'Exec', desc: '反向播放', descEn: 'Play in reverse' },
            { name: 'Reverse from End', type: 'Exec', desc: '从结尾开始反向播放', descEn: 'Play in reverse from end' },
            { name: 'New Time', type: 'Float', desc: '设置时间轴位置', descEn: 'Set timeline position' }
        ],
        outputs: [
            { name: 'Update', type: 'Exec', desc: '每帧更新时触发', descEn: 'Fires each frame during update' },
            { name: 'Finished', type: 'Exec', desc: '播放完成时触发', descEn: 'Fires when playback finishes' },
            { name: 'Direction', type: 'Enum', desc: '当前播放方向', descEn: 'Current playback direction' },
            { name: '(自定义曲线)', type: 'Float/Vector', desc: '在时间轴编辑器中添加的曲线输出', descEn: 'Curve outputs added in timeline editor' }
        ],
        tips: '开关门经典做法: Timeline 输出 0→1 的 Float → Lerp(关门位置, 开门位置, Alpha) → Set Actor Location。勾选 Loop 可以做循环动画。曲线可以做缓入缓出效果！',
        tipsEn: 'Classic door open/close: Timeline outputs 0→1 Float → Lerp(closed position, open position, Alpha) → Set Actor Location. Check Loop for looping animation. Curves enable ease-in/ease-out!',
        related: ['mov_lerp_vector', 'mov_set_actor_location', 'mov_set_actor_rotation']
    },
    {
        id: 'mov_lerp_vector',
        name: '线性插值 (向量)',
        enName: 'Lerp (Vector)',
        type: 'pure',
        category: 'movement',
        subCategory: 'interpMotion',
        difficulty: 'essential',
        frequency: 85,
        description: '在两个向量之间做线性插值。Alpha=0 返回 A，Alpha=1 返回 B，Alpha=0.5 返回中点。常与 Timeline 搭配，将 0→1 的进度映射为两个位置之间的插值。',
        descEn: 'Linear interpolation between two vectors. Alpha=0 returns A, Alpha=1 returns B, Alpha=0.5 returns midpoint. Commonly paired with Timeline to map 0→1 progress to position interpolation.',
        inputs: [
            { name: 'A', type: 'Vector', desc: '起始值 (Alpha=0 时的值)', descEn: 'Start value (value when Alpha=0)' },
            { name: 'B', type: 'Vector', desc: '结束值 (Alpha=1 时的值)', descEn: 'End value (value when Alpha=1)' },
            { name: 'Alpha', type: 'Float', desc: '插值系数 (0~1)', descEn: 'Interpolation factor (0~1)' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '插值结果', descEn: 'Interpolation result' }
        ],
        tips: '与 Timeline 配合是做位置动画的黄金搭档: Timeline 输出 Alpha (0→1) → Lerp(起点, 终点, Alpha) → Set Location。',
        tipsEn: 'The golden combo with Timeline for position animation: Timeline outputs Alpha (0→1) → Lerp(start, end, Alpha) → Set Location.',
        related: ['mov_timeline', 'mov_vinterp_to', 'mov_set_actor_location']
    },
    {
        id: 'mov_event_tick',
        name: '每帧更新事件',
        enName: 'Event Tick',
        type: 'event',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'essential',
        frequency: 98,
        description: '每一帧都会触发的事件，是实现持续性运动逻辑的基础。在这里处理角色移动输入、插值运动等需要每帧更新的逻辑。',
        descEn: 'Event fired every frame — the foundation for continuous movement logic. Handle character movement input, interpolation, and other per-frame update logic here.',
        inputs: [],
        outputs: [
            { name: 'Delta Seconds', type: 'Float', desc: '上一帧到当前帧的时间间隔（秒），用于帧率无关计算', descEn: 'Time elapsed since last frame (seconds), for frame-rate independent calculation' }
        ],
        tips: '⚠️ 重要：所有基于时间的运动计算都必须乘以 Delta Seconds！否则在不同帧率下速度不同。例：移动距离 = 速度 × Delta Seconds。尽量避免在 Tick 中做复杂计算。',
        tipsEn: '⚠️ Important: All time-based movement calculations MUST multiply by Delta Seconds! Otherwise speed varies with frame rate. Example: distance = speed × Delta Seconds. Avoid complex calculations in Tick.',
        related: ['mov_add_movement_input', 'mov_vinterp_to', 'mov_add_actor_world_offset']
    }
    ,
    {
        id: 'mov_get_actor_transform',
        name: '获取Actor变换',
        enName: 'Get Actor Transform',
        type: 'pure',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'common',
        frequency: 70,
        description: '获取 Actor 的 Transform（位置/旋转/缩放）。',
        descEn: 'Gets the Actor Transform (location/rotation/scale).',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Transform', desc: '变换', descEn: 'Transform' }
        ],
        tips: '当你需要一次性获取位置+旋转+缩放时更方便；也可用 Break Transform 拆分。',
        tipsEn: 'Handy when you need location+rotation+scale at once; use Break Transform to split.',
        related: ['mov_set_actor_transform', 'mov_get_actor_location', 'mov_get_actor_rotation']
    },
    {
        id: 'mov_set_actor_transform',
        name: '设置Actor变换',
        enName: 'Set Actor Transform',
        type: 'function',
        category: 'movement',
        subCategory: 'basicMovement',
        difficulty: 'common',
        frequency: 60,
        description: '一次性设置 Actor 的位置、旋转与缩放。可选 Sweep 与 Teleport。',
        descEn: 'Sets Actor location, rotation and scale in one call. Supports Sweep and Teleport.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' },
            { name: 'New Transform', type: 'Transform', desc: '新变换', descEn: 'New transform' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞', descEn: 'Sweep for collision' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送', descEn: 'Teleport' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠命中结果', descEn: 'Sweep hit result' }
        ],
        tips: '如果只是移动或旋转，使用 Set Actor Location/Rotation 也可以。需要碰撞时开启 Sweep。',
        tipsEn: 'If you only move/rotate, Set Actor Location/Rotation is fine. Enable Sweep for collision.',
        related: ['mov_get_actor_transform', 'mov_set_actor_location', 'mov_set_actor_rotation']
    },
    {
        id: 'mov_add_actor_local_rotation',
        name: '添加Actor本地旋转',
        enName: 'Add Actor Local Rotation',
        type: 'function',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'common',
        frequency: 55,
        description: '按 Actor 自身本地坐标系添加旋转增量。适合做基于自身朝向的旋转效果。',
        descEn: 'Adds a rotation delta in the Actor’s local space. Good for rotation relative to the actor itself.',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' },
            { name: 'Delta Rotation', type: 'Rotator', desc: '旋转增量', descEn: 'Delta rotation' },
            { name: 'Sweep', type: 'Boolean', desc: '是否扫掠碰撞', descEn: 'Sweep' },
            { name: 'Teleport', type: 'Boolean', desc: '是否视为传送', descEn: 'Teleport' }
        ],
        outputs: [
            { name: 'Sweep Hit Result', type: 'Hit Result', desc: '扫掠命中结果', descEn: 'Sweep hit result' }
        ],
        tips: '在 Tick 中做持续旋转时记得乘以 Delta Seconds。',
        tipsEn: 'Multiply by Delta Seconds when rotating per frame in Tick.',
        related: ['mov_add_actor_world_rotation', 'mov_event_tick']
    },
    {
        id: 'mov_get_actor_forward_vector',
        name: '获取Actor前方向量',
        enName: 'Get Actor Forward Vector',
        type: 'pure',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'essential',
        frequency: 75,
        description: '获取 Actor 的前方向量（单位向量）。',
        descEn: 'Gets the Actor forward vector (unit vector).',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '前方向量', descEn: 'Forward vector' }
        ],
        tips: '常用于“沿自身朝向前进”或发射物体的初始方向。',
        tipsEn: 'Common for moving forward relative to actor or initial projectile direction.',
        related: ['mov_add_actor_local_offset', 'math_vector_add', 'math_vector_subtract']
    },
    {
        id: 'mov_get_actor_right_vector',
        name: '获取Actor右方向量',
        enName: 'Get Actor Right Vector',
        type: 'pure',
        category: 'movement',
        subCategory: 'rotation',
        difficulty: 'common',
        frequency: 65,
        description: '获取 Actor 的右方向量（单位向量）。',
        descEn: 'Gets the Actor right vector (unit vector).',
        inputs: [
            { name: 'Target', type: 'Actor', desc: '目标 Actor', descEn: 'Target Actor' }
        ],
        outputs: [
            { name: 'Return Value', type: 'Vector', desc: '右方向量', descEn: 'Right vector' }
        ],
        tips: '常用于侧移、计算左右方向偏移等。',
        tipsEn: 'Useful for strafing or lateral offsets.',
        related: ['mov_get_actor_forward_vector', 'mov_add_actor_local_offset']
    },
    {
        id: 'mov_set_actor_rotation_interp',
        name: '平滑设置Actor旋转(示例组合)',
        enName: 'Set Actor Rotation (with RInterp To)',
        type: 'macro',
        category: 'movement',
        subCategory: 'interpMotion',
        difficulty: 'advanced',
        frequency: 30,
        description: '学习用组合节点：用 RInterp To 平滑旋转，再用 Set Actor Rotation 应用结果（概念节点）。',
        descEn: 'Learning combo: use RInterp To to smooth rotation then apply via Set Actor Rotation (concept node).',
        inputs: [
            { name: 'Current', type: 'Rotator', desc: '当前旋转', descEn: 'Current rotation' },
            { name: 'Target', type: 'Rotator', desc: '目标旋转', descEn: 'Target rotation' },
            { name: 'Delta Time', type: 'Float', desc: '帧间隔', descEn: 'Delta time' },
            { name: 'Interp Speed', type: 'Float', desc: '插值速度', descEn: 'Interp speed' }
        ],
        outputs: [
            { name: 'Smoothed Rotation', type: 'Rotator', desc: '平滑后的旋转', descEn: 'Smoothed rotation' }
        ],
        tips: '这是“学习提示节点”，用于提醒组合思路：RInterpTo 的结果再喂给 Set Actor Rotation。',
        tipsEn: 'This is a learning hint node: feed RInterpTo output into Set Actor Rotation.',
        related: ['mov_rinterp_to', 'mov_set_actor_rotation', 'mov_event_tick']
    }
];

// Export for Node and browser
if (typeof module !== 'undefined' && module.exports) {
    // Node.js
    module.exports = {
        nodes: MOVEMENT_NODES,
        subCategories: MOVEMENT_SUB_CATEGORIES
    };
} else {
    // Browser — attach to window
    window.MODULE_MOVEMENT = {
        nodes: MOVEMENT_NODES,
        subCategories: MOVEMENT_SUB_CATEGORIES
    };
}

