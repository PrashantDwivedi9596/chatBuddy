# Quick PowerShell test for Gemini API
# Usage: .\test-api.ps1

$apiKey = $env:GEMINI_API_KEY

if (-not $apiKey) {
    Write-Host "Error: GEMINI_API_KEY not set" -ForegroundColor Red
    Write-Host "Set it with: `$env:GEMINI_API_KEY='your_key_here'" -ForegroundColor Yellow
    exit 1
}

Write-Host "Testing Gemini API..." -ForegroundColor Cyan
Write-Host "API Key: $($apiKey.Substring(0, 10))..." -ForegroundColor Gray
Write-Host ""

$model = "gemini-flash-latest"
$url = "https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=$apiKey"

$headers = @{
    "Content-Type" = "application/json"
}

$body = @{
    contents = @(
        @{
            parts = @(
                @{
                    text = "Say hello in one sentence."
                }
            )
        }
    )
} | ConvertTo-Json -Depth 10

try {
    $response = Invoke-RestMethod -Uri $url -Method Post -Headers $headers -Body $body -ErrorAction Stop

    Write-Host "Success! API Key is working." -ForegroundColor Green
    Write-Host ""
    Write-Host "Response:" -ForegroundColor Cyan
    Write-Host $response.candidates[0].content.parts[0].text -ForegroundColor White
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 429) {
        Write-Host "Rate limit exceeded (429)" -ForegroundColor Yellow
        Write-Host "Your API key is VALID, but you need to wait a bit." -ForegroundColor Green
        Write-Host ""
        Write-Host "This means your API key is working correctly!" -ForegroundColor Cyan
        Write-Host "Just wait a few seconds and try again." -ForegroundColor Gray
    } else {
        Write-Host "Error occurred:" -ForegroundColor Red
        Write-Host $_.Exception.Message -ForegroundColor Red
        if ($_.ErrorDetails.Message) {
            Write-Host ""
            Write-Host "Details:" -ForegroundColor Yellow
            Write-Host $_.ErrorDetails.Message -ForegroundColor Yellow
        }
    }
}
