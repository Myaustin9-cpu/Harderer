import SwiftUI
import UniformTypeIdentifiers

struct Backup: FileDocument {
    static var readableContentTypes: [UTType] { [.json] }
    var bytes: Data
    init(_ value: Data) { bytes = value }
    init(configuration: ReadConfiguration) throws {
        bytes = configuration.file.regularFileContents ?? Data()
    }
    func fileWrapper(configuration: WriteConfiguration) throws -> FileWrapper {
        FileWrapper(regularFileWithContents: bytes)
    }
}
struct Day: Codable {
    var checks = Set<Int>()
    var water = 0.0, calories = 0.0, protein = 0.0, carbs = 0.0, fat = 0.0
    var weight = 0.0
    func score(_ target: Int) -> Int {
        checks.intersection(Set(0...5)).count + (water >= Double(target) ? 1 : 0)
    }
}
func key(_ date: Date) -> String {
    let c = Calendar(identifier: .gregorian).dateComponents([.year,.month,.day], from: date)
    return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
}
func parse(_ s: String) -> Date? {
    let f = DateFormatter()
    f.locale = Locale(identifier: "en_US_POSIX")
    f.dateFormat = "yyyy-MM-dd"
    return f.date(from: s)
}
struct Journal: Codable {
    var start = key(Date())
    var cal = 2200, water = 128, goal = 180
    var logs: [String:Day] = [:]
    var first: Date { parse(start) ?? Date() }
    func date(_ offset: Int) -> Date {
        Calendar.current.date(byAdding: .day, value: offset, to: first)!
    }
    static func read(_ bytes: Data) throws -> Journal {
        if let j = try? JSONDecoder().decode(Journal.self, from: bytes),
           parse(j.start) != nil, j.water > 0, j.cal > 0 { return j }
        guard let root = try JSONSerialization.jsonObject(with: bytes) as? [String:Any],
              let start = root["start"] as? String, parse(start) != nil,
              let logs = root["logs"] as? [String:[String:Any]],
              let target = root["water"] as? NSNumber, target.intValue > 0,
              let cal = root["cal"] as? NSNumber, cal.intValue > 0 else {
            throw CocoaError(.fileReadCorruptFile)
        }
        var j = Journal(start:start, cal:cal.intValue, water:target.intValue, goal:root["goal"] as? Int ?? 180)
        for (date,l) in logs {
            func n(_ k:String) -> NSNumber { l[k] as? NSNumber ?? 0 }
            var d = Day()
            d.water = n("oz").doubleValue
            d.weight = n("lb").doubleValue
            d.calories = n("cal").doubleValue
            d.protein = n("Protein").doubleValue
            d.carbs = n("Carbs").doubleValue
            d.fat = n("Fat").doubleValue
            for (i,old) in [0,1,2,3,5,6].enumerated() where n(String(old)).boolValue { d.checks.insert(i) }
            j.logs[date] = d
        }
        return j
    }
}

@main struct HardererApp: App {
    var body: some Scene { WindowGroup { Tracker().preferredColorScheme(.dark).tint(Color(red:0.76,green:0.98,blue:0.32)) } }
}
struct Tracker: View {
    @AppStorage("Harderer-v1") private var stored = Data()
    @State private var selected: Date?
    @State private var exporting = false
    @State private var importing = false
    @State private var pending: Journal?
    @State private var failed = false
    @State private var tab = 0
    @Environment(\.scenePhase) private var phase
    @State private var now = Date()
    let workouts = ["Yoga or easy cycling","Chest and triceps","Back and biceps","Legs","Active recovery","Shoulders and arms","Full body"]
    let moves = ["Yoga or gentle cycling for 45 minutes","Bench press, incline press, fly, pushdown, overhead extension","Lat pulldown, seated row, dumbbell row, hammer curl, EZ-bar curl","Squat, Romanian deadlift, leg press, leg curl, calf raise","20 minutes cycling, 15 mobility, 10 stretching","Shoulder press, lateral raise, rear delt fly, preacher curl, rope pushdown","Goblet squat, bench press, pulldown, lunges, planks"]
    var journal: Journal {
        get { (try? JSONDecoder().decode(Journal.self, from: stored)) ?? Journal() }
        nonmutating set { if let bytes = try? JSONEncoder().encode(newValue) { stored = bytes } }
    }
    var date: Date { selected ?? now }
    var id: String { key(date) }
    var weekday: Int { Calendar.current.component(.weekday, from:date)-1 }
    var number: Int {
        let c = Calendar.current
        return (c.dateComponents([.day], from:c.startOfDay(for:journal.first), to:c.startOfDay(for:date)).day ?? 0)+1
    }
    var entry: Day { journal.logs[id] ?? Day() }
    func field<T>(_ path: WritableKeyPath<Day,T>) -> Binding<T> {
        let k = id
        return Binding(get:{ (journal.logs[k] ?? Day())[keyPath:path] }, set:{ v in
            var j = journal
            j.logs[k,default:Day()][keyPath:path] = v
            journal = j
        })
    }
    func target(_ path: WritableKeyPath<Journal,Int>) -> Binding<Int> {
        Binding(get:{journal[keyPath:path]},set:{journal[keyPath:path] = max(1,$0)})
    }
    var startPicker: some View {
        DatePicker("Day 1",selection:Binding(get:{journal.first},set:{ journal.start = key($0); selected = nil }),displayedComponents:.date)
    }
    func amount(_ name:String,_ value:Binding<Int>) -> some View {
        LabeledContent(name) { TextField(name,value:value,format:.number).keyboardType(.numberPad).multilineTextAlignment(.trailing) }
    }
    func amount(_ name:String,_ value:Binding<Double>) -> some View {
        LabeledContent(name) { TextField(name,value:value,format:.number).keyboardType(.decimalPad).multilineTextAlignment(.trailing) }
    }
    var daily: some View {
        Form {
            startPicker
            if selected != nil { Button("Return to today") { selected = nil } }
            if (1...75).contains(number) {
                Section {
                    Text(date,style:.date)
                    Text("DAY \(number) / 75").font(.system(size:38,weight:.black,design:.rounded)).italic()
                    ProgressView(value:Double(entry.score(journal.water)),total:7)
                    Text("\(entry.score(journal.water)) of 7 complete")
                }
                Section("Checklist") {
                    ForEach(0..<6,id:\.self) { i in
                        let titles = ["Outdoor walk · 45 min",workouts[weekday]+" · 45 min","Follow diet · no alcohol","Eat only 9 AM – 5 PM","Read 10 pages","Take progress photo"]
                        Toggle(titles[i],isOn:Binding(get:{entry.checks.contains(i)},set:{ yes in
                            var marks = entry.checks
                            if yes { marks.insert(i) } else { marks.remove(i) }
                            field(\.checks).wrappedValue = marks
                        }))
                    }
                    Label("Water · \(entry.water.formatted()) / \(journal.water) oz",systemImage:entry.water >= Double(journal.water) ? "checkmark.circle.fill":"drop")
                    Button("Add 16 oz") { field(\.water).wrappedValue += 16 }
                    amount("Water total (oz)",field(\.water))
                }
                Section("Daily totals") {
                    amount("Calories / \(journal.cal)", field(\.calories))
                    amount("Protein / 180 g",field(\.protein))
                    amount("Carbs / 190 g",field(\.carbs))
                    amount("Fat / 80 g",field(\.fat))
                    LabeledContent("Weight (lb)") { TextField("Weight",value:field(\.weight),format:.number).keyboardType(.decimalPad).multilineTextAlignment(.trailing) }
                }
                Section(workouts[weekday]) { Text(moves[weekday]); Text("Leave at least 3 hours between sessions.") }
            } else { Text(number < 1 ? "Your challenge starts on "+journal.start : "75 days elapsed. Review your log in Progress or choose a new Day 1.") }
        }.scrollDismissesKeyboard(.immediately)
    }
    var history: some View {
        let j = journal
        return List {
            startPicker
            Text("Goal · \(j.goal) lb")
            ForEach(0..<75,id:\.self) { i in
                let d = j.date(i)
                let item = j.logs[key(d)] ?? Day()
                Button {
                    selected = d
                    tab = 0
                } label: {
                    HStack {
                        Text("Day \(i+1)").bold()
                        Text(d,format:.dateTime.month().day())
                        Spacer()
                        if item.weight > 0 { Text("\(item.weight.formatted()) lb") }
                        Text("\(item.score(j.water))/7")
                    }
                }.disabled(d > now)
            }
        }
    }
    var options: some View {
        Form {
            Section("Targets") {
                startPicker
                amount("Calories",target(\.cal))
                amount("Water (oz)",target(\.water))
                amount("Goal (lb)",target(\.goal))
            }
            Section("On-device data") {
                Button("Export backup") { exporting = true }
                Button("Import backup") { importing = true }
                Text("Import accepts tracker JSON backups. Changing Day 1 preserves each entry on its original date.")
            }
        }.scrollDismissesKeyboard(.immediately)
    }
    var body: some View {
        TabView(selection:$tab) {
            NavigationStack { daily.navigationTitle("75 Harderer") }.tabItem { Label("Daily",systemImage:"checklist") }.tag(0)
            NavigationStack { history.navigationTitle("Progress") }.tabItem { Label("Progress",systemImage:"calendar") }.tag(1)
            NavigationStack { options.navigationTitle("Settings") }.tabItem { Label("Settings",systemImage:"gear") }.tag(2)
        }
        .onAppear { if stored.isEmpty { journal = Journal() } }
        .onChange(of:phase) { state in if state == .active { now = Date() } }
        .onReceive(NotificationCenter.default.publisher(for:.NSCalendarDayChanged)) { _ in now = Date() }
        .fileExporter(isPresented:$exporting,document:Backup(stored),contentType:.json,defaultFilename:"Harderer") { result in if case .failure = result { failed = true } }
        .fileImporter(isPresented:$importing,allowedContentTypes:[.json]) { result in
            do {
                let url = try result.get()
                let access = url.startAccessingSecurityScopedResource()
                defer { if access { url.stopAccessingSecurityScopedResource() } }
                pending = try Journal.read(Data(contentsOf:url))
            } catch { failed = true }
        }
        .alert("Replace current entries?",isPresented:Binding(get:{pending != nil},set:{if !$0 {pending = nil}}),presenting:pending) { j in
            Button("Replace",role:.destructive) { journal = j; selected = nil }
            Button("Cancel",role:.cancel) {}
        }
        .alert("Could not read or save backup",isPresented:$failed) { Button("OK") {} }
    }
}
