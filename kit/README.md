# 机甲兔少女 · D2X 5 寸分层素材

一款主题使用一张全屏背景、一套对应颜色的表盘和通用图标。先选定一行，在九号编辑器里使用相同代号的文件。

| 主题 | 背景 JPG | 表盘及效果图 |
| --- | --- | --- |
| 翡翠幻影 | [emerald.jpg](../docs/themes/emerald.jpg) | [emerald](emerald/) |
| 紫电夜行 | [violet.jpg](../docs/themes/violet.jpg) | [violet](violet/) |
| 赤焰风暴 | [crimson.jpg](../docs/themes/crimson.jpg) | [crimson](crimson/) |
| 冰川回响 | [glacier.jpg](../docs/themes/glacier.jpg) | [glacier](glacier/) |
| 落日超频 | [amber.jpg](../docs/themes/amber.jpg) | [amber](amber/) |
| 绯樱信号 | [sakura.jpg](../docs/themes/sakura.jpg) | [sakura](sakura/) |

## 编辑器排版参考

坐标以 854 × 480 画布左上角为原点。下面是本系列的布局建议，请在预览器中按实际模板校准。官网使用示意数据和网页字体，车机端保留系统动态读数。

| 文件 | 大小（像素） | 用法 |
| --- | --- | --- |
| docs/themes/配色.jpg | 854 × 480 | 选择 5 寸 V1 模板，上传到「背景 → 主题背景」，主次页面共用 |
| dial-dash.png | 360 × 360 | 首页行驶圆环，左上角 (50, 52)，圆心 (230, 232) |
| dial-park.png | 360 × 360 | 首页驻车圆环，与行驶圆环对齐 |
| dial-sub.png | 320 × 320 | 二级页右侧暗底圆环，左上角 (519, 72) |
| common/E、C、F.png | 64 × 44 | 按挡位分别放置，居中对齐圆心上方，绿色 E、蓝色 C、红色 F |
| common/P、H、R.png | 130 × 112 | 对齐车速区域，三张图位置一致，倒车使用黄色 R |
| common/kmh.png、mph.png | 86 × 38 | 对齐主读数下方，仅在需要时显示 |
| common/battery-*.png | 160 × 12 | 单电池底轨与三色进度条，沿用模板位置 |
| preview-*.jpg | 854 × 480 | 仅供比对行驶、驻车、充电效果。含固定示例数据，勿当背景上传 |

## 导出前检查

1. 顶部保留 42 像素，底部保留 58 像素。首页检查左边栏和功能小窗是否与表盘重叠，二级页保留左侧功能区，仪表置于右侧 350 × 380 区域内。
2. 使用官方 Number 字体显示动态车速，建议先试 100 或 110 号，分别检查一位、两位、三位数字。关键文字至少 24 号，确认速度单位、指示灯和电量清晰可读。
3. 驻车用 P 替换速度并隐藏速度单位。充电时隐藏挡位、速度和速度单位，使用模板的动态电量与充电状态。
4. 在官方预览器核对主次页面、挡位和电量变化，再导出单款主题。按官方手册控制主题包在 800 KB 内。素材合集包含六款及参考图，无法直接安装。正式提交前按平台要求标明 AI 辅助创作，准备创作过程与权属资料。

## 官方参考

[仪表主题设计规范](https://oms-oss-public.ninebot.com/h5/theme/official/documentCenter/2_2_InstrumentThemeDesignSpecification.pdf) · [编辑器和预览器基础操作](https://oms-oss-public.ninebot.com/h5/theme/official/documentCenter/3_1_BasicOperationsOfTheEditorAndThePreviewer.pdf) · [内容创作规则](https://oms-oss-public.ninebot.com/h5/theme/official/documentCenter/2_1_PlatformContentCreationRules.pdf) · [九号主题开发者平台](https://developer-home.ninebot.com/)
