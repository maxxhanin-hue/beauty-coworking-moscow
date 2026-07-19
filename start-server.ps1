$root = $PSScriptRoot
$port = 8080
$url = "http://localhost:$port/"

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($url)
$listener.Start()

Write-Host ""
Write-Host "Glow Loft local server started" -ForegroundColor Magenta
Write-Host "Open in browser: $url" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop" -ForegroundColor DarkGray
Write-Host ""

Start-Process $url

$mimes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".svg"  = "image/svg+xml"
  ".ico"  = "image/x-icon"
}

function Send-Response($context, $status, $contentType, $bytes) {
  $response = $context.Response
  $response.StatusCode = $status
  $response.ContentType = $contentType
  $response.ContentLength64 = $bytes.Length
  $response.OutputStream.Write($bytes, 0, $bytes.Length)
  $response.OutputStream.Close()
}

while ($listener.IsListening) {
  $context = $listener.GetContext()
  $path = $context.Request.Url.LocalPath

  if ($path -eq "/") {
    $path = "/index.html"
  }

  $relative = $path.TrimStart("/").Replace("/", [IO.Path]::DirectorySeparatorChar)
  $file = Join-Path $root $relative

  if (-not (Test-Path $file -PathType Leaf)) {
    $notFound = [Text.Encoding]::UTF8.GetBytes("404 Not Found")
    Send-Response $context 404 "text/plain; charset=utf-8" $notFound
    continue
  }

  $ext = [IO.Path]::GetExtension($file).ToLower()
  $mime = if ($mimes.ContainsKey($ext)) { $mimes[$ext] } else { "application/octet-stream" }
  $bytes = [IO.File]::ReadAllBytes($file)
  Send-Response $context 200 $mime $bytes
}
