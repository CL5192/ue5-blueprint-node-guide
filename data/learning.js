/**
 * Learning-mode tracks (node combos) — not a node module, but lives under data/
 * for layout consistency. Exposed as window.LEARNING_TRACKS for app.js.
 */

(function() {
    'use strict';

    const TRACKS = [
        {
            id: 'track_exec_flow_basics',
            title: '执行流入门：把“事件 → 逻辑 → 动作”串起来',
            titleEn: 'Execution Flow Basics: Event → Logic → Action',
            desc: '先掌握红线（Exec）的走向，再谈任何玩法逻辑。',
            descEn: 'Master exec flow first, then everything becomes easier.',
            steps: [
                {
                    id: 'step_branch_core',
                    title: '最常用的判断：Branch（If/Else）',
                    titleEn: 'Most Common Condition: Branch (If/Else)',
                    nodeIds: ['flow_branch', 'flow_print_string'],
                    diagram: ['flow_branch', 'flow_print_string'],
                    bodyZh: `
                        <p><b>目标</b>：理解“条件 → True/False 两条执行线”的结构。</p>
                        <p><b>套路</b>：把一个 Boolean（例如“是否在地面上”）接到 Branch 的 Condition。</p>
                        <ul>
                            <li><b>True</b>：执行允许逻辑（比如跳跃、开门、播放音效）</li>
                            <li><b>False</b>：执行禁止/兜底逻辑（比如提示、忽略输入）</li>
                        </ul>
                        <p><b>练习</b>：用 <code>Print String</code> 在 True/False 打印不同文字，确保你能“看见执行流”。</p>
                        <p><b>常见坑</b>：把很多 Branch 串成“面条”。当分支过多，考虑 Switch 或拆成函数/宏。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Understand “Condition → True/False exec paths”.</p>
                        <p><b>Pattern</b>: Feed a Boolean into Branch.Condition.</p>
                        <ul>
                            <li><b>True</b>: allowed logic</li>
                            <li><b>False</b>: fallback/deny logic</li>
                        </ul>
                        <p><b>Practice</b>: Use <code>Print String</code> on both paths so you can see the flow.</p>
                    `
                },
                {
                    id: 'step_delay_timer',
                    title: '等待与节奏：Delay / Timer',
                    titleEn: 'Timing: Delay / Timer',
                    nodeIds: ['flow_delay', 'flow_set_timer_by_event', 'flow_clear_timer_by_handle'],
                    diagram: ['flow_delay', 'flow_set_timer_by_event', 'flow_clear_timer_by_handle'],
                    bodyZh: `
                        <p><b>目标</b>：知道什么时候用 Delay，什么时候用 Timer。</p>
                        <ul>
                            <li><b>Delay</b>：简单、一次性等待；常用于事件图里做节奏。</li>
                            <li><b>Timer</b>：可循环、可取消、可查询状态；适合冷却/CD、周期检测。</li>
                        </ul>
                        <p><b>练习</b>：用 Timer 每 0.2 秒打印一次文本；再用 Clear Timer 停止它。</p>
                        <p><b>常见坑</b>：在函数里直接用 Delay（通常不可用）；用 Tick 做计时而不乘 DeltaSeconds。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Know when to use Delay vs Timer.</p>
                        <ul>
                            <li><b>Delay</b>: simple one-shot pacing in event graphs</li>
                            <li><b>Timer</b>: repeatable/cancelable/queryable (cooldowns, polling)</li>
                        </ul>
                    `
                }
                ,
                {
                    id: 'step_loops_and_arrays',
                    title: '循环与数组：ForLoop / ForEachLoop 的使用边界',
                    titleEn: 'Loops & Arrays: ForLoop / ForEachLoop Boundaries',
                    nodeIds: ['flow_for_loop', 'flow_for_each_loop', 'flow_for_loop_with_break', 'flow_print_string'],
                    diagram: ['flow_for_each_loop', 'flow_print_string'],
                    bodyZh: `
                        <p><b>目标</b>：知道什么时候可以循环，什么时候应该避免（尤其是 Tick）。</p>
                        <ul>
                            <li><b>ForLoop</b>：有明确索引区间（0..N）</li>
                            <li><b>ForEachLoop</b>：遍历数组元素（最常用）</li>
                            <li><b>ForLoopWithBreak</b>：找到目标就提前停止，避免无意义迭代</li>
                        </ul>
                        <p><b>练习</b>：遍历一个数组，把元素打印出来；再加一个条件，满足时 Break。</p>
                        <p><b>常见坑</b>：在 Tick 里遍历大数组导致卡顿；遍历时修改数组结构引发逻辑问题。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Know when loops are OK and when to avoid them (especially in Tick).</p>
                        <ul>
                            <li>ForLoop for index ranges</li>
                            <li>ForEachLoop for arrays</li>
                            <li>Break early when possible</li>
                        </ul>
                    `
                }
            ]
        },
        {
            id: 'track_character_movement_combo',
            title: '第三人称移动经典组合：相机方向移动',
            titleEn: 'Classic 3rd-Person Movement: Camera-Relative Input',
            desc: '理解“控制旋转 → 方向向量 → 移动输入”。',
            descEn: 'Control rotation → direction vectors → movement input.',
            steps: [
                {
                    id: 'step_camera_relative_move',
                    title: '相机方向前后左右：Get Control Rotation + Forward/Right + Add Movement Input',
                    titleEn: 'Camera-Relative WASD: Control Rotation + Vectors + Add Movement Input',
                    nodeIds: ['mov_get_control_rotation', 'mov_get_forward_vector', 'mov_get_right_vector', 'mov_add_movement_input'],
                    diagram: ['mov_get_control_rotation', 'mov_get_forward_vector', 'mov_add_movement_input'],
                    bodyZh: `
                        <p><b>目标</b>：搞清楚“玩家看向哪里”和“角色朝向”不是一回事（第三人称常见）。</p>
                        <ul>
                            <li>用 <code>Get Control Rotation</code> 拿到“视角方向”</li>
                            <li>用 <code>Get Forward Vector</code>/<code>Get Right Vector</code 把旋转变成“方向向量”</li>
                            <li>把方向向量喂给 <code>Add Movement Input</code>，Scale 用输入轴值（W/S、A/D）</li>
                        </ul>
                        <p><b>练习</b>：让 W/S 驱动 Forward，A/D 驱动 Right；体感上就是“朝镜头方向移动”。</p>
                        <p><b>常见坑</b>：忘了把 Pitch 影响去掉（有些项目会把 ControlRotation 的 Pitch 清零，只用 Yaw）。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Understand view direction vs actor rotation (common in 3rd-person).</p>
                        <ul>
                            <li><code>Get Control Rotation</code> for view direction</li>
                            <li>Convert to vectors via <code>Get Forward/Right Vector</code></li>
                            <li>Feed into <code>Add Movement Input</code> with axis scale</li>
                        </ul>
                    `
                },
                {
                    id: 'step_sprint_speed',
                    title: '冲刺/减速：Get Character Movement + Set Max Walk Speed',
                    titleEn: 'Sprint/Slow: Get Character Movement + Set Max Walk Speed',
                    nodeIds: ['mov_get_character_movement', 'mov_set_max_walk_speed', 'flow_flip_flop'],
                    diagram: ['mov_get_character_movement', 'mov_set_max_walk_speed'],
                    bodyZh: `
                        <p><b>目标</b>：用最少节点实现“按一下切换冲刺”。</p>
                        <ul>
                            <li><code>Get Character Movement</code> 拿到移动组件</li>
                            <li><code>Set Max Walk Speed</code> 设置 600（走）/ 1200（跑）</li>
                            <li>用 <code>FlipFlop</code> 做开关：A 设跑，B 设走</li>
                        </ul>
                        <p><b>练习</b>：在 UI 上打印当前速度档位（走/跑），验证切换逻辑。</p>
                        <p><b>常见坑</b>：把“速度”当成 m/s；UE 默认是 cm/s（600≈走）。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Minimal sprint toggle.</p>
                        <ul>
                            <li>Get movement component</li>
                            <li>Set Max Walk Speed to walk/sprint values</li>
                            <li>FlipFlop as a toggle</li>
                        </ul>
                    `
                }
                ,
                {
                    id: 'step_move_frame_rate_independent',
                    title: '帧率无关移动：Event Tick + DeltaSeconds + Multiply',
                    titleEn: 'Frame-Rate Independent Motion: Tick + DeltaSeconds + Multiply',
                    nodeIds: ['mov_event_tick', 'math_multiply_float', 'mov_add_actor_world_offset'],
                    diagram: ['mov_event_tick', 'math_multiply_float', 'mov_add_actor_world_offset'],
                    bodyZh: `
                        <p><b>目标</b>：理解“每帧位移 = 速度 × DeltaSeconds”。</p>
                        <ul>
                            <li>Tick 输出 <code>Delta Seconds</code></li>
                            <li>把“速度（cm/s）”与 DeltaSeconds 相乘，得到“本帧位移（cm）”</li>
                            <li>把位移作为 <code>Add Actor World Offset</code> 的 DeltaLocation（记得方向）</li>
                        </ul>
                        <p><b>练习</b>：把速度设为 300，观察在不同帧率下移动距离是否一致。</p>
                        <p><b>常见坑</b>：忘了乘 DeltaSeconds；导致高帧率移动更快。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: distancePerFrame = speed * deltaSeconds.</p>
                        <ul>
                            <li>Use Tick.DeltaSeconds</li>
                            <li>Multiply speed by delta</li>
                            <li>Apply as world offset</li>
                        </ul>
                    `
                }
            ]
        },
        {
            id: 'track_smooth_motion_animation',
            title: '平滑运动与动画：插值 / 时间轴 / Lerp',
            titleEn: 'Smooth Motion: Interp / Timeline / Lerp',
            desc: '让变化“更像真实世界”，避免突然跳变。',
            descEn: 'Make changes feel natural instead of snappy jumps.',
            steps: [
                {
                    id: 'step_smooth_turn',
                    title: '平滑转向目标：Find Look At Rotation + RInterp To + Set Actor Rotation',
                    titleEn: 'Smooth Turn: Find Look At Rotation + RInterp To + Set Actor Rotation',
                    nodeIds: ['mov_find_look_at_rotation', 'mov_rinterp_to', 'mov_set_actor_rotation', 'mov_event_tick'],
                    diagram: ['mov_event_tick', 'mov_find_look_at_rotation', 'mov_rinterp_to', 'mov_set_actor_rotation'],
                    bodyZh: `
                        <p><b>目标</b>：实现“炮塔追踪/角色面向目标”但不突兀。</p>
                        <ol>
                            <li>Tick 每帧获取目标方向：<code>Find Look at Rotation</code></li>
                            <li>用 <code>RInterp To</code> 从当前旋转平滑逼近目标旋转</li>
                            <li>把插值结果喂给 <code>Set Actor Rotation</code></li>
                        </ol>
                        <p><b>练习</b>：调 InterpSpeed，体会“转向速度”手感。</p>
                        <p><b>常见坑</b>：把插值放在非每帧更新的位置导致卡顿；DeltaTime 传错。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Smoothly face a target.</p>
                        <ol>
                            <li>Compute desired rotation</li>
                            <li>Interpolate with RInterp To</li>
                            <li>Apply with Set Actor Rotation</li>
                        </ol>
                    `
                },
                {
                    id: 'step_timeline_door',
                    title: '开门/电梯经典：Timeline → Lerp(Vector) → Set Actor Location',
                    titleEn: 'Classic Door/Elevator: Timeline → Lerp(Vector) → Set Actor Location',
                    nodeIds: ['mov_timeline', 'mov_lerp_vector', 'mov_set_actor_location', 'flow_flip_flop'],
                    diagram: ['flow_flip_flop', 'mov_timeline', 'mov_lerp_vector', 'mov_set_actor_location'],
                    bodyZh: `
                        <p><b>目标</b>：用时间轴做“可控的动画进度”。</p>
                        <ul>
                            <li>用 <code>FlipFlop</code> 做开关（开/关）</li>
                            <li>Timeline 输出 0→1 的 Alpha</li>
                            <li><code>Lerp(Vector)</code>：ClosedPos 与 OpenPos 之间插值</li>
                            <li><code>Set Actor Location</code>：把插值结果应用到物体</li>
                        </ul>
                        <p><b>练习</b>：给 Timeline 曲线做缓入缓出（Ease），观察手感变化。</p>
                        <p><b>常见坑</b>：把 SetActorLocation 放在 Finished 而不是 Update；导致只有最后一帧移动。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Use Timeline as a controllable animation progress.</p>
                        <ul>
                            <li>Timeline outputs Alpha 0→1</li>
                            <li>Lerp between closed/open positions</li>
                            <li>Apply each Update</li>
                        </ul>
                    `
                }
                ,
                {
                    id: 'step_smooth_position_interp',
                    title: '平滑移动到目标：VInterp To + Set Actor Location',
                    titleEn: 'Smooth Move to Target: VInterp To + Set Actor Location',
                    nodeIds: ['mov_vinterp_to', 'mov_set_actor_location', 'mov_event_tick', 'mov_get_actor_location'],
                    diagram: ['mov_event_tick', 'mov_get_actor_location', 'mov_vinterp_to', 'mov_set_actor_location'],
                    bodyZh: `
                        <p><b>目标</b>：实现“追踪/靠近目标”但移动平滑。</p>
                        <ol>
                            <li>Current 用 <code>Get Actor Location</code></li>
                            <li>Target 是目标位置（变量/目标Actor位置等）</li>
                            <li>DeltaTime 用 Tick 的 DeltaSeconds</li>
                            <li>把 VInterpTo 的结果喂给 SetActorLocation</li>
                        </ol>
                        <p><b>练习</b>：调 InterpSpeed，体会“粘性/跟随速度”。</p>
                        <p><b>常见坑</b>：只调用一次；插值需要每帧调用才会持续趋近。</p>
                    `,
                    bodyEn: `
                        <p><b>Goal</b>: Smoothly approach a target position.</p>
                        <ol>
                            <li>Current = Get Actor Location</li>
                            <li>DeltaTime = Tick DeltaSeconds</li>
                            <li>Apply each frame</li>
                        </ol>
                    `
                }
            ]
        }
    ];

    window.LEARNING_TRACKS = TRACKS;
})();


