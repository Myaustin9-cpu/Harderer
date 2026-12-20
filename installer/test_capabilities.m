#import <Foundation/Foundation.h>
#import "ALTCapabilities.h"

int main(void) {
    @autoreleasepool {
        NSCAssert([ALTFeatureForEntitlement(@"com.apple.developer.healthkit") isEqual:@"HK421J6T7P"], @"HealthKit must request the Apple portal capability");
        NSCAssert([ALTEntitlementForFeature(@"HK421J6T7P") isEqual:@"com.apple.developer.healthkit"], @"Returned capability must round-trip");
        NSCAssert(ALTFeatureIsLegacy(ALTFeatureHealthKit), @"HealthKit uses the existing legacy provisioning API");
        NSCAssert([ALTFeatureForEntitlement(ALTEntitlementAppGroups) isEqual:ALTFeatureAppGroups], @"Keep existing App Group support");
        NSCAssert(ALTFeatureForEntitlement(@"unrecognized.permission") == nil, @"Do not enable unknown capabilities");
        puts("Capability mapping tests passed");
    }
}
