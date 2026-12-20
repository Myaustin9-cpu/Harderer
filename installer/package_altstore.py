"""Package the compiled Classic fork for normal AltStore re-signing."""
from pathlib import Path
import os
import plistlib
import shutil
import subprocess
import sys
import zipfile

source, products, output = map(lambda p: Path(p).resolve(), sys.argv[1:])
output.mkdir(parents=True, exist_ok=True)
payload = output / "Payload"
payload.mkdir()
app = payload / "AltStore.app"
subprocess.run(["ditto", str(products / "AltStore.app"), str(app)], check=True)

def sign(bundle, entitlements=None):
    command = ["codesign", "--force", "--sign", "-"]
    if entitlements:
        command += ["--entitlements", str(entitlements)]
    subprocess.run(command + [str(bundle)], check=True)

for framework in sorted(app.rglob("*.framework"), key=lambda p: len(p.parts), reverse=True):
    sign(framework)
for dylib in app.rglob("*.dylib"):
    sign(dylib)
for extension in app.rglob("*.appex"):
    assert extension.name == "AltWidgetExtension.appex", extension
    sign(extension, source / "AltWidget/AltWidgetExtension.entitlements")
sign(app, source / "AltStore/AltStore.entitlements")
subprocess.run(["codesign", "--verify", "--deep", "--strict", str(app)], check=True)
subprocess.run(["lipo", str(app / "AltStore"), "-verify_arch", "arm64"], check=True)
with (app / "Info.plist").open("rb") as stream:
    info = plistlib.load(stream)
assert info["CFBundleIdentifier"] == "com.rileytestut.AltStore"
assert info["ALTHarderHealthKitBuild"] == "1"
assert "ALTDeviceID" not in info and "ALTServerID" not in info
subprocess.run(["zip", "-qry", "AltStore-HealthKit.ipa", "Payload"], cwd=output, check=True)
subprocess.run(["unzip", "-tq", "AltStore-HealthKit.ipa"], cwd=output, check=True)
shutil.rmtree(payload)
print("Packaged AltStore-HealthKit.ipa; personal Apple signing is still required.")
