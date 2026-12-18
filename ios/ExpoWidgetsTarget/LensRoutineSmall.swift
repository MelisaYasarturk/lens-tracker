import WidgetKit
import SwiftUI
internal import ExpoWidgets

struct LensRoutineSmall: Widget {
  let name: String = "LensRoutineSmall"

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: name, provider: WidgetsTimelineProvider(name: name)) { entry in
      WidgetsEntryView(entry: entry)
    }
    .configurationDisplayName("Lens Routine")
    .description("View your contact lens countdown.")
    .supportedFamilies([.systemSmall])
  }
}