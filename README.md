# YanQAQ · 九号电动车仪表主题

[进入个人作品展厅](https://yanqaq.github.io/9h/) · [仪表素材与使用说明](kit/README.md)

**机甲兔少女系列**以暗绿色的「翡翠幻影」为首作。六种配色分别设计了人物、光线和场景，仪表读数统一留在画面左侧。点击作品可切换行驶、驻车、充电和原画，支持全屏、键盘方向键与触屏滑动。

| 翡翠幻影 · 墨绿 | 紫电夜行 · 霓紫 | 赤焰风暴 · 猩红 |
| --- | --- | --- |
| [![翡翠幻影](kit/emerald/preview-dash.jpg)](docs/themes/emerald.jpg) | [![紫电夜行](kit/violet/preview-dash.jpg)](docs/themes/violet.jpg) | [![赤焰风暴](kit/crimson/preview-dash.jpg)](docs/themes/crimson.jpg) |
| **冰川回响 · 冰蓝** | **落日超频 · 橙金** | **绯樱信号 · 樱粉** |
| [![冰川回响](kit/glacier/preview-dash.jpg)](docs/themes/glacier.jpg) | [![落日超频](kit/amber/preview-dash.jpg)](docs/themes/amber.jpg) | [![绯樱信号](kit/sakura/preview-dash.jpg)](docs/themes/sakura.jpg) |

## 项目结构

- `docs/` 存放完整网站。GitHub Pages 从 main 分支的 /docs 发布。
- `docs/art/` 是全景 WebP 插画，`docs/themes/` 是不带模拟数据的 854 × 480 JPG 仪表背景。
- `docs/display.js` 管理作品资料、配色与仪表绘制。修改作品标题时注意补充标题子集字体所缺的字形。
- `kit/` 存放可独立使用的透明 PNG 表盘、挡位、单位、电量条和三种状态的合成参考。
- `docs/fonts/` 随附 Orbitron、Rajdhani 和 Noto Sans SC 子集及其开放字体许可。

在仓库根目录运行 `python3 -m http.server 8080 --directory docs`，访问 [本地展厅](http://localhost:8080/)。网站使用原生 HTML、CSS 和 JavaScript，无需安装前端依赖。

## 说明

本项目是个人设计作品集，与九号官方无隶属关系。插画使用 AI 辅助创作。网页数据用于演示，未连接车辆。素材按 D2X 5 寸仪表设计，尚未经过实车验证。正式主题需要在[九号主题开发者平台](https://developer-home.ninebot.com/)制作并通过其流程导出和提交。
