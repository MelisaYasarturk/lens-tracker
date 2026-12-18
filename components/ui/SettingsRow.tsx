import React from "react";
import { View, Text, Pressable, Switch } from "react-native";

import { useTheme } from "@/hooks/useTheme";

interface SettingsSectionProps {
  title?: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { colors, isDark } = useTheme();
  return (
    <View style={{ marginBottom: 24 }}>
      {title && (
        <Text
          style={{
            fontSize: 13,
            fontWeight: "700",
            color: colors.textSecondary,
            marginBottom: 10,
            marginLeft: 4,
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          {title}
        </Text>
      )}
      <View
        style={{
          backgroundColor: isDark ? colors.surfaceSecondary : colors.surface,
          borderRadius: 20,
          borderWidth: isDark ? 1 : 0,
          borderColor: colors.border,
          overflow: "hidden",
        }}
      >
        {children}
      </View>
    </View>
  );
}

interface SettingsRowProps {
  label: string;
  description?: string;
  value?: string;
  onPress?: () => void;
  isLast?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  destructive?: boolean;
}

export function SettingsRow({
  label,
  description,
  value,
  onPress,
  isLast,
  switchValue,
  onSwitchChange,
  destructive,
}: SettingsRowProps) {
  const { colors, isDark } = useTheme();
  const isSwitchRow = switchValue !== undefined;

  const content = (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 16,
        paddingHorizontal: 18,
        borderBottomWidth: isLast ? 0 : 0.5,
        borderBottomColor: colors.border,
      }}
    >
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text
          style={{
            fontSize: 15,
            fontWeight: "500",
            color: destructive ? colors.danger : colors.text,
          }}
        >
          {label}
        </Text>
        {description ? (
          <Text style={{ fontSize: 12, lineHeight: 17, color: colors.textSecondary, marginTop: 4 }}>
            {description}
          </Text>
        ) : null}
      </View>

      {isSwitchRow ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{
            false: isDark ? colors.surfaceSecondary : colors.border,
            true: isDark ? colors.accent : colors.primary,
          }}
          thumbColor={isDark ? (switchValue ? "#FBF9E4" : "#8FA7C0") : undefined}
        />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {value ? <Text style={{ fontSize: 14, color: colors.textSecondary }}>{value}</Text> : null}
          {onPress ? <Text style={{ color: colors.textSecondary, fontSize: 16 }}>›</Text> : null}
        </View>
      )}
    </View>
  );

  if (isSwitchRow || !onPress) return content;

  return <Pressable onPress={onPress}>{content}</Pressable>;
}
