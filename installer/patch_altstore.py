"""Apply the HealthKit provisioning fix to a pinned AltStore Classic source tree.

Uses Apple's normal capability/profile flow. Does not alter authentication,
certificates, signature validation, device limits, or entitlement enforcement.
"""
from pathlib import Path
import plistlib
import subprocess
import sys

ROOT = Path(sys.argv[1]).resolve()
EXPECTED = "96adc5d8eac21b862b3f4d773e56e58f0a7e86e6"
assert subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "HEAD"], text=True).strip() == EXPECTED

def replace(path, old, new):
    file = ROOT / path
    source = file.read_text()
    assert source.count(old) == 1, f"Unexpected upstream source: {path}: {old[:80]}"
    file.write_text(source.replace(old, new))

base = "Dependencies/AltSign/AltSign/Capabilities/ALTCapabilities"
replace(base + ".h", "extern ALTEntitlement const ALTEntitlementInterAppAudio;",
        "extern ALTEntitlement const ALTEntitlementInterAppAudio;\nextern ALTEntitlement const ALTEntitlementHealthKit;")
replace(base + ".h", "extern ALTFeature const ALTFeatureInterAppAudio;",
        "extern ALTFeature const ALTFeatureInterAppAudio;\nextern ALTFeature const ALTFeatureHealthKit;")
replace(base + ".m", 'ALTEntitlement const ALTEntitlementInterAppAudio = @"inter-app-audio";',
        'ALTEntitlement const ALTEntitlementInterAppAudio = @"inter-app-audio";\nALTEntitlement const ALTEntitlementHealthKit = @"com.apple.developer.healthkit";')
replace(base + ".m", 'ALTFeature const ALTFeatureInterAppAudio = @"IAD53UNK2F";',
        'ALTFeature const ALTFeatureInterAppAudio = @"IAD53UNK2F";\nALTFeature const ALTFeatureHealthKit = @"HK421J6T7P";')
replace(base + ".m", "if ([feature isEqualToString:ALTFeatureAppGroups])",
        "if ([feature isEqualToString:ALTFeatureHealthKit])\n    {\n        return ALTEntitlementHealthKit;\n    }\n    else if ([feature isEqualToString:ALTFeatureAppGroups])")
replace(base + ".m", "if ([entitlement isEqualToString:ALTEntitlementAppGroups])",
        "if ([entitlement isEqualToString:ALTEntitlementHealthKit])\n    {\n        return ALTFeatureHealthKit;\n    }\n    else if ([entitlement isEqualToString:ALTEntitlementAppGroups])")

profile_file = "AltStore/Operations/FetchProvisioningProfilesOperation.swift"
old = """self.fetchProvisioningProfile(for: appID, team: team, session: session) { (result) in
                                        completionHandler(result)
                                    }"""
new = """self.fetchProvisioningProfile(for: appID, team: team, session: session) { (result) in
                                        completionHandler(result.flatMap { profile in
                                            Result {
                                                let healthKit = ALTEntitlement(rawValue: "com.apple.developer.healthkit")
                                                try requireHealthKitEntitlement(
                                                    requested: app.entitlements[healthKit] as? Bool == true,
                                                    granted: profile.entitlements[healthKit],
                                                    stage: "Apple provisioning profile")
                                                return profile
                                            }
                                        })
                                    }"""
replace(profile_file, old, new)

helper = '''
// Harderer HealthKit: shared guard, also compiled by the standalone tests.
func requireHealthKitEntitlement(requested: Bool, granted: Any?, stage: String) throws {
    guard requested else { return }
    guard granted as? Bool == true else {
        throw NSError(domain: "Harderer.HealthKitProvisioning", code: 1, userInfo: [
            NSLocalizedDescriptionKey: "HealthKit permission is missing from the \\(stage). Installation stopped.",
            NSLocalizedRecoverySuggestionErrorKey: "Apple must issue a profile containing com.apple.developer.healthkit. Your existing app has not been replaced. Check your Apple account and retry."
        ])
    }
}
'''
with (ROOT / profile_file).open("a") as out:
    out.write(helper)
(ROOT / "HealthKitProvisioningGuard.swift").write_text("import Foundation\n" + helper)

replace("AltStore/Operations/ResignAppOperation.swift",
        "self.finish(.success(resignedApplication))",
        '''let healthKit = ALTEntitlement(rawValue: "com.apple.developer.healthkit")
                    try requireHealthKitEntitlement(
                        requested: app.entitlements[healthKit] as? Bool == true,
                        granted: resignedApplication.entitlements[healthKit],
                        stage: "signed application")
                    self.finish(.success(resignedApplication))''')

# Clearly label the fork while retaining the bundle ID required for an in-place
# AltStore update. The installed AltStore supplies the real device/server IDs.
info = ROOT / "AltStore/Info.plist"
with info.open("rb") as stream:
    values = plistlib.load(stream)
for key in ("ALTDeviceID", "ALTServerID"):
    values.pop(key, None)
values["CFBundleDisplayName"] = "AltStore HK"
values["ALTHarderHealthKitBuild"] = "1"
with info.open("wb") as stream:
    plistlib.dump(values, stream)

print("Applied HealthKit capability mapping and profile/signature guards.")
