75 Harderer 2.1  /  Apple Health

Keep your existing app installed. In its Settings choose Back up, then copy and save the text privately. Photos and themes stay in that installation. The new app uses a separate bundle ID from AltStore. Restoring a 2.0 backup removes its imported activity totals and retains your personal entries.

Install on your iPhone from your Mac
1. Install and open full Xcode 15 or later compatible with your iPhone. Sign in to your Apple Account in Xcode Settings. Connect and unlock the iPhone, trust your Mac and enable Developer Mode when prompted.
2. On iOS 17 or later double-click Install.command in this extracted folder. When Xcode opens, select the blue Harderer project, the Harderer target, Signing & Capabilities, then your Team. Keep HealthKit enabled. Save with Command-S and return to the installer. Select the number of your device.
3. The installer asks Xcode to register your device if needed and sign the app. It checks the signed application and Apple provisioning profile for HealthKit and stops before installation if either check fails. If your Apple team cannot provision HealthKit, use an eligible team. For a bundle ID conflict, choose your own unique identifier once and keep it for updates.
4. If macOS will not open the command file or you have iOS 16, open Harderer.xcodeproj in Xcode, choose your team and iPhone and press Command-R. This uses Xcode’s own signing checks. Do not re-sign through AltStore. Renew with the same team and bundle ID when the profile expires. Free Personal Team profiles expire after seven days.

First launch
Restore backup text in Settings → Restore. Check Day 1. Select Apple Health → Connect → Connect Apple Health and choose the read permissions. The app does not need a password, API key or separate service. Food and water remain manual. You can turn off automatic checks under Manage and revoke permissions in Health.

Record an Outdoor Run using your Watch or another app that writes workouts to Health. Open 75 Harderer when the recording has synced to your iPhone. The app checks on launch, when returning to the foreground, and every five minutes while in use. Sync now forces another check. Sync covers your selected 75-day window up through today. Tap Log on a selected date to see sessions and, if saved, View GPS route. Route traces use the first available route sample and are drawn locally without street tiles. They are excluded from backups.

Running miles require a running workout with distance. Walking + running distance is a separate daily total. A 3-mile run under 45 minutes still counts for mileage and duration. The 45-minute outdoor check requires an outdoor flag. The lifting check uses strength workouts and a minimum three-hour break when both sessions are present. Manual checks take priority.

Daily energy combines active and resting samples where both exist. Workout calories are shown separately and never added twice. Sleep is the union of asleep intervals counted by end date. Body measurements rely on another device or app saving them in Health. Missing or restricted data can leave earlier logged values in place. Deleting a record in Health does not erase the local log. This is a read-only tracker. It does not record GPS or workouts on its own.
