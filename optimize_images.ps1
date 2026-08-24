[void][System.Reflection.Assembly]::LoadWithPartialName("System.Drawing")

function Resize-And-Compress-Image {
    param (
        [string]$sourcePath,
        [string]$targetPath,
        [int]$maxWidth,
        [string]$format = "JPEG",
        [int]$quality = 75
    )

    try {
        if (-not (Test-Path $sourcePath)) {
            Write-Host "Source file not found: $sourcePath"
            return
        }

        # Load image
        $img = [System.Drawing.Image]::FromFile($sourcePath)
        
        $srcWidth = $img.Width
        $srcHeight = $img.Height
        $newWidth = $srcWidth
        $newHeight = $srcHeight

        # Calculate proportional size if it exceeds maxWidth
        if ($srcWidth -gt $maxWidth) {
            $ratio = $maxWidth / $srcWidth
            $newWidth = $maxWidth
            $newHeight = [int]($srcHeight * $ratio)
        }

        # Create bitmap with new size
        $bmp = New-Object System.Drawing.Bitmap($newWidth, $newHeight)
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        
        # High quality scaling settings
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality

        # Draw source image onto the new canvas
        $g.DrawImage($img, 0, 0, $newWidth, $newHeight)

        # Cleanup graphics and source image
        $g.Dispose()
        $img.Dispose()

        # Build codec info and encoder parameters for quality compression
        if ($format -eq "JPEG") {
            $codecs = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()
            $jpgCodec = $null
            foreach ($codec in $codecs) {
                if ($codec.MimeType -eq "image/jpeg") {
                    $jpgCodec = $codec
                    break
                }
            }

            $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
            $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
                [System.Drawing.Imaging.Encoder]::Quality,
                [int64]$quality
            )

            # Ensure target directory exists
            $targetDir = Split-Path $targetPath
            if (-not (Test-Path $targetDir)) {
                New-Item -ItemType Directory -Path $targetDir -Force | Out-Null
            }

            # Save JPEG
            $bmp.Save($targetPath, $jpgCodec, $encoderParams)
            $encoderParams.Dispose()
        } elseif ($format -eq "PNG") {
            # Save PNG
            $bmp.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)
        }

        $bmp.Dispose()
        Write-Host "Successfully processed: $sourcePath -> $targetPath (Size: $newWidth`x$newHeight)"
    }
    catch {
        Write-Host "Error processing image $sourcePath : $_"
    }
}

# 1. Process Gallery Images (Convert to compressed JPG, max-width 1200px)
$galleryDir = "img-src/Gallery-img-src"
if (Test-Path $galleryDir) {
    $galleryFiles = Get-ChildItem -Path $galleryDir -Filter "*.png"
    foreach ($file in $galleryFiles) {
        $jpgName = $file.BaseName + ".jpg"
        $targetFile = Join-Path $galleryDir $jpgName
        Resize-And-Compress-Image -sourcePath $file.FullName -targetPath $targetFile -maxWidth 1200 -format "JPEG" -quality 75
        # Delete original large PNG
        if (Test-Path $targetFile) {
            Remove-Item $file.FullName -Force
        }
    }
}

# 2. Process Vehicular Cutouts and UI PNGs (Keep transparency PNG, but downscale resolution to max-width 1000px)
$uiDir = "img-src"
if (Test-Path $uiDir) {
    $pngFiles = @(
        "Tempo-12-Seater.png",
        "Toyota-Inv-Crysta.png",
        "abt-img.png",
        "ast-logo-primary.png",
        "ast-single-logo.png",
        "ast_hero_image.png",
        "force-urbania.png",
        "swift-dezire.png"
    )

    foreach ($name in $pngFiles) {
        $filePath = Join-Path $uiDir $name
        if (Test-Path $filePath) {
            # Process and save temporarily, then overwrite
            $tempPath = [System.IO.Path]::GetTempFileName() + ".png"
            
            # Define max-width based on image type
            $maxWidth = 1000
            if ($name -eq "ast_hero_image.png") { $maxWidth = 1920 }
            elseif ($name -eq "ast-logo-primary.png") { $maxWidth = 500 }
            elseif ($name -eq "ast-single-logo.png") { $maxWidth = 200 }
            
            Resize-And-Compress-Image -sourcePath $filePath -targetPath $tempPath -maxWidth $maxWidth -format "PNG"
            if (Test-Path $tempPath) {
                Remove-Item $filePath -Force
                Move-Item $tempPath $filePath -Force
            }
        }
    }
}
