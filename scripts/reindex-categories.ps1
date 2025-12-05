# Reindex Articles with Checkpoint
# This script reindexes all articles with progress saving
# If interrupted, rerun to resume from checkpoint

$checkpointFile = ".\reindex_checkpoint.json"
$batchSize = 50000
$apiUrl = "http://localhost:5010/api/search/bulk-index-by-id"

# Load checkpoint or start from 0
if (Test-Path $checkpointFile) {
    $checkpoint = Get-Content $checkpointFile | ConvertFrom-Json
    $lastId = $checkpoint.lastId
    $totalProcessed = $checkpoint.totalProcessed
    Write-Host "Resuming from checkpoint: lastId=$lastId, total=$totalProcessed" -ForegroundColor Yellow
}
else {
    $lastId = 0
    $totalProcessed = 0
    Write-Host "Starting reindex from beginning" -ForegroundColor Green
}

$startTime = Get-Date
$done = $false

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "ELASTICSEARCH REINDEX - TECDOC CATEGORIES" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "Batch size: $batchSize articles" -ForegroundColor Gray
Write-Host "Checkpoint: $checkpointFile" -ForegroundColor Gray
Write-Host "To stop: Ctrl+C (progress will be saved)" -ForegroundColor Gray
Write-Host "============================================================" -ForegroundColor Cyan

try {
    while (-not $done) {
        $batchStart = Get-Date
        
        try {
            $result = Invoke-RestMethod -Method POST -Uri "$apiUrl`?batch=$batchSize&lastId=$lastId" -TimeoutSec 300
        }
        catch {
            Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
            Write-Host "Waiting 10s before retry..." -ForegroundColor Yellow
            Start-Sleep -Seconds 10
            continue
        }
        
        $batchDuration = (Get-Date) - $batchStart
        $totalProcessed += $result.count
        $done = $result.done
        
        # Save checkpoint
        @{
            lastId         = $result.nextLastId
            totalProcessed = $totalProcessed
            lastUpdate     = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        } | ConvertTo-Json | Set-Content $checkpointFile
        
        # Calculate progress (6.7M articles estimated)
        $estimatedTotal = 6700000
        $progress = [math]::Round(($totalProcessed / $estimatedTotal) * 100, 1)
        $elapsed = (Get-Date) - $startTime
        $rate = if ($elapsed.TotalSeconds -gt 0) { [math]::Round($totalProcessed / $elapsed.TotalSeconds, 0) } else { 0 }
        $remaining = if ($rate -gt 0) { [math]::Round(($estimatedTotal - $totalProcessed) / $rate / 60, 1) } else { "?" }
        
        # Show progress
        $timestamp = Get-Date -Format "HH:mm:ss"
        Write-Host "[$timestamp] Batch: $($result.count) | Total: $($totalProcessed.ToString('N0')) | Progress: $progress% | ~$remaining min left" -ForegroundColor White
        
        $lastId = $result.nextLastId
    }
    
    Write-Host "`n============================================================" -ForegroundColor Green
    Write-Host "REINDEX COMPLETE!" -ForegroundColor Green
    Write-Host "============================================================" -ForegroundColor Green
    Write-Host "Total articles: $($totalProcessed.ToString('N0'))" -ForegroundColor Cyan
    Write-Host "Duration: $([math]::Round($elapsed.TotalMinutes, 1)) minutes" -ForegroundColor Cyan
    
    # Clean checkpoint after success
    Remove-Item $checkpointFile -Force -ErrorAction SilentlyContinue
    Write-Host "Checkpoint cleaned" -ForegroundColor Gray
    
}
catch {
    Write-Host "`nInterruption detected" -ForegroundColor Yellow
    Write-Host "Checkpoint saved: $checkpointFile" -ForegroundColor Yellow
    Write-Host "Rerun this script to resume" -ForegroundColor Cyan
}
