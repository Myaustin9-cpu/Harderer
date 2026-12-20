import CoreLocation
import UIKit
import WebKit
import HealthKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate, WKScriptMessageHandler, WKNavigationDelegate {
    var window: UIWindow?
    private let store = HKHealthStore()
    private var browser: WKWebView!
    private var request = UUID()
    private var observers = [HKObserverQuery]()
    private var refreshWork: DispatchWorkItem?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let config = WKWebViewConfiguration()
        config.userContentController.add(self, name: "activitySync")
        browser = WKWebView(frame: .zero, configuration: config)
        browser.navigationDelegate = self
        let controller = UIViewController()
        controller.view = browser
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = controller
        window = w
        w.makeKeyAndVisible()
        guard let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Tracker") else { return false }
        browser.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        return true
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        browser?.evaluateJavaScript("window.resumeHealth?.()", completionHandler: nil)
    }

    private func observe(_ types: Set<HKObjectType>) {
        guard observers.isEmpty else { return }
        for case let type as HKSampleType in types {
            let observer = HKObserverQuery(sampleType: type, predicate: nil) { [weak self] _, completion, error in
                completion()
                guard error == nil else { return }
                DispatchQueue.main.async {
                    guard let self = self, !self.observers.isEmpty else { return }
                    self.refreshWork?.cancel()
                    let work = DispatchWorkItem { [weak self] in
                        guard UIApplication.shared.applicationState == .active else { return }
                        self?.browser.evaluateJavaScript("window.healthDataChanged?.()", completionHandler: nil)
                    }
                    self.refreshWork = work
                    DispatchQueue.main.asyncAfter(deadline: .now() + 2, execute: work)
                }
            }
            observers.append(observer)
            store.execute(observer)
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
    }

    private func send(_ js: String, _ id: UUID) {
        DispatchQueue.main.async { [weak self] in
            guard let self = self, self.request == id else { return }
            self.browser.evaluateJavaScript(js, completionHandler: nil)
        }
    }

    private func reply(_ key: String, _ rows: [[Double]]?, _ id: UUID) {
        let json = rows.flatMap { try? JSONSerialization.data(withJSONObject: $0) }.flatMap { String(data: $0, encoding: .utf8) } ?? "null"
        send("window.hkResults('\(key)',\(json))", id)
    }

    private var routes = [String:HKWorkout]()
    private let extra: [(String,HKQuantityTypeIdentifier,HKUnit)] = [
        ("pulse",.restingHeartRate,HKUnit.count().unitDivided(by: .minute())),
        ("sys",.bloodPressureSystolic,.millimeterOfMercury()),
        ("dia",.bloodPressureDiastolic,.millimeterOfMercury()),
        ("lean",.leanBodyMass,.pound()), ("mass",.bodyMass,.pound()), ("fat",.bodyFatPercentage,.percent())
    ]
    private let sums: [(String,HKQuantityTypeIdentifier,HKUnit)] = [
        ("steps",.stepCount,.count()), ("move",.activeEnergyBurned,.kilocalorie()),
        ("rest",.basalEnergyBurned,.kilocalorie()),("distance",.distanceWalkingRunning,.mile())
    ]
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true else { return }
        if message.body as? String == "disconnect" {
            observers.forEach { store.stop($0) }
            observers.removeAll()
            refreshWork?.cancel()
            request = UUID()
            routes.removeAll()
            return
        }
        if let token = message.body as? String, let workout = routes[token] {
            drawRoute(workout,request)
            return
        }
        guard let value = message.body as? NSNumber, value.doubleValue.isFinite else { return }
        let id = UUID()
        request = id
        guard HKHealthStore.isHealthDataAvailable(),
              let sleep = HKObjectType.categoryType(forIdentifier:.sleepAnalysis) else {
            send("window.hkFailure()",id); return
        }
        let start = Date(timeIntervalSince1970:value.doubleValue)
        var types: Set<HKObjectType> = [HKObjectType.workoutType(),sleep,HKSeriesType.workoutRoute()]
        for (_,key,_) in extra+sums {
            if let t = HKObjectType.quantityType(forIdentifier:key) { types.insert(t) }
        }
        if let hr = HKObjectType.quantityType(forIdentifier:.heartRate) { types.insert(hr) }
        send("window.healthStep(1)",id)
        store.requestAuthorization(toShare:nil,read:types) { [weak self] ok,err in
            DispatchQueue.main.async {
                guard let self = self, self.request == id else { return }
                guard ok else {
                    let msg = err?.localizedDescription ?? "Health permission request failed"
                    self.send("window.authIssue('\(Data(msg.utf8).base64EncodedString())')", id)
                    return
                }
                self.send("window.healthStep(2)",id)
                self.observe(types)
                self.fetch(start,sleep,id)
            }
        }
    }
    private func fetch(_ start: Date,_ sleep: HKCategoryType,_ id: UUID) {
        let cal = Calendar.current
        let end = min(Date(),cal.date(byAdding:.day,value:75,to:start) ?? Date())
        let predicate = HKQuery.predicateForSamples(withStart:start,end:end,options:.strictStartDate)
        for (key,kind,unit) in sums {
            guard let type = HKObjectType.quantityType(forIdentifier:kind) else { reply(key,nil,id); continue }
            let q = HKStatisticsCollectionQuery(quantityType:type,quantitySamplePredicate:predicate,options:.cumulativeSum,anchorDate:cal.startOfDay(for:start),intervalComponents:DateComponents(day:1))
            q.initialResultsHandler = { [weak self] _,collection,error in
                var result = [[Double]]()
                collection?.enumerateStatistics(from:start,to:end) { item,_ in
                    if let quantity = item.sumQuantity() {
                        result.append([item.startDate.timeIntervalSince1970,quantity.doubleValue(for:unit)])
                    }
                }
                self?.reply(key,error == nil ? result : nil,id)
            }
            store.execute(q)
        }
        for (key,kind,unit) in extra {
            guard let type = HKObjectType.quantityType(forIdentifier:kind) else { reply(key,nil,id); continue }
            samples(type,predicate,key,id) { sample in
                guard let q = sample as? HKQuantitySample else { return nil }
                let hume = q.sourceRevision.source.name.lowercased().contains("hume")
                return [q.startDate.timeIntervalSince1970,q.quantity.doubleValue(for:unit),hume ? 1 : 0]
            }
        }
        samples(sleep,HKQuery.predicateForSamples(withStart:start,end:end,options:[]),"sleep",id) { sample in
            guard let s = sample as? HKCategorySample, [1,3,4,5].contains(s.value) else { return nil }
            return [s.startDate.timeIntervalSince1970,s.endDate.timeIntervalSince1970]
        }
        let query = HKSampleQuery(sampleType:HKObjectType.workoutType(),predicate:predicate,limit:HKObjectQueryNoLimit,sortDescriptors:nil) { [weak self] _,items,error in
            DispatchQueue.main.async {
                guard let self = self, self.request == id else { return }
                self.routes.removeAll()
                var rows = [[Double]]()
                for case let w as HKWorkout in items ?? [] {
                    let indoor = (w.metadata?[HKMetadataKeyIndoorWorkout] as? NSNumber)?.doubleValue ?? -1
                    func stat(_ kind:HKQuantityTypeIdentifier,_ unit:HKUnit,_ average:Bool = false) -> Double? {
                        guard let t = HKObjectType.quantityType(forIdentifier:kind),let s = w.statistics(for:t) else { return nil }
                        return (average ? s.averageQuantity() : s.sumQuantity())?.doubleValue(for:unit)
                    }
                    let miles = w.totalDistance?.doubleValue(for:.mile()) ?? stat(.distanceWalkingRunning,.mile()) ?? 0
                    let kcal = stat(.activeEnergyBurned,.kilocalorie()) ?? w.totalEnergyBurned?.doubleValue(for:.kilocalorie()) ?? -1
                    let bpm = stat(.heartRate,HKUnit.count().unitDivided(by:.minute()),true) ?? -1
                    let climb = (w.metadata?[HKMetadataKeyElevationAscended] as? HKQuantity)?.doubleValue(for:.foot()) ?? -1
                    let token = Double(rows.count+1)
                    self.routes[String(Int(token))] = w
                    let row:[Double] = [w.startDate.timeIntervalSince1970,w.endDate.timeIntervalSince1970,w.duration,Double(w.workoutActivityType.rawValue),indoor,miles,kcal,bpm,climb,token]
                    rows.append(row)
                }
                self.reply("work",error == nil ? rows : nil,id)
            }
        }
        store.execute(query)
    }
    private func drawRoute(_ workout:HKWorkout,_ id:UUID) {
        let predicate = HKQuery.predicateForObjects(from:workout)
        let q = HKSampleQuery(sampleType:HKSeriesType.workoutRoute(),predicate:predicate,limit:HKObjectQueryNoLimit,sortDescriptors:[NSSortDescriptor(key:HKSampleSortIdentifierStartDate,ascending:true)]) { [weak self] _,items,error in
            guard let self = self else { return }
            let stamp = Int(workout.startDate.timeIntervalSince1970)
            let routes = (items ?? []).compactMap { $0 as? HKWorkoutRoute }
            guard error == nil, !routes.isEmpty else {
                self.send("window.routeResult(\(stamp),[])",id);return
            }
            let group = DispatchGroup(), lock = NSLock()
            var segments = [Int:[[Double]]](), failed = false
            for (index,route) in routes.enumerated() {
                group.enter()
                var points = [[Double]](), finished = false
                let query = HKWorkoutRouteQuery(route:route) { _,locations,done,error in
                    lock.lock()
                    defer { lock.unlock() }
                    guard !finished else { return }
                    for p in locations ?? [] where p.horizontalAccuracy >= 0 && p.horizontalAccuracy <= 80 {
                        points.append([p.coordinate.longitude,p.coordinate.latitude])
                    }
                    guard done || error != nil else { return }
                    finished = true
                    failed = failed || error != nil
                    segments[index] = points
                    group.leave()
                }
                self.store.execute(query)
            }
            group.notify(queue:.main) {
                lock.lock()
                let points = failed ? [] : segments.keys.sorted().flatMap { segments[$0] ?? [] }
                lock.unlock()
                var reduced = stride(from:0,to:points.count,by:max(1,Int(ceil(Double(points.count)/1500)))).map { points[$0] }
                if let last = points.last, reduced.last != last { reduced.append(last) }
                if let d = try? JSONSerialization.data(withJSONObject:reduced),let s = String(data:d,encoding:.utf8) {
                    self.send("window.routeResult(\(stamp),\(s))",id)
                }
            }
        }
        store.execute(q)
    }
    private func samples(_ type: HKSampleType, _ predicate: NSPredicate, _ key: String, _ id: UUID, _ convert: @escaping (HKSample) -> [Double]?) {
        let query = HKSampleQuery(sampleType:type,predicate:predicate,limit:HKObjectQueryNoLimit,sortDescriptors:nil) { [weak self] _,samples,error in
            self?.reply(key,error == nil ? (samples ?? []).compactMap(convert) : nil,id)
        }
        store.execute(query)
    }
}
