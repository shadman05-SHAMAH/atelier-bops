$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$target = Join-Path $PSScriptRoot '..\desktop\atelier-studio.ico'
$target = [IO.Path]::GetFullPath($target)
$bitmap = New-Object System.Drawing.Bitmap 64, 64
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::FromArgb(22, 39, 52))
$cream = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(243, 238, 220)), 3
$accent = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(217, 164, 85))
$graphics.DrawRectangle($cream, 13, 13, 38, 38)
$graphics.DrawLine($cream, 32, 14, 32, 49)
$graphics.DrawLine($cream, 14, 31, 50, 31)
$graphics.FillEllipse($accent, 37, 37, 10, 10)
$icon = [System.Drawing.Icon]::FromHandle($bitmap.GetHicon())
$stream = [IO.File]::Create($target)
$icon.Save($stream)
$stream.Dispose()
$icon.Dispose()
$accent.Dispose()
$cream.Dispose()
$graphics.Dispose()
$bitmap.Dispose()
