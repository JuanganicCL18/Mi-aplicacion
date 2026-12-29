$ErrorActionPreference = 'Stop'
$source = @'
using System;
using System.Runtime.InteropServices;
public static class SigboyMouse {
    [StructLayout(LayoutKind.Sequential)] public struct POINT { public int X; public int Y; }
    [DllImport("user32.dll")] public static extern bool GetCursorPos(out POINT point);
    [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y);
    [DllImport("user32.dll")] public static extern void mouse_event(uint flags, uint dx, uint dy, int data, UIntPtr extraInfo);
    public static void Move(int dx, int dy) {
        POINT point;
        if (GetCursorPos(out point)) SetCursorPos(point.X + dx, point.Y + dy);
    }
}
'@
Add-Type -TypeDefinition $source -ErrorAction Stop
$LEFT_DOWN = 0x0002; $LEFT_UP = 0x0004; $RIGHT_DOWN = 0x0008; $RIGHT_UP = 0x0010; $WHEEL = 0x0800
while ($null -ne ($line = [Console]::In.ReadLine())) {
    try {
        $parts = $line.Split('|')
        switch ($parts[0]) {
            'move' {
                $dx = [Math]::Max(-250, [Math]::Min(250, [int]$parts[1]))
                $dy = [Math]::Max(-250, [Math]::Min(250, [int]$parts[2]))
                [SigboyMouse]::Move($dx, $dy)
            }
            'click' {
                if ($parts[1] -eq 'right') { [SigboyMouse]::mouse_event($RIGHT_DOWN,0,0,0,[UIntPtr]::Zero); [SigboyMouse]::mouse_event($RIGHT_UP,0,0,0,[UIntPtr]::Zero) }
                else { [SigboyMouse]::mouse_event($LEFT_DOWN,0,0,0,[UIntPtr]::Zero); [SigboyMouse]::mouse_event($LEFT_UP,0,0,0,[UIntPtr]::Zero) }
            }
            'scroll' {
                $amount = [Math]::Max(-1200, [Math]::Min(1200, [int]$parts[1]))
                [SigboyMouse]::mouse_event($WHEEL,0,0,$amount,[UIntPtr]::Zero)
            }
        }
    } catch { [Console]::Error.WriteLine($_.Exception.Message) }
}
