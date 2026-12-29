Option Explicit
Dim fso, shell, folder, nodePath, userProfile, command
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")
folder = fso.GetParentFolderName(WScript.ScriptFullName)
userProfile = shell.ExpandEnvironmentStrings("%USERPROFILE%")
nodePath = userProfile & "\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
If Not fso.FileExists(nodePath) Then nodePath = "node.exe"
command = Chr(34) & nodePath & Chr(34) & " " & Chr(34) & folder & "\bridge.mjs" & Chr(34)
shell.CurrentDirectory = folder
shell.Run command, 0, False
