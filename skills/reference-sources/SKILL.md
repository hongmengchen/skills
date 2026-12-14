---
name: reference-sources
description: 查找和阅读当前设备集中存放的外部参考源码。用于开发时借鉴已有开源项目或其他外部代码，以及登记、查看或更新本机参考源码目录。
metadata:
  category: tools
---

# 查阅本机参考源码

参考目录是集中存放已有源码的父目录，例如 `C:\2-code\_refs`。一个设备可以登记多个目录。路径列表以 JSON 保存到当前用户的 `~/.config/hmck/reference-sources/paths.json`，各设备独立登记。

## 查找和使用

1. 用 `-List` 读取已登记路径。若用户已直接给出本次要看的源码路径，可以先查阅该路径。只有用户提出登记，或确认要把本次路径保存下来时，才写入配置。
2. 检查哪些目录当前可访问，在其中按项目名或相关文件名定位源码。如果没有已登记路径、现有目录均不可用，或现有目录找不到本次需要的项目，请工程师提供当前设备上的参考目录绝对路径，可提供多个。可以问「这次要参考的源码放在哪个目录？可以发一个或多个绝对路径。要我把这些路径也登记下来，供下次使用吗？」收到路径后继续查阅。若用户同意登记，同一轮即可用 `-Path` 保存。如果配置读取失败，先指出错误，再请用户确认如何修复。
3. 打开源码前，用一句进度更新报出实际将读取的项目路径和关注点。例如「我正在查阅 `C:\2-code\_refs\hono` 里的源码，重点看它如何组织路由和中间件。」只读取与当前任务相关的内容，把修改留在当前开发项目。需要引用参考实现时，给出项目名和相关文件位置。

## 登记和更新

用 PowerShell 7 运行技能同目录下的 [脚本](scripts/reference-paths.ps1)。下面的命令假设工作目录是本技能目录。

```powershell
./scripts/reference-paths.ps1 -List
./scripts/reference-paths.ps1
./scripts/reference-paths.ps1 -Replace
./scripts/reference-paths.ps1 -Path 'C:\2-code\_refs', 'D:\code\examples'
./scripts/reference-paths.ps1 -Replace -Path @()
```

直接运行时可逐行输入绝对路径，输入空行后保存。默认追加并去重。要编辑或移除已有条目，用 `-Replace` 输入更新后的完整列表。交互时直接输入空行会取消写入。要清空列表，可显式传入 `-Replace -Path @()`。Agent 已从用户获得要登记的确切路径时，可以用 `-Path` 直接传入。
