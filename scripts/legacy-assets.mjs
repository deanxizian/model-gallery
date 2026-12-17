// Published URLs and original bytes retained for existing links and cached catalogs.
export const legacyAssets = {
  'models/x3-dock/poster.png': {
    source: 'models/xteink-x3/accessories/x3-dock/poster.png',
    sha256: '78a1455ba2a0245ec7cf7f3271b18568e94f7ef915ad7157885ef736555af0d3',
  },
  'models/x3-dock/model.json': {
    source: 'legacy/x3-dock/model.json',
    sha256: 'd460d935c5854647473956cd53d2f44d69f59b5ef24510ba8ef970dd95314ecf',
  },
  'generated/thumbnail-d639c20eb9f7f39a.webp': {
    source: 'legacy/x3-dock/thumbnail-d639c20eb9f7f39a.webp',
    sha256: 'd639c20eb9f7f39aea18c8cb5903df24e4dd3efe1c7d8eaf91f6c13e10cb60ec',
  },
  'generated/thumbnail-a14d754df24b6383.webp': {
    source: 'legacy/xteink-x3/thumbnail-a14d754df24b6383.webp',
    sha256: 'a14d754df24b6383907604ee773b33ab568fec7ca25c9f97cc635f37d22694ad',
  },
};

// Published path, flat object name, SHA-256, optional earlier URL for the same bytes.
// Keep these rows independent of public/ so Vercel can read them before the build.
// prettier-ignore
const models = [
  ['generated/x3-dock-b2af89e6c5ad.glb', 'X3 充电底座 - P22 原始预览.glb', '6a7ecd56b528a21acc7b006a91e56c046bd38f708fb7a06a0309812fd479ada5'],
  ['generated/x3-dock-d8dbbf44a9a1.glb', 'X3 充电底座.glb', 'd8dbbf44a9a1c8885a34ea03ad3c7bb8f2c0843b63a63cf6eec2f4182d5d5035'],
  ['legacy/x3-dock/x3-dock-245f031decb0.glb', 'X3 充电底座 - 旧版 1.glb', 'cf6a08535c42efae694652f80f766215f8ee196758352e8a5da4e4edc3f06426', 'generated/x3-dock-245f031decb0.glb'],
  ['legacy/x3-dock/x3-dock-2602e09afb58.glb', 'X3 充电底座 - 旧版 2.glb', 'a2c03eca0c0470c51116944107edd6e994b93f9d1eae35515a6132931e743ef3', 'generated/x3-dock-2602e09afb58.glb'],
  ['models/airpods-pro-1/AirPods_Pro_1.blend', 'AirPods Pro 初代.blend', '0eca9f8f433ee25c3f581dad2bcacda3e591306ffec6bac05c8b5c3a0dc53ed6'],
  ['models/airpods-pro-1/model.glb', 'AirPods Pro 初代.glb', 'bfb372e233a9001ed89f5c3aa18cf4827b0e6e3fab20a596a3b69ad546626460'],
  ['models/airpods-pro-2-lightning/AirPods_Pro_2_Lightning_2022.blend', 'AirPods Pro 2 · Lightning.blend', '650a27523a0ce48841e5a6a6f268cc0813b4a8feed36b82ad84d08ded57e1751'],
  ['models/airpods-pro-2-lightning/model.glb', 'AirPods Pro 2 · Lightning.glb', 'e27c3128827cc01f8e00c9a6b66f98db642bef0e955f6fafd9a88ec0b81913bd'],
  ['models/airpods-pro-3/AirPods_Pro_3.blend', 'AirPods Pro 3.blend', '2b6204636e381eb17feac3a1fedfc867f9b5ac861dc20ae017b8bf2aa96337fb'],
  ['models/airpods-pro-3/model.glb', 'AirPods Pro 3.glb', 'cc02ee744e5d7101af0c1fc665ffdb0251569e68a150caf599add63f19a22701'],
  ['models/airtag-1/AirTag_1st_Generation.blend', 'AirTag 第一代.blend', '38c97603777a239c690e5145d371b06b327506e4a387879df899f8a3b176c7d8'],
  ['models/airtag-1/model.glb', 'AirTag 第一代.glb', 'ec5afe0e67dae336cb87b7330eac16e6d34700a766332a530cf1acd51b9e3922'],
  ['models/apple-watch-series-6/Apple_Watch_Series_6_44_GPS_Space_Gray_Case_Only.blend', 'Apple Watch Series 6.blend', 'fd9bdc4f5c865ebd16650189d0676068e6089acff5004b6357667008017f4c77'],
  ['models/apple-watch-series-6/Apple_Watch_Series_6_44_GPS_Space_Gray_Sport_Loop.blend', 'Apple Watch Series 6 - GPS Sport Loop.blend', '4a4cd6edc7a137c71910e7c01b5113733c95e212653f38666d5ee6e4ce7a8f33'],
  ['models/apple-watch-series-6/Apple_Watch_Series_6_44_Space_Gray_Case_Only.blend', 'Apple Watch Series 6 - 单表壳.blend', '367bf9af06aad5ff4503a17a9536affda7afc56c4ffa8a761c95538550bb5dbf'],
  ['models/apple-watch-series-6/Apple_Watch_Series_6_44_Space_Gray_Case_Only.glb', 'Apple Watch Series 6 - 单表壳.glb', 'ee4f3c1299612e6130ca65ad3bf740c924658a784c8301d788bf5f00674e48e8'],
  ['models/apple-watch-series-6/Apple_Watch_Series_6_44_Space_Gray_Sport_Loop.blend', 'Apple Watch Series 6 - Sport Loop.blend', 'df502087172450edf16a903a173ef9225057735f948041fb7bb8a1b9f3ac695b'],
  ['models/apple-watch-series-6/model-gps-case-only.glb', 'Apple Watch Series 6.glb', '348fe8bc0e7285fd3a771caa60ec17b4098b8d09a18a016d4ecfa864a757fe41'],
  ['models/apple-watch-series-6/model-gps.glb', 'Apple Watch Series 6 - GPS Sport Loop.glb', 'b68c546d2585a9723e0a12f647a340c389f28396fad82f531f3324fa52f0d122'],
  ['models/apple-watch-series-6/model.glb', 'Apple Watch Series 6 - Sport Loop.glb', '0eed74b21f710208988b32bdf9f08c0c448c44f08713a04bac41e7d62cb992cd'],
  ['models/apple-watch-ultra-2/Apple_Watch_Ultra_2_Natural_Milanese.blend', 'Apple Watch Ultra 2.blend', '492d3c172a5c587c20a40d16d4ecc04b8d3942eb84f07876c40ef82cf7f978fc'],
  ['models/apple-watch-ultra-2/model.glb', 'Apple Watch Ultra 2.glb', '74ef10d06c96f4113df3a8beff7327118ab8aaa81e7045151f9bec9a17f0c327'],
  ['models/beelink-eq13-n100/Beelink_EQ13.blend', '零刻 EQ13.blend', 'a31009f108da62480cb15e2b8524be6ec4296d81f55bcbf047655353bf3145c8'],
  ['models/beelink-eq13-n100/model.glb', '零刻 EQ13.glb', 'e2d2c283ff467aa632b03ed0da21ef10857c25db42d25978337077a1a2f27d60'],
  ['models/dji-mic-3/DJI_Mic_3_TX.blend', 'DJI Mic 3 发射器.blend', 'dd4a5181ba5279188b98a846ae25b6ae166509a2da93fbb80ec0438e6860ec10'],
  ['models/dji-mic-3/model.glb', 'DJI Mic 3 发射器.glb', '7605d9892b821b9ffe1e25eeff9608abad5d369cd78d87a30bbb7bf4e387d517'],
  ['models/dji-osmo-nano/DJI_Osmo_Nano.blend', 'DJI Osmo Nano.blend', '5fe97f9ca1d259b839e6077a805080e0bf16c0d02551eb88526154156b7a70a8'],
  ['models/dji-osmo-nano/model.glb', 'DJI Osmo Nano.glb', '910fca9b108c3a729d9df15fa6df1abba60d489ae165c54136a4936512ae0353'],
  ['models/dji-osmo-pocket-3/Osmo_Pocket_3.blend', 'DJI Osmo Pocket 3.blend', '81791323b947354db28baae36426734a18483975345a2616f6bfb05b6e9171be'],
  ['models/dji-osmo-pocket-3/model.glb', 'DJI Osmo Pocket 3.glb', 'b2b9808b1e770657c9da126700874dc22c20d800dd95acd8f3b04d74a894d4be'],
  ['models/espressif-esp-mosaico/ESP_Mosaico.blend', '乐鑫 ESP-Mosaico.blend', '89b94238d4a6f5d1fd0ea0e8797aec2f87a5b54c2da0fca07902335ebcd48aed'],
  ['models/espressif-esp-mosaico/accessories/esp-mosaico-power-base/ESP_Mosaico_Power_Base.blend', '磁吸电池底座.blend', '4120b9c3ac14b2d47b7b81e2b9f88e8b42f4f43ecabd199b1c4b2383fe2f21cd'],
  ['models/espressif-esp-mosaico/accessories/esp-mosaico-power-base/model.glb', '磁吸电池底座.glb', '521bd969ca6d1bc9e89f0c615c23a9ecfdc2864143f09df391ad0e3e4e3dad2e'],
  ['models/espressif-esp-mosaico/model.glb', '乐鑫 ESP-Mosaico.glb', '38fe6fad2b9e25510e3418332b9bc5f89cea5b96edda919399c49839716daa73'],
  ['models/homepod-mini-2/HomePod_mini_2.blend', 'HomePod mini 2.blend', '5ffbdc6beffc1660b5627320d9e8255c60ddca110375c44ffa7e7a78f98f4d66'],
  ['models/homepod-mini-2/model.glb', 'HomePod mini 2.glb', '87b631dabfe2adac5fcf68cf1f9cad09b16744079a71ab0a75b1e5c9e5995bb0'],
  ['models/ipad-pro-m2-12-9/accessories/apple-pencil-2/Apple_Pencil_2nd_Generation.blend', 'Apple Pencil 第二代.blend', '90f338c11f0d0d925e46acbe52e427dcb4bb7a99bd1dbe9e165b78fe4580b9ef'],
  ['models/ipad-pro-m2-12-9/accessories/apple-pencil-2/model.glb', 'Apple Pencil 第二代.glb', '84bc8ab23b315554c5a4f8b08dd7ff8b3ef31314cdad52ba664006bda922a068'],
  ['models/ipad-pro-m2-12-9/iPad_Pro_M2_12_9_Cellular_Space_Gray.blend', 'iPad Pro 12.9 英寸 · M2.blend', '5373c68a646b012d24a1a025a30b508f2b2080b104d9dcff06383c14c71421fc'],
  ['models/ipad-pro-m2-12-9/model.glb', 'iPad Pro 12.9 英寸 · M2.glb', '3776e2e47d78c7e3c729a1a17e880c7cb9508a067fec73979487ecdfb1c3aaf7'],
  ['models/iphone-13-pro/accessories/iphone-13-pro-apple-magsafe-battery/MagSafe_Battery_Pack.blend', 'MagSafe 外接电池.blend', 'ec3796f05c1be689725ffd0811aadfe4475a22ad243556b9fc1059d53072e4ab'],
  ['models/iphone-13-pro/accessories/iphone-13-pro-apple-magsafe-battery/model.glb', 'MagSafe 外接电池.glb', '001e6dc30356c429fd8a25e1668eb2c0c0dc94d384d54a6243da2c7a2d30d672'],
  ['models/iphone-13-pro/accessories/iphone-13-pro-silicone-cases/iPhone_13_Pro_Silicone_Cases.blend', 'MagSafe 硅胶保护壳.blend', 'de92ba025bdd1022369af53fc50665a6ef6d20e3140d22c2c3fc6e633ab2572d'],
  ['models/iphone-13-pro/accessories/iphone-13-pro-silicone-cases/model.glb', 'MagSafe 硅胶保护壳.glb', '5e95e4fddeeb2e51764fb8e855e3d8427aa638612e370d576fd352a576deb32b'],
  ['models/iphone-13-pro/iPhone_13_Pro_Sierra_Blue.blend', 'iPhone 13 Pro.blend', '7c0627e8a7992d2bf2a0f560881fe71d47485f9b1e518a19418a478e82887439'],
  ['models/iphone-13-pro/model.glb', 'iPhone 13 Pro.glb', '2a24da64e442745bd3d82a4afa96beedbb4c86362eef45dbae5008d5b603527a'],
  ['models/iphone-17/iPhone_17_Black.blend', 'iPhone 17.blend', 'fed447efdcdde21abaee8f44dcc9dd91baf6ad9499d0373c6f54e621d18f7ae6'],
  ['models/iphone-17/model.glb', 'iPhone 17.glb', '3625e0cd62475e4c89744c99c8e39f7b6a581ad7790a2e6d6fad884233202d91'],
  ['models/iphone-x-silver/iPhone_X_Silver.blend', 'iPhone X.blend', 'a6b3a20f0d5422d7664e4e38dd5740c7d68d930df59798ec927af3ce86219b36'],
  ['models/iphone-x-silver/model.glb', 'iPhone X.glb', 'caba61d5d12115b78bad2397d42dd6198a3834cb0620f62c0686cf25f36792cb'],
  ['models/kindle-paperwhite-12-signature/Kindle_Paperwhite_12_Signature.blend', 'Kindle Paperwhite 第 12 代签名版.blend', 'b1acf734f84df1d2a6fcc6538d0a743a78fd078dc78c02a6c64e90c6e2b66993'],
  ['models/kindle-paperwhite-12-signature/model.glb', 'Kindle Paperwhite 第 12 代签名版.glb', '8896fc34ad3eb254c92879c33163deb47f1855c799ddde45229f73298636a256'],
  ['models/m5stack-sticks3/M5Stack_StickS3_Complete.blend', 'M5Stack StickS3.blend', '26ab641affbfa76b49d57e81278ec92cd6e08af528a11b105f1d2da0b78bbe04'],
  ['models/m5stack-sticks3/model.glb', 'M5Stack StickS3.glb', '147c2f170c73b31bd67f6322a6e6adc1cb0f7a3c8f4521a4bf79bc5ad8a40cd2'],
  ['models/mac-studio-m5-max/Mac_Studio_M5_Max.blend', 'Mac Studio · M5 Max.blend', 'cc9a471fb365ce02f4e59e81e3cf4ec3deaf2d5d86be51484f15f2e6d0589351'],
  ['models/mac-studio-m5-max/model.glb', 'Mac Studio · M5 Max.glb', '6cb76cc675cb7b474579ca8760fc45d616df51fd69b3e27526c178ed3adc8e62'],
  ['models/macbook-air-15-m5/MacBook_Air_15_M5_Silver.blend', 'MacBook Air 15 英寸 · M5.blend', 'de02c261130ee0b8c6eb19d6562716140c06d4c1b9a0e0db89364eba83feaf9c'],
  ['models/macbook-air-15-m5/model.glb', 'MacBook Air 15 英寸 · M5.glb', '3cf23df43a4449a225a8fc7065383e6e347f1bcbdb56c0ca2fc8699472c59b3d'],
  ['models/raspberry-pi-4-model-b/Raspberry-Pi-4B-8GB.blend', '树莓派 4B.blend', '245012c45dd8a5f28b431afc28c4c5e0a5a7f3bfecce9eae611f39595e325c6a'],
  ['models/raspberry-pi-4-model-b/accessories/raspberry-pi-4-sense-hat/Sense-HAT-V2.blend', 'Sense HAT V2.blend', 'f984a7a78f787e1406999036d3cdf9281a4d9917ec6da9023cc5e576b6caff88'],
  ['models/raspberry-pi-4-model-b/accessories/raspberry-pi-4-sense-hat/model.glb', 'Sense HAT V2.glb', 'e59e20ae54aef84b868208bb79d428b21da350722f55f06526cffd425da5220b'],
  ['models/raspberry-pi-4-model-b/model.glb', '树莓派 4B.glb', '1e74359ed20667f189581fc3c04d3fe0d76da3a115f6658c0a43e985091aa2ca'],
  ['models/raspberry-pi-5/Raspberry-Pi-5-web.glb', '树莓派 5.glb', '0b09ed1750169ed6f3097a54a5a8481ffd3f8a7c6c63f94076b4424163ff94e9'],
  ['models/raspberry-pi-5/Raspberry-Pi-5.blend', '树莓派 5.blend', '414d46315e154c3c1316adff9987161bffd5a203f73f5a102cb42fa2e58a8aa1'],
  ['models/raspberry-pi-5/accessories/raspberry-pi-5-active-cooler/Active-Cooler.blend', 'Active Cooler 主动散热器.blend', 'aee7120e6174b3c0cf1f774657aef82004758afecf10e4cf084173765fb685ee'],
  ['models/raspberry-pi-5/accessories/raspberry-pi-5-active-cooler/model.glb', 'Active Cooler 主动散热器.glb', '7d3523b392e01309f2d0aae303e8b9c45d0cb299a9490a10630a5acb3382b162'],
  ['models/raspberry-pi-5/accessories/raspberry-pi-5-m2-hat-plus/M2-HAT-Plus.blend', 'M.2 HAT+.blend', 'b285bb6b6e90e737146aa9b8ccaeb9fa2bed6cc668cac394e50469353375f2c6'],
  ['models/raspberry-pi-5/accessories/raspberry-pi-5-m2-hat-plus/model.glb', 'M.2 HAT+.glb', 'c66d55b6d18fa28c82cf3009d00c4c936aafcda349ac8f0ec742460a4a9c7344'],
  ['models/raspberry-pi-5/model.glb', '树莓派 5 - 原始预览.glb', '24f30a2b82d76745cc9834eb34accd07c1084b4b0fc3178b4378519b8cf71b0a'],
  ['models/siri-remote-3/Siri_Remote_3.blend', 'Siri Remote 第三代.blend', 'a52fb3071ef3f25cfd040867ec15a975b30c0292a3b567b3c4aec5c0cc06f902'],
  ['models/siri-remote-3/model.glb', 'Siri Remote 第三代.glb', 'fb61bf7865ceebdc1a99ae60865e726a198f0304bf38d1b9d05f440a842bae9f'],
  ['models/studio-display-2026/Studio_Display_2026_Standard.blend', 'Studio Display 2026.blend', 'c9ee62b061976d043c209e09ee9e849e61f2100ad657a5d268eccbf744682fa2'],
  ['models/studio-display-2026/model.glb', 'Studio Display 2026.glb', '124c9841bf7a329e4f17a514d60e2b4a3e79fa090dcee81b08c631d3880e0388'],
  ['models/xteink-x3/XTEINK_X3_White.blend', '阅星瞳 X3 - 旧版.blend', 'b9980fbff2a38edd24c49d6b686f8099f59b910455c3c2eca8e118205da98934'],
  ['models/xteink-x3/XTEINK_X3_White_Owned.blend', '阅星瞳 X3.blend', 'b5108a9b4251a0304937ba22f7153a9ea4d4828a4f60f4a32bb956d0b7dbcf3c'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_Dock_P21.step', 'X3 充电底座 - P21.step', 'd62da7553253d019654fb9e03dd507098cdf5239c0a57f22c0b19ec9a1f7042c'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_Dock_P21.stl', 'X3 充电底座 - P21.stl', '1f90b29143cf17669e78c8f62df0c5686440cbbd07f1c201427e7d82405ff37b'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_Dock_P21_Clean_v3.blend', 'X3 充电底座 - P21 Clean v3.blend', 'd3b8f6a09b9fd6a9426d4f204b5162dfea0b07eea7ec31112805b76734f92d32'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_Dock_P21_Clean_v3.stl', 'X3 充电底座 - P21 Clean v3.stl', 'bf0dfe15754fe80e45630dbe91c789e6e407e6d48a1aba854ace89e6faab2720'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_Dock_P22.blend', 'X3 充电底座.blend', '94bf64c781c3bdf714635f204563d446a8b3dfa781e064ba3cd1439231a82690'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_Dock_P22.step', 'X3 充电底座.step', '96f748eeb8408fe94369f2f06e776311c4beadb2ed9bc4c694b3074283ddb993'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_Dock_P22.stl', 'X3 充电底座.stl', '9f3ae10a629146004d55a4a9cfeb6a5c1d4d1c60b95f94261c5e57d2d0406997'],
  ['models/xteink-x3/accessories/x3-dock/X3_One_Piece_P22_Owned.blend', 'X3 充电底座 - P22 完整装配.blend', '0987f87ec4ff9608d880625c69724eab76f40e95fa3135fc88cd88fe5ea50fcb'],
  ['models/xteink-x3/accessories/x3-dock/model.step', 'X3 充电底座 - 旧版 1.step', '57d684915ffb72dca514ee9749ddbf515019f6b51239030761d2b0b3e73fbe35', 'models/x3-dock/model.step'],
  ['models/xteink-x3/accessories/x3-dock/model.stl', 'X3 充电底座 - 旧版 1.stl', 'a363cd66a30173e6872114d01242f106bdc1122798f1487f2d6761271180cbde', 'models/x3-dock/model.stl'],
  ['models/xteink-x3/accessories/x3-type-c-adapter/X3_Type_C_Adapter.blend', 'Type-C 充电转接头 - 旧版.blend', 'accc4c087a576917f77ab7e6fce973464660aef0c5b58b08619fed93b37199f2'],
  ['models/xteink-x3/accessories/x3-type-c-adapter/X3_Type_C_Adapter.step', 'Type-C 充电转接头.step', '35e8a5f61648e5474f38603d73498d626f9d7c80c73b1cde381bd38b4cce3f33'],
  ['models/xteink-x3/accessories/x3-type-c-adapter/X3_Type_C_Adapter_Free_Pins.blend', 'Type-C 充电转接头.blend', '5f68c236dbd1290aa03c9e7012d2549f0b0610baf1b9e2af029fddce40735314'],
  ['models/xteink-x3/accessories/x3-type-c-adapter/model-free-pins.glb', 'Type-C 充电转接头.glb', 'c6c526a19b09bac95edcea0fadd51f5617e53dc605a78986f396bb0527996097'],
  ['models/xteink-x3/accessories/x3-type-c-adapter/model.glb', 'Type-C 充电转接头 - 旧版.glb', '923d0ff91e0c95d21835e777edfa6b09f6af336b08eb5548251a627d4781bf32'],
  ['models/xteink-x3/model-owned.glb', '阅星瞳 X3.glb', '8b204a950b9da7f8f37e10a5fcad52fb07f8de506a4730df5141734769c2823c'],
  ['models/xteink-x3/model.glb', '阅星瞳 X3 - 旧版.glb', '976d200bbf378f3586be33974711a2daa021936962a063a3035124cb864ec923'],
];

export const originalPaths = new Map();
export const modelUrl = (key, sha256) =>
  'https://model.deanxi.xyz/' +
  encodeURIComponent(key) +
  '?v=' +
  sha256.slice(0, 12);

for (const [path, key, sha256, earlier] of models) {
  if (
    !key.endsWith(path.slice(path.lastIndexOf('.')).toLowerCase()) ||
    /[/\\\p{Cc}]/u.test(key) ||
    !/^[a-f0-9]{64}$/.test(sha256)
  )
    throw new Error('无效的模型文件名或摘要 ' + path);
  const source = path.startsWith('generated/')
    ? path
    : path.slice(0, path.lastIndexOf('/') + 1) + key;
  if (originalPaths.has(source)) throw new Error('模型文件重复 ' + source);
  originalPaths.set(source, path);
  const asset = { source, key, sha256, url: modelUrl(key, sha256) };
  for (const name of earlier ? [path, earlier] : [path]) {
    if (
      legacyAssets[name] ||
      !/^(models|generated|legacy)\/[\w./-]+$/.test(name) ||
      name.split('/').includes('..')
    )
      throw new Error('旧模型路径重复或无效 ' + name);
    legacyAssets[name] = asset;
  }
}
