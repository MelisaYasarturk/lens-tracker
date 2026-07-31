import React, { useState } from "react";
import { View, Text, ScrollView, Alert, Platform } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import Constants from "expo-constants";

import { Screen } from "@/components/ui/Screen";
import { SettingsSection, SettingsRow } from "@/components/ui/SettingsRow";
import { OptionListModal } from "@/components/ui/OptionListModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DurationEditModal } from "@/components/lens/DurationEditModal";
import { TimePickerModal } from "@/components/settings/TimePickerModal";
import { useTheme } from "@/hooks/useTheme";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useLensStore } from "@/store/useLensStore";
import { requestNotificationPermissions, cancelAllReminders, scheduleLensReminders } from "@/services/notifications";
import type { ThemeMode, AppLanguage } from "@/types";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const router = useRouter();

  const settings = useSettingsStore((s) => s.settings);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const setDuration = useSettingsStore((s) => s.setDuration);
  const setNotificationSettings = useSettingsStore((s) => s.setNotificationSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);
  const currentLens = useLensStore((s) => s.currentLens);
  const resetLensData = useLensStore((s) => s.resetAll);

  const [durationModalVisible, setDurationModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [languageModalVisible, setLanguageModalVisible] = useState(false);
  const [timeModalVisible, setTimeModalVisible] = useState(false);
  const [resetConfirmVisible, setResetConfirmVisible] = useState(false);

  const themeLabels: Record<ThemeMode, string> = {
    light: t("settings.themeLight"),
    dark: t("settings.themeDark"),
    system: t("settings.themeSystem"),
  };

  const languageLabels: Record<AppLanguage, string> = {
    tr: "Türkçe",
    en: "English",
  };

  const handleNotificationToggle = async (enabled: boolean) => {
    if (enabled) {
      const granted = await requestNotificationPermissions();
      await setNotificationSettings({ enabled: granted });
      if (granted && currentLens) {
        await scheduleLensReminders(currentLens.startedAt, currentLens.durationDays, {
          ...settings.notifications,
          enabled: true,
        });
      }
      if (!granted) {
        Alert.alert(t("settings.notifications"), t("onboarding.notificationSubtitle") ?? "");
      }
    } else {
      await setNotificationSettings({ enabled: false });
      await cancelAllReminders();
    }
  };

  const handleReset = async () => {
    await Promise.all([resetSettings(), resetLensData(), cancelAllReminders()]);
    setResetConfirmVisible(false);
    router.replace("/(onboarding)/welcome");
  };

  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 40 }}>
        <Text style={{ fontSize: 26, fontWeight: "800", color: colors.text, marginBottom: 24 }}>
          {t("settings.title")}
        </Text>

        <SettingsSection>
          <SettingsRow
            label={t("settings.lensDuration")}
            value={`${settings.duration.days} ${t("common.days")}`}
            onPress={() => setDurationModalVisible(true)}
          />
        </SettingsSection>

        <SettingsSection title={t("settings.notifications") ?? ""}>
          <SettingsRow
            label={t("settings.notifications")}
            switchValue={settings.notifications.enabled}
            onSwitchChange={handleNotificationToggle}
          />
          <SettingsRow
            label={t("settings.notificationTime")}
            value={settings.notifications.hour}
            onPress={() => setTimeModalVisible(true)}
            isLast
          />
        </SettingsSection>

        <SettingsSection>
          <SettingsRow
            label={t("settings.widgets")}
            switchValue={settings.widgetsEnabled}
            onSwitchChange={(value) => useSettingsStore.setState((s) => ({
              settings: { ...s.settings, widgetsEnabled: value },
            }))}
            isLast
          />
        </SettingsSection>

        <SettingsSection>
          <SettingsRow
            label={t("settings.theme")}
            value={themeLabels[settings.theme]}
            onPress={() => setThemeModalVisible(true)}
          />
          <SettingsRow
            label={t("settings.language")}
            value={languageLabels[settings.language]}
            onPress={() => setLanguageModalVisible(true)}
            isLast
          />
        </SettingsSection>

        <SettingsSection>
          <SettingsRow
            label={t("settings.resetData")}
            onPress={() => setResetConfirmVisible(true)}
            destructive
            isLast
          />
        </SettingsSection>

        <SettingsSection title={t("settings.about") ?? ""}>
          <SettingsRow label={t("settings.version")} value={appVersion} isLast />
        </SettingsSection>
      </ScrollView>

      <DurationEditModal
        visible={durationModalVisible}
        current={settings.duration}
        onClose={() => setDurationModalVisible(false)}
        onSave={setDuration}
      />

      <OptionListModal<ThemeMode>
        visible={themeModalVisible}
        title={t("settings.theme")}
        options={[
          { value: "system", label: themeLabels.system },
          { value: "light", label: themeLabels.light },
          { value: "dark", label: themeLabels.dark },
        ]}
        selected={settings.theme}
        onSelect={setTheme}
        onClose={() => setThemeModalVisible(false)}
      />

      <OptionListModal<AppLanguage>
        visible={languageModalVisible}
        title={t("settings.language")}
        options={[
          { value: "tr", label: "Türkçe" },
          { value: "en", label: "English" },
        ]}
        selected={settings.language}
        onSelect={setLanguage}
        onClose={() => setLanguageModalVisible(false)}
      />

      <TimePickerModal
        visible={timeModalVisible}
        currentHour={settings.notifications.hour}
        onClose={() => setTimeModalVisible(false)}
        onSave={async (hour) => {
          await setNotificationSettings({ hour });
          if (currentLens) {
            await scheduleLensReminders(currentLens.startedAt, currentLens.durationDays, {
              ...settings.notifications,
              hour,
            });
          }
          setTimeModalVisible(false);
        }}
      />

      <ConfirmDialog
        visible={resetConfirmVisible}
        title={t("settings.resetData")}
        subtitle={t("settings.resetDataConfirm") ?? ""}
        confirmLabel={t("common.confirm")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={handleReset}
        onCancel={() => setResetConfirmVisible(false)}
      />
    </Screen>
  );
}
