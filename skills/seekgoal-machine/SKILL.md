---
name: seekgoal-machine
description: >-
  使用 SeekGoal CLI 安装、注册、检查、启动、停止、重启、升级和卸载本机 Daemon，
  管理本机工具与 Codex Home，区分交互界面与后台服务入口。由 seekgoal-use 加载。
metadata:
  category: seekgoal
---

# 本机 Machine 与 Daemon

先应用 `seekgoal-use`。命令作用于运行 CLI 的本机，不是任意远端 machineId。
参数与平台选项见 [命令参考](references/commands.md)。
远端维护应使用另外获得授权的远程通道；不能靠本机命令推断远端状态。

## 先检查

```sh
seekgoal version
seekgoal machine status --profile <profile>
seekgoal machine tools --profile <profile>
```

确认 CLI 路径、profile、实际数据目录、Daemon 版本、进程、注册与心跳。
默认 profile 为 canary，不同 profile 的状态和安装目录要分别核对。
`machine` 无子命令和 `tui` 可能进入交互界面；Agent 使用明确的非交互子命令。
`run`、`tray`、`prefetch-update` 是内部服务入口，不直接启动替代正常生命周期管理。

## 安装与注册

```sh
seekgoal machine install --profile <profile>
seekgoal machine setup --profile <profile> --url <serviceUrl>
seekgoal machine start --profile <profile>
```

install 下载并校验发布包，保留已有注册。setup 首次注册并配置用户自动启动，
enrollment key 由隐藏终端输入；需要用户输入时说明该手动步骤，不让用户发到聊天。
已注册机器不重复 setup；仅在保存的授权失效且持有有效 enrollment key 时用 `--re-enroll`。
Linux 的 linger 通过明确的 `--linger` 启用，不擅自扩大常驻范围。

## 维护与升级

```sh
seekgoal machine stop --profile <profile>
seekgoal machine restart --profile <profile>
seekgoal machine update --profile <profile>
```

先查 pending claim、运行 Action、用户会话和交付。stop/update 会拒绝中断活动；
不要通过杀进程、修改状态或强制覆盖程序绕过。等待空闲或处理用户授权的具体阻塞。
更新可按帮助指定渠道或固定 manifest；不猜测下载地址，不跳过包校验。
自动更新只在空闲时应用，命令返回成功后仍需重读版本、注册与心跳。

`machine tools` 可检查/升级帮助列出的工具；执行升级会改变本机环境，按用户授权选择。
`machine codex-home init` 初始化可选机器级 Codex Home，保留已有配置和凭据。
`machine uninstall` 移除程序和自动启动，保留数据及线上 Machine；它不删除平台资源。

## 结果与排障

区分程序已安装、服务已启动、机器已注册、心跳正常、Harness 可用以及 Action 真正成功。
检查日志只取相关时间窗口并脱敏；machine 配置、环境及进程参数可能含凭据。
Windows 按用户服务/启动器路径核对；Linux 按实际用户的 systemd 服务核对。
维护超时先读现状再重试，不重复注册或并发升级。
