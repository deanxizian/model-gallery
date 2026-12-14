# 藏品型号、规格与三维模型核对

2026-12-15 更新[清单](digital_products.md)中的 49 类产品和 17 组配件。26 类产品和 8 组配件已有展厅模型，23 类产品尚未收录。厂商资料用于核对规格，上市报道补充地区差异。实物配置和改装以本人记录为准。第三方预览与卖家标注仅供模型初筛。

主板修订版按 2026 年 12 月 13 日厂商公开表中相应型号和内存版本的最新条目登记，未核验实机丝印。Apple 零售部件号见[对应表](../model-identifiers.md#零售部件号配置匹配)。

## 产品

| 清单序号 | 藏品 | 型号与规格 | 核对依据 | 三维模型 |
| --- | --- | --- | --- | --- |
| 1 | HomePod mini 2 | 绿色国行款，官网对应零售部件号 MGHL4CH/A，实物包装编号待核。高 84.3 毫米，宽 97.9 毫米，重 335 克。 | [Apple 技术规格](https://www.apple.com.cn/homepod-mini/specs/)、[中国大陆商店绿色款](https://www.apple.com.cn/shop/buy-homepod/homepod-mini/mghl4ch/a) | [模型档案](../../public/models/homepod-mini-2/) · 绿色精简版，保留编织网孔与电源线。 |
| 2 | 渴创 Keychron J5 Ultra 8K | 黑色，108 键。按国内上市报道及旗舰店用字记为奶芙轴，未推断轴体修订版。 | [Keychron 产品页](https://www.keychron.co.th/products/keychron-j5-ultra-8k-wireless-gaming-mechanical-keyboard)、[Keychron 兼容列表](https://www.keychron.com/products/keychron-silk-pom-switch)、[京东旗舰店](https://keychron.jd.com/)、[IT之家](https://m.ithome.com/mip/html/951379.htm) | [官方硬件设计库](https://github.com/Keychron/Keychron-Keyboards-Hardware-Design/blob/main/README.md)列有普通 J5，未见 J5 Ultra 8K 整机。 |
| 3 | 罗技 MX Master 4 | 黑色无线鼠标，支持触觉反馈、MagSpeed 电磁滚轮和最高 8000 DPI 追踪。 | [罗技产品页](https://www.logitech.com/zh-cn/shop/p/mx-master-4)、[配色与规格](https://news.logitech.com/press-releases/news-details/2025/Remastering-an-Icon-Introducing-Logitech-MX-Master-4/default.aspx) | [黑色款](https://www.cgtrader.com/3d-models/electronics/computer/logitech-mx-master-4-ergonomic-wireless-mouse-black)为付费模型，尺寸未实测。 |
| 4 | DJI Mic 3 | 本人仅有套装拆出的 DJI Mic 3 发射器。厂商型号 DMT03。 | [技术规格](https://www.dji.com/cn/mic-3/specs) | [模型档案](../../public/models/dji-mic-3/) · 仅收录发射器与背部磁铁。 |
| 5 | AirPods Pro 3 | AirPods Pro 3，H2 耳机芯片。耳机型号组 A3063、A3064、A3065，USB-C MagSafe 充电盒 A3122。 | [技术规格](https://www.apple.com.cn/airpods-pro/specs/)、[机型资料](https://support.apple.com/zh-cn/109525) | Apple 官方左右耳和开盖充电盒。 [已有模型档案](../../public/models/airpods-pro-3/model.json) |
| 6 | 乐鑫 ESP-Mosaico | ESP32-S31，2.16 英寸 480 × 480 方形触摸屏。主板参考 V1.2。 | [乐鑫开发板手册](https://docs.espressif.com/projects/esp-dev-kits/zh_CN/latest/esp32s31/esp-mosaico/user_guide.html) | [主机模型档案](../../public/models/espressif-esp-mosaico/model.json) · [外观核对](#esp-mosaico) |
| 7 | Mac Studio · M5 Max | Mac Studio 的 M5 Max 基础配置为 18 核 CPU、32 核 GPU、36 GB 统一内存、512 GB SSD。 | [技术规格](https://www.apple.com.cn/mac-studio/specs/)、[机型资料](https://www.apple.com.cn/mac-studio/) | Apple 官方机身外观。 [已有模型档案](../../public/models/mac-studio-m5-max/model.json) |
| 8 | 佳明 CIRQA | 夜岩黑，S-M 码 ComfortFit 针织腕带，适合腕围 120–200 毫米。尺寸 27 × 47 × 9 毫米，含腕带重 20.7 克。国行对应料号 010-04675-30。 | [佳明中国 · CIRQA 夜岩黑 S-M](https://www.garmin.com.cn/products/wearables/cirqa-band-s-black/) | 未收录。 |
| 9 | Siri Remote 第三代 | 第三代对应 A2854，铝金属机身、USB-C 充电口。本人单独购入。 | [技术规格](https://support.apple.com/en-us/111844)、[机型资料](https://support.apple.com/zh-cn/103233) | 由 Apple TV 官方组合模型提取。 [已有模型档案](../../public/models/siri-remote-3/model.json) |
| 10 | Studio Display 2026 | 2026 款，27 英寸 5K（5120 × 2880）。登记的标准玻璃、可调倾斜度支架是对应配置。 | [技术规格](https://support.apple.com/zh-cn/126324)、[机型资料](https://support.apple.com/zh-cn/126265) | 官方标准玻璃及基础支架外观，档案模型省略电源线。 [已有模型档案](../../public/models/studio-display-2026/model.json) |
| 11 | 阅星瞳 X3 | 3.7 英寸墨水屏，259 ppi，无触控。品牌给出的随附存储卡为 16 GB microSD，与实物记录一致。 | [技术规格](https://www.xteink.com/products/xteink-x3) | 档案中的白色实物外观版本。 [已有模型档案](../../public/models/xteink-x3/model.json) |
| 12 | M5Stack StickS3 | K150 StickS3，ESP32-S3 系列，8 MB Flash、8 MB PSRAM，1.14 英寸 LCD。 | [开发文档](https://docs.m5stack.com/en/core/StickS3) | 官方 CAD 外壳与按实物补建的细节。 [已有模型档案](../../public/models/m5stack-sticks3/model.json) |
| 13 | Kindle Paperwhite 第 12 代签名版 | 日版第 12 代签名版，7 英寸、32 GB、金属黑、自动调光、无线充电。本人核对的机身型号 SA569P 与 Amazon 合规资料一致。 | [日本设备识别](https://digprjsurvey.amazon.co.jp/csad/help/node/GK33S847NN4V6Y83)、[日本发布资料](https://press.aboutamazon.com/jp/2024/10/amazon-revamps-kindle-series)、[Amazon 合规资料](https://digprjsurvey.amazon.com/csad/help/node/TTWjMJ2xjovvl2P5jX) | [模型档案](../../public/models/kindle-paperwhite-12-signature/) · 日版签名版，含上沿感光窗和底边接口。 |
| 14 | MacBook Air 15 英寸 · M5 | 15.3 英寸 M5，10 核 CPU、10 核 GPU。登记的银色、16 GB 统一内存和 512 GB SSD 可与 Apple 配置对应。 | [技术规格](https://support.apple.com/zh-cn/126321)、[机型资料](https://support.apple.com/zh-cn/102869) | Apple 银色外观，内部芯片无法透过外壳辨认。 [已有模型档案](../../public/models/macbook-air-15-m5/model.json) |
| 15 | iPhone 17 | 国行机型对应 A3521。A19 芯片，6.3 英寸 OLED，黑色和 512 GB 均在官方规格中。 | [技术规格](https://www.apple.com.cn/iphone-17/specs/)、[机型资料](https://support.apple.com/zh-cn/108044) | 官方几何，适配黑色。 [已有模型档案](../../public/models/iphone-17/model.json) |
| 16 | COROS APEX 4 | 本人确认白色 46 毫米款。APEX 4 于 2025 年 10 月 15 日开售，提供 42 和 46 毫米两种尺寸。 | [官方白色款](https://coros.com/buy/apex4)、[发布资料](https://www.coros.com/stories/press-release/coros-announces-apex-4)、[中国官网规格](https://coros.com/cn/apex4/specs) | 未找到可核对 46 毫米白色表身和表带的完整模型。 |
| 17 | DJI Osmo Nano | Osmo Nano 128 GB，1/1.3 英寸 CMOS。主相机 57.3 × 29.5 × 28 mm，52 克。带电池和触摸屏的多功能图传模块 59.1 × 42.2 × 22.3 mm，72 克。 | [技术规格](https://www.dji.com/cn/nano/specs) | [模型档案](../../public/models/dji-osmo-nano/) · 主相机和带屏图传模块，含充电舱盖。 |
| 18 | 韶音 OpenRun Pro 2 | OpenRun Pro 2 的 S820 标准款，骨传导中高频与气传导低频双单元，最长 12 小时，IP55。黑灰色为本人描述。 | [韶音产品页](https://www.shokz.com.cn/openRunPro2)、[S820／S821 说明书](https://userguide.shokz.net/upload/user/20240828/fa537b3d6d5b1d20fc1e95de8ece8f4c.pdf) | 查到 OpenRun Pro 2 替换按键和挂架。未取得包含耳挂与后挂的 S820 整机。 |
| 19 | REDMI Turbo 4 Pro | 白色，第四代骁龙 8s，7550 mAh（典型值），90 W 快充。首销入门款为 12 GB 内存、256 GB 存储。 | [小米技术规格](https://www.mi.com/prod/redmi-turbo-4-pro/specs)、[首销配置](https://mobile.zol.com.cn/977/9773776_all.html) | [多配色模型](https://www.cgtrader.com/3d-models/electronics/phone/xiaomi-redmi-turbo-4-pro-all-colors)需购买，应匹配白色。 |
| 20 | 佳明 Forerunner 955 Solar | Forerunner 955 太阳能，白色，Power Glass 太阳能充电镜面，表身 46.5 × 46.5 × 14.4 毫米。佳明中国对应料号 010-02638-B1。 | [佳明中国白色太阳能款](https://www.garmin.com.cn/products/wearables/forerunner-955-solar-white/) | 仅找到表壳、支架等打印件，未找到可核对太阳能镜面和白色表带的整表。 |
| 21 | Xbox 无线控制器 | 微软中国商城名称为“极地行动”（Arctic Camo），白灰迷彩，配备专用共享按钮和混合式方向键。本人称“北极彩”，确认是较新一代，按配色及购入时间匹配 Xbox Series X/S 同代款。 | [微软中国商城](https://www.microsoftstore.com.cn/accessories/xbox-wireless-controller-arctic-camo-merlin)、[Xbox 发布资料](https://news.xbox.com/en-us/2024/03/26/arctic-camo-special-edition/) | [极地行动特别版](https://3dexport.com/3d-model-xbox-series-x-s-arctic-camo-special-edition-controller-566522)的预览有专用共享键、混合式方向键与灰白迷彩。需购买，未验证握把曲面和纹理。 |
| 22 | iPad Pro 12.9 英寸 · M2 | 第六代 12.9 英寸，M2。美国版 Wi-Fi + Cellular 对应 A2764，128 GB 搭配 8 GB 内存。 | [美国规格](https://support.apple.com/en-us/111841)、[机型识别](https://support.apple.com/zh-cn/108043) | 官方 Wi-Fi 外形改色并补建 SIM 卡托，缺美版毫米波窗口。 [已有模型档案](../../public/models/ipad-pro-m2-12-9/model.json) |
| 23 | Apple Pencil 第二代 | 第二代对应 A2051。磁吸配对及充电，支持轻点两下切换工具。 | [技术规格](https://support.apple.com/zh-tw/111889) | 由 Apple 官方组合模型提取笔身。 [已有模型档案](../../public/models/ipad-pro-m2-12-9/accessories/apple-pencil-2/model.json) |
| 24 | 零刻 EQ13 | Intel N100，4 核 4 线程，最高 3.40 GHz。购入时为准系统，16 GB 内存和 1 TB SSD 均为自行加装。 | [零刻知识库](https://doc.bee-link.com.cn/shelves/eq13-n100n200)、[Intel 规格](https://www.intel.com/content/www/us/en/products/sku/231803/intel-processor-n100-6m-cache-up-to-3-40-ghz/specifications.html)、[准系统上市报道](https://www.ithome.com/0/778/292.htm) | [模型档案](../../public/models/beelink-eq13-n100/) · 准系统外观，保留接口和底部防尘网。 |
| 25 | 佳明 Forerunner 255 | Forerunner 255 标准版，神秘灰，表身 45.6 × 45.6 × 12.9 毫米。佳明中国对应料号 010-02641-41。 | [佳明中国神秘灰](https://www.garmin.com.cn/products/wearables/forerunner-255-slate-grey/)、[版本对照](https://www.garmin.com.cn/minisite/forerunner/forerunner-255/) | [作者建模的是 255 Music](https://sketchfab.com/3d-models/garmin-forerunner-255-f258c3af390a4237b8a773fc42d6d51a)，与本人持有的基础版有别。 |
| 26 | Sony WH-1000XM5 | 黑色 WH-1000XM5，30 毫米驱动单元，约 250 克。 | [索尼中国黑色款](https://www.sonystyle.com.cn/products/headphone/wh_1000xm5/wh_1000xm5_b.html) | [另一款黑色 XM5](https://www.cgtrader.com/3d-models/electronics/audio/sony-wh-1000xm5-headphone)为付费模型，实物尺寸未核。[上轮候选](https://sketchfab.com/3d-models/sony-wh-1000xm5-5d8aea0a780b49fa89c9c205912414e3)的 GLB 原高约 2.216 m，USDZ 与 GLB 的头梁和耳罩造型不一致，两份均已淘汰。 |
| 27 | DJI Osmo Pocket 3 | Osmo Pocket 3 标准版，1 英寸 CMOS，三轴机械增稳，可旋转 2 英寸触摸屏。 | [技术规格](https://www.dji.com/cn/osmo-pocket-3/specs)、[机型资料](https://www.dji.com/cn/osmo-pocket-3) | 大疆官方主机，横屏姿态。 [已有模型档案](../../public/models/dji-osmo-pocket-3/model.json) |
| 28 | 树莓派 5 | BCM2712，8 GB LPDDR4X。主板参考 Rev 1.1（d04171）。 | [技术规格](https://www.raspberrypi.com/products/raspberry-pi-5/)、[尺寸图](https://pip-assets.raspberrypi.com/categories/892-raspberry-pi-5/documents/RP-008347-DS-1-raspberry-pi-5-mechanical-drawing.pdf)、[官方修订代码](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#raspberry-pi-revision-codes) | [模型档案](../../public/models/raspberry-pi-5/product.json)。[官方带丝印 STEP](https://pip.raspberrypi.com/categories/892-raspberry-pi-5)，板框 85 × 56 mm，安装孔距 58 × 49 mm，孔径 2.7 mm。背面标识与实机批次未核。 |
| 29 | Apple Watch Ultra 2 | 国行 A2987。2023 年 11 月购表时配灰白野径回环 M/L，另购原色钛金属米兰尼斯表带 M 码。 | [技术规格](https://support.apple.com/zh-cn/111832)、[机型资料](https://support.apple.com/zh-cn/108056) | 官方米兰尼斯组合改为原色钛金属。 [已有模型档案](../../public/models/apple-watch-ultra-2/model.json) |
| 30 | Stryd Duo | 两只 Next Gen Stryd 组成的 2023 款 Duo。厂商代际表列 Model 26–27，每只均可能为 26 或 27，具体型号以 Stryd App 读数为准。 | [Stryd 代际表](https://help.stryd.com/en/articles/6879056-stryd-pod-technical-specifications-and-faq)、[Duo 发布资料](https://blog.stryd.com/2023/10/26/introducing-stryd-duo-stryd-footpath/) | 查到[鞋夹设计](https://speakcad.com/library/stryd-foot-pod-shoe-clip-spare)。未取得 Next Gen 传感器本体的精细模型。 |
| 31 | Polar Verity Sense | Verity Sense 光学心率传感器，官方入门手册列型号 4J。支持 Bluetooth 与 ANT+，连续训练最长 30 小时。灰色为臂带颜色。 | [Polar 技术规格](https://support.polar.com/e_manuals/verity-sense/polar-verity-sense-user-manual-english/technical-specifications.htm)、[含型号的入门手册](https://support.polar.com/e_manuals/verity-sense/polar-verity-sense-getting-started-guide-francais.pdf) | 查到[泳镜夹](https://cults3d.com/en/3d-model/various/polar-verity-sense-swimming-holder)。未取得含光学传感器与灰色臂带的整套模型。 |
| 32 | iPhone 13 Pro | 国行机型对应 A2639。A15 芯片，6.1 英寸 OLED，远峰蓝有 256 GB 版本。 | [技术规格](https://support.apple.com/zh-cn/111871)、[机型资料](https://support.apple.com/zh-cn/108044) | 官方远峰蓝外观。 [已有模型档案](../../public/models/iphone-13-pro/model.json) |
| 33 | 树莓派 4B | 8 GB LPDDR4，BCM2711。主板参考 Rev 1.5（d03115）。 | [产品规格](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/)、[8 GB 参考板](https://www.raspberrypi.com/news/8gb-raspberry-pi-4-on-sale-now-at-75/)、[官方修订代码](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html#raspberry-pi-revision-codes) | [模型档案](../../public/models/raspberry-pi-4-model-b/product.json)。个人工程的 8 GB 外观副本，实机批次未核。 |
| 34 | AirPods Pro 2 · Lightning | 2022 款耳机型号组 A2931、A2699、A2698。Lightning 接口 MagSafe 充电盒对应 A2700。 | [技术规格](https://support.apple.com/zh-cn/111851)、[机型资料](https://support.apple.com/zh-cn/109525) | 已有 2022 Lightning 原件的存档转换版。 [已有模型档案](../../public/models/airpods-pro-2-lightning/model.json) |
| 35 | AirTag 第一代 | 第一代对应 A2187，U1 芯片、CR2032 电池。单枚直径 31.9 毫米，厚 8.0 毫米。 | [技术规格](https://support.apple.com/zh-cn/111847)、[机型资料](https://support.apple.com/zh-cn/102170) | Apple 官方第一代 AR。 [已有模型档案](../../public/models/airtag-1/model.json) |
| 36 | 罗技 MX Keys | 黑色普通版，标准中英文布局。全尺寸背光键盘，宽 430 mm、深 132 mm、高 21 mm。 | [罗技发布资料](https://news.logitech.com/press-releases/news-details/2019/Logitech-Enables-Advanced-Users-to-Achieve-Peak-Performance-with-MX-Master-3-and-MX-Keys/default.aspx) · [官方规格](https://support.logi.com/hc/en-150/articles/360035270353-Specs-MX-Keys-Wireless-Illuminated-Keyboard)、[罗技中文目录](https://www.logitech.com/content/dam/logitech/zh_cn/business/landing/workspace-wins-brochure-full.pdf#page=12) | Blender 核验的两款模型均为 108 键，未收录。[ArkinRS](https://sketchfab.com/3d-models/logitech-mx-keys-67901d82781f48349f1f61ce78a6b6e0) 的字母键凹面由法线贴图模拟。[Kelebra](https://sketchfab.com/3d-models/logitech-mx-keys-set-web3d-product-viz-59ca4c3dd46145128fd6e112b85035c9) 的键面字符悬空，数字区 4、5、6 键帽网格重复。 |
| 37 | Apple Watch Series 6 | 44 毫米铝金属 GPS 版对应 A2292，采用 S6 芯片。佩戴的煤灰色 Nike 洞洞表带 M/L 按本人记录。 | [技术规格](https://support.apple.com/zh-cn/111918)、[机型资料](https://support.apple.com/zh-cn/108056) | GPS 表壳适配版，模型只含表壳。 [已有模型档案](../../public/models/apple-watch-series-6/model.json) |
| 38 | 罗技 MX Master 3 | 黑色普通版，MagSpeed 电磁滚轮、最高 4000 DPI 的 Darkfield 传感器。实机零售编号未读。 | [罗技发布资料](https://news.logitech.com/press-releases/news-details/2019/Logitech-Enables-Advanced-Users-to-Achieve-Peak-Performance-with-MX-Master-3-and-MX-Keys/default.aspx)、[罗技中文目录](https://www.logitech.com/content/dam/logitech/zh_cn/business/landing/workspace-wins-brochure-full.pdf#page=12) | [整鼠扫描](https://sketchfab.com/3d-models/logitech-mx-master-3-scan-f0295665d86e4e12afd1398905fc189b)和[上轮扫描件](https://www.thingiverse.com/thing:5950945)均缺乏清晰的滚轮及按键细节。[另一款 Blender 模型](https://sketchfab.com/3d-models/mx-master-3-logitech-mouse-39102bee1881430d88c0f20e3ee65f53)仅展示。 |
| 39 | Sony WH-1000XM3 | WH-1000XM3 铂金银，配备 HD 降噪处理器 QN1 和 40 毫米驱动单元。本人描述为银灰香槟色。 | [索尼产品页](https://www.sony.jp/headphone/products/WH-1000XM3/)、[中国官网配色表](https://www.sonystyle.com.cn/products/headphone/wh_1000xm4/wh_1000xm4_feature_m.html)、[发布资料](https://www.sony.com.cn/content/sonyportal/zh-cn/cms/newscenter/product/2018/20180910-1.html) | [银色 XM3](https://www.turbosquid.com/3d-models/sony-wh1000xm3-silver-3d-model-2236524)预览可见头梁、折叠转轴和耳罩。作者标注毫米单位，付费，未取得网格。 |
| 40 | AirPods Pro 初代 | 2019 初代耳机型号组 A2084、A2083。按已登记的原配无线充电盒对应 A2190。 | [技术规格](https://support.apple.com/zh-cn/111861)、[机型资料](https://support.apple.com/zh-cn/109525) | 官方 2019 双耳和开盖充电盒。 [已有模型档案](../../public/models/airpods-pro-1/model.json) |
| 41 | iMac 27 英寸（2019 款） | 27 英寸 Retina 5K（iMac19,1），3.7 GHz 六核 Core i5，Radeon Pro 580X 配 8 GB GDDR5 显存。原装 8 GB 内存、2 TB 融合硬盘。加装 16 GB 后共 24 GB，固态更换为 512 GB。原固态本人记得是 64 GB，EveryMac 标准配置为 128 GB，原固态容量未核。原装 2 TB 机械硬盘保留在机内。 | [机型识别](https://support.apple.com/zh-cn/108054)、[技术规格](https://support.apple.com/zh-cn/111998)、[Apple 显存规格](https://support.apple.com/en-us/111998)、[EveryMac 硬盘组合](https://everymac.com/systems/apple/imac/specs/imac-core-i5-3.7-27-inch-aluminum-retina-5k-early-2019-specs.html) | [2019 款 27 英寸模型](https://sketchfab.com/3d-models/d75f27d32d8a4ec8adacdf39d0b4a848)仅展示。[免费版](https://sketchfab.com/3d-models/apple-imac-ba474409e8044e01b3cf43de0c43c121)作者未确定年份，发布时间早于 2019 款。 |
| 42 | iPhone X | 银色，256 GB，匹配 A1865，5.8 英寸 OLED、A11 仿生、后置竖排双摄。约 2017 年 11 月购入。 | [技术规格](https://support.apple.com/zh-cn/111864)、[中国大陆发售资料](https://www.apple.com.cn/newsroom/2017/09/the-future-is-here-iphone-x/) | [模型档案](../../public/models/iphone-x-silver/product.json)。[aliartist3d 银色款](https://www.cgtrader.com/free-3d-models/electronics/phone/iphone-x-in-all-official-colors-bundle)已通过外观验收。机身高 143.557 mm、宽 70.914 mm、厚 7.700 mm，后摄凸起较参考图低约 0.059 mm。此前的[另一份网格](https://sketchfab.com/3d-models/3e0d1db2a5234c929ba7608680e7385d)按官方高度 143.6 mm 等比缩放后宽 72.05 mm，较标称 70.9 mm 多 1.15 mm，已淘汰。 |
| 43 | AirPods 第一代 | 第一代耳机对应 A1523、A1722，搭载 W1 芯片。2016 年推出，约 2017 年 11 月购入。充电盒实机编号待核。 | [机型识别](https://support.apple.com/zh-cn/109525)、[发布资料](https://www.apple.com.cn/newsroom/2016/09/07Apple-Reinvents-the-Wireless-Headphone-with-AirPods/) | [标为初代的付费模型](https://www.cgtrader.com/3d-models/electronics/audio/airpods-1)预览含双耳与开盖充电盒，未给出分件尺寸。[单耳扫描](https://sketchfab.com/3d-models/184391fb55174ceea2495c579cb18e77)不完整。 |
| 44 | iPhone 7 Plus | 黑色磨砂铝金属，匹配 A1661，5.5 英寸屏、A10 Fusion、后置双摄。约 2016 年 9 月购入。容量为 32 GB。 | [技术规格](https://support.apple.com/zh-cn/111953)、[中国大陆发售资料](https://www.apple.com.cn/newsroom/2016/09/07Apple-Introduces-iPhone-7-iPhone-7-Plus-The-Best-Most-Advanced-iPhone-Ever/)、[IOSYS](https://iosys.co.jp/items/smartphone/iphone/simfree/iphone_7_plus/161056) | [磨砂黑双摄款](https://www.cgtrader.com/3d-models/electronics/phone/apple-iphone-7-plus-matte-black)需购买。[GrabCAD 候选](https://polyzon.org/en/model/grabcad/gc-apple-iphone-7-plus-1)的配色和部件尺寸待核。 |
| 45 | iPad Pro（9.7 英寸） | 玫瑰金色，Wi-Fi 版对应 A1673，第二档为 128 GB。A9X 芯片，约 2016 年 3 月购入。 | [技术规格](https://support.apple.com/zh-cn/111965)、[中国大陆发售资料](https://www.apple.com.cn/newsroom/2016/03/21Apple-Introduces-9-7-inch-iPad-Pro/)、[机型识别](https://support.apple.com/en-us/108043) | [玫瑰金整机](https://free3d.com/3d-model/apple-ipad-pro-9-7-rose-gold-9674.html)为付费模型，需核对 Wi-Fi 版背板与机身开孔。 |
| 46 | MacBook Pro 13 英寸 | 13 英寸 Retina，2560 × 1600。2014 年中款入门配置为 2.6 GHz 双核 Core i5、8 GB 内存、128 GB 闪存。 | [技术规格](https://support.apple.com/zh-cn/111942)、[发布资料](https://www.apple.com.cn/newsroom/2014/07/29Apple-Updates-MacBook-Pro-with-Retina-Display/) | [2014 Retina 模型](https://free3d.com/3d-model/macbook-pro-2014-edition-macbook-retina-included-2-macbook-24003.html)未注明屏幕尺寸，上传早于年中款发布。[另一份 13 英寸模型](https://sketchfab.com/3d-models/0afdcc7725ff4ab4b5ac972a773f16dc)边框字样和侧边开槽不符。 |
| 47 | iPhone 5s | 银色，4 英寸 Retina、A7 和 Touch ID。约 2014 年 6 月购入，第二档对应 32 GB。实机 A 型号未核。 | [技术规格](https://support.apple.com/zh-cn/111973)、[中国大陆发售资料](https://www.apple.com.cn/newsroom/2013/09/23First-Weekend-iPhone-Sales-Top-Nine-Million-Sets-New-Record/) | [银色 5s / SE](https://blendswap.com/blend/25191)有 Blender 工程，CC0，下载需登录，未确认是否与 5s 完全一致。此前的[另一份网格](https://sketchfab.com/3d-models/2a8b3bd5333d4f1899a67d5dca6b24ab)按官方高度 123.8 mm 等比缩放后宽 59.68 mm，较标称 58.6 mm 多 1.08 mm，已淘汰。 |
| 48 | Kindle Paperwhite 二代 | 2013 年日版 Paperwhite 二代（Kindle 第 6 代），普通版，Wi-Fi，无广告。Amazon 识别表列 2 GB，日本发布报道明确日版加倍为 4 GB，按日版登记。 | [日本设备识别](https://digprjsurvey.amazon.co.jp/csad/help/node/GK33S847NN4V6Y83)、[日本发布报道](https://k-tai.watch.impress.co.jp/docs/news/621000.html)、[日版与海外版对比](https://pc.watch.impress.co.jp/docs/column/ebook/619880.html) | 有[标明 Paperwhite 2 的扫描展示](https://sketchfab.com/3d-models/kindle-paperwhite-2-8e0240b7fb054fd6b46817ce01c7f496)和[2013 年款付费模型](https://3dmodels.org/de/3d-models/amazon-kindle-paperwhite-2013/)。 |
| 49 | iPad 2 | 黑色前框、银色背壳，Wi-Fi 版，16 GB。匹配 A1395，9.7 英寸屏、双核 A5。约 2011 年 6 月购入。 | [技术规格](https://support.apple.com/zh-cn/111990)、[机型与容量](https://support.apple.com/zh-cn/108043)、[国行发售公告](https://www.apple.com.cn/newsroom/2011/04/27iPad-2-Arrives-in-Japan-Hong-Kong-Korea-Singapore-Eight-Other-Countries-This-Week/) | [黑色款](https://sketchfab.com/3d-models/bab342f03e304afc8563e52540c99174)需登录，前框待核。[另一个标为 WiFi 的模型](https://www.turbosquid.com/3d-models/3d-apple-ipad-2-wifi-model/630263)详情注明 3G，已排除。 |

## 已确认拥有的配件

| 清单序号 | 配件 | 已核与待核信息 | 核对依据 | 三维模型 |
| --- | --- | --- | --- | --- |
| 1 | ESP-Mosaico 磁吸电池底座 | 电池容量约 1000 mAh，使用磁吸触点与主机连接。 | [乐鑫常见问题](https://mosaico.ai/zh-hans/faq) | [底座模型档案](../../public/models/espressif-esp-mosaico/accessories/esp-mosaico-power-base/model.json) |
| 2 | 阅星瞳 X3 · 一体式充电底座 | 采用嘉立创 9000HE 光敏树脂，SLA 立体光固化成型。 | [个人设计](../../public/models/xteink-x3/accessories/x3-dock/model.json)、[嘉立创材料说明](https://www.jlc-3dp.cn/materialDetail/eb15acd2d5ff494dbdb993433a215d7e.html) | [P22 底座模型](../../public/models/xteink-x3/accessories/x3-dock/model.json) |
| 3 | 阅星瞳 X3 · Type-C 磁吸充电转接头 | 本人确认原厂。 | [阅星瞳产品页](https://www.xteink.com/products/magnetic-charging-adapter-for-x3)、[实测尺寸](../../public/models/xteink-x3/accessories/x3-type-c-adapter/measurements.json) | [实物测绘模型](../../public/models/xteink-x3/accessories/x3-type-c-adapter/model.json) |
| 4 | Pocket 3 续航手柄 | Pocket 3 Battery Handle 带 950 mAh 电池和底部 1/4 英寸螺孔。本人确认原厂另购。 | [官方资料](https://store.dji.com/product/osmo-pocket-3-battery-handle)、[厂商 FAQ](https://www.dji.com/osmo-pocket-3/faq) | [带续航手柄的 Pocket 3](https://www.turbosquid.com/FullPreview/2629654)为付费组合，尚未核对手柄单件的接口和安装面。 |
| 5 | Pocket 3 收纳包 | Pocket 3 Carrying Bag 用于收纳相机和随行配件。本人确认原厂另购。 | [官方资料](https://store.dji.com/product/osmo-pocket-3-carrying-bag) | 未找到可核对包体、分隔和拉链的精细模型。 |
| 6 | Pocket 3 三脚架 | 官方 Osmo Mini Tripod 使用 1/4 英寸螺纹。本人确认原厂迷你三脚架，标准版包装清单不含此件，实际取得方式未确认。 | [官方资料](https://store.dji.com/product/osmo-mini-tripod)、[包装清单](https://us.store.dji.com/products/osmo-pocket-3) | [含 Osmo Mini Tripod 的套装](https://www.turbosquid.com/FullPreview/2147167)由作者标为中等精度。 |
| 7 | 树莓派 5 · Active Cooler 主动散热器 | 双卡销固定，铝制散热片和温控离心风扇。 | [官方产品页](https://www.raspberrypi.com/products/active-cooler/) | [模型档案](../../public/models/raspberry-pi-5/accessories/raspberry-pi-5-active-cooler/product.json)。个人工程，带线束、导热垫与卡销。 |
| 8 | 树莓派 5 · M.2 HAT+ | 通过 PCIe 2.0 连接 M.2 设备，单独登记扩展板。 | [官方规格](https://www.raspberrypi.com/products/m2-hat-plus/)、[发布公告](https://www.raspberrypi.com/news/m-2-hat-on-sale-now-for-12/) | [模型档案](../../public/models/raspberry-pi-5/accessories/raspberry-pi-5-m2-hat-plus/product.json)。[官方 STEP](https://pip.raspberrypi.com/categories/1000-raspberry-pi-m-2-m-key-hat)，个人工程补绘双面丝印。 |
| 9 | Apple Watch Ultra 2 · 钛金属米兰尼斯表带 | 原色，M 码，另购。 | [Apple 发布资料](https://www.apple.com/newsroom/2024/09/apple-watch-ultra-2-now-available-in-black-titanium/) | 随主机展示，无独立模型。 |
| 10 | iPhone 13 Pro MagSafe 硅胶保护壳 | Apple 原装，含深邃蓝色、苜蓿草色、金盏花色，分别匹配 Abyss Blue、Clover、Marigold。 | [Apple 目录](https://www.apple.com/education/pricelists/pdfs/Apple_US_Education_Institution_Price_List-02-21-2022.pdf#page=33)、[中文配色对照](https://www.cnbeta.com.tw/articles/tech/1180599.htm) | [模型档案](../../public/models/iphone-13-pro/accessories/iphone-13-pro-silicone-cases/) · 三色并列，保留内衬和按键。 |
| 11 | Apple MagSafe 磁吸充电宝 | Apple 回收指南将 MagSafe Battery Pack 列为 A2384。本人确认白色原装款，实机铭文未核。 | [官方资料](https://www.apple.com/recycling/recycler-guides/pdf/products/accessories/MagSafe_Battery_Pack_Recycler_Guide_English.pdf) | [模型档案](../../public/models/iphone-13-pro/accessories/iphone-13-pro-apple-magsafe-battery/) · 含下陷的磁吸环、短条和 Lightning 接口。 |
| 12 | 树莓派 4B · Sense HAT V2 | 本人确认 V2，含颜色与亮度传感器、8 × 8 RGB 点阵和五向摇杆。 | [官方文档](https://www.raspberrypi.com/documentation/accessories/sense-hat.html) | [模型档案](../../public/models/raspberry-pi-4-model-b/accessories/raspberry-pi-4-sense-hat/product.json)。个人 V2 工程。 |
| 13 | iPhone X 硅胶保护壳 | Apple 原装，午夜蓝色和红色。红色的具体色号未核。 | [Apple 同期目录](https://www.apple.com/education/purchase/contracts/states/pdf/20171229_Mississippi_ITS_Apple_Express_Product_List_EPL_3774.pdf#page=8) | 未收录。 |
| 14 | iPhone X 皮革保护壳 | Apple 原装，按本人描述匹配 Saddle Brown（鞍褐色）。 | [Apple 2017 年目录](https://images.apple.com/education/pricelists/pdfs/US-EDUCATION-INSTITUTION-Price-List-12-14-2017.pdf#page=16)、[中文配色对照](https://detail.zol.com.cn/mobile-demeo/apple/s6643/) | 未收录。 |
| 15 | iPhone 7 Plus 硅胶保护壳 | Apple 原装，深绿色按 Dark Olive（深橄榄色）登记。 | [Apple 2017 年目录](https://images.apple.com/education/pricelists/pdfs/US-EDUCATION-INSTITUTION-Price-List-12-14-2017.pdf#page=16)、[中文配色对照](https://detail.zol.com.cn/mobile-demeo/index1183837.shtml) | 未收录。 |
| 16 | iPad Pro 9.7 英寸 Smart Cover | 聚氨酯折叠前盖，深蓝色按 Midnight Blue（午夜蓝色）登记。 | [Apple 2016 年目录](https://www.apple.com/education/pricelists/pdfs/US_EDUCATION_INSTITUTION_Price_List_10-27-2016.pdf#page=11)、[Apple 材质说明](https://www.apple.com/au/newsroom/2016/03/21Apple-Introduces-9-7-inch-iPad-Pro/) | 未收录。 |
| 17 | iPad 2 Smart Cover | 按本人所述深蓝色和同期目录匹配 Navy（海军蓝色）皮革 Smart Cover。 | [Apple 2011 年目录](https://www.apple.com/education/nys/pdf/education_pricelist_20111207.pdf#page=8)、[国行配色资料](https://pad.zol.com.cn/228/2284238.html) | 未收录。 |

## ESP-Mosaico

本地 Blender 工作区的 `ESP-Mosaico/成品版/` 下有 `ESP-Mosaico-成品.blend` 和 `ESP-Mosaico-磁吸组合.glb`。工程有并排、磁吸、背面和分解四个场景。Blender 实测主机外廓约 44.90 × 44.90 × 11.10 mm，磁吸组合总高约 22.24 mm。

[乐鑫主机外壳](https://mosaico.ai/zh-hans/hardware/bzWKymkXPu95)与[底座外壳](https://makerworld.com/zh/models/3716860-esp-mosaico-battery-base-module#profileId-4272691)用于本地组合工程。展厅版按尺寸单独绘制外壳，主机和底座各提供独立的 Blender 工程与 GLB。两件外观已于 2026-12-12 确认。将 GLB 导回 Blender 核对，顶点位置最大偏差小于 0.00001 mm。内部布局、线束与丝印含示意细节，未按实物逐件测绘。

## 树莓派

4B 原工程参考 2019 年的 4 GB 主板，部分接口和芯片封装来自[社区 STEP](https://github.com/virtualritz/monster-step-viewer/blob/cd046b792cf76fad5aca712c9ba2773948b05056/step-files/Raspberry%20Pi%204%20Model%20B.STEP)。展厅副本参照官方 8 GB 样板调整内存丝印与供电区域。D9ZCL 为参考板标识，元件位置按照片估算，未据此登记实机芯片批次。

2026-12-13 核验两块主板和三件配件。五件 GLB 回读后与各自 Blender 工程三角面数一致，双向最近顶点最大偏差小于 0.00002 mm。此项核验仅覆盖导出精度，整机与实物的 1:1 还原程度待验收。

## 2026 年 12 月 15 日外观验收

本轮收录 Kindle Paperwhite 第 12 代签名版、零刻 EQ13、DJI Mic 3 发射器、Osmo Nano、绿色 HomePod mini 2，以及 iPhone 13 Pro 的三色硅胶保护壳和 MagSafe 外接电池。HomePod mini 2 按通过外观验收的原稿制作精简版。精简版使用普通 GLB，保留整根电源线。

七项 GLB 均已回读。与对应 Blender 工程相比，各轴边界差小于 0.00001 mm。这项检查只验证导出结果，实物细节以外观验收记录为准。

## 1:1 模型验收结果

2026-12-12 完成 ESP-Mosaico 主机与磁吸电池底座的外观验收。整机 1:1 精度尚未核实。HomePod mini 2 的[中国大陆产品页](https://www.apple.com.cn/homepod-mini/)、[美国产品页](https://www.apple.com/homepod-mini/)和[开发者 Quick Look 示例库](https://developer.apple.com/augmented-reality/quick-look/)均未发现该款公开的 USDZ 或 GLB。第三方绿色款标注宽 97.8 mm，苹果技术规格列为 97.9 mm。

2026-12-03 送验的 iPhone 5s、iPhone X 和 WH-1000XM5 候选均已淘汰。2026-12-13 收录的银色 iPhone X 来自另一份工程。机身尺寸按苹果规格保留一位小数时相符，后摄凸起差异见[产品表](#产品)。

两台 iPhone 均按网格实际顶点计算外边界，只统一缩放一次来对齐官方高度。宽度包含模型突出部件，表中差值是模型外边界与官方标称宽的比较。未用分轴拉伸凑数。

先看作者提供的多角度预览，与厂商图对照型号、具体配色、部件完整性、轮廓、接口、按键和表面细节。图片已显示差异的模型直接淘汰。外观初筛通过后，还需有支持真实尺度和几何细节的依据。标称尺寸、开合姿态与测量部位应一一对应。

## 17 项既有档案按新标准复核

既有档案均未进入本轮 1:1 验收。表中分别说明已经观察到的差异和尚未证实的部分。历史上由本人确认的拥有信息和验收日期仍可在原始档案查询。

| 藏品 | 本轮依据 |
| --- | --- |
| iPhone 17 | 厂商 AR 原件为薰衣草紫，黑色由档案调整。仅机身高度经校准，实体黑色的材质和整机尺寸缺少完整对应。 [另一款黑色模型](https://sketchfab.com/3d-models/apple-iphone-17-black-8d6e74f5a17046cabb348b2665bed33f)未注明国行机身细节。 |
| iPhone 13 Pro | 保留了源模型的天线窗口与 SIM 细节。国行机身的天线窗口、卡托和外壳三围尚未逐项对应。 |
| MacBook Air 15 英寸 · M5 | 银色 15 英寸外形来自 Apple 展示模型，当前姿态开盖。已核宽度 340.41 mm，闭合厚度、深度和本机中英文键帽尚未同时核实。 |
| Studio Display 2026 | 已入库版的主体与支架达到标称 623 × 478 × 168 mm，但省略了电源线。厂商带线原件的整组外边界包含线缆，无法用它证明整机细节均吻合。 |
| iPad Pro 12.9 英寸 · M2 | 来源是 Wi-Fi 版，档案补建了 SIM 卡托，美版蜂窝机身的毫米波窗口仍缺失。 |
| Apple Pencil 第二代 | Apple 原始第二代笔身及笔尖保留。全长实测 166.319 mm，最大外径 8.871 mm，官方分别列 166 mm、8.9 mm。在官方标示精度下接近，现有数据不足以判定逐处还原。 |
| Apple Watch Ultra 2 | 由黑色官方组合改为原色，表带是静态姿态。缺少当前原色钛金属米兰尼斯 M 码及连接件逐项对应的证据。 |
| Apple Watch Series 6 | 档案只有适配后的 GPS 表壳，缺少登记的 Nike 洞洞运动表带。 [相近的 44 毫米款](https://www.artstation.com/marketplace/p/xKLx2/apple-watch-series-6-44mm-space-gray-aluminum-case-with-black-sport-band)配黑色运动表带，未匹配煤灰色 Nike 表带。 |
| AirPods Pro 2 · Lightning | 使用对应 Lightning 年款的官方资源。开盖及双耳悬浮，尚未核齐闭合充电盒和两只耳机各自的尺寸与细节。 |
| AirPods Pro 初代 | 使用 2019 官方资源，双耳悬浮、充电盒开启。与个人版本相符的闭盒尺寸及单耳几何尚未逐项核齐。 |
| Siri Remote 第三代 | 银色铝壳为 35.00 × 136.00 × 9.25 mm。含按钮在内的网格边界为 35.68 × 136.03 × 10.02 mm，外部突出部件与官方尺寸的测量口径尚未核齐。 |
| AirTag 第一代 | 官方第一代 AR 原件的两个正交直径为 31.842、31.777 mm，厚 7.911 mm。Apple 列直径 31.9 mm、厚 8.0 mm。 |
| 阅星瞳 X3 | 实物外观版的整体边界为 98.045 × 64.420 × 5.331 mm，厂商列 97.6 × 63.7 × 5.1 mm。按钮等突出部分仍缺可对照的尺寸。 |
| M5Stack StickS3 | 壳体、盖板和按键有官方 CAD。接口、标签、指示灯等部分为按照片补建，完整外观未获等比例实物验证。 |
| DJI Osmo Pocket 3 | 实测高度 139.698 mm，对应厂商的 139.7 mm。横屏及云台姿态影响宽、深，对应姿态下另外两轴和整机细节尚未核齐。 |
| AirPods Pro 3 | 官方 AR 包含左右耳和开盖充电盒。开盖与双耳悬浮的整组尺寸不能验证闭盒三围，本轮也未确认每只耳机和耳塞的全部尺寸。 |
| Mac Studio · M5 Max | 按 USD 文件的真实单位和机身轴测得 196.424 × 196.469 × 94.939 mm。官网列 197 × 197 × 95 mm。厂商 AR 的尺寸证据不足以认证完全一致。 [另有同配置的付费拆解模型](https://www.turbosquid.com/3d-models/3d-apple-mac-studio-m5-max-desktop-computer-cutaway-2674906)，作者注明部分内部接口和主板细节为重建。 |
