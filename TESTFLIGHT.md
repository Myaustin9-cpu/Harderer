# Harderer iPhone build

This repository contains the native SwiftUI tracker and a GitHub Actions workflow. It requires no runtime service. Keep this repository private. The workflow runs an unsigned device compile on project pushes. Signing and upload require a separate manual run from the default branch.

## Before uploading

1. Register an explicit app identifier in Apple Developer and create the corresponding iOS app record in App Store Connect. For a new app, the suggested bundle ID is com.ak28.harderer75personal if available. Use your exact registered ID.
2. In GitHub repository Settings → Environments, create the testflight environment. Restrict deployment to your trusted default branch. Configure the variables APPLE_TEAM_ID (the ten-character Apple Developer Team ID) and BUNDLE_ID (the registered bundle ID).
3. Add three environment secrets, ASC_KEY_ID, ASC_ISSUER_ID and ASC_PRIVATE_KEY. Use an App Store Connect team API key with permission to manage signing and upload this app. ASC_PRIVATE_KEY contains the entire original multiline .p8 text including the BEGIN and END lines. Keep keys out of chat, logs and source control. Your Apple team may need to enable cloud-managed signing access.
4. Check the compile job in Actions → Harderer iPhone. When it passes, use Run workflow on the default branch and enable the TestFlight upload option. An archive upload does not grant access to testers.
5. After Apple processes the build, add it to an internal TestFlight group in App Store Connect and add yourself as an eligible tester. Open TestFlight on your iPhone with the invited Apple Account. Accept the invitation and install. External testers may require beta review.

GitHub-hosted macOS jobs can consume paid minutes. A fresh workflow run increments the build number. For an existing app, make sure the next number exceeds any previous upload. No signing material is included here.
