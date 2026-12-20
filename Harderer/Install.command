#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
fail(){ echo "$1" >&2; exit 1; }
if [[ -d /Applications/Xcode.app/Contents/Developer ]]; then
 export DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer
fi
xcrun --find devicectl >/dev/null || fail "Install and open Xcode 15 or newer, then sign in under Settings → Accounts."
if ! grep -Eq 'DEVELOPMENT_TEAM = "?[A-Z0-9]{10}"?;' Harderer.xcodeproj/project.pbxproj; then
 echo "Choose Harderer target → Signing & Capabilities → Team in Xcode. Save with Command-S, then return here."
 open Harderer.xcodeproj
 read -r -p "Press Return after choosing your own team. " answer
fi
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
xcrun xcdevice list --timeout 6 > "$temp/phones.json"
cat > "$temp/phones.swift" <<'SWIFT'
import Foundation
let list = try JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))) as? [[String:Any]] ?? []
for item in list {
 guard item["simulator"] as? Bool == false, item["available"] as? Bool == true,
       let model = item["modelCode"] as? String, model.hasPrefix("iPhone"),
       let id = item["identifier"] as? String, let name = item["name"] as? String else { continue }
 print(id + " " + name.components(separatedBy: .newlines).joined(separator: " "))
}
SWIFT
xcrun --sdk macosx swift "$temp/phones.swift" "$temp/phones.json" > "$temp/list"
[[ -s "$temp/list" ]] || fail "No ready iPhone. Unlock, connect via USB, trust this Mac, and check Xcode → Window → Devices and Simulators."
nl -ba "$temp/list"
read -r -p "Enter the number of your iPhone to build, sign and install (or press Return to cancel). " number
[[ "$number" =~ ^[1-9][0-9]*$ ]] || fail "Canceled."
device="$(sed -n "${number}p" "$temp/list" | cut -d' ' -f1)"
[[ "$device" =~ ^[A-Fa-f0-9-]+$ ]] || fail "Invalid selection."
xcrun xcodebuild -project Harderer.xcodeproj -scheme Harderer -configuration Debug -destination "platform=iOS,id=$device" -derivedDataPath "$temp/build" -allowProvisioningUpdates -allowProvisioningDeviceRegistration -quiet build || fail "Build stopped. Review Xcode's signing message above. If your team cannot provision HealthKit, select a team that can. No installation was attempted."
app="$temp/build/Build/Products/Debug-iphoneos/Harderer.app"
codesign --verify --strict "$app"
codesign -d --entitlements :- "$app" > "$temp/signed.plist"
security cms -D -i "$app/embedded.mobileprovision" > "$temp/profile.plist"
check_health(){
 local value
 value="$(/usr/libexec/PlistBuddy -c "Print :$2" "$1" 2>/dev/null || true)"
 [[ "$value" = true ]] || fail "HealthKit missing from $3. Stopping before installation."
 echo "HealthKit confirmed in $3."
}
check_health "$temp/signed.plist" com.apple.developer.healthkit "the app signature"
check_health "$temp/profile.plist" Entitlements:com.apple.developer.healthkit "the Apple provisioning profile"
xcrun devicectl device install app --device "$device" "$app"
echo "Open 75 Harderer on your iPhone. Restore a log backup if needed, then tap Connect → Connect Apple Health."
