import Foundation

@main
struct HealthKitGuardTests {
    static func main() throws {
        try requireHealthKitEntitlement(requested: true, granted: true, stage: "profile")
        try requireHealthKitEntitlement(requested: true, granted: NSNumber(value: true), stage: "signed application")
        try requireHealthKitEntitlement(requested: false, granted: nil, stage: "unrelated application")
        let invalid: [Any?] = [nil, false, NSNumber(value: false), "true", [], [:]]
        for value in invalid {
            do {
                try requireHealthKitEntitlement(requested: true, granted: value, stage: "profile")
                fatalError("Missing HealthKit must stop installation")
            } catch {
                let failure = error as NSError
                precondition(failure.domain == "Harderer.HealthKitProvisioning")
                precondition(failure.localizedDescription.contains("Installation stopped"))
            }
        }
        print("Profile and signed-app guard tests passed")
    }
}
