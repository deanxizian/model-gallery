# 模型添加与项目维护

[返回项目介绍](../README.md)

这里保留添加模型、填写资料和维护网站时需要的详细说明。以下命令均在项目根目录执行。

相关资料：[模型目录与导入记录](model-import.md) · [设备信息](device-records.md) · [型号对应表](model-identifiers.md)

## 项目目录

```text
model-gallery/
├── public/
│   ├── models/              # 网站使用的模型、封面和设备资料
│   │   └── xteink-x3/
│   │       └── accessories/ # X3 底座、充电转接头
│   ├── legacy/              # 保留旧下载链接所需的文件
│   ├── generated/           # 自动生成的预览和缩略图
│   └── catalog.json         # 自动生成的设备目录
├── src/                     # 网页代码与样式
├── scripts/                 # 模型导入、处理和检查工具
├── docs/                    # 项目说明和设备记录
│   └── design/              # 早期设计资料与验收截图
├── .github/workflows/       # GitHub 自动检查和发布配置
├── node_modules/            # 安装的依赖
└── dist/                    # 构建后的网站
```

每件设备的预览、下载文件、封面和说明放在同一个目录；有对应 Blender 工程时也放在这里。配件使用设备目录下的 `accessories/`，不在根目录另存一套源工程。

`public/generated/`、`public/catalog.json` 和 `dist/` 都会自动生成，不需要手动编辑或提交。`public/legacy/` 及设备目录中用于旧链接的文件需要保留，避免以前分享的下载地址失效。

`docs/design/` 是早期页面的历史参考，不代表当前界面；现行约定见 [AGENTS.md](../AGENTS.md)。完整的原始建模项目另存于网站仓库外的本地工作区。

## 先登记设备与配件

完整拥有清单保存在 [docs/records/digital_products.md](records/digital_products.md)，结构化数据为 [digital_products.json](records/digital_products.json)。两份文件同步维护，未建模的产品也可登记。主机使用状态、购入时间、配色及型号未知时留待确认。

主机的 `ownership.acquired` 保留原有年月日精度。2018 年以前的日期统一加一个“约”，如“约2017年11月”。2018 年及以后直接写日期。

主表按购入时间降序排列。同月先列有具体日期的设备，同一时间保持原顺序。未知日期放在末尾。清单、结构化记录和核对表同步调整顺序和序号。

配件表只列所属设备、配件名称、规格和 3D 模型。用 `parent_id` 关联主机，按主机在主表中的位置分组，同一主机下沿用原顺序。配件的 `ownership` 仅保留规格摘要 `specification`，展厅只展示技术参数。用于型号核对的来源信息单独维护。

AirTag 四件装按一类统计，Apple Pencil 仍在主表中紧随所属 iPad，按配件规则处理，状态和购入时间栏均写“—”。该档案中的路径可指向原始本地工作区，仅用于溯源，不会由网站加载。

清单不会自动生成 3D 卡片。收到建模要求并完成模型后，再按下方流程加入 `public/models/`。本地 Blender 工作区的 `records/` 是导入来源；后续仓库记录以本目录为准，更新时应同步检查本地副本。

## 添加一个模型

需要 Node.js 24 和 pnpm 11.19.0。先创建工作分支，再在本仓库中执行：

```sh
git switch -c feat/add-my-model
pnpm install --frozen-lockfile
pnpm model:add --file /你的路径/model.glb --id my-model --origin official --name "新模型" --poster /你的路径/cover.png
pnpm dev
```

`--poster` 可省略。支持 GLB 和 STL；STL 默认单位为毫米、Z 轴朝上，可用 `--units mm` 和 `--up-axis z` 指定。GLB 应从 Blender 导出时包含材质、贴图并使用标准 glTF 坐标。

`--origin` 记录成品模型来源。使用厂商发布的主体网格或 CAD 时填 `official`（官方模型）。根据照片、尺寸或个人工程重建，或采用其他创作者制作的成品时填 `unofficial`（非官方自建模型）。每个配件单独归类。`model.json` 的 `modelOrigin`、清单里的 `model_origin` 保持一致。下载菜单和可读清单仅对 `unofficial` 显示「非官方自建模型」。具体的模型授权与改动记录保留在产品档案中。

带长线缆的模型可用 `cameraTarget` 把默认视角对准主体。坐标按 GLB 的 X、Y、Z 顺序以米为单位填写，例如 `"0m 0.042m 0m"`。重置视角时也会使用该坐标。

命令会创建 `public/models/my-model/`。编辑其中的 `model.json` 补充拥有记录、参数规格、来源和下载文件。新模型 ID 使用小写英文、数字、连字符，不能与已有目录重复。可通过 `--status active`、`--category "智能手机"`、`--brand "Apple"` 设置分类信息；未确认的状态默认是 `unknown`，不会自动列入在役。

添加配件时用 `--parent` 指向已有产品，配件沿用所属产品的拥有记录：

```sh
pnpm model:add --file /你的路径/dock.stl --id my-dock --origin unofficial --name "充电底座" --parent my-model
```

在本地检查并按下方流程发布模型文件后保存修改。

```sh
git add public/models/my-model
git commit -m "Add my-model"
```

平时先在分支上完成修改和验证；只有明确要求「提 PR」时才提交 Pull Request。PR 需要经过 GitHub Codex Code Review，处理审查意见并通过构建检查后，再合并到 `main`，最后删除已合并的分支。完整规则见 [AGENTS.md](../AGENTS.md)。

合并到 `main` 后，GitHub Actions 和 Vercel 分别自动校验、构建并发布正式站。GitHub Actions 通过 `CHECK_R2=1` 在构建时复用文件校验结果，逐个核对 R2 响应头。普通本地构建不访问 R2。构建和 PR 检查无需 R2 密钥。网站构建失败时，上一份已发布网站继续可用。

## 发布模型文件

两个网站共用 Cloudflare R2 的 `model` 存储桶和公开域名 `https://model.deanxi.xyz`。旧域名 `models.deanxi.xyz` 保留，用于兼容已分享的链接。模型直接放在桶的根目录，例如 `AirPods Pro 3.glb` 和 `AirPods Pro 3.blend`。仅发布已确认可公开下载的文件。个人照片、工作底稿和凭据都留在网站目录之外。

1. 运行 `pnpm catalog` 生成预览，再运行 `pnpm r2:plan` 列出文件。每个对象的 `source` 相对于 `public/`，`key` 为展厅名称加小写扩展名。GitHub 中的模型和 R2 使用相同文件名。历史版本按需在名称后加版本说明。原始导入记录的 `source_file` 保留当时的来源文件名。
2. 用有权限的 R2 客户端按 `key` 单次上传原始文件。将清单的 `type` 和 `disposition` 分别写为 `Content-Type` 和 `Content-Disposition`。网址用 SHA-256 的前 12 位作为 `?v=` 缓存版本。查询参数不属于文件名，也不能恢复被覆盖的旧数据。替换前先把需要保留的版本另存为带版本说明的文件，避免在审查期间覆盖正式站文件。
3. 迁移前已发布的模型在 `scripts/legacy-assets.mjs` 中各占一行，依次记录旧路径、对象文件名、完整 SHA-256 和可选的更早路径。替换模型时保留旧路径，按清单更新文件名和摘要。开发服务器、Vercel 和 GitHub Pages 共用这份映射。新增模型直接引用 R2 地址，无需在表中添加跳转。
4. 运行 `pnpm r2:check` 确认每个对象的可用性、ETag、长度、类型、跨域响应和下载文件名。检查按单次上传的 ETag 比对文件，分片上传的 ETag 计算方式不同。首次上传还要从公开 `url` 回读并核对 SHA-256。再运行 `pnpm test`、`pnpm build` 和 `pnpm preview` 验证网页。

存储桶的[跨域规则](https://developers.cloudflare.com/r2/buckets/cors/)允许匿名跨域 GET 和 HEAD，支持 Range，并公开 Content-Disposition、Content-Length、Content-Range、Accept-Ranges 和 ETag。写入凭据只在上传端使用。

## 文件夹与说明文件

```text
public/models/my-model/
├── model.json
├── 新模型.glb       # 或 新模型.stl，用于预览
├── poster.png      # 可选封面
└── 新模型.step      # 可选附加下载
```

产品档案示例（示例日期与配置仅作格式演示）：

```json
{
  "id": "my-model",
  "name": "新模型",
  "subtitle": "白色 · 阅读器",
  "description": "配备电子墨水屏与实体翻页按键的便携阅读器。",
  "category": "电子书阅读器",
  "ownership": {
    "status": "active",
    "acquired": "2026年7月",
    "specification": "白色"
  },
  "specGroups": [
    { "title": "机身", "items": [{ "label": "重量", "value": null }] }
  ],
  "specSources": [
    { "label": "官方规格（替换为产品官方链接）", "url": "https://example.com/specs", "checkedAt": "2026-09-07" }
  ],
  "modelOrigin": "official",
  "preview": "新模型.glb",
  "downloads": [{ "label": "GLB", "file": "新模型.glb" }]
}
```

常用可选项：

| 字段                 | 用途                                     | 示例                                                                |
| -------------------- | ---------------------------------------- | ------------------------------------------------------------------- |
| `poster`             | 缩略图文件                               | `"poster.png"`                                                      |
| `order`              | 同一购入时间或日期未知时的次序；配件按此排序，小的在前 | `10`                                                                |
| `dimensions`         | 展示用尺寸说明                           | `"68.30 × 39.37 × 13.75 mm"`                                        |
| `revision`           | 可选版本或配色                           | `"白色"`                                                            |
| `cameraOrbit`        | 水平角、俯仰角、观察距离                 | `"32deg 56deg 110%"`                                                |
| `units`              | STL 源文件单位                           | `"mm"`、`"cm"`、`"m"`                                               |
| `upAxis`             | STL 源文件朝上方向                       | `"z"` 或 `"y"`                                                      |
| `note`               | 存档说明（不在页面展示）                 | `"尺寸为机身尺寸，不包含按键凸起。"`                                |
| `source`             | 存档来源链接（不在页面展示）             | `{"label":"原始资源","url":"https://…"}`                            |
| `parentId`           | 配件所属产品 ID；本体不填                | `"xteink-x3"`                                                       |
| `brand` / `category` | 品牌 / 产品类别                          | `"Apple"` / `"智能手机"`                                            |
| `ownership`          | 拥有记录，仅本体填写                     | 见上例                                                              |
| `specGroups`         | 分组参数，缺失值用 `null` 显示「待补充」 | 见上例                                                              |
| `specSources`        | 规格来源与核对日期                 | `[{"label":"官方规格","url":"https://…","checkedAt":"2026-09-07"}]` |

`ownership.status` 可为 `active`（在役）、`retired`（已退役）、`unknown`（待确认）。主机可选字段包括 `acquired`（购入时间）、`specification`（我的规格）和 `memory`（真实使用回忆）。退役时间暂不收集或展示，旧数据的 `retired` 字段仍可兼容。`specification` 是一段自由文本，支持换行，例如 `"黑色 · 512 GB"`，也可以记录处理器、内存、套装等实际配置，无须按配色或容量拆字段。未知信息省略，日期按用户提供的精度填写，例如只知道月份就不补造日期。退役产品保留原来的规格、回忆和配件；更新状态即可归档。旧档案的 `color`、`configuration` 仍兼容，会合并展示；同时填写时以新的 `specification` 为准。

标题下的 `description` 只简要介绍产品本身，用语正式，不描述模型制作或存档目的。参数规格默认折叠，标题与拥有记录、规格分组左对齐，箭头紧挨标题右侧，收起时朝右、展开时朝下；切换模型恢复折叠。展开后分组从上到下排列；宽屏时每组参数分两列，窄屏时改为单列，避免完整分组并排造成大块空白。页面末尾只保留简短的来源名称和链接，核对日期保留在数据中。只记录实际拥有的那一款，容量与配色不罗列官方的其他选项。已核对的通用硬件指标仍可引用官方规格；随附配件不能替代实际配置。拥有记录直接展示购入时间和一个「我的规格」文本区，不再重复设置「我的版本」分组；容量、内存和网络等技术信息归入硬件规格；列表显示规格摘要，详情保留完整文字。未核实的事实不猜测；X3 已由用户确认使用原装随附的 16 GB 存储卡。没有回忆文字时不显示回忆区。配件必须直接归属一个存在的产品，构建会拒绝无主配件、循环引用和重复参数名。

填写 `specGroups` 后必须提供至少一项 `specSources`。产品参数引用官方 HTTPS 页面。零售部件号可补充第一方零售商产品目录作为匹配依据，以 `kind: "retailer"` 区分，来源名称写实际发布方，不能标成 Apple 官方资料；页面字段名统一为「硬件型号」「零售部件号」，不附加括号匹配说明；在 `product.json` 的 `identification.matched_retail_part_number` 记录范围、来源和日期，保留实机标识未读取的状态。原购套装与后来更换的表带分开保存；不能仅根据相似配色、地区后缀推测编号。未知项继续用 `null`，用户要求省略的字段不出现在 `specGroups` 中；`checkedAt` 必须是真实日期，且不能晚于当前日期，默认按 UTC 核对。来源记录使用本地日历日期时，可显式填写 `timeZone`（如 `Asia/Shanghai`），保留原记录的日期，不猜造核对时刻。自制配件可显式记录 `{"kind":"local-design","label":"个人设计与实测记录","checkedAt":"2026-09-07"}`，其中说明与日期应按实际记录填写，不能省略依据或套用在产品本体上。普通配件仍使用官方来源。配件省略 `brand`，沿用所属产品的品牌。

预览支持 **GLB、STL**。STEP/STP、OBJ、3MF、BLEND、ZIP 可作为下载文件；要展示这些模型，请同时提供 GLB 或 STL 预览。缩略图支持 PNG、JPEG、WebP、AVIF。

`poster` 填原始封面即可。每次构建通过 [Sharp](https://sharp.pixelplumbing.com/api-resize/) 自动生成最长边 512px、质量 90、保留完整画面和透明度的 WebP 缩略图，为高分屏和页面放大保留细节。设备列表加载该小图，首项优先加载，其余使用浏览器懒加载。生成图以内容哈希命名，封面更新时自动更换 URL；原始封面路径与文件保持不变。缩略图独立于 3D 模型，列表不会为生成小图而下载 GLB。

项目校验将单个模型资源限制在 95 MiB 以内。GLB 贴图需要内嵌；不要把 Git LFS 指针文件当作模型上传。尺寸文字是手动填写的说明，不会自动更改几何尺寸。

## Blender 工程

网页提供的工程统一放在各产品或配件目录，并在 `model.json` 的 `downloads` 中登记。Blender 工程不强制要求；有对应源工程且方便提供时再加入下载，同时核对工程与预览版本。

X3 本体使用白色 Owned 工程，屏幕贴图保留用户提供的天气资讯界面，背标和触点材质按实物背面照片更新，GLB、封面与 P22 装配中的设备外观同步。参考照片留在本地，未作为贴图上传；机身与触点尺寸、位置保留。原阅读页模型和旧缩略图链接继续可用。转接头工程从生成当前 GLB 的 P21 装配场景提取，保留原有几何与材质。底座当前提供完整 P22 装配工程，充电头安装位置和触针动画同步下移 0.70 mm；网页预览由同版送印 STL 生成。背面外观更新不修改底座 STL 和 STEP。所有下载均直接复制对应源文件，旧版资源保留。

原 `sources/` 中的 iPhone 17 和白色 X3 工程与对应设备目录中的文件逐字节一致，已移除重复副本。P19 底座工程与本机原始建模项目中的 `models/xteink_x3_dock/p19_thinner_base/X3_One_Piece_P19.blend` 一致，原件继续保留；也可从 [整理前的仓库版本](https://github.com/deanxizian/model-gallery/blob/93d3f8a1c78651eff096ad4bb9e363e33e9551b8/sources/X3_One_Piece_P19.blend) 取回。网站当前下载仍使用设备目录中登记的版本。

## 开发和部署

```sh
pnpm dev       # 自动生成目录，启动开发服务器
pnpm test      # 文件、元数据、配件关系、状态筛选和旧链接测试
pnpm build     # 校验资源、转换 STL 预览、TypeScript 检查、构建
pnpm preview   # 检查 dist 中的生产构建
```

使用 React、Vite 和 Google `<model-viewer>`。`scripts/build-catalog.mjs` 自动扫描模型目录，生成本地 `public/catalog.json`，并用 Three.js 与 glTF Transform 转换 STL 预览。生产构建在 `dist/catalog.r2.json` 中写入预览和下载的 R2 地址。封面、缩略图和资料随站点发布。`catalog.json` 继续供缓存的旧版页面使用。

`pnpm build` 生成的 `dist/` 不包含模型文件。Vercel 和本地 `pnpm preview` 用 307 跳转兼容旧直链。GitHub Pages 发布前单独运行 `pnpm pages:legacy`，只为迁移前已公开的地址补回对应文件。两个站点的新页面均直连 R2。

GitHub Pages 的发布源为 **GitHub Actions**。主分支推送执行完整构建和部署，Pull Request 仅构建校验。工作流位于 `.github/workflows/deploy.yml`，使用 GitHub 内置令牌，不包含个人访问令牌。

Vercel 项目 `model-gallery` 已连接同一 GitHub 仓库，以 `main` 为生产分支，功能分支仅用于预览。`vercel.mjs` 根据历史路径生成跳转并提供 Vite 构建配置，使用 Node.js 24、`pnpm install --frozen-lockfile` 和 `pnpm test && pnpm build`。项目已设置 `ENABLE_EXPERIMENTAL_COREPACK=1`，按 `packageManager` 固定 pnpm 版本，参见 [Vercel Corepack 配置](https://vercel.com/docs/builds/configure-a-build#corepack)。

官方参考：[GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)、[model-viewer 控制示例](https://modelviewer.dev/examples/staging-and-camera-control.html)。
