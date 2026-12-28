# 罗摩内部展开图

[浏览中文版](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=zh) · [English](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=en) · [高清图版](rama-map.webp) · [建模坐标](map.json)

[![北端梯脚和南端平原之间，柱面海横贯整幅图。纽约岛上并列三组环形建筑。](rama-map.webp)](rama-map.webp)

图版 01 根据[《与罗摩相会》插画项目](https://github.com/DolomitiAugust/library/tree/main/rama/01-rendezvous-with-rama)的中文改写、分镜与场记整理。横版从上到下依次是北平原、柱面海、南平原，左右边缘接合。竖屏将北端转向左侧，此时上下边缘相接。沿接缝卷起内壁，直谷顺着轴线排列，海水在腰部围成闭环。两端碗壁另需投影，本图只标出北端三道梯脚。

点选地标可查看说明与对应分镜。双击、滚轮或双指缩放，放大后拖动平移。另四座城的临时位置和探险路线只在放大后出现。按 Esc 关闭说明或返回全图。右上角可下载当前语言的完整 SVG，图版保持北端朝上，保留矢量建筑、坐标、比例尺与图例。

## 坐标与尺寸

在 [map.json](map.json) 中，长度用公里，角度用度。以下区分分镜记录、几何推算和暂定布局。镜号链接指向读图位置。

| 对象 | 本图处理 | 依据 |
| --- | --- | --- |
| 外壳与内腔 | 外长约 50、外径 20，内径约 16。按参考半径 8 计算，环长为 16π，约 50.27 | [03-16](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#03-16) · [09-03](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-03) |
| 柱段 | 北平原约 15，海宽 10，南平原暂按对称取 15。展开段约 40 是工作估值。第 18 章的井深类比只供参考 | [15-06](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-06) · [16-19](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#16-19) · [18-33](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-33) |
| 柱面海 | 画在轴向 15 到 25 公里。北岸崖高约 50 米，南岸约 500 米。平面符号不表示崖宽 | [09-12](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-12) · [15-10](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#15-10) |
| 直谷 | 两岸各三条，间隔 120°，南北对齐。长约 10 公里，宽约 100 米，深约 40 米。距岸 1.5 公里、相对扶梯向西偏 1 公里暂定 | [13-10](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#13-10) · [14-07](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-07) · [18-22](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#18-22) |
| 纽约岛 | 约 10 × 3 公里，三组环形建筑各分三部。中组北侧设码头。长轴沿环向、具体经度及建筑细部为设计推定 | [09-13](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-13) · [22-56](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#22-56) · [23-26](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#23-26) |

将北平原与端壁交界处设为 z = 0，向南递增。x 是从接缝向东量的参考弧长。阿尔法梯脚定为 180°，另两座梯脚按 120° 等分，其先后次序暂定。用下面的关系将展开坐标卷回以飞船中心为原点的三维空间。角度 θ 在公式中使用弧度。

```text
R = 8 km
θ = (x mod 2πR) / R
(X, Y, Z) = (r cos θ, r sin θ, z − 20)
```

同一角度在图中共用一列。三维建模时用局部半径 r 恢复高差。若水面半径为 r₀，两个崖顶分别取 r₀ − 0.05 和 r₀ − 0.50 公里。水面绝对半径留待剖面核对。

## 位置置信度

- 巴黎距离阿尔法梯脚约 8 公里，位于探访的直谷东侧。伦敦可据后段撤离路线推测在北平原。这两座城的中心点和大小均有不确定性。见 [12-39](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#12-39)、[14-08](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#14-08)、[16-23](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#16-23) 和[分镜表](https://github.com/DolomitiAugust/library/blob/main/rama/01-rendezvous-with-rama/storyboard.md) 42-01、43-01。
- 罗马、北京、东京、莫斯科在 [09-15](https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#09-15) 中有名称。图中菱形仅作占位，南北归属也可调整。程序读取时请检查 `cities[].status`，不要把 `placeholder` 用作已确认的建筑落点。
- 橙色虚线合绘数次行动，分别表示从营地绕访直谷后去巴黎、从营地抵达北岸沿崖向东，以及后来乘筏登岛。没有逐米轨迹。路网与疑似双轨的位置待考，底图的金属纹理、光晕与刻线没有地形含义。

## 美术与后续建模

保持平端、封闭的浅灰色圆柱外形，远看只读出整体体量与腰部斑痕。近看用大块低反光金属、深色环槽、少量倒角和细密分缝表现尺度。先让远景剪影、侧光和人眼高度的参照物成立，再增加局部管线与加工痕迹。图中暖金色用于区分构造，青色用于海面与照明。飞船剖开处只用于说明内部。

## 文件与运行

从仓库根目录运行 `python -m http.server 8000`，打开 `http://localhost:8000/rama/?lang=zh`。无需安装依赖。网页复用档案馆的语言设置及字体。

- `map.json` 保存尺寸、布局、镜号和置信度。
- `chart.js` 计算展开坐标并绘制图版，`engraving.js` 绘制岛城细部，`ground.js` 以固定种子绘制表面底纹。
- `atlas.js` 管理浏览和 SVG 导出。静态图为中文版导出稿的 WebP 快照。
