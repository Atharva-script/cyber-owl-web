# Cyber Owl - Quick Build & Deploy Script for Windows
# Run this script: .\deploy.ps1

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Cyber Owl - Production Build" -ForegroundColor Cyan
Write-Host "  Domain: http://cyberowl1.online" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
Write-Host "Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✓ Node.js version: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Node.js is not installed. Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check if build already exists
if (Test-Path "dist") {
    Write-Host ""
    Write-Host "Build folder already exists. Rebuilding..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force dist
}

# Run production build
Write-Host ""
Write-Host "Building production bundle..." -ForegroundColor Yellow
Write-Host "This may take a moment..." -ForegroundColor Gray
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Build completed successfully!" -ForegroundColor Green
    Write-Host ""
    
    # Show build stats
    Write-Host "=====================================" -ForegroundColor Cyan
    Write-Host "  Build Output" -ForegroundColor Cyan
    Write-Host "=====================================" -ForegroundColor Cyan
    
    if (Test-Path "dist") {
        $distSize = (Get-ChildItem -Path "dist" -Recurse | Measure-Object -Property Length -Sum).Sum
        $distSizeMB = [math]::Round($distSize / 1MB, 2)
        Write-Host "Total size: $distSizeMB MB" -ForegroundColor White
        Write-Host ""
        Write-Host "Files in dist folder:" -ForegroundColor White
        Get-ChildItem -Path "dist" | Format-Table Name, Length -AutoSize
    }
    
    Write-Host ""
    Write-Host "=====================================" -ForegroundColor Cyan
    Write-Host "  Next Steps" -ForegroundColor Cyan
    Write-Host "=====================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Your production build is ready in the 'dist' folder!" -ForegroundColor Green
    Write-Host ""
    Write-Host "To deploy to http://cyberowl1.online:" -ForegroundColor White
    Write-Host ""
    Write-Host "1. Upload the 'dist' folder contents to your web server" -ForegroundColor Yellow
    Write-Host "   └─ Use FTP/SFTP client (FileZilla, WinSCP, etc.)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Upload the 'server' folder to your backend server" -ForegroundColor Yellow
    Write-Host "   └─ Install dependencies: cd server && npm install" -ForegroundColor Gray
    Write-Host ""
    Write-Host "3. Configure environment variables" -ForegroundColor Yellow
    Write-Host "   └─ See BUILD-SUMMARY.md for details" -ForegroundColor Gray
    Write-Host ""
    Write-Host "4. Set up web server (Nginx/Apache)" -ForegroundColor Yellow
    Write-Host "   └─ Use nginx.conf or .htaccess template" -ForegroundColor Gray
    Write-Host ""
    Write-Host "5. Install SSL certificate (HTTPS)" -ForegroundColor Yellow
    Write-Host "   └─ Use Let's Encrypt (certbot) for free SSL" -ForegroundColor Gray
    Write-Host ""
    Write-Host "=====================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📖 For detailed instructions, see:" -ForegroundColor White
    Write-Host "   - BUILD-SUMMARY.md (complete guide)" -ForegroundColor Cyan
    Write-Host "   - DEPLOYMENT.md (detailed steps)" -ForegroundColor Cyan
    Write-Host "   - DEPLOY-CHECKLIST.md (quick checklist)" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "🚀 Good luck with your deployment!" -ForegroundColor Green
    Write-Host ""
    
} else {
    Write-Host ""
    Write-Host "✗ Build failed. Please check the error messages above." -ForegroundColor Red
    Write-Host ""
    exit 1
}

# Optional: Create a ZIP file for easy upload
Write-Host "Would you like to create a ZIP file for easy upload? (Y/N): " -ForegroundColor Yellow -NoNewline
$createZip = Read-Host

if ($createZip -eq "Y" -or $createZip -eq "y") {
    Write-Host ""
    Write-Host "Creating ZIP file..." -ForegroundColor Yellow
    
    $zipPath = "cyber-owl-production-build.zip"
    
    if (Test-Path $zipPath) {
        Remove-Item $zipPath
    }
    
    Compress-Archive -Path "dist\*" -DestinationPath $zipPath
    
    Write-Host "✓ ZIP file created: $zipPath" -ForegroundColor Green
    Write-Host "  You can now upload this file to your server!" -ForegroundColor White
    Write-Host ""
}

Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
