# AltStore HealthKit build for 75 Harderer

This is an unofficial source build of AltStore Classic, pinned to upstream
96adc5d8eac21b862b3f4d773e56e58f0a7e86e6 (its version is 2.3.1).
It is not the official AltStore 2.3.4 release. Source and original licenses are
included in AltStore-HealthKit-Source.zip.

It adds the normal Apple HealthKit provisioning request and stops installation
if Apple's issued profile or the newly signed app lacks HealthKit permission.
It does not grant itself access, alter Apple's validation, remove account limits,
or make a free-account app last longer than Apple's provisioning period.

Build checks can validate compilation, capability mapping and signing guards.
They cannot prove Apple will issue the permission for your account or that the
app reads your phone's Health data. Those require an installation on your device.

The installer retains AltStore's original bundle ID for in-place updating.
Installing it replaces the installed AltStore app. Do not delete Harderer;
export a Harderer backup before replacing an installer. Your Mac can continue
using AltServer. Reinstall the official AltStore through AltServer to restore it.

## Build

Use .github/workflows/healthkit-installer.yml in the Harderer repository.
The workflow fetches the pinned upstream source and submodules, applies
patch_altstore.py, runs the mapping/guard tests and builds with Xcode on macOS.
It creates an ad-hoc signed IPA so AltStore can read its required entitlements.
That ad-hoc signature is only packaging metadata; AltStore still must sign the
installed copy with your Apple account and an Apple-issued profile.

HealthKit capability key HK421J6T7P is also used by fastlane's AppService.HealthKit:
https://github.com/fastlane/fastlane/blob/master/spaceship/lib/spaceship/portal/app_service.rb

Original AltStore: https://github.com/altstoreio/AltStore/tree/classic
Apple capability availability: https://developer.apple.com/help/account/reference/supported-capabilities-ios/
