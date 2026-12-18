import React from "react";
import { View, Text, Switch, ScrollView } from "react-native";
import { useTranslation } from "react-i18next";

import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { Stepper } from "@/components/ui/Stepper";
import { useTheme } from "@/hooks/useTheme";
import { useSettingsStore } from "@/store/useSettingsStore";

export default function StockScreen() {
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const stock = useSettingsStore((s) => s.settings.stock);
  const setStockSettings = useSettingsStore((s) => s.setStockSettings);

  const isLow = stock.enabled && stock.pairsRemaining <= stock.lowStockThreshold;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: 16, paddingBottom: 32 }}>
        <Text style={{ fontSize: 26, fontWeight: "800", color: colors.text, marginBottom: 20 }}>
          {t("stock.title")}
        </Text>

        <Card animated={false} style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
              {t("stock.enableTracking")}
            </Text>
            <Switch
              value={stock.enabled}
              onValueChange={(value) => setStockSettings({ enabled: value })}
              trackColor={{ false: isDark ? colors.surfaceSecondary : colors.border, true: isDark ? colors.accent : colors.primary }}
              thumbColor={isDark ? (stock.enabled ? "#FBF9E4" : "#8FA7C0") : undefined}
            />
          </View>
        </Card>

        {stock.enabled && (
          <>
            <Card animated={false} style={{ marginBottom: 16, alignItems: "center" }}>
              <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
                {t("stock.remainingPairs")}
              </Text>
              <Stepper
                value={stock.pairsRemaining}
                onChange={(value) => setStockSettings({ pairsRemaining: value })}
                min={0}
                max={99}
              />
              {isLow && (
                <Text style={{ color: colors.danger, fontSize: 13, fontWeight: "600", marginTop: 16 }}>
                  {t("stock.lowStockWarning")}
                </Text>
              )}
            </Card>

            <Card animated={false} style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text, flex: 1, marginRight: 12 }}>
                  {t("stock.autoDecrease")}
                </Text>
                <Switch
                  value={stock.autoDecreaseOnReplace}
                  onValueChange={(value) => setStockSettings({ autoDecreaseOnReplace: value })}
                  trackColor={{ false: isDark ? colors.surfaceSecondary : colors.border, true: isDark ? colors.accent : colors.primary }}
                  thumbColor={isDark ? (stock.autoDecreaseOnReplace ? "#FBF9E4" : "#8FA7C0") : undefined}
                />
              </View>
            </Card>

            <Card animated={false}>
              <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text, marginBottom: 12 }}>
                {t("stock.threshold")}
              </Text>
              <Stepper
                value={stock.lowStockThreshold}
                onChange={(value) => setStockSettings({ lowStockThreshold: value })}
                min={0}
                max={20}
              />
            </Card>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}
