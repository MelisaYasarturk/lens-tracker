import React, { useState } from "react";
import { View, Text, Platform, useWindowDimensions } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTranslation } from "react-i18next";

import { AppModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";
import { parseISODate, toISODate } from "@/utils/date";
import type { LensRecord } from "@/types";

interface EditRecordModalProps {
  visible: boolean;
  record: LensRecord | null;
  onCancel: () => void;
  onSave: (date: string) => void;
}

export function EditRecordModal({ visible, record, onCancel, onSave }: EditRecordModalProps) {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { width: windowWidth } = useWindowDimensions();
  const pickerWidth = Math.min(320, Math.max(240, windowWidth - 64));
  const [selectedDate, setSelectedDate] = useState<Date>(
    record ? parseISODate(record.replacedAt) : new Date()
  );

  React.useEffect(() => {
    if (record) setSelectedDate(parseISODate(record.replacedAt));
  }, [record]);

  if (!record) return null;

  return (
    <AppModal visible={visible} onClose={onCancel} title={t("history.editRecord") ?? ""}>
      <View
        style={{
          alignItems: "center",
          justifyContent: "center",
          minHeight: Platform.OS === "ios" ? 236 : 84,
          marginBottom: 16,
        }}
      >
        <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>
          {t("history.recordDate")}
        </Text>
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          style={Platform.OS === "ios" ? { height: 216, width: pickerWidth } : undefined}
          maximumDate={new Date()}
          onChange={(_event, date) => {
            if (date) setSelectedDate(date);
          }}
          themeVariant={isDark ? "dark" : "light"}
        />
      </View>

      <View style={{ gap: 12 }}>
        <Button label={t("common.save")} onPress={() => onSave(toISODate(selectedDate))} />
        <Button label={t("common.cancel")} onPress={onCancel} variant="secondary" />
      </View>
    </AppModal>
  );
}
