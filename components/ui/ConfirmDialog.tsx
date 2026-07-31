import React from "react";
import { View, Text } from "react-native";

import { AppModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  subtitle,
  confirmLabel,
  cancelLabel,
  destructive,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors } = useTheme();

  return (
    <AppModal visible={visible} onClose={onCancel} title={title}>
      {subtitle ? (
        <Text
          style={{
            fontSize: 14,
            color: colors.textSecondary,
            textAlign: "center",
            marginBottom: 24,
            lineHeight: 20,
          }}
        >
          {subtitle}
        </Text>
      ) : (
        <View style={{ marginBottom: 12 }} />
      )}
      <View style={{ gap: 12 }}>
        <Button
          label={confirmLabel}
          onPress={onConfirm}
          variant={destructive ? "danger" : "primary"}
        />
        <Button label={cancelLabel} onPress={onCancel} variant="secondary" />
      </View>
    </AppModal>
  );
}
