# 音乐播放器实现方案文档

## 1. 项目概述
本项目旨在开发一个Web端音乐播放器，主要用于视频录制的背景展示。核心特性包括仿Apple Music的UI风格、可自定义的动态背景、旋转唱片、音频可视化（频谱/波形）、多字幕歌词滚动以及自由布局模式。

## 2. 技术栈
- **核心框架**: React 19 + TypeScript + Vite
- **状态管理**: Zustand (轻量级，适合管理播放状态和布局配置)
- **拖拽库**: react-draggable (实现自由布局模式)
- **图标库**: lucide-react (提供播放控制图标)
- **歌词解析**: srt-parser-2 (解析SRT字幕文件)
- **样式**: CSS Modules / 原生 CSS (配合 React 19)
- **音频处理**: Web Audio API (用于实现音频可视化)

## 3. 核心模块设计

### 3.1 音频引擎 (AudioEngine)
- 使用 `AudioContext` 和 `HTMLAudioElement`。
- `AnalyserNode` 用于获取音频频率数据，驱动可视化动画。
- 封装 `useAudio` Hook，提供 `play`, `pause`, `seek`, `volume`, `currentTime`, `duration` 等状态和方法。

### 3.2 状态管理 (Store)
使用 Zustand 创建 `useStore`，包含以下 Slice：
- **PlayerSlice**: 播放状态、当前歌曲信息（URL, 封面）、音量。
- **LyricsSlice**: 歌词数据、当前歌词索引、多字幕配置。
- **LayoutSlice**: 各个组件的位置坐标 `{ x, y }`、大小、是否锁定布局。
- **VisualizerSlice**: 可视化配置（颜色、灵敏度、模式）。
- **BackgroundSlice**: 背景类型（光斑动画/图片）、图片URL、模糊度。

### 3.3 组件架构

#### A. 根容器 (App)
- 负责加载布局配置。
- 包含全屏背景层和内容层。

#### B. 背景组件 (Background)
- **模式1：光斑动画**
  - 使用 HTML5 Canvas 绘制移动的模糊圆形光斑，模拟流光溢彩效果。
- **模式2：自定义图片**
  - 用户上传图片，应用 CSS `backdrop-filter: blur()` 或 SVG 滤镜。

#### C. 唱片组件 (VinylRecord)
- 圆形容器，支持用户上传封面图。
- 播放时应用 CSS `animation: rotate` 旋转，暂停时停止。
- 支持拖拽（在布局模式下）。

#### D. 控制栏 (Controls)
- 包含：播放/暂停按钮、上一首/下一首、进度条、时间显示。
- 进度条支持拖拽跳转。
- 支持拖拽位置。

#### E. 音频可视化 (Visualizer)
- Canvas 组件。
- 从 `AudioEngine` 获取 `Uint8Array` 频率数据。
- 绘制左右声道平衡动画（如对称的柱状图或波形图）。
- 支持自定义颜色和大小。

#### F. 歌词组件 (Lyrics)
- 解析 SRT 文件。
- 根据 `currentTime` 高亮当前行。
- 支持多语言字幕：主字幕大号字体，副字幕小号字体。
- 自动滚动逻辑。

#### G. 布局编辑器 (LayoutEditor)
- 一个包裹组件 `DraggableWrapper`。
- 接收 `isLayoutMode` 状态。
- 当 `isLayoutMode` 为 true 时，启用 `react-draggable`，允许用户拖动组件。
- 拖动结束时更新 `LayoutSlice` 中的坐标。
- 提供“保存布局”按钮，将配置持久化到 `localStorage`。

## 4. 数据流与交互

1. **初始化**: 应用启动，从 `localStorage` 读取布局配置。
2. **导入资源**:
   - 用户点击按钮选择音频文件 -> `URL.createObjectURL` -> 设置给 Audio。
   - 用户选择图片 -> 替换背景/唱片封面。
   - 用户选择 SRT -> 解析并存入 Store。
3. **播放循环**:
   - `requestAnimationFrame` 更新播放进度和可视化数据。
   - 根据时间戳匹配歌词并更新 UI。
4. **布局模式**:
   - 切换开关 -> 组件显示边框/拖拽手柄 -> 用户拖拽 -> 更新 Store -> 保存。

## 5. 依赖库安装计划
需要安装以下依赖：
```bash
npm install zustand react-draggable lucide-react srt-parser-2
```

## 6. 下一步行动
1. 安装依赖。
2. 配置基础样式和重置 CSS。
3. 实现 `useAudio` 和基础播放功能。
4. 逐步实现各个 UI 组件。
5. 集成拖拽布局系统。
