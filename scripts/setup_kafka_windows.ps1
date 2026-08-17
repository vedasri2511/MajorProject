# PowerShell script to set up and run Apache Kafka on Windows locally without Docker

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Split-Path -Parent $ScriptDir
Set-Location $RootDir

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Setting up Apache Kafka (KRaft Mode) for Windows" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Check if kafka directory exists
if (-not (Test-Path "$RootDir/kafka")) {
    if (-not (Test-Path "$RootDir/kafka.tgz")) {
        Write-Host "`n[1/3] Downloading Apache Kafka 4.1.2 binary from Apache CDN..." -ForegroundColor Yellow
        curl.exe -L -C - -o "$RootDir/kafka.tgz" "https://downloads.apache.org/kafka/4.1.2/kafka_2.13-4.1.2.tgz"
    }

    Write-Host "`n[2/3] Extracting Apache Kafka..." -ForegroundColor Yellow
    tar -xzf "$RootDir/kafka.tgz"
    $extractedFolder = Get-ChildItem -Directory -Path "$RootDir" -Filter "kafka_2.13-*" | Select-Object -First 1
    if ($extractedFolder) {
        Rename-Item -Path $extractedFolder.FullName -NewName "kafka"
    }
}

# 2. Format KRaft storage if not already formatted
$KraftDataDir = "$RootDir/kafka/kraft-logs"
if (-not (Test-Path $KraftDataDir)) {
    Write-Host "`n[3/3] Formatting KRaft storage..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $KraftDataDir -Force | Out-Null
    
    # Configure log directory to be inside workspace
    $ConfigFile = "$RootDir/kafka/config/kraft/server.properties"
    $ConfigContent = Get-Content $ConfigFile -Raw
    $EscapedPath = $KraftDataDir.Replace("\", "/")
    $ConfigContent = $ConfigContent -replace "log.dirs=.*", "log.dirs=$EscapedPath"
    Set-Content -Path $ConfigFile -Value $ConfigContent

    # Generate Cluster ID and format
    $ClusterId = cmd.exe /c "$RootDir\kafka\bin\windows\kafka-storage.bat random-uuid"
    $ClusterId = $ClusterId.Trim()
    Write-Host "Generated Cluster ID: $ClusterId" -ForegroundColor Cyan
    cmd.exe /c "$RootDir\kafka\bin\windows\kafka-storage.bat format -t $ClusterId -c $ConfigFile"
}

# 3. Update .env to enable Kafka
$EnvFile = "$RootDir/.env"
if (Test-Path $EnvFile) {
    $EnvContent = Get-Content $EnvFile -Raw
    if ($EnvContent -match "KAFKA_BOOTSTRAP_SERVERS=") {
        $EnvContent = $EnvContent -replace "KAFKA_BOOTSTRAP_SERVERS=.*", "KAFKA_BOOTSTRAP_SERVERS=localhost:9092"
        Set-Content -Path $EnvFile -Value $EnvContent
        Write-Host "`nUpdated .env: KAFKA_BOOTSTRAP_SERVERS=localhost:9092" -ForegroundColor Green
    }
}

Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host " Starting Apache Kafka Broker on localhost:9092..." -ForegroundColor Green
Write-Host " Press Ctrl+C to stop Kafka." -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

cmd.exe /c "$RootDir\kafka\bin\windows\kafka-server-start.bat $RootDir\kafka\config\kraft\server.properties"
