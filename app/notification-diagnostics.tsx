import React, { useCallback, useEffect, useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Redirect, Stack } from "expo-router";

import { Button } from "@/components/ui/Button";
import { Screen } from "@/components/ui/Screen";
import { useTheme } from "@/hooks/useTheme";
import i18n from "@/services/i18n";
import {
  cancelDevelopmentTestNotifications,
  cleanupLensNotificationsForDevelopment,
  getLensNotificationDiagnostics,
  getNotificationSchedulePreview,
  runDevelopmentProductionPlanIntegrationTest,
  sendDevelopmentTestNotification,
  type LensNotificationDiagnostic,
  type NotificationSchedulePreview,
} from "@/services/notifications";

function stringify(value: unknown) {
  return JSON.stringify(value, null, 2);
}

export default function NotificationDiagnosticsScreen() {
  const { colors } = useTheme();
  const [diagnostics, setDiagnostics] = useState<LensNotificationDiagnostic[]>([]);
  const [preview, setPreview] = useState<NotificationSchedulePreview[]>([]);
  const [doublePreviewResult, setDoublePreviewResult] = useState<string>("Not run");
  const [testNotificationId, setTestNotificationId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [integrationResult, setIntegrationResult] = useState<string>("Not run");

  const refreshDiagnostics = useCallback(async () => {
    const [nextDiagnostics, nextPreview] = await Promise.all([
      getLensNotificationDiagnostics(),
      Promise.resolve(getNotificationSchedulePreview()),
    ]);
    setDiagnostics(nextDiagnostics);
    setPreview(nextPreview);
  }, []);

  useEffect(() => {
    void refreshDiagnostics();
  }, [refreshDiagnostics]);

  if (!__DEV__) return <Redirect href="/(tabs)" />;

  const runCleanup = async () => {
    setBusy(true);
    try {
      await cleanupLensNotificationsForDevelopment();
      await refreshDiagnostics();
    } finally {
      setBusy(false);
    }
  };

  const runDoublePreview = () => {
    const first = getNotificationSchedulePreview();
    const second = getNotificationSchedulePreview();
    setDoublePreviewResult(JSON.stringify(first) === JSON.stringify(second) ? "Identical" : "Different");
    setPreview(second);
  };

  const sendTest = async () => {
    setBusy(true);
    try {
      const id = await sendDevelopmentTestNotification();
      setTestNotificationId(id);
      if (!id) Alert.alert("Test notification", "Permission is not granted. No permission request was made.");
      await refreshDiagnostics();
    } finally {
      setBusy(false);
    }
  };

  const cancelTests = async () => {
    const cancelled = await cancelDevelopmentTestNotifications();
    setTestNotificationId(null);
    Alert.alert("Test notifications", cancelled.length ? `Cancelled: ${cancelled.join(", ")}` : "No test notifications found.");
  };

  const runProductionPlanIntegrationTest = async () => {
    setBusy(true);
    try {
      const result = await runDevelopmentProductionPlanIntegrationTest();
      setIntegrationResult(result ? stringify(result) : "Unavailable outside development builds.");
      await refreshDiagnostics();
    } catch (error) {
      setIntegrationResult(`FAILED: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={["top", "bottom", "left", "right"]}>
      <Stack.Screen options={{ title: "Notification Diagnostics" }} />
      <ScrollView contentContainerStyle={{ paddingVertical: 20, gap: 16 }}>
        <Text style={{ color: colors.text, fontSize: 26, fontWeight: "800" }}>
          Notification Diagnostics
        </Text>
        <Text style={{ color: colors.textSecondary, lineHeight: 21 }}>
          Development-only tools. Automatic production scheduling remains disabled in development.
        </Text>
        <Text style={{ color: colors.text, fontWeight: "600" }}>
          Selected application language: {i18n.language}
        </Text>

        <Button label="Cleanup Lens Routine Notifications" onPress={runCleanup} loading={busy} variant="danger" />
        <Button label="Refresh Pending Diagnostics" onPress={refreshDiagnostics} loading={busy} variant="secondary" />
        <Button label="Run Schedule Preview Twice (Dry Run)" onPress={runDoublePreview} disabled={busy} variant="secondary" />
        <Button label="Run Production Plan Integration Test" onPress={runProductionPlanIntegrationTest} loading={busy} variant="secondary" />
        <Button label="Send One Test Notification" onPress={sendTest} loading={busy} />
        <Button label="Cancel Test Notifications" onPress={cancelTests} disabled={busy} variant="secondary" />

        {testNotificationId ? (
          <Text style={{ color: colors.text, fontFamily: "monospace" }}>
            Test native identifier: {testNotificationId}\nDelivery: approximately 10 seconds
          </Text>
        ) : null}

        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>
          Pending Lens Routine: {diagnostics.length}
        </Text>
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 12 }}>
          <Text style={{ color: colors.text, fontFamily: "monospace", fontSize: 12 }}>
            {diagnostics.length ? stringify(diagnostics) : "No pending Lens Routine notifications."}
          </Text>
        </View>

        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>
          Expected Schedule Preview: {preview.length}
        </Text>
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 12 }}>
          <Text style={{ color: colors.text, fontFamily: "monospace", fontSize: 12 }}>
            {preview.length ? stringify(preview) : "No schedule expected for the current state."}
          </Text>
        </View>

        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>
          Repeated preview comparison: {doublePreviewResult}
        </Text>
        <Text style={{ color: colors.textSecondary }}>
          The comparison is a dry run and never schedules a notification.
        </Text>

        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>
          Production plan integration test
        </Text>
        <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 12 }}>
          <Text style={{ color: colors.text, fontFamily: "monospace", fontSize: 12 }}>
            {integrationResult}
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}
