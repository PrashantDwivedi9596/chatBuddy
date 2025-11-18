# Test Gemini API Key
$apiKey = $env:GEMINI_API_KEY

if (-not $apiKey) {
    Write-Host "Error: GEMINI_API_KEY environment variable is not set" -ForegroundColor Red
    Write-Host "Set it with: `$env:GEMINI_API_KEY='your_api_key_here'" -ForegroundColor Yellow
    exit 1
}

Write-Host "Testing Gemini API with key: $($apiKey.Substring(0, 10))..." -ForegroundColor Cyan

$url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=$apiKey"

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

    Write-Host "`n✅ Success! API Key is working." -ForegroundColor Green
    Write-Host "`nResponse:" -ForegroundColor Cyan
    Write-Host $response.candidates[0].content.parts[0].text -ForegroundColor White
} catch {
    Write-Host "`n❌ Error occurred:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red

    if ($_.ErrorDetails.Message) {
        Write-Host "`nDetails:" -ForegroundColor Yellow
        Write-Host $_.ErrorDetails.Message -ForegroundColor Yellow
    }
}

