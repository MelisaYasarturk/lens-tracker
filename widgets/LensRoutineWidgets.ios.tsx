import { HStack, ProgressView, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import {
  background,
  containerBackground,
  cornerRadius,
  font,
  foregroundStyle,
  padding,
  shapes,
  tint,
  widgetURL,
} from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import type { WidgetPayload } from "@/types";

function SmallWidget(props: WidgetPayload, environment: WidgetEnvironment) {
  "widget";
  const status = props.state === "safe" ? "#DCF4A2" : props.state === "warning" ? "#F5B84A" : "#FF8A80";
  const titleColor = props.disabled ? "#B9C9D8" : "#FBF9E4";
  return (
    <VStack
      spacing={8}
      modifiers={[
        containerBackground("#122C4F", "widget"),
        padding({ all: 14 }),
        cornerRadius(22),
        widgetURL("lenstracker://"),
      ]}
    >
      <HStack>
        <Text modifiers={[font({ weight: "bold", size: 14 }), foregroundStyle(titleColor)]}>
          {props.disabled ? props.noActiveLensLabel : props.title}
        </Text>
        <Spacer />
        {!props.disabled ? (
          <Text modifiers={[font({ weight: "bold", size: 11 }), foregroundStyle("#122C4F"), background(status, shapes.capsule()), padding({ horizontal: 8, vertical: 4 })]}>
            {props.statusLabel}
          </Text>
        ) : null}
      </HStack>
      {props.disabled ? (
        <Text modifiers={[font({ size: 12 }), foregroundStyle("#B9C9D8")]}>{props.noActiveLensLabel}</Text>
      ) : (
        <VStack spacing={4} alignment="leading">
          <Text modifiers={[font({ size: 11 }), foregroundStyle("#B9C9D8")]}>{props.currentDayLabel}</Text>
          <Text modifiers={[font({ weight: "bold", size: 28 }), foregroundStyle("#FBF9E4")]}>
            {props.currentDay} / {props.totalDays}
          </Text>
          <Text modifiers={[font({ weight: "bold", size: 13 }), foregroundStyle("#DCF4A2")]}>
            {props.remainingDays} {props.remainingLabel}
          </Text>
          <ProgressView
            value={Math.max(0, Math.min(1, props.currentDay / Math.max(1, props.totalDays)))}
            modifiers={[tint("#DCF4A2"), background("#5B88B2", shapes.capsule())]}
          />
        </VStack>
      )}
    </VStack>
  );
}

function HorizontalWidget(props: WidgetPayload, environment: WidgetEnvironment) {
  "widget";
  const status = props.state === "safe" ? "#DCF4A2" : props.state === "warning" ? "#F5B84A" : "#FF8A80";
  return (
    <VStack
      spacing={10}
      modifiers={[
        containerBackground("#122C4F", "widget"),
        padding({ all: 16 }),
        cornerRadius(24),
        widgetURL("lenstracker://"),
      ]}
    >
      <HStack>
        <Text modifiers={[font({ weight: "bold", size: 17 }), foregroundStyle("#FBF9E4")]}>
          {props.disabled ? props.noActiveLensLabel : props.title}
        </Text>
        <Spacer />
        {!props.disabled ? (
          <Text modifiers={[font({ weight: "bold", size: 12 }), foregroundStyle("#122C4F"), background(status, shapes.capsule()), padding({ horizontal: 9, vertical: 5 })]}>
            {props.statusLabel}
          </Text>
        ) : null}
      </HStack>
      {props.disabled ? (
        <Text modifiers={[font({ size: 14 }), foregroundStyle("#B9C9D8")]}>{props.noActiveLensLabel}</Text>
      ) : (
        <>
          <HStack>
            <VStack spacing={2} alignment="leading">
              <Text modifiers={[font({ size: 13 }), foregroundStyle("#B9C9D8")]}> {props.currentDayLabel}</Text>
              <Text modifiers={[font({ weight: "bold", size: 36 }), foregroundStyle("#FBF9E4")]}>
                {props.currentDay} <Text modifiers={[font({ size: 19 }), foregroundStyle("#B9C9D8")]}>/ {props.totalDays}</Text>
              </Text>
            </VStack>
            <Spacer />
            <VStack spacing={2} alignment="trailing">
              <Text modifiers={[font({ size: 13 }), foregroundStyle("#B9C9D8")]}>{props.remainingLabel}</Text>
              <Text modifiers={[font({ weight: "bold", size: 22 }), foregroundStyle("#DCF4A2")]}>
                {props.remainingDays}
              </Text>
            </VStack>
          </HStack>
          <HStack>
            <Text modifiers={[font({ size: 12 }), foregroundStyle("#B9C9D8")]}>{props.progressLabel}</Text>
            <Spacer />
            <Text modifiers={[font({ size: 12 }), foregroundStyle("#B9C9D8")]}> {props.currentDay} / {props.totalDays}</Text>
          </HStack>
          <ProgressView
            value={Math.max(0, Math.min(1, props.currentDay / Math.max(1, props.totalDays)))}
            modifiers={[tint("#DCF4A2"), background("#5B88B2", shapes.capsule())]}
          />
        </>
      )}
    </VStack>
  );
}

export const LensRoutineSmall = createWidget<WidgetPayload>("LensRoutineSmall", SmallWidget, {
  remainingDays: 0,
  totalDays: 0,
  currentDay: 0,
  lastReplacementDate: "",
  state: "safe",
  title: "Contact Lens",
  currentDayLabel: "Current Day",
  remainingLabel: "days left",
  progressLabel: "Progress",
  statusLabel: "Safe",
  noActiveLensLabel: "No active lens",
  disabled: true,
});

export const LensRoutineHorizontal = createWidget<WidgetPayload>("LensRoutineHorizontal", HorizontalWidget, {
  remainingDays: 0,
  totalDays: 0,
  currentDay: 0,
  lastReplacementDate: "",
  state: "safe",
  title: "Contact Lens",
  currentDayLabel: "Current Day",
  remainingLabel: "days left",
  progressLabel: "Progress",
  statusLabel: "Safe",
  noActiveLensLabel: "No active lens",
  disabled: true,
});

export default LensRoutineHorizontal;
