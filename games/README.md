# 游戏作品区

个人开发的网页游戏集中存放于此。每个游戏一个独立子目录，保留完整源码、依赖清单与运行说明。

## 收录作品

| 游戏 | 目录 | 类型 | 技术栈 | 运行方式 |
|---|---|---|---|---|
| Zhiyin Run · 像素小鸡跑酷 | [`zhiyin-run/`](zhiyin-run/) | 纯前端单机 | TypeScript + Phaser 3 + Vite | `npm install && npm run dev` |
| 月满中秋 · 在线博饼 | [`mid-autumn-bobing/`](mid-autumn-bobing/) | 多人联机（Node 服务端） | React + Express + Socket.IO + Vite | `npm install && npm run dev` |

## 新增游戏

以后添加新游戏时：

1. 在本目录建一个以游戏英文标识命名的子目录，放入完整源码（含 `package.json`、`README.md`）。
2. 在上面表格加一行，注明游戏名、目录、类型、技术栈和运行命令。
3. 若游戏有可公开访问的页面，在仓库根目录 `archives/catalog.json` 登记，让它出现在总目录页。
4. 不要提交 `node_modules/`、`dist/`、`.env` 等生成或敏感文件。

## 说明

- 这些是**源码归档**，不是构建产物。要运行需在各子目录内安装依赖。
- 纯前端游戏可本地构建后部署到 GitHub Pages；博饼需要 Node 服务端，Pages 无法直接运行多人联机。
- 各游戏的详细玩法、架构与部署说明见其目录内的 README。
