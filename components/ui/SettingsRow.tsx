import React from "react";
import { View, Text, Pressable, Switch } from "react-native";

import { useTheme } from "@/hooks/useTheme";

interface SettingsSectionProps {
  title?: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { colors } = useTheme();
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
          backgroundColor: colors.surface,
          borderRadius: 20,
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
  value?: string;
  onPress?: () => void;
  isLast?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  destructive?: boolean;
}

export function SettingsRow({
  label,
  value,
  onPress,
  isLast,
  switchValue,
  onSwitchChange,
  destructive,
}: SettingsRowProps) {
  const { colors } = useTheme();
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
      <Text
        style={{
          fontSize: 15,
          fontWeight: "500",
          color: destructive ? colors.danger : colors.text,
        }}
      >
        {label}
      </Text>

      {isSwitchRow ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: colors.border, true: colors.primary }}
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
