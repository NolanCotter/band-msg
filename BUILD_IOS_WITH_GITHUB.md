# Build BandChat IPA From Windows

The default branch currently contains the web app. It does not include the
native Xcode project or Podfile needed to produce a signed IPA.

## 1. Select a checkout with native sources

The manual workflow at `.github/workflows/ios-ipa.yml` expects
`BandChat.xcodeproj` and `Podfile` in the checkout root and a shared
`BandChat` scheme. CocoaPods generates `BandChat.xcworkspace`.
Run it only on a trusted ref containing those files. The workflow checks
for both inputs before reading signing material.

## 2. Add GitHub repository secrets

Open your GitHub repo:

- `Settings` -> `Secrets and variables` -> `Actions` -> `New repository secret`

Create these secrets:

- `BUILD_CERTIFICATE_BASE64`
- `BUILD_CERTIFICATE_PASSWORD`
- `BUILD_PROVISION_PROFILE_BASE64`
- `KEYCHAIN_PASSWORD`

## 3. Convert your signing files to base64 on Windows

If you already have:

- a signing certificate `.p12`
- a provisioning profile `.mobileprovision`

encode them with PowerShell:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\ios_distribution.p12")) | Set-Clipboard
```

Paste that into `BUILD_CERTIFICATE_BASE64`.

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\BandChat.mobileprovision")) | Set-Clipboard
```

Paste that into `BUILD_PROVISION_PROFILE_BASE64`.

Set:

- `BUILD_CERTIFICATE_PASSWORD` = the password used when the `.p12` was exported
- `KEYCHAIN_PASSWORD` = any strong random password you choose for the temporary CI keychain

## 4. Run the workflow

In GitHub:

- `Actions` -> `Build iOS IPA` -> `Run workflow`

Recommended first run:

- `export_method`: `ad-hoc`
- `configuration`: `Release`

## 5. Download the IPA

When the workflow finishes:

- open the workflow run
- download the artifact named like `BandChat-ad-hoc-ipa`

## Notes

- The workflow uses:
  - workspace: `BandChat.xcworkspace`
  - scheme: `BandChat`
  - bundle id: `app.vercel.band-msg`
- If you change the bundle id in Xcode later, also update `.github/workflows/ios-ipa.yml`.
- If the build fails on signing, your provisioning profile and `.p12` do not match the same Apple team/certificate.
