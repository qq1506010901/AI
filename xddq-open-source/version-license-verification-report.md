# 寻道大千相关 GitHub 项目版本与许可证核验汇总报告

## 1. 核验概况

本报告覆盖已下载至 `/workspace/xddq-open-source` 的 12 个寻道大千相关 GitHub 项目，包括 2 个游戏仿写与战斗模拟项目、7 个自动化与协议工具，以及 3 个计算器与策略工具。

- **核验日期**：2026-12-12
- **版本标识**：本地 Git HEAD 的完整提交哈希
- **版本结果**：12 个项目的本地 HEAD 均与远程默认分支一致
- **工作区状态**：12 个项目均无未提交的本地改动
- **许可证结果**：MIT 4 个、Apache-2.0 1 个、未声明许可证 7 个
- **下载方式**：均为 `--depth 1` 浅克隆；提交哈希是本次核验的版本标识，不等同于正式发布版本号

## 2. 核验方法与判定口径

版本核验通过本地 Git 与远程仓库交叉检查完成：

1. 使用 `git rev-parse HEAD` 获取本地提交哈希。
2. 使用本地分支对应的远程引用执行 `git ls-remote origin refs/heads/<branch>`，获取远程默认分支提交哈希。
3. 比较本地与远程提交哈希，并使用 `git status --short` 检查工作区状态。
4. 检查仓库根目录的 `LICENSE`、`LICENSE.*`、`COPYING` 等许可证文件，并核对现有 README 中的授权说明。
5. 对有许可证文件的项目读取许可证原文；对无许可证文件的项目，结合 GitHub 许可证元数据标记为“未声明许可证”。

“未声明许可证”表示本次核验未发现明确的软件开源许可授权，不代表代码可以不受限制地复制、修改、再发布或商用。本报告属于技术核验记录，不构成法律意见。

## 3. 项目版本与许可证明细

以下本地路径均相对于 `/workspace/xddq-open-source`。“版本 / 工作区”中的“一致”表示本地 HEAD 与远程默认分支一致，“干净”表示没有未提交的本地改动。

### 3.1 游戏仿写与战斗模拟

| 项目 | 本地路径 | 分支 | HEAD 完整提交哈希 | 版本 / 工作区 | 许可证状态 |
|---|---|---|---|---|---|
| DangThnh/ChopChopImmoClone[cite:1] | `games/ChopChopImmoClone` | `main` | `0aefc5f5adcebbc34c187ac3a650f4237c9ab3fc` | 一致；干净 | **未声明**；根目录无许可证文件，且无 README |
| JYCSTEEL/simXDDQ[cite:2] | `games/simXDDQ` | `master` | `8772c23f2d1bcfcd898eeaf801997927a8d8688b` | 一致；干净 | **未声明**；根目录无许可证文件，且无 README |

### 3.2 自动化与协议工具

| 项目 | 本地路径 | 分支 | HEAD 完整提交哈希 | 版本 / 工作区 | 许可证状态 |
|---|---|---|---|---|---|
| lsx-wjy/xddq-assistant[cite:3] | `automation/xddq-assistant` | `master` | `e5aae1546ee7f69f837e42bf17452a080a8b5d46` | 一致；干净 | **MIT**；已读取 `LICENSE` 原文 |
| Fruiticecake/Tree-GrowUp[cite:4] | `automation/Tree-GrowUp` | `main` | `21d918a49a69886582004003d47b38a1f0cedca4` | 一致；干净 | **MIT**；已读取 `LICENSE` 原文 |
| wan-yoba/xddq-web[cite:5] | `automation/xddq-web` | `main` | `c6e63c26547ce28862db5f97844a6c4574d78161` | 一致；干净 | **Apache-2.0**；已读取 `LICENSE` 原文，仓库已归档 |
| zeke-mai/MaaXDDQ[cite:6] | `automation/MaaXDDQ` | `main` | `9772fcac5f6eb809bfc5367d8534a92bb1468577` | 一致；干净 | **MIT**；已读取 `LICENSE` 原文 |
| gyn7561/xddq-assistant[cite:7] | `automation/gyn-xddq-assistant` | `master` | `72bfd603692a88439f17ed55ce4485eb666ef6b8` | 一致；干净 | **未声明**；根目录无许可证文件，README 未见许可条款 |
| 1009058470/xddq-hook[cite:8] | `automation/xddq-hook` | `master` | `a42e257882d9f2aa56cf60cba9dea2bfd4f9e663` | 一致；干净 | **未声明**；根目录无许可证文件，README 未见许可条款 |
| PuCheng0/xddq-auto[cite:9] | `automation/xddq-auto` | `main` | `3e2d2b9bb1b66703d41189899bc7a988f18d0451` | 一致；干净 | **未声明**；根目录无许可证文件，README 未见许可条款 |

### 3.3 计算器与策略工具

| 项目 | 本地路径 | 分支 | HEAD 完整提交哈希 | 版本 / 工作区 | 许可证状态 |
|---|---|---|---|---|---|
| harry-sunhao/xddq_combination[cite:10] | `calculators/xddq_combination` | `main` | `2b104526636adfd544c834f018e1fa74a0cff010` | 一致；干净 | **MIT**；已读取 `LICENSE` 原文 |
| GuoYufan/Game-XDDQ-Fight_Situation_Preview[cite:11] | `calculators/Game-XDDQ-Fight_Situation_Preview` | `main` | `8bf5656793d9d91c7f0c614baab0ef3cd52e3555` | 一致；干净 | **未声明**；根目录无许可证文件，README 未见许可条款 |
| PhoenixHe-NV/xddq-calc[cite:12] | `calculators/xddq-calc` | `master` | `822489ee1a19e028077bab71a8b8316e40e44a76` | 一致；干净 | **未声明**；根目录无许可证文件，README 未见许可条款 |

## 4. 许可证文件证据

| 项目 | 许可证 | 原文证据 | 版权声明 |
|---|---|---|---|
| lsx-wjy/xddq-assistant | MIT | [`LICENSE`](https://github.com/lsx-wjy/xddq-assistant/blob/e5aae1546ee7f69f837e42bf17452a080a8b5d46/LICENSE) | `Copyright (c) 2026 gyn7561 and xddq-assistant contributors` |
| Fruiticecake/Tree-GrowUp | MIT | [`LICENSE`](https://github.com/Fruiticecake/Tree-GrowUp/blob/21d918a49a69886582004003d47b38a1f0cedca4/LICENSE) | `Copyright (c) 2024 Fruiticecake` |
| wan-yoba/xddq-web | Apache-2.0 | [`LICENSE`](https://github.com/wan-yoba/xddq-web/blob/c6e63c26547ce28862db5f97844a6c4574d78161/LICENSE) | Apache License, Version 2.0, January 2004 |
| zeke-mai/MaaXDDQ | MIT | [`LICENSE`](https://github.com/zeke-mai/MaaXDDQ/blob/9772fcac5f6eb809bfc5367d8534a92bb1468577/LICENSE) | `Copyright (c) 2024 MaaXYZ` |
| harry-sunhao/xddq_combination | MIT | [`LICENSE`](https://github.com/harry-sunhao/xddq_combination/blob/2b104526636adfd544c834f018e1fa74a0cff010/LICENSE) | `Copyright (c) 2025 hsa117` |

其余 7 个项目均未在远程默认分支根目录发现常见许可证文件。`PuCheng0/xddq-auto` README 中出现的“开源镜像站”仅为下载渠道说明，不构成软件许可证授权。[cite:9]

## 5. 统计结果

| 许可证状态 | 数量 | 项目 |
|---|---:|---|
| MIT | 4 | `lsx-wjy/xddq-assistant`、`Fruiticecake/Tree-GrowUp`、`zeke-mai/MaaXDDQ`、`harry-sunhao/xddq_combination` |
| Apache-2.0 | 1 | `wan-yoba/xddq-web` |
| 未声明许可证 | 7 | `ChopChopImmoClone`、`simXDDQ`、`gyn-xddq-assistant`、`xddq-hook`、`xddq-auto`、`Game-XDDQ-Fight_Situation_Preview`、`xddq-calc` |
| **合计** | **12** | 游戏仿写 2 个、自动化工具 7 个、计算器与策略工具 3 个 |

## 6. 授权风险与使用限制

1. **公开可见不等于开源授权。** 7 个未声明许可证的项目应仅作为个人学习参考；修改发布、再分发或商用前，需要取得相应权利人的授权。
2. **衍生项目的许可证不一定解决上游授权。** `lsx-wjy/xddq-assistant` 的 README 表明其基于 `gyn7561/xddq-assistant` 扩展，而后者未声明许可证。即使衍生仓库包含 MIT 文件，复用时仍需确认上游代码的授权范围。[cite:3][cite:7]
3. **单个仓库的许可证不自动覆盖配套项目。** `wan-yoba/xddq-web` 的 Apache-2.0 许可证仅针对该前端仓库，不应据此推断其配套服务端也采用相同许可证。[cite:5]
4. **模板完成度需要单独评估。** `MaaXDDQ` 当前 README 仍以 MaaFramework 模板说明为主；本次浅克隆未额外拉取其外部子模块。[cite:6]
5. **代码许可证不必然覆盖第三方素材。** 游戏图片、音频、商标、协议名称及其他第三方资源可能具有独立权属，需要另行核实。
6. **自动化工具存在使用边界。** 协议研究、自动操作和图像识别工具可能受游戏服务条款及账号规则约束，本报告仅核验版本与许可证，不评估其使用合规性或账号安全性。

## 7. 核验限制

- 核验结果仅反映 2026-12-12 时点的本地仓库与远程默认分支状态，后续提交或许可证变更不在本报告覆盖范围内。
- 许可证检查以根目录许可证文件、现有 README 和 GitHub 元数据为主，不等同于对每个源文件、依赖、提交历史和第三方素材进行完整法律审计。
- 所有项目均采用浅克隆，未核验完整历史中的许可证变化。
- 本报告覆盖的 12 个项目均为第三方项目，不代表《寻道大千》官方完整客户端或服务端源码。

## Sources

<a id="cite-1"></a>[cite:1] [DangThnh/ChopChopImmoClone — 核验提交](https://github.com/DangThnh/ChopChopImmoClone/tree/0aefc5f5adcebbc34c187ac3a650f4237c9ab3fc)

<a id="cite-2"></a>[cite:2] [JYCSTEEL/simXDDQ — 核验提交](https://github.com/JYCSTEEL/simXDDQ/tree/8772c23f2d1bcfcd898eeaf801997927a8d8688b)

<a id="cite-3"></a>[cite:3] [lsx-wjy/xddq-assistant — MIT LICENSE](https://github.com/lsx-wjy/xddq-assistant/blob/e5aae1546ee7f69f837e42bf17452a080a8b5d46/LICENSE)

<a id="cite-4"></a>[cite:4] [Fruiticecake/Tree-GrowUp — MIT LICENSE](https://github.com/Fruiticecake/Tree-GrowUp/blob/21d918a49a69886582004003d47b38a1f0cedca4/LICENSE)

<a id="cite-5"></a>[cite:5] [wan-yoba/xddq-web — Apache-2.0 LICENSE](https://github.com/wan-yoba/xddq-web/blob/c6e63c26547ce28862db5f97844a6c4574d78161/LICENSE)

<a id="cite-6"></a>[cite:6] [zeke-mai/MaaXDDQ — MIT LICENSE](https://github.com/zeke-mai/MaaXDDQ/blob/9772fcac5f6eb809bfc5367d8534a92bb1468577/LICENSE)

<a id="cite-7"></a>[cite:7] [gyn7561/xddq-assistant — 核验提交](https://github.com/gyn7561/xddq-assistant/tree/72bfd603692a88439f17ed55ce4485eb666ef6b8)

<a id="cite-8"></a>[cite:8] [1009058470/xddq-hook — 核验提交](https://github.com/1009058470/xddq-hook/tree/a42e257882d9f2aa56cf60cba9dea2bfd4f9e663)

<a id="cite-9"></a>[cite:9] [PuCheng0/xddq-auto — 核验提交](https://github.com/PuCheng0/xddq-auto/tree/3e2d2b9bb1b66703d41189899bc7a988f18d0451)

<a id="cite-10"></a>[cite:10] [harry-sunhao/xddq_combination — MIT LICENSE](https://github.com/harry-sunhao/xddq_combination/blob/2b104526636adfd544c834f018e1fa74a0cff010/LICENSE)

<a id="cite-11"></a>[cite:11] [GuoYufan/Game-XDDQ-Fight_Situation_Preview — 核验提交](https://github.com/GuoYufan/Game-XDDQ-Fight_Situation_Preview/tree/8bf5656793d9d91c7f0c614baab0ef3cd52e3555)

<a id="cite-12"></a>[cite:12] [PhoenixHe-NV/xddq-calc — 核验提交](https://github.com/PhoenixHe-NV/xddq-calc/tree/822489ee1a19e028077bab71a8b8316e40e44a76)
