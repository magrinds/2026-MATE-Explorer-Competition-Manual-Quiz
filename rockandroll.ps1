# Version: 1.0.4
# This script automates the deployment process for the GCSAccountant project.
# The deletedepl.ps1 script is no longer needed and has been intentionally left blank.

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$current = $false
$descriptionArgs = @()

foreach ($arg in $args) {
    if ($arg -ieq "--current" -or $arg -ieq "-current" -or $arg -ieq "/current") {
        $current = $true
    }
    else {
        $descriptionArgs += $arg
    }
}

$versionDescriptionInput = ($descriptionArgs -join " ").Trim()

try {
    # Check if the project is a valid clasp project
    if (-not (Test-Path ".clasp.json")) {
        Write-Host "This is not a valid clasp project. Please run 'clasp create' to create a new project."
        exit 1
    }

    # Check if appsscript.json has a webapp section
    $appsscript = Get-Content -Path "appsscript.json" -Raw | ConvertFrom-Json
    if (-not $appsscript.webapp) {
        Write-Host "The appsscript.json file is missing the webapp section. Please add it and try again."
        exit 1
    }

    # Check if clasp is installed
    if (-not (Get-Command clasp -ErrorAction SilentlyContinue)) {
        Write-Host "clasp is not installed. Please install it by running 'npm install -g @google/clasp'."
        exit 1
    }

    # Inform the user that the script is running
    Write-Host "Getting deployments... (this may take a moment)"

    # Get the list of deployments and find the one with the highest version number
    $deployments = clasp deployments 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        Write-Host "Unable to list deployments. Are you logged in to clasp? Try running 'clasp login'."
        Write-Host $deployments
        exit 1
    }
    $highestVersion = 0
    $deploymentId = ""

    # Process each deployment line by line
    foreach ($line in $deployments.Split([Environment]::NewLine)) {
        # Check if the line contains a version number (e.g., "@123")
        if ($line -match "@(\d+)") {
            # If it does, extract the version number
            $version = [int]$matches[1]
            # If this version is higher than the current highest, update the highest version and deployment ID
            if ($version -gt $highestVersion) {
                $highestVersion = $version
                $deploymentId = ($line -split " ")[1]
            }
        }
    }

    # If no deployment ID was found, exit the script
    if ([string]::IsNullOrEmpty($deploymentId)) {
        Write-Host "No deployment ID found. Exiting."
        exit 1
    }

    # Output the highest version deployment ID that was found
    Write-Host "Highest version deployment ID: $deploymentId"

    if ($current) {
        # Open the web app for the user to access
        clasp open-web-app $deploymentId
    }
    else {
        # Increment the version number for the new deployment
        $newVersion = $highestVersion + 1
        Write-Host "New version number: $newVersion"

        # Bump the app version in Code.js
        $codeJsPath = "Code.js"
        if (Test-Path $codeJsPath) {
            $content = Get-Content $codeJsPath -Raw
            $pattern = "const APP_VERSION = '(\d+)\.(\d+)\.(\d+)'"
            if ($content -match $pattern) {
                $major = [int]$matches[1]
                $minor = [int]$matches[2]
                $patch = [int]$matches[3] + 1
                $newAppVersion = "$major.$minor.$patch"
                $content = $content -replace $pattern, "const APP_VERSION = '$newAppVersion'"
                Set-Content $codeJsPath $content
                Write-Host "Bumped app version to $newAppVersion"
            }
        }

        # Push the latest code to the Apps Script project
        Write-Host "Pushing latest code to Apps Script project (force)..."
        $pushOutput = clasp push --force 2>&1
        Write-Host $pushOutput
        if ($LASTEXITCODE -ne 0) {
            Write-Host "Error during clasp push. Aborting."
            exit 1
        }

        # Create a new version of the project
        $versionDescription = if ([string]::IsNullOrWhiteSpace($versionDescriptionInput)) { "$newVersion" } else { $versionDescriptionInput }
        if (-not [string]::IsNullOrWhiteSpace($versionDescriptionInput)) {
            Write-Host "Version description: $versionDescriptionInput"
        }
        $versionOutput = clasp version "$versionDescription" 2>&1
        Write-Host $versionOutput

        # Redeploy the project with the new version
        $redeployOutput = clasp redeploy $deploymentId 2>&1
        Write-Host $redeployOutput

        # Display the web app URL for the user to access
        $url = "https://script.google.com/macros/s/$deploymentId/exec"
        Write-Host "Web app URL: $url"
        clasp open-web-app $deploymentId
    }
}
catch {
    Write-Host "An error occurred during the execution of the script."
    Write-Host $_
    exit 1
}
