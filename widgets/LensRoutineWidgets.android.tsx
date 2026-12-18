import { Box, Column, LinearProgressIndicator, Row, Spacer, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxWidth, openURL, paddingAll, width } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget } from "expo-widgets";
import type { WidgetPayload } from "@/types";

function SmallWidget(props: WidgetPayload) {
  "widget";
  const status = props.state === "safe" ? "#DCF4A2" : props.state === "warning" ? "#F5B84A" : "#FF8A80";
  return (
    <Column
      verticalArrangement={{ spacedBy: 8 }}
      modifiers={[background("#122C4F"), cornerRadius(22), paddingAll(14), openURL("lenstracker://")]}
    >
      <Row>
        <Text color="#FBF9E4" style={{ fontSize: 14 }} maxLines={1}>{props.disabled ? props.noActiveLensLabel : props.title}</Text>
        <Spacer />
        {!props.disabled ? (
          <Box modifiers={[background(status), cornerRadius(12), paddingAll(8)]}>
            <Text color="#122C4F" style={{ fontSize: 11 }}>{props.statusLabel}</Text>
          </Box>
        ) : null}
      </Row>
      {props.disabled ? (
        <Text color="#B9C9D8" style={{ fontSize: 12 }}>{props.noActiveLensLabel}</Text>
      ) : (
        <Column>
          <Text color="#B9C9D8" style={{ fontSize: 11 }}>{props.currentDayLabel}</Text>
          <Text color="#FBF9E4" style={{ fontSize: 26 }}>{props.currentDay} / {props.totalDays}</Text>
          <Text color="#DCF4A2" style={{ fontSize: 13 }}>{props.remainingDays} {props.remainingLabel}</Text>
          <LinearProgressIndicator progress={Math.max(0, Math.min(1, props.currentDay / Math.max(1, props.totalDays)))} color="#DCF4A2" trackColor="#5B88B2" modifiers={[width(140)]} />
        </Column>
      )}
    </Column>
  );
}

function HorizontalWidget(props: WidgetPayload) {
  "widget";
  const status = props.state === "safe" ? "#DCF4A2" : props.state === "warning" ? "#F5B84A" : "#FF8A80";
  return (
    <Column
      verticalArrangement={{ spacedBy: 8 }}
      modifiers={[background("#122C4F"), cornerRadius(22), paddingAll(16), openURL("lenstracker://")]}
    >
      <Row>
        <Text color="#FBF9E4" style={{ fontSize: 17 }} maxLines={1}>{props.disabled ? props.noActiveLensLabel : props.title}</Text>
        <Spacer />
        {!props.disabled ? (
          <Box modifiers={[background(status), cornerRadius(12), paddingAll(8)]}>
            <Text color="#122C4F" style={{ fontSize: 12 }}>{props.statusLabel}</Text>
          </Box>
        ) : null}
      </Row>
      {props.disabled ? (
        <Text color="#B9C9D8" style={{ fontSize: 14 }}>{props.noActiveLensLabel}</Text>
      ) : (
        <>
          <Row>
            <Column>
              <Text color="#B9C9D8" style={{ fontSize: 13 }}>{props.currentDayLabel}</Text>
              <Text color="#FBF9E4" style={{ fontSize: 30 }}>{props.currentDay} / {props.totalDays}</Text>
            </Column>
            <Spacer />
            <Column horizontalAlignment="end">
              <Text color="#B9C9D8" style={{ fontSize: 13 }}>{props.remainingLabel}</Text>
              <Text color="#DCF4A2" style={{ fontSize: 22 }}>{props.remainingDays}</Text>
            </Column>
          </Row>
          <Row>
            <Text color="#B9C9D8" style={{ fontSize: 12 }}>{props.progressLabel}</Text>
            <Spacer />
            <Text color="#B9C9D8" style={{ fontSize: 12 }}>{props.currentDay} / {props.totalDays}</Text>
          </Row>
          <LinearProgressIndicator progress={Math.max(0, Math.min(1, props.currentDay / Math.max(1, props.totalDays)))} color="#DCF4A2" trackColor="#5B88B2" modifiers={[fillMaxWidth()]} />
        </>
      )}
    </Column>
  );
}

const initialPayload: WidgetPayload = {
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
};

export const LensRoutineSmall = createWidget<WidgetPayload>("LensRoutineSmall", SmallWidget, initialPayload);
export const LensRoutineHorizontal = createWidget<WidgetPayload>("LensRoutineHorizontal", HorizontalWidget, initialPayload);
export default LensRoutineHorizontal;
