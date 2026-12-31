# 依赖版本与快照逐行对照

[总览与流程图](README.md) · [查看原文件](../pnpm-lock.yaml) · `pnpm-lock.yaml` · 482 行

> 原锁文件由 pnpm 自动生成。下文的 # 注释只用于阅读，行号仍对应原文件。

## 文件作用

记录 pnpm 为各个项目实际选出的版本、依赖关系和包完整性信息，方便后续安装复现这次解析结果。修改依赖时先在相应的 package.json 里声明需求，再由 pnpm 更新锁文件。

## 怎样追踪一个依赖

查包时先看 L7–35 中项目声明的范围和实际版本，再按行号找到 packages 区的包信息，最后到 snapshots 区看安装时解析的依赖关系。[工作区配置](pnpm-workspace.yaml.md)决定本地包和安装脚本策略。

例如 L35 选中 esbuild 0.25.12，L231 记录主包，L405 列出可选依赖。其中 Windows x64 走 L432 → L193–197 → L373–374。其他系统有各自的记录，锁文件同时列出它们，不能据此推断本机安装了全部平台包。

另一条路径是 L28 的 ffmpeg-static → L434–441 → L436 的 HTTP 工具 → L291–296。锁文件描述 npm 包的依赖关系，[bins.ts](packages/engine/src/tools/bins.ts.md) L18 才实际试运行二进制文件。

## 格式与设置（L1–6）

```yaml
# 这是 pnpm 的锁文件格式版本 9.0，不能据此判断本机 pnpm 的具体版本。
lockfileVersion: '9.0'

# 以下是解析依赖时采用的全局设置。
settings:
  # 允许自动安装符合条件且缺失的 peer 依赖。
  autoInstallPeers: true
  # 不从锁文件中排除链接依赖，所以 L22 能看到工作区链接。
  excludeLinksFromLockfile: false
```

| 行号 | 用法与作用 |
| ---: | --- |
| 1 | 这是 pnpm 的锁文件格式版本 9.0，不能据此判断本机 pnpm 的具体版本。 |
| 2 | 空行，分隔相邻内容，不参与执行或配置。 |
| 3 | 以下是解析依赖时采用的全局设置。 |
| 4 | 允许自动安装符合条件且缺失的 peer 依赖。 |
| 5 | 不从锁文件中排除链接依赖，所以 L22 能看到工作区链接。 |
| 6 | 空行，分隔相邻内容，不参与执行或配置。 |

## 根包和 CLI（L7–23）

```yaml
# 按工作区项目记录依赖声明及其解析结果，对照 工作区配置 阅读。
importers:

  # 点号指 根包。
  .:
    # 根包开发工具，不是示例页面的脚本依赖。
    devDependencies:
      # Node 类型声明，供两个 Node 工程使用。
      '@types/node':
        # 清单提出的兼容范围，见根 package.json L14。
        specifier: ^22.15.0
        # 选中 22.20.8，元数据在 L202，依赖关系在 L378。
        version: 22.20.8
      # TypeScript 编译器，两个包的 tsc 命令都会使用。
      typescript:
        # 根清单声明的版本范围。
        specifier: ^5.9.3
        # 锁为 5.9.3，对应 L278 和 L478。
        version: 5.9.3

  # 开始 CLI 包 的解析结果。
  apps/cli:
    # CLI 运行时直接依赖列表。
    dependencies:
      # 依赖引擎的包名，匹配 cli.ts L2 的导入前缀。
      '@frametell-lab/engine':
        # 要求工作区内部解析，不从远端取同名包。
        specifier: workspace:*
        # 相对 apps/cli 定位到 packages/engine。这个链接和示例页中的目录联接用途不同。
        version: link:../../packages/engine
```

| 行号 | 用法与作用 |
| ---: | --- |
| 7 | 按工作区项目记录依赖声明及其解析结果，对照 [工作区配置](pnpm-workspace.yaml.md) 阅读。 |
| 8 | 空行，分隔相邻内容，不参与执行或配置。 |
| 9 | 点号指 [根包](package.json.md)。 |
| 10 | 根包开发工具，不是示例页面的脚本依赖。 |
| 11 | Node 类型声明，供两个 Node 工程使用。 |
| 12 | 清单提出的兼容范围，见根 package.json L14。 |
| 13 | 选中 22.20.8，元数据在 L202，依赖关系在 L378。 |
| 14 | TypeScript 编译器，两个包的 tsc 命令都会使用。 |
| 15 | 根清单声明的版本范围。 |
| 16 | 锁为 5.9.3，对应 L278 和 L478。 |
| 17 | 空行，分隔相邻内容，不参与执行或配置。 |
| 18 | 开始 [CLI 包](apps/cli/package.json.md) 的解析结果。 |
| 19 | CLI 运行时直接依赖列表。 |
| 20 | 依赖引擎的包名，匹配 cli.ts L2 的导入前缀。 |
| 21 | 要求工作区内部解析，不从远端取同名包。 |
| 22 | 相对 apps/cli 定位到 packages/engine。这个链接和示例页中的目录联接用途不同。 |
| 23 | 空行，分隔相邻内容，不参与执行或配置。 |

## 引擎依赖（L24–36）

```yaml
  # 开始 引擎包 的解析结果。
  packages/engine:
    # 供渲染器运行时使用的依赖。
    dependencies:
      # FFmpeg 二进制路径提供包，见 bins.ts L28。
      ffmpeg-static:
        # 清单允许的 ffmpeg-static 版本范围。
        specifier: ^5.2.0
        # 选中 5.3.0，包记录在 L236，依赖展开在 L434。
        version: 5.3.0
      # render.ts 操作 Chromium 的库。
      playwright-core:
        # 清单允许的 playwright-core 版本范围。
        specifier: ^1.52.0
        # 选中 1.66.1，对应 L256 和 L460。
        version: 1.66.1
    # 以下只供引擎开发和构建。
    devDependencies:
      # 舞台脚本的打包器。
      esbuild:
        # 清单允许 0.25.10 起的兼容 0.25.x 版本。
        specifier: ^0.25.10
        # 选中 0.25.12。L231 是主包，L405 起枚举适用的可选平台包。
        version: 0.25.12
```

| 行号 | 用法与作用 |
| ---: | --- |
| 24 | 开始 [引擎包](packages/engine/package.json.md) 的解析结果。 |
| 25 | 供渲染器运行时使用的依赖。 |
| 26 | FFmpeg 二进制路径提供包，见 [bins.ts](packages/engine/src/tools/bins.ts.md) L28。 |
| 27 | 清单允许的 ffmpeg-static 版本范围。 |
| 28 | 选中 5.3.0，包记录在 L236，依赖展开在 L434。 |
| 29 | [render.ts](packages/engine/src/tools/render.ts.md) 操作 Chromium 的库。 |
| 30 | 清单允许的 playwright-core 版本范围。 |
| 31 | 选中 1.66.1，对应 L256 和 L460。 |
| 32 | 以下只供引擎开发和构建。 |
| 33 | 舞台脚本的打包器。 |
| 34 | 清单允许 0.25.10 起的兼容 0.25.x 版本。 |
| 35 | 选中 0.25.12。L231 是主包，L405 起枚举适用的可选平台包。 |
| 36 | 空行，分隔相邻内容，不参与执行或配置。 |

## 包信息与 HTTP 工具（L37–42）

```yaml
# 进入包元数据区。查具体依赖边要继续看 L289 起的 snapshots。
packages:

  # 登记 @derhuerst/http-basic@8.2.4，由 L436 引用。依赖快照见 L291。
  '@derhuerst/http-basic@8.2.4':
    # 供 pnpm 核对 @derhuerst/http-basic@8.2.4 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-F9rL9k9Xjf5blCz8HsJRO4diy111cayL2vkY2XE4r4t3n0yPXVYy3KD3nJ1qbrSn9743UWSXH4IwuCa/HWlGFw==}
    # @derhuerst/http-basic@8.2.4 声明适用的 Node 版本范围为 >=6.0.0。根项目另要求 Node ≥ 22。
    engines: {node: '>=6.0.0'}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 37 | 进入包元数据区。查具体依赖边要继续看 L289 起的 snapshots。 |
| 38 | 空行，分隔相邻内容，不参与执行或配置。 |
| 39 | 登记 `@derhuerst/http-basic@8.2.4`，由 L436 引用。依赖快照见 L291。 |
| 40 | 供 pnpm 核对 `@derhuerst/http-basic@8.2.4` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 41 | `@derhuerst/http-basic@8.2.4` 声明适用的 Node 版本范围为 `>=6.0.0`。根项目另要求 Node ≥ 22。 |
| 42 | 空行，分隔相邻内容，不参与执行或配置。 |

## AIX 和 Android（L43–66）

```yaml
  # 登记 @esbuild/aix-ppc64@0.25.12，由 L407 引用。依赖快照见 L298。
  '@esbuild/aix-ppc64@0.25.12':
    # 供 pnpm 核对 @esbuild/aix-ppc64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-Hhmwd6CInZ3dwpuGTF8fJG6yoWmsToE+vYgD4nytZVxcu1ulHpUQRAB1UJ8+N1Am3Mz4+xOByoQoSZf4D+CpkA==}
    # @esbuild/aix-ppc64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 ppc64，还要同时满足下一行的系统条件。
    cpu: [ppc64]
    # 限定操作系统为 aix，与上一行组合确定 esbuild 的平台二进制包。
    os: [aix]

  # 登记 @esbuild/android-arm64@0.25.12，由 L409 引用。依赖快照见 L301。
  '@esbuild/android-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/android-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-6AAmLG7zwD1Z159jCKPvAxZd4y/VTO0VkprYy+3N2FtJ8+BQWFXU+OxARIwA46c5tdD9SsKGZ/1ocqBS/gAKHg==}
    # @esbuild/android-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 android，与上一行组合确定 esbuild 的平台二进制包。
    os: [android]

  # 登记 @esbuild/android-arm@0.25.12，由 L408 引用。依赖快照见 L304。
  '@esbuild/android-arm@0.25.12':
    # 供 pnpm 核对 @esbuild/android-arm@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-VJ+sKvNA/GE7Ccacc9Cha7bpS8nyzVv0jdVgwNDaR4gDMC/2TTRc33Ip8qrNYUcpkOHUT5OZ0bUcNNVZQ9RLlg==}
    # @esbuild/android-arm@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm，还要同时满足下一行的系统条件。
    cpu: [arm]
    # 限定操作系统为 android，与上一行组合确定 esbuild 的平台二进制包。
    os: [android]

  # 登记 @esbuild/android-x64@0.25.12，由 L410 引用。依赖快照见 L307。
  '@esbuild/android-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/android-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-5jbb+2hhDHx5phYR2By8GTWEzn6I9UqR11Kwf22iKbNpYrsmRB18aX/9ivc5cabcUiAT/wM+YIZ6SG9QO6a8kg==}
    # @esbuild/android-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 android，与上一行组合确定 esbuild 的平台二进制包。
    os: [android]
```

| 行号 | 用法与作用 |
| ---: | --- |
| 43 | 登记 `@esbuild/aix-ppc64@0.25.12`，由 L407 引用。依赖快照见 L298。 |
| 44 | 供 pnpm 核对 `@esbuild/aix-ppc64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 45 | `@esbuild/aix-ppc64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 46 | 仅匹配 CPU 架构 `ppc64`，还要同时满足下一行的系统条件。 |
| 47 | 限定操作系统为 `aix`，与上一行组合确定 esbuild 的平台二进制包。 |
| 48 | 空行，分隔相邻内容，不参与执行或配置。 |
| 49 | 登记 `@esbuild/android-arm64@0.25.12`，由 L409 引用。依赖快照见 L301。 |
| 50 | 供 pnpm 核对 `@esbuild/android-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 51 | `@esbuild/android-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 52 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 53 | 限定操作系统为 `android`，与上一行组合确定 esbuild 的平台二进制包。 |
| 54 | 空行，分隔相邻内容，不参与执行或配置。 |
| 55 | 登记 `@esbuild/android-arm@0.25.12`，由 L408 引用。依赖快照见 L304。 |
| 56 | 供 pnpm 核对 `@esbuild/android-arm@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 57 | `@esbuild/android-arm@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 58 | 仅匹配 CPU 架构 `arm`，还要同时满足下一行的系统条件。 |
| 59 | 限定操作系统为 `android`，与上一行组合确定 esbuild 的平台二进制包。 |
| 60 | 空行，分隔相邻内容，不参与执行或配置。 |
| 61 | 登记 `@esbuild/android-x64@0.25.12`，由 L410 引用。依赖快照见 L307。 |
| 62 | 供 pnpm 核对 `@esbuild/android-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 63 | `@esbuild/android-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 64 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 65 | 限定操作系统为 `android`，与上一行组合确定 esbuild 的平台二进制包。 |
| 66 | 空行，分隔相邻内容，不参与执行或配置。 |

## macOS 与 FreeBSD（L67–90）

```yaml
  # 登记 @esbuild/darwin-arm64@0.25.12，由 L411 引用。依赖快照见 L310。
  '@esbuild/darwin-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/darwin-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-N3zl+lxHCifgIlcMUP5016ESkeQjLj/959RxxNYIthIg+CQHInujFuXeWbWMgnTo4cp5XVHqFPmpyu9J65C1Yg==}
    # @esbuild/darwin-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 darwin，与上一行组合确定 esbuild 的平台二进制包。
    os: [darwin]

  # 登记 @esbuild/darwin-x64@0.25.12，由 L412 引用。依赖快照见 L313。
  '@esbuild/darwin-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/darwin-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-HQ9ka4Kx21qHXwtlTUVbKJOAnmG1ipXhdWTmNXiPzPfWKpXqASVcWdnf2bnL73wgjNrFXAa3yYvBSd9pzfEIpA==}
    # @esbuild/darwin-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 darwin，与上一行组合确定 esbuild 的平台二进制包。
    os: [darwin]

  # 登记 @esbuild/freebsd-arm64@0.25.12，由 L413 引用。依赖快照见 L316。
  '@esbuild/freebsd-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/freebsd-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-gA0Bx759+7Jve03K1S0vkOu5Lg/85dou3EseOGUes8flVOGxbhDDh/iZaoek11Y8mtyKPGF3vP8XhnkDEAmzeg==}
    # @esbuild/freebsd-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 freebsd，与上一行组合确定 esbuild 的平台二进制包。
    os: [freebsd]

  # 登记 @esbuild/freebsd-x64@0.25.12，由 L414 引用。依赖快照见 L319。
  '@esbuild/freebsd-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/freebsd-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-TGbO26Yw2xsHzxtbVFGEXBFH0FRAP7gtcPE7P5yP7wGy7cXK2oO7RyOhL5NLiqTlBh47XhmIUXuGciXEqYFfBQ==}
    # @esbuild/freebsd-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 freebsd，与上一行组合确定 esbuild 的平台二进制包。
    os: [freebsd]
```

| 行号 | 用法与作用 |
| ---: | --- |
| 67 | 登记 `@esbuild/darwin-arm64@0.25.12`，由 L411 引用。依赖快照见 L310。 |
| 68 | 供 pnpm 核对 `@esbuild/darwin-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 69 | `@esbuild/darwin-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 70 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 71 | 限定操作系统为 `darwin`，与上一行组合确定 esbuild 的平台二进制包。 |
| 72 | 空行，分隔相邻内容，不参与执行或配置。 |
| 73 | 登记 `@esbuild/darwin-x64@0.25.12`，由 L412 引用。依赖快照见 L313。 |
| 74 | 供 pnpm 核对 `@esbuild/darwin-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 75 | `@esbuild/darwin-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 76 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 77 | 限定操作系统为 `darwin`，与上一行组合确定 esbuild 的平台二进制包。 |
| 78 | 空行，分隔相邻内容，不参与执行或配置。 |
| 79 | 登记 `@esbuild/freebsd-arm64@0.25.12`，由 L413 引用。依赖快照见 L316。 |
| 80 | 供 pnpm 核对 `@esbuild/freebsd-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 81 | `@esbuild/freebsd-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 82 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 83 | 限定操作系统为 `freebsd`，与上一行组合确定 esbuild 的平台二进制包。 |
| 84 | 空行，分隔相邻内容，不参与执行或配置。 |
| 85 | 登记 `@esbuild/freebsd-x64@0.25.12`，由 L414 引用。依赖快照见 L319。 |
| 86 | 供 pnpm 核对 `@esbuild/freebsd-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 87 | `@esbuild/freebsd-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 88 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 89 | 限定操作系统为 `freebsd`，与上一行组合确定 esbuild 的平台二进制包。 |
| 90 | 空行，分隔相邻内容，不参与执行或配置。 |

## Linux 的 ARM、IA32 和 LoongArch（L91–114）

```yaml
  # 登记 @esbuild/linux-arm64@0.25.12，由 L416 引用。依赖快照见 L322。
  '@esbuild/linux-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-8bwX7a8FghIgrupcxb4aUmYDLp8pX06rGh5HqDT7bB+8Rdells6mHvrFHHW2JAOPZUbnjUpKTLg6ECyzvas2AQ==}
    # @esbuild/linux-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]

  # 登记 @esbuild/linux-arm@0.25.12，由 L415 引用。依赖快照见 L325。
  '@esbuild/linux-arm@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-arm@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-lPDGyC1JPDou8kGcywY0YILzWlhhnRjdof3UlcoqYmS9El818LLfJJc3PXXgZHrHCAKs/Z2SeZtDJr5MrkxtOw==}
    # @esbuild/linux-arm@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm，还要同时满足下一行的系统条件。
    cpu: [arm]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]

  # 登记 @esbuild/linux-ia32@0.25.12，由 L417 引用。依赖快照见 L328。
  '@esbuild/linux-ia32@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-ia32@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-0y9KrdVnbMM2/vG8KfU0byhUN+EFCny9+8g202gYqSSVMonbsCfLjUO+rCci7pM0WBEtz+oK/PIwHkzxkyharA==}
    # @esbuild/linux-ia32@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 ia32，还要同时满足下一行的系统条件。
    cpu: [ia32]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]

  # 登记 @esbuild/linux-loong64@0.25.12，由 L418 引用。依赖快照见 L331。
  '@esbuild/linux-loong64@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-loong64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-h///Lr5a9rib/v1GGqXVGzjL4TMvVTv+s1DPoxQdz7l/AYv6LDSxdIwzxkrPW438oUXiDtwM10o9PmwS/6Z0Ng==}
    # @esbuild/linux-loong64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 loong64，还要同时满足下一行的系统条件。
    cpu: [loong64]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]
```

| 行号 | 用法与作用 |
| ---: | --- |
| 91 | 登记 `@esbuild/linux-arm64@0.25.12`，由 L416 引用。依赖快照见 L322。 |
| 92 | 供 pnpm 核对 `@esbuild/linux-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 93 | `@esbuild/linux-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 94 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 95 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 96 | 空行，分隔相邻内容，不参与执行或配置。 |
| 97 | 登记 `@esbuild/linux-arm@0.25.12`，由 L415 引用。依赖快照见 L325。 |
| 98 | 供 pnpm 核对 `@esbuild/linux-arm@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 99 | `@esbuild/linux-arm@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 100 | 仅匹配 CPU 架构 `arm`，还要同时满足下一行的系统条件。 |
| 101 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 102 | 空行，分隔相邻内容，不参与执行或配置。 |
| 103 | 登记 `@esbuild/linux-ia32@0.25.12`，由 L417 引用。依赖快照见 L328。 |
| 104 | 供 pnpm 核对 `@esbuild/linux-ia32@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 105 | `@esbuild/linux-ia32@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 106 | 仅匹配 CPU 架构 `ia32`，还要同时满足下一行的系统条件。 |
| 107 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 108 | 空行，分隔相邻内容，不参与执行或配置。 |
| 109 | 登记 `@esbuild/linux-loong64@0.25.12`，由 L418 引用。依赖快照见 L331。 |
| 110 | 供 pnpm 核对 `@esbuild/linux-loong64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 111 | `@esbuild/linux-loong64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 112 | 仅匹配 CPU 架构 `loong64`，还要同时满足下一行的系统条件。 |
| 113 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 114 | 空行，分隔相邻内容，不参与执行或配置。 |

## Linux 的其他架构（L115–144）

```yaml
  # 登记 @esbuild/linux-mips64el@0.25.12，由 L419 引用。依赖快照见 L334。
  '@esbuild/linux-mips64el@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-mips64el@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-iyRrM1Pzy9GFMDLsXn1iHUm18nhKnNMWscjmp4+hpafcZjrr2WbT//d20xaGljXDBYHqRcl8HnxbX6uaA/eGVw==}
    # @esbuild/linux-mips64el@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 mips64el，还要同时满足下一行的系统条件。
    cpu: [mips64el]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]

  # 登记 @esbuild/linux-ppc64@0.25.12，由 L420 引用。依赖快照见 L337。
  '@esbuild/linux-ppc64@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-ppc64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-9meM/lRXxMi5PSUqEXRCtVjEZBGwB7P/D4yT8UG/mwIdze2aV4Vo6U5gD3+RsoHXKkHCfSxZKzmDssVlRj1QQA==}
    # @esbuild/linux-ppc64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 ppc64，还要同时满足下一行的系统条件。
    cpu: [ppc64]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]

  # 登记 @esbuild/linux-riscv64@0.25.12，由 L421 引用。依赖快照见 L340。
  '@esbuild/linux-riscv64@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-riscv64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-Zr7KR4hgKUpWAwb1f3o5ygT04MzqVrGEGXGLnj15YQDJErYu/BGg+wmFlIDOdJp0PmB0lLvxFIOXZgFRrdjR0w==}
    # @esbuild/linux-riscv64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 riscv64，还要同时满足下一行的系统条件。
    cpu: [riscv64]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]

  # 登记 @esbuild/linux-s390x@0.25.12，由 L422 引用。依赖快照见 L343。
  '@esbuild/linux-s390x@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-s390x@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-MsKncOcgTNvdtiISc/jZs/Zf8d0cl/t3gYWX8J9ubBnVOwlk65UIEEvgBORTiljloIWnBzLs4qhzPkJcitIzIg==}
    # @esbuild/linux-s390x@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 s390x，还要同时满足下一行的系统条件。
    cpu: [s390x]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]

  # 登记 @esbuild/linux-x64@0.25.12，由 L423 引用。依赖快照见 L346。
  '@esbuild/linux-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/linux-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-uqZMTLr/zR/ed4jIGnwSLkaHmPjOjJvnm6TVVitAa08SLS9Z0VM8wIRx7gWbJB5/J54YuIMInDquWyYvQLZkgw==}
    # @esbuild/linux-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 linux，与上一行组合确定 esbuild 的平台二进制包。
    os: [linux]
```

| 行号 | 用法与作用 |
| ---: | --- |
| 115 | 登记 `@esbuild/linux-mips64el@0.25.12`，由 L419 引用。依赖快照见 L334。 |
| 116 | 供 pnpm 核对 `@esbuild/linux-mips64el@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 117 | `@esbuild/linux-mips64el@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 118 | 仅匹配 CPU 架构 `mips64el`，还要同时满足下一行的系统条件。 |
| 119 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 120 | 空行，分隔相邻内容，不参与执行或配置。 |
| 121 | 登记 `@esbuild/linux-ppc64@0.25.12`，由 L420 引用。依赖快照见 L337。 |
| 122 | 供 pnpm 核对 `@esbuild/linux-ppc64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 123 | `@esbuild/linux-ppc64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 124 | 仅匹配 CPU 架构 `ppc64`，还要同时满足下一行的系统条件。 |
| 125 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 126 | 空行，分隔相邻内容，不参与执行或配置。 |
| 127 | 登记 `@esbuild/linux-riscv64@0.25.12`，由 L421 引用。依赖快照见 L340。 |
| 128 | 供 pnpm 核对 `@esbuild/linux-riscv64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 129 | `@esbuild/linux-riscv64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 130 | 仅匹配 CPU 架构 `riscv64`，还要同时满足下一行的系统条件。 |
| 131 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 132 | 空行，分隔相邻内容，不参与执行或配置。 |
| 133 | 登记 `@esbuild/linux-s390x@0.25.12`，由 L422 引用。依赖快照见 L343。 |
| 134 | 供 pnpm 核对 `@esbuild/linux-s390x@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 135 | `@esbuild/linux-s390x@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 136 | 仅匹配 CPU 架构 `s390x`，还要同时满足下一行的系统条件。 |
| 137 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 138 | 空行，分隔相邻内容，不参与执行或配置。 |
| 139 | 登记 `@esbuild/linux-x64@0.25.12`，由 L423 引用。依赖快照见 L346。 |
| 140 | 供 pnpm 核对 `@esbuild/linux-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 141 | `@esbuild/linux-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 142 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 143 | 限定操作系统为 `linux`，与上一行组合确定 esbuild 的平台二进制包。 |
| 144 | 空行，分隔相邻内容，不参与执行或配置。 |

## NetBSD 与 OpenBSD（L145–168）

```yaml
  # 登记 @esbuild/netbsd-arm64@0.25.12，由 L424 引用。依赖快照见 L349。
  '@esbuild/netbsd-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/netbsd-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-xXwcTq4GhRM7J9A8Gv5boanHhRa/Q9KLVmcyXHCTaM4wKfIpWkdXiMog/KsnxzJ0A1+nD+zoecuzqPmCRyBGjg==}
    # @esbuild/netbsd-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 netbsd，与上一行组合确定 esbuild 的平台二进制包。
    os: [netbsd]

  # 登记 @esbuild/netbsd-x64@0.25.12，由 L425 引用。依赖快照见 L352。
  '@esbuild/netbsd-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/netbsd-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-Ld5pTlzPy3YwGec4OuHh1aCVCRvOXdH8DgRjfDy/oumVovmuSzWfnSJg+VtakB9Cm0gxNO9BzWkj6mtO1FMXkQ==}
    # @esbuild/netbsd-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 netbsd，与上一行组合确定 esbuild 的平台二进制包。
    os: [netbsd]

  # 登记 @esbuild/openbsd-arm64@0.25.12，由 L426 引用。依赖快照见 L355。
  '@esbuild/openbsd-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/openbsd-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-fF96T6KsBo/pkQI950FARU9apGNTSlZGsv1jZBAlcLL1MLjLNIWPBkj5NlSz8aAzYKg+eNqknrUJ24QBybeR5A==}
    # @esbuild/openbsd-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 openbsd，与上一行组合确定 esbuild 的平台二进制包。
    os: [openbsd]

  # 登记 @esbuild/openbsd-x64@0.25.12，由 L427 引用。依赖快照见 L358。
  '@esbuild/openbsd-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/openbsd-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-MZyXUkZHjQxUvzK7rN8DJ3SRmrVrke8ZyRusHlP+kuwqTcfWLyqMOE3sScPPyeIXN/mDJIfGXvcMqCgYKekoQw==}
    # @esbuild/openbsd-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 openbsd，与上一行组合确定 esbuild 的平台二进制包。
    os: [openbsd]
```

| 行号 | 用法与作用 |
| ---: | --- |
| 145 | 登记 `@esbuild/netbsd-arm64@0.25.12`，由 L424 引用。依赖快照见 L349。 |
| 146 | 供 pnpm 核对 `@esbuild/netbsd-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 147 | `@esbuild/netbsd-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 148 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 149 | 限定操作系统为 `netbsd`，与上一行组合确定 esbuild 的平台二进制包。 |
| 150 | 空行，分隔相邻内容，不参与执行或配置。 |
| 151 | 登记 `@esbuild/netbsd-x64@0.25.12`，由 L425 引用。依赖快照见 L352。 |
| 152 | 供 pnpm 核对 `@esbuild/netbsd-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 153 | `@esbuild/netbsd-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 154 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 155 | 限定操作系统为 `netbsd`，与上一行组合确定 esbuild 的平台二进制包。 |
| 156 | 空行，分隔相邻内容，不参与执行或配置。 |
| 157 | 登记 `@esbuild/openbsd-arm64@0.25.12`，由 L426 引用。依赖快照见 L355。 |
| 158 | 供 pnpm 核对 `@esbuild/openbsd-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 159 | `@esbuild/openbsd-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 160 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 161 | 限定操作系统为 `openbsd`，与上一行组合确定 esbuild 的平台二进制包。 |
| 162 | 空行，分隔相邻内容，不参与执行或配置。 |
| 163 | 登记 `@esbuild/openbsd-x64@0.25.12`，由 L427 引用。依赖快照见 L358。 |
| 164 | 供 pnpm 核对 `@esbuild/openbsd-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 165 | `@esbuild/openbsd-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 166 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 167 | 限定操作系统为 `openbsd`，与上一行组合确定 esbuild 的平台二进制包。 |
| 168 | 空行，分隔相邻内容，不参与执行或配置。 |

## OpenHarmony、SunOS 与 Windows（L169–198）

```yaml
  # 登记 @esbuild/openharmony-arm64@0.25.12，由 L428 引用。依赖快照见 L361。
  '@esbuild/openharmony-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/openharmony-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-rm0YWsqUSRrjncSXGA7Zv78Nbnw4XL6/dzr20cyrQf7ZmRcsovpcRBdhD43Nuk3y7XIoW2OxMVvwuRvk9XdASg==}
    # @esbuild/openharmony-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 openharmony，与上一行组合确定 esbuild 的平台二进制包。
    os: [openharmony]

  # 登记 @esbuild/sunos-x64@0.25.12，由 L429 引用。依赖快照见 L364。
  '@esbuild/sunos-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/sunos-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-3wGSCDyuTHQUzt0nV7bocDy72r2lI33QL3gkDNGkod22EsYl04sMf0qLb8luNKTOmgF/eDEDP5BFNwoBKH441w==}
    # @esbuild/sunos-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 sunos，与上一行组合确定 esbuild 的平台二进制包。
    os: [sunos]

  # 登记 @esbuild/win32-arm64@0.25.12，由 L430 引用。依赖快照见 L367。
  '@esbuild/win32-arm64@0.25.12':
    # 供 pnpm 核对 @esbuild/win32-arm64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-rMmLrur64A7+DKlnSuwqUdRKyd3UE7oPJZmnljqEptesKM8wx9J8gx5u0+9Pq0fQQW8vqeKebwNXdfOyP+8Bsg==}
    # @esbuild/win32-arm64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 arm64，还要同时满足下一行的系统条件。
    cpu: [arm64]
    # 限定操作系统为 win32，与上一行组合确定 esbuild 的平台二进制包。
    os: [win32]

  # 登记 @esbuild/win32-ia32@0.25.12，由 L431 引用。依赖快照见 L370。
  '@esbuild/win32-ia32@0.25.12':
    # 供 pnpm 核对 @esbuild/win32-ia32@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-HkqnmmBoCbCwxUKKNPBixiWDGCpQGVsrQfJoVGYLPT41XWF8lHuE5N6WhVia2n4o5QK5M4tYr21827fNhi4byQ==}
    # @esbuild/win32-ia32@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 ia32，还要同时满足下一行的系统条件。
    cpu: [ia32]
    # 限定操作系统为 win32，与上一行组合确定 esbuild 的平台二进制包。
    os: [win32]

  # 登记 @esbuild/win32-x64@0.25.12，由 L432 引用。依赖快照见 L373。
  '@esbuild/win32-x64@0.25.12':
    # 供 pnpm 核对 @esbuild/win32-x64@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-alJC0uCZpTFrSL0CCDjcgleBXPnCrEAhTBILpeAp7M/OFgoqtAetfBzX0xM00MUsVVPpVjlPuMbREqnZCXaTnA==}
    # @esbuild/win32-x64@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # 仅匹配 CPU 架构 x64，还要同时满足下一行的系统条件。
    cpu: [x64]
    # 限定操作系统为 win32，与上一行组合确定 esbuild 的平台二进制包。
    os: [win32]
```

| 行号 | 用法与作用 |
| ---: | --- |
| 169 | 登记 `@esbuild/openharmony-arm64@0.25.12`，由 L428 引用。依赖快照见 L361。 |
| 170 | 供 pnpm 核对 `@esbuild/openharmony-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 171 | `@esbuild/openharmony-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 172 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 173 | 限定操作系统为 `openharmony`，与上一行组合确定 esbuild 的平台二进制包。 |
| 174 | 空行，分隔相邻内容，不参与执行或配置。 |
| 175 | 登记 `@esbuild/sunos-x64@0.25.12`，由 L429 引用。依赖快照见 L364。 |
| 176 | 供 pnpm 核对 `@esbuild/sunos-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 177 | `@esbuild/sunos-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 178 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 179 | 限定操作系统为 `sunos`，与上一行组合确定 esbuild 的平台二进制包。 |
| 180 | 空行，分隔相邻内容，不参与执行或配置。 |
| 181 | 登记 `@esbuild/win32-arm64@0.25.12`，由 L430 引用。依赖快照见 L367。 |
| 182 | 供 pnpm 核对 `@esbuild/win32-arm64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 183 | `@esbuild/win32-arm64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 184 | 仅匹配 CPU 架构 `arm64`，还要同时满足下一行的系统条件。 |
| 185 | 限定操作系统为 `win32`，与上一行组合确定 esbuild 的平台二进制包。 |
| 186 | 空行，分隔相邻内容，不参与执行或配置。 |
| 187 | 登记 `@esbuild/win32-ia32@0.25.12`，由 L431 引用。依赖快照见 L370。 |
| 188 | 供 pnpm 核对 `@esbuild/win32-ia32@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 189 | `@esbuild/win32-ia32@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 190 | 仅匹配 CPU 架构 `ia32`，还要同时满足下一行的系统条件。 |
| 191 | 限定操作系统为 `win32`，与上一行组合确定 esbuild 的平台二进制包。 |
| 192 | 空行，分隔相邻内容，不参与执行或配置。 |
| 193 | 登记 `@esbuild/win32-x64@0.25.12`，由 L432 引用。依赖快照见 L373。 |
| 194 | 供 pnpm 核对 `@esbuild/win32-x64@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 195 | `@esbuild/win32-x64@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 196 | 仅匹配 CPU 架构 `x64`，还要同时满足下一行的系统条件。 |
| 197 | 限定操作系统为 `win32`，与上一行组合确定 esbuild 的平台二进制包。 |
| 198 | 空行，分隔相邻内容，不参与执行或配置。 |

## 类型、代理与调试依赖（L199–226）

```yaml
  # 登记 @types/node@10.17.60，由 L445 引用。依赖快照见 L376。
  '@types/node@10.17.60':
    # 供 pnpm 核对 @types/node@10.17.60 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-F0KIgDJfy2nA3zMLmWGKxcH2ZVEtCZXHHdOQs2gSaQ27+lNeEfGxzkIw90aXswATX7AZ33tahPbzy6KAfUreVw==}

  # 登记 @types/node@22.20.8，由 L13 引用。依赖快照见 L378。
  '@types/node@22.20.8':
    # 供 pnpm 核对 @types/node@22.20.8 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-HIbu2jGjtyPQptTmB/D/rtGXwdz5ZRxQ9AkMJCT/t7jNNg/+91X+pOBGV9/PC1Qt78QXrnptUfkssoDQyWgsAA==}

  # 登记 agent-base@6.0.2，由 L449 引用。依赖快照见 L382。
  agent-base@6.0.2:
    # 供 pnpm 核对 agent-base@6.0.2 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-RZNwNclF7+MS/8bDg70amg32dyeZGZxiDuQmZxKLAlQjr3jGyLx+4Kkk58UO7D2QdgFIQCovuSuZESne6RG6XQ==}
    # agent-base@6.0.2 声明适用的 Node 版本范围为 >= 6.0.0。根项目另要求 Node ≥ 22。
    engines: {node: '>= 6.0.0'}

  # 登记 buffer-from@1.1.2，由 L394 引用。依赖快照见 L388。
  buffer-from@1.1.2:
    # 供 pnpm 核对 buffer-from@1.1.2 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-E+XQCRwSbaaiChtv6k6Dwgc+bx+Bs6vuKJHHl5kox/BaKbhiXzqQOwK4cO22yElGp2OCmjwVhT3HmxgyPGnJfQ==}

  # 登记 caseless@0.12.0，由 L293 引用。依赖快照见 L390。
  caseless@0.12.0:
    # 供 pnpm 核对 caseless@0.12.0 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-4tYFyifaFfGacoiObjJegolkwSU4xQNGbVgUiNYVUxbQ2x2lUsFvY4hVgVzGiIe6WLOPqycWXA40l+PWsxthUw==}

  # 登记 concat-stream@2.0.0，由 L294 引用。依赖快照见 L392。
  concat-stream@2.0.0:
    # 供 pnpm 核对 concat-stream@2.0.0 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-MWufYdFw53ccGjCA+Ol7XJYpAlW6/prSMzuPOTRnJGcGzuhLn4Scrz7qf6o8bROZ514ltazcIFJZevcfbo0x7A==}

  # 登记 debug@4.4.3，由 L384、L450 引用。依赖快照见 L399。
  debug@4.4.3:
    # 供 pnpm 核对 debug@4.4.3 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-RGwwWnwQvkVfavKVt22FGLw+xYSdzARwm0ru6DhTVA3umU5hZc28V3kO4stgYryrTlLpuvgI9GiijltAjNbcqA==}
    # debug@4.4.3 声明适用的 Node 版本范围为 >=6.0。根项目另要求 Node ≥ 22。
    engines: {node: '>=6.0'}
    # 声明 debug 的同伴依赖约束。
    peerDependencies:
      # supports-color 可以是任意版本。
      supports-color: '*'
    # 为上述 peer 附加可选性信息。
    peerDependenciesMeta:
      # 指定要补充元数据的包名 supports-color。
      supports-color:
        # 将其设为可选，缺少它也允许解析 debug。
        optional: true
```

| 行号 | 用法与作用 |
| ---: | --- |
| 199 | 登记 `@types/node@10.17.60`，由 L445 引用。依赖快照见 L376。 |
| 200 | 供 pnpm 核对 `@types/node@10.17.60` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 201 | 空行，分隔相邻内容，不参与执行或配置。 |
| 202 | 登记 `@types/node@22.20.8`，由 L13 引用。依赖快照见 L378。 |
| 203 | 供 pnpm 核对 `@types/node@22.20.8` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 204 | 空行，分隔相邻内容，不参与执行或配置。 |
| 205 | 登记 `agent-base@6.0.2`，由 L449 引用。依赖快照见 L382。 |
| 206 | 供 pnpm 核对 `agent-base@6.0.2` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 207 | `agent-base@6.0.2` 声明适用的 Node 版本范围为 `>= 6.0.0`。根项目另要求 Node ≥ 22。 |
| 208 | 空行，分隔相邻内容，不参与执行或配置。 |
| 209 | 登记 `buffer-from@1.1.2`，由 L394 引用。依赖快照见 L388。 |
| 210 | 供 pnpm 核对 `buffer-from@1.1.2` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 211 | 空行，分隔相邻内容，不参与执行或配置。 |
| 212 | 登记 `caseless@0.12.0`，由 L293 引用。依赖快照见 L390。 |
| 213 | 供 pnpm 核对 `caseless@0.12.0` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 214 | 空行，分隔相邻内容，不参与执行或配置。 |
| 215 | 登记 `concat-stream@2.0.0`，由 L294 引用。依赖快照见 L392。 |
| 216 | 供 pnpm 核对 `concat-stream@2.0.0` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 217 | 空行，分隔相邻内容，不参与执行或配置。 |
| 218 | 登记 `debug@4.4.3`，由 L384、L450 引用。依赖快照见 L399。 |
| 219 | 供 pnpm 核对 `debug@4.4.3` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 220 | `debug@4.4.3` 声明适用的 Node 版本范围为 `>=6.0`。根项目另要求 Node ≥ 22。 |
| 221 | 声明 debug 的同伴依赖约束。 |
| 222 | supports-color 可以是任意版本。 |
| 223 | 为上述 peer 附加可选性信息。 |
| 224 | 指定要补充元数据的包名 supports-color。 |
| 225 | 将其设为可选，缺少它也允许解析 debug。 |
| 226 | 空行，分隔相邻内容，不参与执行或配置。 |

## 构建器、编码器包与网络依赖（L227–255）

```yaml
  # 登记 env-paths@2.2.1，由 L437 引用。依赖快照见 L403。
  env-paths@2.2.1:
    # 供 pnpm 核对 env-paths@2.2.1 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-+h1lkLKhZMTYjog1VEpJNG7NZJWcuc2DDk/qsqSTRRCOXiLjeQ1d1/udrUGhqMxUgAlwKNZ0cf2uqan5GLuS2A==}
    # env-paths@2.2.1 声明适用的 Node 版本范围为 >=6。根项目另要求 Node ≥ 22。
    engines: {node: '>=6'}

  # 登记 esbuild@0.25.12，由 L35 引用。依赖快照见 L405。
  esbuild@0.25.12:
    # 供 pnpm 核对 esbuild@0.25.12 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-bbPBYYrtZbkt6Os6FiTLCTFxvq4tt3JKall1vRwshA3fdVztsLAatFaZobhkBC8/BrPetoa0oksYoKXoG4ryJg==}
    # esbuild@0.25.12 声明适用的 Node 版本范围为 >=18。根项目另要求 Node ≥ 22。
    engines: {node: '>=18'}
    # esbuild@0.25.12 声明提供可执行命令。
    hasBin: true

  # 登记 ffmpeg-static@5.3.0，由 L28 引用。依赖快照见 L434。
  ffmpeg-static@5.3.0:
    # 供 pnpm 核对 ffmpeg-static@5.3.0 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-H+K6sW6TiIX6VGend0KQwthe+kaceeH/luE8dIZyOP35ik7ahYojDuqlTV1bOrtEwl01sy2HFNGQfi5IDJvotg==}
    # ffmpeg-static@5.3.0 声明适用的 Node 版本范围为 >=16。根项目另要求 Node ≥ 22。
    engines: {node: '>=16'}

  # 登记 http-response-object@3.0.2，由 L295 引用。依赖快照见 L443。
  http-response-object@3.0.2:
    # 供 pnpm 核对 http-response-object@3.0.2 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-bqX0XTF6fnXSQcEJ2Iuyr75yVakyjIDCqroJQ/aHfSdlM743Cwqoi2nDYMzLGWUcuTWGWy8AAvOKXTfiv6q9RA==}

  # 登记 https-proxy-agent@5.0.1，由 L438 引用。依赖快照见 L447。
  https-proxy-agent@5.0.1:
    # 供 pnpm 核对 https-proxy-agent@5.0.1 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-dFcAjpTQFgoLMzC2VwU+C/CbS7uRL0lWmxDITmqm7C+7F0Odmj6s9l6alZc6AELXhrnggM2CeWSXHGOdX2YtwA==}
    # https-proxy-agent@5.0.1 声明适用的 Node 版本范围为 >= 6。根项目另要求 Node ≥ 22。
    engines: {node: '>= 6'}

  # 登记 inherits@2.0.4，由 L395、L466 引用。依赖快照见 L454。
  inherits@2.0.4:
    # 供 pnpm 核对 inherits@2.0.4 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-k/vGaX4/Yla3WzyMCvTQOXYeIHvqOKtnqBduzTHpzpQZzAskKMhZ2K+EnBiSM9zGSoIFeMpXKxa4dYeZIQqewQ==}

  # 登记 ms@2.1.3，由 L401 引用。依赖快照见 L456。
  ms@2.1.3:
    # 供 pnpm 核对 ms@2.1.3 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==}

  # 登记 parse-cache-control@1.0.1，由 L296 引用。依赖快照见 L458。
  parse-cache-control@1.0.1:
    # 供 pnpm 核对 parse-cache-control@1.0.1 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-60zvsJReQPX5/QP0Kzfd/VrpjScIQ7SHBW6bFCYfEP+fp0Eppr1SHhIO5nd1PjZtvclzSzES9D/p5nFJurwfWg==}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 227 | 登记 `env-paths@2.2.1`，由 L437 引用。依赖快照见 L403。 |
| 228 | 供 pnpm 核对 `env-paths@2.2.1` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 229 | `env-paths@2.2.1` 声明适用的 Node 版本范围为 `>=6`。根项目另要求 Node ≥ 22。 |
| 230 | 空行，分隔相邻内容，不参与执行或配置。 |
| 231 | 登记 `esbuild@0.25.12`，由 L35 引用。依赖快照见 L405。 |
| 232 | 供 pnpm 核对 `esbuild@0.25.12` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 233 | `esbuild@0.25.12` 声明适用的 Node 版本范围为 `>=18`。根项目另要求 Node ≥ 22。 |
| 234 | `esbuild@0.25.12` 声明提供可执行命令。 |
| 235 | 空行，分隔相邻内容，不参与执行或配置。 |
| 236 | 登记 `ffmpeg-static@5.3.0`，由 L28 引用。依赖快照见 L434。 |
| 237 | 供 pnpm 核对 `ffmpeg-static@5.3.0` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 238 | `ffmpeg-static@5.3.0` 声明适用的 Node 版本范围为 `>=16`。根项目另要求 Node ≥ 22。 |
| 239 | 空行，分隔相邻内容，不参与执行或配置。 |
| 240 | 登记 `http-response-object@3.0.2`，由 L295 引用。依赖快照见 L443。 |
| 241 | 供 pnpm 核对 `http-response-object@3.0.2` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 242 | 空行，分隔相邻内容，不参与执行或配置。 |
| 243 | 登记 `https-proxy-agent@5.0.1`，由 L438 引用。依赖快照见 L447。 |
| 244 | 供 pnpm 核对 `https-proxy-agent@5.0.1` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 245 | `https-proxy-agent@5.0.1` 声明适用的 Node 版本范围为 `>= 6`。根项目另要求 Node ≥ 22。 |
| 246 | 空行，分隔相邻内容，不参与执行或配置。 |
| 247 | 登记 `inherits@2.0.4`，由 L395、L466 引用。依赖快照见 L454。 |
| 248 | 供 pnpm 核对 `inherits@2.0.4` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 249 | 空行，分隔相邻内容，不参与执行或配置。 |
| 250 | 登记 `ms@2.1.3`，由 L401 引用。依赖快照见 L456。 |
| 251 | 供 pnpm 核对 `ms@2.1.3` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 252 | 空行，分隔相邻内容，不参与执行或配置。 |
| 253 | 登记 `parse-cache-control@1.0.1`，由 L296 引用。依赖快照见 L458。 |
| 254 | 供 pnpm 核对 `parse-cache-control@1.0.1` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 255 | 空行，分隔相邻内容，不参与执行或配置。 |

## 浏览器、流和编译器（L256–288）

```yaml
  # 登记 playwright-core@1.66.1，由 L31 引用。依赖快照见 L460。
  playwright-core@1.66.1:
    # 供 pnpm 核对 playwright-core@1.66.1 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-lP5efAl+gYWinAxY57w9Nmrx84KG5xTxwNkMp+wygEFVXHLLjSIoVqRqW0DgJlLcTdr4qOKjyiyMb3tLHxJBAg==}
    # playwright-core@1.66.1 声明适用的 Node 版本范围为 >=20。根项目另要求 Node ≥ 22。
    engines: {node: '>=20'}
    # playwright-core@1.66.1 声明提供可执行命令。
    hasBin: true

  # 登记 progress@2.0.3，由 L439 引用。依赖快照见 L462。
  progress@2.0.3:
    # 供 pnpm 核对 progress@2.0.3 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-7PiHtLll5LdnKIMw100I+8xJXR5gW2QwWYkT6iJva0bXitZKa/XMrSbdmg3r2Xnaidz9Qumd0VPaMrZlF9V9sA==}
    # progress@2.0.3 声明适用的 Node 版本范围为 >=0.4.0。根项目另要求 Node ≥ 22。
    engines: {node: '>=0.4.0'}

  # 登记 readable-stream@3.6.2，由 L396 引用。依赖快照见 L464。
  readable-stream@3.6.2:
    # 供 pnpm 核对 readable-stream@3.6.2 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-9u/sniCrY3D5WdsERHzHE4G2YCXqoG5FTHUiCC4SIbr6XcLZBY05ya9EKjYek9O5xOAwjGq+1JdGBAS7Q9ScoA==}
    # readable-stream@3.6.2 声明适用的 Node 版本范围为 >= 6。根项目另要求 Node ≥ 22。
    engines: {node: '>= 6'}

  # 登记 safe-buffer@5.2.1，由 L474 引用。依赖快照见 L470。
  safe-buffer@5.2.1:
    # 供 pnpm 核对 safe-buffer@5.2.1 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-rp3So07KcdmmKbGvgaNxQSJr7bGVSVk5S9Eq1F+ppbRo70+YeaDxkw5Dd8NPN+GD6bjnYm2VuPuCXmpuYvmCXQ==}

  # 登记 string_decoder@1.4.0，由 L467 引用。依赖快照见 L472。
  string_decoder@1.4.0:
    # 供 pnpm 核对 string_decoder@1.4.0 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-r8azg21Y67ckRmeG0hHol5CeDXMs4ZFkFT6eXMO39hX7khvJcopBcYTCeWZ0rQXkMoPh8lVdbjmsOMGL8krxRQ==}

  # 登记 typedarray@0.0.6，由 L397 引用。依赖快照见 L476。
  typedarray@0.0.6:
    # 供 pnpm 核对 typedarray@0.0.6 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-/aCDEGatGvZ2BIk+HmLf4ifCJFwvKFNb9/JeZPMulfgFracn9QFcAf5GO8B/mweUjSoblS5In0cWhqpfs/5PQA==}

  # 登记 typescript@5.9.3，由 L16 引用。依赖快照见 L478。
  typescript@5.9.3:
    # 供 pnpm 核对 typescript@5.9.3 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-jl1vZzPDinLr9eUt3J/t7V6FgNEw9QjvBPdysz9KfQDD41fQrC2Y4vKQdiaUpFT4bXlb1RHhLpp8wtm6M5TgSw==}
    # typescript@5.9.3 声明适用的 Node 版本范围为 >=14.17。根项目另要求 Node ≥ 22。
    engines: {node: '>=14.17'}
    # typescript@5.9.3 声明提供可执行命令。
    hasBin: true

  # 登记 undici-types@6.21.0，由 L380 引用。依赖快照见 L480。
  undici-types@6.21.0:
    # 供 pnpm 核对 undici-types@6.21.0 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-iwDZqg0QAGrg9Rav5H4n0M64c3mkR59cJ6wQp+7C4nI0gsmExaedaYLNO44eT4AtBBwjbTiGPMlt2Md0T9H9JQ==}

  # 登记 util-deprecate@1.0.2，由 L468 引用。依赖快照见 L482。
  util-deprecate@1.0.2:
    # 供 pnpm 核对 util-deprecate@1.0.2 下载包的 SHA-512 完整性，摘要并非版本号。
    resolution: {integrity: sha512-EPD5q1uXyFxJpCrLnCc1nHnq3gOa6DZBocAIiI2TaSCA7VCJ1UJDMagCzIkXNsUYfD1daK//LTEQ8xiIbrHtcw==}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 256 | 登记 `playwright-core@1.66.1`，由 L31 引用。依赖快照见 L460。 |
| 257 | 供 pnpm 核对 `playwright-core@1.66.1` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 258 | `playwright-core@1.66.1` 声明适用的 Node 版本范围为 `>=20`。根项目另要求 Node ≥ 22。 |
| 259 | `playwright-core@1.66.1` 声明提供可执行命令。 |
| 260 | 空行，分隔相邻内容，不参与执行或配置。 |
| 261 | 登记 `progress@2.0.3`，由 L439 引用。依赖快照见 L462。 |
| 262 | 供 pnpm 核对 `progress@2.0.3` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 263 | `progress@2.0.3` 声明适用的 Node 版本范围为 `>=0.4.0`。根项目另要求 Node ≥ 22。 |
| 264 | 空行，分隔相邻内容，不参与执行或配置。 |
| 265 | 登记 `readable-stream@3.6.2`，由 L396 引用。依赖快照见 L464。 |
| 266 | 供 pnpm 核对 `readable-stream@3.6.2` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 267 | `readable-stream@3.6.2` 声明适用的 Node 版本范围为 `>= 6`。根项目另要求 Node ≥ 22。 |
| 268 | 空行，分隔相邻内容，不参与执行或配置。 |
| 269 | 登记 `safe-buffer@5.2.1`，由 L474 引用。依赖快照见 L470。 |
| 270 | 供 pnpm 核对 `safe-buffer@5.2.1` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 271 | 空行，分隔相邻内容，不参与执行或配置。 |
| 272 | 登记 `string_decoder@1.4.0`，由 L467 引用。依赖快照见 L472。 |
| 273 | 供 pnpm 核对 `string_decoder@1.4.0` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 274 | 空行，分隔相邻内容，不参与执行或配置。 |
| 275 | 登记 `typedarray@0.0.6`，由 L397 引用。依赖快照见 L476。 |
| 276 | 供 pnpm 核对 `typedarray@0.0.6` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 277 | 空行，分隔相邻内容，不参与执行或配置。 |
| 278 | 登记 `typescript@5.9.3`，由 L16 引用。依赖快照见 L478。 |
| 279 | 供 pnpm 核对 `typescript@5.9.3` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 280 | `typescript@5.9.3` 声明适用的 Node 版本范围为 `>=14.17`。根项目另要求 Node ≥ 22。 |
| 281 | `typescript@5.9.3` 声明提供可执行命令。 |
| 282 | 空行，分隔相邻内容，不参与执行或配置。 |
| 283 | 登记 `undici-types@6.21.0`，由 L380 引用。依赖快照见 L480。 |
| 284 | 供 pnpm 核对 `undici-types@6.21.0` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 285 | 空行，分隔相邻内容，不参与执行或配置。 |
| 286 | 登记 `util-deprecate@1.0.2`，由 L468 引用。依赖快照见 L482。 |
| 287 | 供 pnpm 核对 `util-deprecate@1.0.2` 下载包的 SHA-512 完整性，摘要并非版本号。 |
| 288 | 空行，分隔相邻内容，不参与执行或配置。 |

## HTTP 工具快照（L289–297）

```yaml
# 进入依赖快照。这里记录包之间具体的引用关系，空对象表示没有在此列出下游依赖。
snapshots:

  # @derhuerst/http-basic@8.2.4 的解析快照，包信息见 L39。
  '@derhuerst/http-basic@8.2.4':
    # 列出 @derhuerst/http-basic@8.2.4 实际解析到的直接依赖。
    dependencies:
      # @derhuerst/http-basic@8.2.4 引用 caseless@0.12.0。元数据见 L212，快照见 L390。
      caseless: 0.12.0
      # @derhuerst/http-basic@8.2.4 引用 concat-stream@2.0.0。元数据见 L215，快照见 L392。
      concat-stream: 2.0.0
      # @derhuerst/http-basic@8.2.4 引用 http-response-object@3.0.2。元数据见 L240，快照见 L443。
      http-response-object: 3.0.2
      # @derhuerst/http-basic@8.2.4 引用 parse-cache-control@1.0.1。元数据见 L253，快照见 L458。
      parse-cache-control: 1.0.1
```

| 行号 | 用法与作用 |
| ---: | --- |
| 289 | 进入依赖快照。这里记录包之间具体的引用关系，空对象表示没有在此列出下游依赖。 |
| 290 | 空行，分隔相邻内容，不参与执行或配置。 |
| 291 | `@derhuerst/http-basic@8.2.4` 的解析快照，包信息见 L39。 |
| 292 | 列出 `@derhuerst/http-basic@8.2.4` 实际解析到的直接依赖。 |
| 293 | `@derhuerst/http-basic@8.2.4` 引用 `caseless@0.12.0`。元数据见 L212，快照见 L390。 |
| 294 | `@derhuerst/http-basic@8.2.4` 引用 `concat-stream@2.0.0`。元数据见 L215，快照见 L392。 |
| 295 | `@derhuerst/http-basic@8.2.4` 引用 `http-response-object@3.0.2`。元数据见 L240，快照见 L443。 |
| 296 | `@derhuerst/http-basic@8.2.4` 引用 `parse-cache-control@1.0.1`。元数据见 L253，快照见 L458。 |
| 297 | 空行，分隔相邻内容，不参与执行或配置。 |

## 平台包快照上篇（L298–336）

```yaml
  # @esbuild/aix-ppc64@0.25.12 的解析快照，包信息见 L43。
  '@esbuild/aix-ppc64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L407。非目标平台可以跳过。
    optional: true

  # @esbuild/android-arm64@0.25.12 的解析快照，包信息见 L49。
  '@esbuild/android-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L409。非目标平台可以跳过。
    optional: true

  # @esbuild/android-arm@0.25.12 的解析快照，包信息见 L55。
  '@esbuild/android-arm@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L408。非目标平台可以跳过。
    optional: true

  # @esbuild/android-x64@0.25.12 的解析快照，包信息见 L61。
  '@esbuild/android-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L410。非目标平台可以跳过。
    optional: true

  # @esbuild/darwin-arm64@0.25.12 的解析快照，包信息见 L67。
  '@esbuild/darwin-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L411。非目标平台可以跳过。
    optional: true

  # @esbuild/darwin-x64@0.25.12 的解析快照，包信息见 L73。
  '@esbuild/darwin-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L412。非目标平台可以跳过。
    optional: true

  # @esbuild/freebsd-arm64@0.25.12 的解析快照，包信息见 L79。
  '@esbuild/freebsd-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L413。非目标平台可以跳过。
    optional: true

  # @esbuild/freebsd-x64@0.25.12 的解析快照，包信息见 L85。
  '@esbuild/freebsd-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L414。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-arm64@0.25.12 的解析快照，包信息见 L91。
  '@esbuild/linux-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L416。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-arm@0.25.12 的解析快照，包信息见 L97。
  '@esbuild/linux-arm@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L415。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-ia32@0.25.12 的解析快照，包信息见 L103。
  '@esbuild/linux-ia32@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L417。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-loong64@0.25.12 的解析快照，包信息见 L109。
  '@esbuild/linux-loong64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L418。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-mips64el@0.25.12 的解析快照，包信息见 L115。
  '@esbuild/linux-mips64el@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L419。非目标平台可以跳过。
    optional: true
```

| 行号 | 用法与作用 |
| ---: | --- |
| 298 | `@esbuild/aix-ppc64@0.25.12` 的解析快照，包信息见 L43。 |
| 299 | 此平台包是 esbuild 的可选依赖，参见 L407。非目标平台可以跳过。 |
| 300 | 空行，分隔相邻内容，不参与执行或配置。 |
| 301 | `@esbuild/android-arm64@0.25.12` 的解析快照，包信息见 L49。 |
| 302 | 此平台包是 esbuild 的可选依赖，参见 L409。非目标平台可以跳过。 |
| 303 | 空行，分隔相邻内容，不参与执行或配置。 |
| 304 | `@esbuild/android-arm@0.25.12` 的解析快照，包信息见 L55。 |
| 305 | 此平台包是 esbuild 的可选依赖，参见 L408。非目标平台可以跳过。 |
| 306 | 空行，分隔相邻内容，不参与执行或配置。 |
| 307 | `@esbuild/android-x64@0.25.12` 的解析快照，包信息见 L61。 |
| 308 | 此平台包是 esbuild 的可选依赖，参见 L410。非目标平台可以跳过。 |
| 309 | 空行，分隔相邻内容，不参与执行或配置。 |
| 310 | `@esbuild/darwin-arm64@0.25.12` 的解析快照，包信息见 L67。 |
| 311 | 此平台包是 esbuild 的可选依赖，参见 L411。非目标平台可以跳过。 |
| 312 | 空行，分隔相邻内容，不参与执行或配置。 |
| 313 | `@esbuild/darwin-x64@0.25.12` 的解析快照，包信息见 L73。 |
| 314 | 此平台包是 esbuild 的可选依赖，参见 L412。非目标平台可以跳过。 |
| 315 | 空行，分隔相邻内容，不参与执行或配置。 |
| 316 | `@esbuild/freebsd-arm64@0.25.12` 的解析快照，包信息见 L79。 |
| 317 | 此平台包是 esbuild 的可选依赖，参见 L413。非目标平台可以跳过。 |
| 318 | 空行，分隔相邻内容，不参与执行或配置。 |
| 319 | `@esbuild/freebsd-x64@0.25.12` 的解析快照，包信息见 L85。 |
| 320 | 此平台包是 esbuild 的可选依赖，参见 L414。非目标平台可以跳过。 |
| 321 | 空行，分隔相邻内容，不参与执行或配置。 |
| 322 | `@esbuild/linux-arm64@0.25.12` 的解析快照，包信息见 L91。 |
| 323 | 此平台包是 esbuild 的可选依赖，参见 L416。非目标平台可以跳过。 |
| 324 | 空行，分隔相邻内容，不参与执行或配置。 |
| 325 | `@esbuild/linux-arm@0.25.12` 的解析快照，包信息见 L97。 |
| 326 | 此平台包是 esbuild 的可选依赖，参见 L415。非目标平台可以跳过。 |
| 327 | 空行，分隔相邻内容，不参与执行或配置。 |
| 328 | `@esbuild/linux-ia32@0.25.12` 的解析快照，包信息见 L103。 |
| 329 | 此平台包是 esbuild 的可选依赖，参见 L417。非目标平台可以跳过。 |
| 330 | 空行，分隔相邻内容，不参与执行或配置。 |
| 331 | `@esbuild/linux-loong64@0.25.12` 的解析快照，包信息见 L109。 |
| 332 | 此平台包是 esbuild 的可选依赖，参见 L418。非目标平台可以跳过。 |
| 333 | 空行，分隔相邻内容，不参与执行或配置。 |
| 334 | `@esbuild/linux-mips64el@0.25.12` 的解析快照，包信息见 L115。 |
| 335 | 此平台包是 esbuild 的可选依赖，参见 L419。非目标平台可以跳过。 |
| 336 | 空行，分隔相邻内容，不参与执行或配置。 |

## 平台包快照下篇（L337–375）

```yaml
  # @esbuild/linux-ppc64@0.25.12 的解析快照，包信息见 L121。
  '@esbuild/linux-ppc64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L420。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-riscv64@0.25.12 的解析快照，包信息见 L127。
  '@esbuild/linux-riscv64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L421。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-s390x@0.25.12 的解析快照，包信息见 L133。
  '@esbuild/linux-s390x@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L422。非目标平台可以跳过。
    optional: true

  # @esbuild/linux-x64@0.25.12 的解析快照，包信息见 L139。
  '@esbuild/linux-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L423。非目标平台可以跳过。
    optional: true

  # @esbuild/netbsd-arm64@0.25.12 的解析快照，包信息见 L145。
  '@esbuild/netbsd-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L424。非目标平台可以跳过。
    optional: true

  # @esbuild/netbsd-x64@0.25.12 的解析快照，包信息见 L151。
  '@esbuild/netbsd-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L425。非目标平台可以跳过。
    optional: true

  # @esbuild/openbsd-arm64@0.25.12 的解析快照，包信息见 L157。
  '@esbuild/openbsd-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L426。非目标平台可以跳过。
    optional: true

  # @esbuild/openbsd-x64@0.25.12 的解析快照，包信息见 L163。
  '@esbuild/openbsd-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L427。非目标平台可以跳过。
    optional: true

  # @esbuild/openharmony-arm64@0.25.12 的解析快照，包信息见 L169。
  '@esbuild/openharmony-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L428。非目标平台可以跳过。
    optional: true

  # @esbuild/sunos-x64@0.25.12 的解析快照，包信息见 L175。
  '@esbuild/sunos-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L429。非目标平台可以跳过。
    optional: true

  # @esbuild/win32-arm64@0.25.12 的解析快照，包信息见 L181。
  '@esbuild/win32-arm64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L430。非目标平台可以跳过。
    optional: true

  # @esbuild/win32-ia32@0.25.12 的解析快照，包信息见 L187。
  '@esbuild/win32-ia32@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L431。非目标平台可以跳过。
    optional: true

  # @esbuild/win32-x64@0.25.12 的解析快照，包信息见 L193。
  '@esbuild/win32-x64@0.25.12':
    # 此平台包是 esbuild 的可选依赖，参见 L432。非目标平台可以跳过。
    optional: true
```

| 行号 | 用法与作用 |
| ---: | --- |
| 337 | `@esbuild/linux-ppc64@0.25.12` 的解析快照，包信息见 L121。 |
| 338 | 此平台包是 esbuild 的可选依赖，参见 L420。非目标平台可以跳过。 |
| 339 | 空行，分隔相邻内容，不参与执行或配置。 |
| 340 | `@esbuild/linux-riscv64@0.25.12` 的解析快照，包信息见 L127。 |
| 341 | 此平台包是 esbuild 的可选依赖，参见 L421。非目标平台可以跳过。 |
| 342 | 空行，分隔相邻内容，不参与执行或配置。 |
| 343 | `@esbuild/linux-s390x@0.25.12` 的解析快照，包信息见 L133。 |
| 344 | 此平台包是 esbuild 的可选依赖，参见 L422。非目标平台可以跳过。 |
| 345 | 空行，分隔相邻内容，不参与执行或配置。 |
| 346 | `@esbuild/linux-x64@0.25.12` 的解析快照，包信息见 L139。 |
| 347 | 此平台包是 esbuild 的可选依赖，参见 L423。非目标平台可以跳过。 |
| 348 | 空行，分隔相邻内容，不参与执行或配置。 |
| 349 | `@esbuild/netbsd-arm64@0.25.12` 的解析快照，包信息见 L145。 |
| 350 | 此平台包是 esbuild 的可选依赖，参见 L424。非目标平台可以跳过。 |
| 351 | 空行，分隔相邻内容，不参与执行或配置。 |
| 352 | `@esbuild/netbsd-x64@0.25.12` 的解析快照，包信息见 L151。 |
| 353 | 此平台包是 esbuild 的可选依赖，参见 L425。非目标平台可以跳过。 |
| 354 | 空行，分隔相邻内容，不参与执行或配置。 |
| 355 | `@esbuild/openbsd-arm64@0.25.12` 的解析快照，包信息见 L157。 |
| 356 | 此平台包是 esbuild 的可选依赖，参见 L426。非目标平台可以跳过。 |
| 357 | 空行，分隔相邻内容，不参与执行或配置。 |
| 358 | `@esbuild/openbsd-x64@0.25.12` 的解析快照，包信息见 L163。 |
| 359 | 此平台包是 esbuild 的可选依赖，参见 L427。非目标平台可以跳过。 |
| 360 | 空行，分隔相邻内容，不参与执行或配置。 |
| 361 | `@esbuild/openharmony-arm64@0.25.12` 的解析快照，包信息见 L169。 |
| 362 | 此平台包是 esbuild 的可选依赖，参见 L428。非目标平台可以跳过。 |
| 363 | 空行，分隔相邻内容，不参与执行或配置。 |
| 364 | `@esbuild/sunos-x64@0.25.12` 的解析快照，包信息见 L175。 |
| 365 | 此平台包是 esbuild 的可选依赖，参见 L429。非目标平台可以跳过。 |
| 366 | 空行，分隔相邻内容，不参与执行或配置。 |
| 367 | `@esbuild/win32-arm64@0.25.12` 的解析快照，包信息见 L181。 |
| 368 | 此平台包是 esbuild 的可选依赖，参见 L430。非目标平台可以跳过。 |
| 369 | 空行，分隔相邻内容，不参与执行或配置。 |
| 370 | `@esbuild/win32-ia32@0.25.12` 的解析快照，包信息见 L187。 |
| 371 | 此平台包是 esbuild 的可选依赖，参见 L431。非目标平台可以跳过。 |
| 372 | 空行，分隔相邻内容，不参与执行或配置。 |
| 373 | `@esbuild/win32-x64@0.25.12` 的解析快照，包信息见 L193。 |
| 374 | 此平台包是 esbuild 的可选依赖，参见 L432。非目标平台可以跳过。 |
| 375 | 空行，分隔相邻内容，不参与执行或配置。 |

## 类型、数据流和调试工具（L376–404）

```yaml
  # @types/node@10.17.60 的解析快照，包信息见 L199。此处没有下游依赖。
  '@types/node@10.17.60': {}

  # @types/node@22.20.8 的解析快照，包信息见 L202。
  '@types/node@22.20.8':
    # 列出 @types/node@22.20.8 实际解析到的直接依赖。
    dependencies:
      # @types/node@22.20.8 引用 undici-types@6.21.0。元数据见 L283，快照见 L480。
      undici-types: 6.21.0

  # agent-base@6.0.2 的解析快照，包信息见 L205。
  agent-base@6.0.2:
    # 列出 agent-base@6.0.2 实际解析到的直接依赖。
    dependencies:
      # agent-base@6.0.2 引用 debug@4.4.3。元数据见 L218，快照见 L399。
      debug: 4.4.3
    # 记录 agent-base@6.0.2 经下游依赖传递的同伴依赖名称。
    transitivePeerDependencies:
      # 沿依赖链关联到 debug 的可选 supports-color，见 L221–225。
      - supports-color

  # buffer-from@1.1.2 的解析快照，包信息见 L209。此处没有下游依赖。
  buffer-from@1.1.2: {}

  # caseless@0.12.0 的解析快照，包信息见 L212。此处没有下游依赖。
  caseless@0.12.0: {}

  # concat-stream@2.0.0 的解析快照，包信息见 L215。
  concat-stream@2.0.0:
    # 列出 concat-stream@2.0.0 实际解析到的直接依赖。
    dependencies:
      # concat-stream@2.0.0 引用 buffer-from@1.1.2。元数据见 L209，快照见 L388。
      buffer-from: 1.1.2
      # concat-stream@2.0.0 引用 inherits@2.0.4。元数据见 L247，快照见 L454。
      inherits: 2.0.4
      # concat-stream@2.0.0 引用 readable-stream@3.6.2。元数据见 L265，快照见 L464。
      readable-stream: 3.6.2
      # concat-stream@2.0.0 引用 typedarray@0.0.6。元数据见 L275，快照见 L476。
      typedarray: 0.0.6

  # debug@4.4.3 的解析快照，包信息见 L218。
  debug@4.4.3:
    # 列出 debug@4.4.3 实际解析到的直接依赖。
    dependencies:
      # debug@4.4.3 引用 ms@2.1.3。元数据见 L250，快照见 L456。
      ms: 2.1.3

  # env-paths@2.2.1 的解析快照，包信息见 L227。此处没有下游依赖。
  env-paths@2.2.1: {}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 376 | `@types/node@10.17.60` 的解析快照，包信息见 L199。此处没有下游依赖。 |
| 377 | 空行，分隔相邻内容，不参与执行或配置。 |
| 378 | `@types/node@22.20.8` 的解析快照，包信息见 L202。 |
| 379 | 列出 `@types/node@22.20.8` 实际解析到的直接依赖。 |
| 380 | `@types/node@22.20.8` 引用 `undici-types@6.21.0`。元数据见 L283，快照见 L480。 |
| 381 | 空行，分隔相邻内容，不参与执行或配置。 |
| 382 | `agent-base@6.0.2` 的解析快照，包信息见 L205。 |
| 383 | 列出 `agent-base@6.0.2` 实际解析到的直接依赖。 |
| 384 | `agent-base@6.0.2` 引用 `debug@4.4.3`。元数据见 L218，快照见 L399。 |
| 385 | 记录 `agent-base@6.0.2` 经下游依赖传递的同伴依赖名称。 |
| 386 | 沿依赖链关联到 debug 的可选 supports-color，见 L221–225。 |
| 387 | 空行，分隔相邻内容，不参与执行或配置。 |
| 388 | `buffer-from@1.1.2` 的解析快照，包信息见 L209。此处没有下游依赖。 |
| 389 | 空行，分隔相邻内容，不参与执行或配置。 |
| 390 | `caseless@0.12.0` 的解析快照，包信息见 L212。此处没有下游依赖。 |
| 391 | 空行，分隔相邻内容，不参与执行或配置。 |
| 392 | `concat-stream@2.0.0` 的解析快照，包信息见 L215。 |
| 393 | 列出 `concat-stream@2.0.0` 实际解析到的直接依赖。 |
| 394 | `concat-stream@2.0.0` 引用 `buffer-from@1.1.2`。元数据见 L209，快照见 L388。 |
| 395 | `concat-stream@2.0.0` 引用 `inherits@2.0.4`。元数据见 L247，快照见 L454。 |
| 396 | `concat-stream@2.0.0` 引用 `readable-stream@3.6.2`。元数据见 L265，快照见 L464。 |
| 397 | `concat-stream@2.0.0` 引用 `typedarray@0.0.6`。元数据见 L275，快照见 L476。 |
| 398 | 空行，分隔相邻内容，不参与执行或配置。 |
| 399 | `debug@4.4.3` 的解析快照，包信息见 L218。 |
| 400 | 列出 `debug@4.4.3` 实际解析到的直接依赖。 |
| 401 | `debug@4.4.3` 引用 `ms@2.1.3`。元数据见 L250，快照见 L456。 |
| 402 | 空行，分隔相邻内容，不参与执行或配置。 |
| 403 | `env-paths@2.2.1` 的解析快照，包信息见 L227。此处没有下游依赖。 |
| 404 | 空行，分隔相邻内容，不参与执行或配置。 |

## esbuild 的可选依赖表（L405–433）

```yaml
  # esbuild@0.25.12 的解析快照，包信息见 L231。
  esbuild@0.25.12:
    # 列出 esbuild 的可选平台包。安装时按各包的 CPU 和系统条件选择。
    optionalDependencies:
      # esbuild@0.25.12 引用 @esbuild/aix-ppc64@0.25.12。元数据见 L43，快照见 L298。
      '@esbuild/aix-ppc64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/android-arm@0.25.12。元数据见 L55，快照见 L304。
      '@esbuild/android-arm': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/android-arm64@0.25.12。元数据见 L49，快照见 L301。
      '@esbuild/android-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/android-x64@0.25.12。元数据见 L61，快照见 L307。
      '@esbuild/android-x64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/darwin-arm64@0.25.12。元数据见 L67，快照见 L310。
      '@esbuild/darwin-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/darwin-x64@0.25.12。元数据见 L73，快照见 L313。
      '@esbuild/darwin-x64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/freebsd-arm64@0.25.12。元数据见 L79，快照见 L316。
      '@esbuild/freebsd-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/freebsd-x64@0.25.12。元数据见 L85，快照见 L319。
      '@esbuild/freebsd-x64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-arm@0.25.12。元数据见 L97，快照见 L325。
      '@esbuild/linux-arm': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-arm64@0.25.12。元数据见 L91，快照见 L322。
      '@esbuild/linux-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-ia32@0.25.12。元数据见 L103，快照见 L328。
      '@esbuild/linux-ia32': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-loong64@0.25.12。元数据见 L109，快照见 L331。
      '@esbuild/linux-loong64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-mips64el@0.25.12。元数据见 L115，快照见 L334。
      '@esbuild/linux-mips64el': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-ppc64@0.25.12。元数据见 L121，快照见 L337。
      '@esbuild/linux-ppc64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-riscv64@0.25.12。元数据见 L127，快照见 L340。
      '@esbuild/linux-riscv64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-s390x@0.25.12。元数据见 L133，快照见 L343。
      '@esbuild/linux-s390x': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/linux-x64@0.25.12。元数据见 L139，快照见 L346。
      '@esbuild/linux-x64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/netbsd-arm64@0.25.12。元数据见 L145，快照见 L349。
      '@esbuild/netbsd-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/netbsd-x64@0.25.12。元数据见 L151，快照见 L352。
      '@esbuild/netbsd-x64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/openbsd-arm64@0.25.12。元数据见 L157，快照见 L355。
      '@esbuild/openbsd-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/openbsd-x64@0.25.12。元数据见 L163，快照见 L358。
      '@esbuild/openbsd-x64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/openharmony-arm64@0.25.12。元数据见 L169，快照见 L361。
      '@esbuild/openharmony-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/sunos-x64@0.25.12。元数据见 L175，快照见 L364。
      '@esbuild/sunos-x64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/win32-arm64@0.25.12。元数据见 L181，快照见 L367。
      '@esbuild/win32-arm64': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/win32-ia32@0.25.12。元数据见 L187，快照见 L370。
      '@esbuild/win32-ia32': 0.25.12
      # esbuild@0.25.12 引用 @esbuild/win32-x64@0.25.12。元数据见 L193，快照见 L373。
      '@esbuild/win32-x64': 0.25.12
```

| 行号 | 用法与作用 |
| ---: | --- |
| 405 | `esbuild@0.25.12` 的解析快照，包信息见 L231。 |
| 406 | 列出 esbuild 的可选平台包。安装时按各包的 CPU 和系统条件选择。 |
| 407 | `esbuild@0.25.12` 引用 `@esbuild/aix-ppc64@0.25.12`。元数据见 L43，快照见 L298。 |
| 408 | `esbuild@0.25.12` 引用 `@esbuild/android-arm@0.25.12`。元数据见 L55，快照见 L304。 |
| 409 | `esbuild@0.25.12` 引用 `@esbuild/android-arm64@0.25.12`。元数据见 L49，快照见 L301。 |
| 410 | `esbuild@0.25.12` 引用 `@esbuild/android-x64@0.25.12`。元数据见 L61，快照见 L307。 |
| 411 | `esbuild@0.25.12` 引用 `@esbuild/darwin-arm64@0.25.12`。元数据见 L67，快照见 L310。 |
| 412 | `esbuild@0.25.12` 引用 `@esbuild/darwin-x64@0.25.12`。元数据见 L73，快照见 L313。 |
| 413 | `esbuild@0.25.12` 引用 `@esbuild/freebsd-arm64@0.25.12`。元数据见 L79，快照见 L316。 |
| 414 | `esbuild@0.25.12` 引用 `@esbuild/freebsd-x64@0.25.12`。元数据见 L85，快照见 L319。 |
| 415 | `esbuild@0.25.12` 引用 `@esbuild/linux-arm@0.25.12`。元数据见 L97，快照见 L325。 |
| 416 | `esbuild@0.25.12` 引用 `@esbuild/linux-arm64@0.25.12`。元数据见 L91，快照见 L322。 |
| 417 | `esbuild@0.25.12` 引用 `@esbuild/linux-ia32@0.25.12`。元数据见 L103，快照见 L328。 |
| 418 | `esbuild@0.25.12` 引用 `@esbuild/linux-loong64@0.25.12`。元数据见 L109，快照见 L331。 |
| 419 | `esbuild@0.25.12` 引用 `@esbuild/linux-mips64el@0.25.12`。元数据见 L115，快照见 L334。 |
| 420 | `esbuild@0.25.12` 引用 `@esbuild/linux-ppc64@0.25.12`。元数据见 L121，快照见 L337。 |
| 421 | `esbuild@0.25.12` 引用 `@esbuild/linux-riscv64@0.25.12`。元数据见 L127，快照见 L340。 |
| 422 | `esbuild@0.25.12` 引用 `@esbuild/linux-s390x@0.25.12`。元数据见 L133，快照见 L343。 |
| 423 | `esbuild@0.25.12` 引用 `@esbuild/linux-x64@0.25.12`。元数据见 L139，快照见 L346。 |
| 424 | `esbuild@0.25.12` 引用 `@esbuild/netbsd-arm64@0.25.12`。元数据见 L145，快照见 L349。 |
| 425 | `esbuild@0.25.12` 引用 `@esbuild/netbsd-x64@0.25.12`。元数据见 L151，快照见 L352。 |
| 426 | `esbuild@0.25.12` 引用 `@esbuild/openbsd-arm64@0.25.12`。元数据见 L157，快照见 L355。 |
| 427 | `esbuild@0.25.12` 引用 `@esbuild/openbsd-x64@0.25.12`。元数据见 L163，快照见 L358。 |
| 428 | `esbuild@0.25.12` 引用 `@esbuild/openharmony-arm64@0.25.12`。元数据见 L169，快照见 L361。 |
| 429 | `esbuild@0.25.12` 引用 `@esbuild/sunos-x64@0.25.12`。元数据见 L175，快照见 L364。 |
| 430 | `esbuild@0.25.12` 引用 `@esbuild/win32-arm64@0.25.12`。元数据见 L181，快照见 L367。 |
| 431 | `esbuild@0.25.12` 引用 `@esbuild/win32-ia32@0.25.12`。元数据见 L187，快照见 L370。 |
| 432 | `esbuild@0.25.12` 引用 `@esbuild/win32-x64@0.25.12`。元数据见 L193，快照见 L373。 |
| 433 | 空行，分隔相邻内容，不参与执行或配置。 |

## FFmpeg 包与代理链（L434–453）

```yaml
  # ffmpeg-static@5.3.0 的解析快照，包信息见 L236。
  ffmpeg-static@5.3.0:
    # 列出 ffmpeg-static@5.3.0 实际解析到的直接依赖。
    dependencies:
      # ffmpeg-static@5.3.0 引用 @derhuerst/http-basic@8.2.4。元数据见 L39，快照见 L291。
      '@derhuerst/http-basic': 8.2.4
      # ffmpeg-static@5.3.0 引用 env-paths@2.2.1。元数据见 L227，快照见 L403。
      env-paths: 2.2.1
      # ffmpeg-static@5.3.0 引用 https-proxy-agent@5.0.1。元数据见 L243，快照见 L447。
      https-proxy-agent: 5.0.1
      # ffmpeg-static@5.3.0 引用 progress@2.0.3。元数据见 L261，快照见 L462。
      progress: 2.0.3
    # 记录 ffmpeg-static@5.3.0 经下游依赖传递的同伴依赖名称。
    transitivePeerDependencies:
      # 沿依赖链关联到 debug 的可选 supports-color，见 L221–225。
      - supports-color

  # http-response-object@3.0.2 的解析快照，包信息见 L240。
  http-response-object@3.0.2:
    # 列出 http-response-object@3.0.2 实际解析到的直接依赖。
    dependencies:
      # http-response-object@3.0.2 引用 @types/node@10.17.60。元数据见 L199，快照见 L376。
      '@types/node': 10.17.60

  # https-proxy-agent@5.0.1 的解析快照，包信息见 L243。
  https-proxy-agent@5.0.1:
    # 列出 https-proxy-agent@5.0.1 实际解析到的直接依赖。
    dependencies:
      # https-proxy-agent@5.0.1 引用 agent-base@6.0.2。元数据见 L205，快照见 L382。
      agent-base: 6.0.2
      # https-proxy-agent@5.0.1 引用 debug@4.4.3。元数据见 L218，快照见 L399。
      debug: 4.4.3
    # 记录 https-proxy-agent@5.0.1 经下游依赖传递的同伴依赖名称。
    transitivePeerDependencies:
      # 沿依赖链关联到 debug 的可选 supports-color，见 L221–225。
      - supports-color
```

| 行号 | 用法与作用 |
| ---: | --- |
| 434 | `ffmpeg-static@5.3.0` 的解析快照，包信息见 L236。 |
| 435 | 列出 `ffmpeg-static@5.3.0` 实际解析到的直接依赖。 |
| 436 | `ffmpeg-static@5.3.0` 引用 `@derhuerst/http-basic@8.2.4`。元数据见 L39，快照见 L291。 |
| 437 | `ffmpeg-static@5.3.0` 引用 `env-paths@2.2.1`。元数据见 L227，快照见 L403。 |
| 438 | `ffmpeg-static@5.3.0` 引用 `https-proxy-agent@5.0.1`。元数据见 L243，快照见 L447。 |
| 439 | `ffmpeg-static@5.3.0` 引用 `progress@2.0.3`。元数据见 L261，快照见 L462。 |
| 440 | 记录 `ffmpeg-static@5.3.0` 经下游依赖传递的同伴依赖名称。 |
| 441 | 沿依赖链关联到 debug 的可选 supports-color，见 L221–225。 |
| 442 | 空行，分隔相邻内容，不参与执行或配置。 |
| 443 | `http-response-object@3.0.2` 的解析快照，包信息见 L240。 |
| 444 | 列出 `http-response-object@3.0.2` 实际解析到的直接依赖。 |
| 445 | `http-response-object@3.0.2` 引用 `@types/node@10.17.60`。元数据见 L199，快照见 L376。 |
| 446 | 空行，分隔相邻内容，不参与执行或配置。 |
| 447 | `https-proxy-agent@5.0.1` 的解析快照，包信息见 L243。 |
| 448 | 列出 `https-proxy-agent@5.0.1` 实际解析到的直接依赖。 |
| 449 | `https-proxy-agent@5.0.1` 引用 `agent-base@6.0.2`。元数据见 L205，快照见 L382。 |
| 450 | `https-proxy-agent@5.0.1` 引用 `debug@4.4.3`。元数据见 L218，快照见 L399。 |
| 451 | 记录 `https-proxy-agent@5.0.1` 经下游依赖传递的同伴依赖名称。 |
| 452 | 沿依赖链关联到 debug 的可选 supports-color，见 L221–225。 |
| 453 | 空行，分隔相邻内容，不参与执行或配置。 |

## 其余运行库和开发工具（L454–482）

```yaml
  # inherits@2.0.4 的解析快照，包信息见 L247。此处没有下游依赖。
  inherits@2.0.4: {}

  # ms@2.1.3 的解析快照，包信息见 L250。此处没有下游依赖。
  ms@2.1.3: {}

  # parse-cache-control@1.0.1 的解析快照，包信息见 L253。此处没有下游依赖。
  parse-cache-control@1.0.1: {}

  # playwright-core@1.66.1 的解析快照，包信息见 L256。此处没有下游依赖。
  playwright-core@1.66.1: {}

  # progress@2.0.3 的解析快照，包信息见 L261。此处没有下游依赖。
  progress@2.0.3: {}

  # readable-stream@3.6.2 的解析快照，包信息见 L265。
  readable-stream@3.6.2:
    # 列出 readable-stream@3.6.2 实际解析到的直接依赖。
    dependencies:
      # readable-stream@3.6.2 引用 inherits@2.0.4。元数据见 L247，快照见 L454。
      inherits: 2.0.4
      # readable-stream@3.6.2 引用 string_decoder@1.4.0。元数据见 L272，快照见 L472。
      string_decoder: 1.4.0
      # readable-stream@3.6.2 引用 util-deprecate@1.0.2。元数据见 L286，快照见 L482。
      util-deprecate: 1.0.2

  # safe-buffer@5.2.1 的解析快照，包信息见 L269。此处没有下游依赖。
  safe-buffer@5.2.1: {}

  # string_decoder@1.4.0 的解析快照，包信息见 L272。
  string_decoder@1.4.0:
    # 列出 string_decoder@1.4.0 实际解析到的直接依赖。
    dependencies:
      # string_decoder@1.4.0 引用 safe-buffer@5.2.1。元数据见 L269，快照见 L470。
      safe-buffer: 5.2.1

  # typedarray@0.0.6 的解析快照，包信息见 L275。此处没有下游依赖。
  typedarray@0.0.6: {}

  # typescript@5.9.3 的解析快照，包信息见 L278。此处没有下游依赖。
  typescript@5.9.3: {}

  # undici-types@6.21.0 的解析快照，包信息见 L283。此处没有下游依赖。
  undici-types@6.21.0: {}

  # util-deprecate@1.0.2 的解析快照，包信息见 L286。此处没有下游依赖。
  util-deprecate@1.0.2: {}
```

| 行号 | 用法与作用 |
| ---: | --- |
| 454 | `inherits@2.0.4` 的解析快照，包信息见 L247。此处没有下游依赖。 |
| 455 | 空行，分隔相邻内容，不参与执行或配置。 |
| 456 | `ms@2.1.3` 的解析快照，包信息见 L250。此处没有下游依赖。 |
| 457 | 空行，分隔相邻内容，不参与执行或配置。 |
| 458 | `parse-cache-control@1.0.1` 的解析快照，包信息见 L253。此处没有下游依赖。 |
| 459 | 空行，分隔相邻内容，不参与执行或配置。 |
| 460 | `playwright-core@1.66.1` 的解析快照，包信息见 L256。此处没有下游依赖。 |
| 461 | 空行，分隔相邻内容，不参与执行或配置。 |
| 462 | `progress@2.0.3` 的解析快照，包信息见 L261。此处没有下游依赖。 |
| 463 | 空行，分隔相邻内容，不参与执行或配置。 |
| 464 | `readable-stream@3.6.2` 的解析快照，包信息见 L265。 |
| 465 | 列出 `readable-stream@3.6.2` 实际解析到的直接依赖。 |
| 466 | `readable-stream@3.6.2` 引用 `inherits@2.0.4`。元数据见 L247，快照见 L454。 |
| 467 | `readable-stream@3.6.2` 引用 `string_decoder@1.4.0`。元数据见 L272，快照见 L472。 |
| 468 | `readable-stream@3.6.2` 引用 `util-deprecate@1.0.2`。元数据见 L286，快照见 L482。 |
| 469 | 空行，分隔相邻内容，不参与执行或配置。 |
| 470 | `safe-buffer@5.2.1` 的解析快照，包信息见 L269。此处没有下游依赖。 |
| 471 | 空行，分隔相邻内容，不参与执行或配置。 |
| 472 | `string_decoder@1.4.0` 的解析快照，包信息见 L272。 |
| 473 | 列出 `string_decoder@1.4.0` 实际解析到的直接依赖。 |
| 474 | `string_decoder@1.4.0` 引用 `safe-buffer@5.2.1`。元数据见 L269，快照见 L470。 |
| 475 | 空行，分隔相邻内容，不参与执行或配置。 |
| 476 | `typedarray@0.0.6` 的解析快照，包信息见 L275。此处没有下游依赖。 |
| 477 | 空行，分隔相邻内容，不参与执行或配置。 |
| 478 | `typescript@5.9.3` 的解析快照，包信息见 L278。此处没有下游依赖。 |
| 479 | 空行，分隔相邻内容，不参与执行或配置。 |
| 480 | `undici-types@6.21.0` 的解析快照，包信息见 L283。此处没有下游依赖。 |
| 481 | 空行，分隔相邻内容，不参与执行或配置。 |
| 482 | `util-deprecate@1.0.2` 的解析快照，包信息见 L286。此处没有下游依赖。 |
