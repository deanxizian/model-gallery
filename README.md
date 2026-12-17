# Model Gallery

这是我个人数码产品的数字化收藏，收录正在使用和已经退役的设备。通过 3D 模型保留它们的外观，也记录购入时间、实际配置和使用回忆。

[打开网站 · Vercel](https://model-gallery-dean.vercel.app/) · [备用入口 · GitHub Pages](https://deanxizian.github.io/model-gallery/)

[完整设备与配件清单](docs/records/digital_products.md) · [结构化记录](docs/records/digital_products.json)（49 类产品、17 组配件，其中 26 类产品和 8 组配件已有展厅模型）

## 这里有什么

- 手机、电脑、手表、耳机、智能音箱、麦克风、相机、阅读器、物品追踪器、开发板和单板计算机的 3D 模型。
- 每件设备的购入时间、实际规格，以及「在役 / 已退役」状态。
- 设备的相关配件，例如阅星瞳 X3 的充电底座和转接头、iPad 的 Apple Pencil 和乐鑫 ESP-Mosaico 的磁吸电池底座。

## 怎么浏览

选择一件设备，就能拖动旋转、缩放或全屏查看模型。也可以搜索名称，按品牌或使用状态筛选；设备默认按购入时间从近到远排列。

模型下方可以查看拥有记录，展开「参数规格」了解更多。点击「下载模型」选择所需格式，具体提供哪些格式以该模型的下载菜单为准。

手机上可以左右滑动设备列表，用双指缩放模型。

## 在本地打开

需要先安装 Node.js 24 和 pnpm 11.19.0。在项目文件夹中运行：

```sh
pnpm install --frozen-lockfile
pnpm dev
```

然后打开终端中显示的本地网址。

## 添加或更新内容

设备的模型、封面和资料统一放在 `public/models/`，每件设备一个文件夹，配件放在所属设备下面。项目说明集中在 `docs/`，详细目录和添加步骤见 [模型添加与项目维护](docs/maintenance.md)。

开发时直接读取本地模型。两个网站都从 Cloudflare R2 加载 3D 预览和下载文件。新增或更换模型时，先按[模型文件发布步骤](docs/maintenance.md#发布模型文件)上传并校验。

修改先在分支中完成，检查后再提交 PR，经过 GitHub Codex Code Review 审核后合并。合并到主分支后，两个网站会自动更新。

## 模型来源

展厅收录厂商公开的模型和创作者自建的模型，后者在下载菜单和清单中标为「非官方自建模型」。各模型的来源、署名和许可见[对应档案](public/models/)，其中 [Osmo Nano 改作](public/models/dji-osmo-nano/product.json)沿用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。
