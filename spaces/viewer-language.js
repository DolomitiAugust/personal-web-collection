// The scene bundle updates these labels when the view or controls change.
// Keep the current camera, door position and walk state when switching languages.
const english = new Map([
  ["空间总览", "Overview"],
  ["中央过道", "Aisle"],
  ["左侧书桌", "Left desk"],
  ["右侧书桌", "Right desk"],
  ["黑帘床尾", "Bed end"],
  ["面向阳台", "Glass door"],
  ["阳台洗漱区", "Wash area"],
  ["阳台回望", "Facing room"],
  ["洗手台近看", "Sink detail"],
  ["卫生间", "Bathroom"],
  ["走廊侧入口", "Entrance"],
  ["俯看布局", "Floor plan"],
  ["阳台视角", "Balcony"],
  ["走廊视角", "Hallway"],
  ["室内视角", "Interior"],
  ["平面俯视", "Top view"],
  ["剖切视图", "Cutaway"],
  ["拖动旋转 · 滚轮缩放", "Drag to rotate · Scroll to zoom"],
  ["单指旋转 · 双指缩放或平移", "Drag to rotate · Pinch to zoom"],
  ["模型预览", "Preview"],
  ["打开玻璃门", "Open glass door"],
  ["合上玻璃门", "Close glass door"],
  ["退出走动", "Exit walk"],
  ["自由走动", "Walk"],
  ["第一人称", "First person"],
  ["拖动环视 · 方向键或下方按钮走动", "Drag to look around · Move with the arrow keys or buttons"],
  ["沿过道走动时，平面索引中的红色箭头会跟随观察位置与朝向。", "The red arrow on the floor plan follows your position and shows which way you are facing."],
  ["两张床沿过道相对摆放。灰门一端是书桌，过道另一端连接阳台。", "The beds face each other across an aisle, with desks near the gray door and a balcony at the far end."],
  ["正在加载模型…", "Loading model…"],
  ["模型已加载", "Model ready"],
  ["当前浏览器无法显示三维视图，可查看预览图或下载模型。", "This browser cannot display the 3D view. See the preview or download the model."],
  ["三维视图已中断，可重新加载或下载模型。", "The 3D view stopped. Reload it or download the model."],
  ["模型未能加载，可重试或下载 GLB。", "The model could not load. Try again or download the GLB file."],
  ["两张床沿过道相对摆放。灰门一端是书桌，另一端的玻璃门通向阳台。", "The beds face each other across the aisle. The desks are near the gray door, and a glass door at the other end leads to the balcony."],
  ["从阳台一端看向灰门，黑帘床与星纹床分列过道两侧。", "Looking toward the gray door from the balcony, the beds on either side have black and star-patterned curtains."],
  ["从走廊看，灰门退在左侧的门洞里，弯把手靠门扇右边。右侧的深色横窗嵌在外墙中，门牌位于窗的左下方。", "The gray door sits in a recess on the left, with a curved handle on its right. The room number is just below the left corner of the dark hallway window."],
  ["俯看能辨认两张书桌的朝向。右桌顺着长墙，左桌背靠灰门所在的墙。", "From above you can see how the desks face different directions. The right desk follows the long wall. The left one backs onto the wall with the gray door."],
  ["两扇柜门敞开，粉毛巾搭在左门衣架上。柜内的白色层架隔出上下两层，显示器底座下垫着绿白包装。", "Both cabinet doors stand open. A pink towel hangs from the left one, and a white rack divides the cabinet into two levels. A green and white package props up the monitor."],
  ["右桌靠着蓝帘床。大小两台风扇并排立在搁板左端。合盖笔记本后露出粉色鼠标，透明水瓶和眼镜分居桌面两侧。", "The desk adjoins the bed with blue curtains. Two fans stand on the left end of the shelf. A pink mouse peeks out behind the closed laptop, with a clear bottle and glasses on opposite sides of the desktop."],
  ["黑布的横折痕延伸到床侧，下缘盖住一部分木板。灰纱一侧松、一侧紧，浅色包边一直绕到床脚。", "Horizontal creases run along the black curtain, which covers part of the wooden rail. The gray mesh hangs loose on one side and taut on the other. Pale trim follows the edge to the foot of the bed."],
  ["从两床之间望向阳台，玻璃门向外打开，门后的浅色帘可以收拢。", "Looking out from between the beds, the glass door opens onto the balcony. The pale curtain behind it can be drawn aside."],
  ["面朝栏杆，左手的长镜沿黑石台面延伸。两根吊杆支撑晾衣杆，靠窗还有一条独立的帘轨。", "Facing the railing, a long mirror runs along the black stone counter on your left. Two supports suspend a clothes rail near a separate curtain track by the window."],
  ["从栏杆边回看，玻璃门在左，带横档的纱窗在右。白色洗衣盆放在橙色箱子上，箱子下面是方腿凳。", "From the railing, the glass door is on the left and the screened window on the right. A white washbasin rests on an orange box atop a stool with square legs."],
  ["镜前有两把电动牙刷，一把立在米色杯里，一把横搁在蓝灰色杯上。台面下的两个浅盆收着衣物，银色排水软管弯向地面。", "One electric toothbrush stands in a beige cup and another lies across a blue-gray one. Under the counter, two shallow basins hold laundry, and a silver drain hose bends toward the floor."],
  ["卫生间入口靠外栏杆，门向里开，给阳台一侧留出通道。", "The bathroom entrance is next to the outer railing. Its door swings inward to keep the balcony passage clear."]
]);
const chinese = new Map([...english].map(([zh,en]) => [en,zh]));
const ui = window.ArchiveLang;

function translate(text) {
  const direction = ui.current === 'en' ? english : chinese;
  const progress = text.match(/^(.+?)( \d+%)$/);
  if (progress) return (direction.get(progress[1]) || progress[1]) + progress[2];
  return direction.get(text) || text;
}

const fields = document.querySelectorAll([
  '#view-name', '#mode-name', '#view-note', '#walk-toggle span:last-child',
  '#gesture span:last-child', '#door-toggle', '.view-button', '#model-status'
].join(','));
const markers = [...document.querySelectorAll('#annotations .marker')].map(button => ({
  button, name: button.title.replace(/^查看/, '')
}));

function paintField(element) {
  const text = translate(element.textContent);
  if (text !== element.textContent) element.textContent = text;
}

function paintViewer() {
  fields.forEach(paintField);
  for (const {button,name} of markers) {
    button.title = ui.t('查看', 'View ') + translate(name);
    button.setAttribute('aria-label',button.title);
  }
}

if (ui) {
  paintViewer();
  window.addEventListener('archive-language',paintViewer);
  const changes = new MutationObserver(records => {
    for (const record of records) paintField(record.target);
  });
  // The viewer writes textContent, so observe leaf nodes only, never the scene.
  for (const element of fields) changes.observe(element,{childList:true});
}
