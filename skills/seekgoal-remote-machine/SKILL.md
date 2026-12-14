---
name: seekgoal-remote-machine
description: 通过 SSH 诊断或维护 SeekGoal 远端 Machine、Daemon 和执行环境时使用。
metadata:
  category: seekgoal
---

# SeekGoal 远端机器

先核对用户指定的 Machine、地址、账号及主机密钥；通过网络连通性、SSH 握手和非交互认证分别判断连接阶段。优先读取问题所需的日志和进程状态，区分 SSH 会话环境与 Daemon 运行环境；维护操作仅在已有授权范围内执行。不要输出凭据、私钥、令牌或完整环境配置。

公司环境和目标机器信息见 项目内的 `docs/remote-machine-access.md`，Windows SSH 排障按需读取其中链接的参考文档。连接超时后先核实目标侧结果，再决定是否重试有副作用的操作。
