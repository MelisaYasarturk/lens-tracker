import React, { useState, useEffect } from "react";
import { View, Platform } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTranslation } from "react-i18next";

import { AppModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";

interface TimePickerModalProps {
  visible: boolean;
  currentHour: string; // "HH:mm"
  onClose: () => void;
  onSave: (hour: string) => void;
}

function hourStringToDate(hour: string): Date {
  const [h, m] = hour.split(":").map(Number);
  const date = new Date();
  date.setHours(h ?? 9, m ?? 0, 0, 0);
  return date;
}

function dateToHourString(date: Date): string {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

export function TimePickerModal({ visible, currentHour, onClose, onSave }: TimePickerModalProps) {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const [time, setTime] = useState(hourStringToDate(currentHour));

  useEffect(() => {
    if (visible) setTime(hourStringToDate(currentHour));
  }, [visible, currentHour]);

  return (
    <AppModal visible={visible} onClose={onClose} title={t("settings.notificationTime") ?? ""}>
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          minHeight: Platform.OS === "ios" ? 216 : 64,
          marginBottom: 16,
        }}
      >
        <DateTimePicker
          value={time}
          mode="time"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          style={Platform.OS === "ios" ? { height: 216, width: 320 } : undefined}
          onChange={(_event, date) => {
            if (date) setTime(date);
          }}
          themeVariant={isDark ? "dark" : "light"}
        />
      </View>
      <Button label={t("common.save")} onPress={() => onSave(dateToHourString(time))} />
    </AppModal>
  );
}
