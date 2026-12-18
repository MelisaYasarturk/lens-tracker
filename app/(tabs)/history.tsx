import React, { useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useTranslation } from "react-i18next";
import Animated, { FadeIn } from "react-native-reanimated";

import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EditRecordModal } from "@/components/lens/EditRecordModal";
import { useTheme } from "@/hooks/useTheme";
import { useLensStore } from "@/store/useLensStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { formatDisplayDate } from "@/utils/date";
import { refreshWidgetData } from "@/services/widget";
import { synchronizeLensNotifications } from "@/services/notifications";
import type { LensRecord } from "@/types";

export default function HistoryScreen() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const history = useLensStore((s) => s.history);
  const updateRecord = useLensStore((s) => s.updateRecord);
  const deleteRecord = useLensStore((s) => s.deleteRecord);
  const language = useSettingsStore((s) => s.settings.language);

  const [editing, setEditing] = useState<LensRecord | null>(null);
  const [deleting, setDeleting] = useState<LensRecord | null>(null);

  return (
    <Screen>
      <Text style={{ fontSize: 26, fontWeight: "800", color: colors.text, marginTop: 16, marginBottom: 20 }}>
        {t("history.title")}
      </Text>

      {history.length === 0 ? (
        <Animated.View entering={FadeIn.duration(300)} style={{ alignItems: "center", paddingVertical: 80 }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text, marginBottom: 6 }}>
            {t("history.empty")}
          </Text>
          <Text style={{ fontSize: 14, color: colors.textSecondary }}>{t("history.emptySubtitle")}</Text>
        </Animated.View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingBottom: 32 }}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeIn.duration(250).delay(Math.min(index, 8) * 40)}>
              <Card padded animated={false}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text }}>
                      {formatDisplayDate(item.replacedAt, language)}
                    </Text>
                    <Text style={{ fontSize: 13, color: colors.textSecondary, marginTop: 2 }}>
                      {t("history.newLensWorn")} · {item.durationDays} {t("common.days")}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", gap: 16 }}>
                    <Pressable onPress={() => setEditing(item)}>
                      <Text style={{ color: colors.primary, fontWeight: "600", fontSize: 13 }}>
                        {t("common.edit")}
                      </Text>
                    </Pressable>
                    <Pressable onPress={() => setDeleting(item)}>
                      <Text style={{ color: colors.danger, fontWeight: "600", fontSize: 13 }}>
                        {t("common.delete")}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </Card>
            </Animated.View>
          )}
        />
      )}

      <EditRecordModal
        visible={!!editing}
        record={editing}
        onCancel={() => setEditing(null)}
        onSave={async (date) => {
          if (editing) {
            await updateRecord(editing.id, { replacedAt: date });
            await refreshWidgetData();
            await synchronizeLensNotifications("cycle-change");
          }
          setEditing(null);
        }}
      />

      <ConfirmDialog
        visible={!!deleting}
        title={t("history.deleteConfirmTitle")}
        subtitle={t("history.deleteConfirmSubtitle") ?? ""}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={async () => {
          if (deleting) {
            await deleteRecord(deleting.id);
            await refreshWidgetData();
            await synchronizeLensNotifications("cycle-change");
          }
          setDeleting(null);
        }}
        onCancel={() => setDeleting(null)}
      />
    </Screen>
  );
}
