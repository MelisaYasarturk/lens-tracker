import React from "react";
import { View, Text } from "react-native";
import { useTranslation } from "react-i18next";

import { AppModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";

interface ConfirmReplaceModalProps {
  visible: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  loading?: boolean;
}

export function ConfirmReplaceModal({ visible, onCancel, onConfirm, loading }: ConfirmReplaceModalProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <AppModal visible={visible} onClose={onCancel} title={t("home.confirmTitle") ?? ""}>
      <Text
        style={{
          fontSize: 14,
          color: colors.textSecondary,
          textAlign: "center",
          marginBottom: 24,
          lineHeight: 20,
        }}
      >
        {t("home.confirmSubtitle")}
      </Text>
      <View style={{ gap: 12 }}>
        <Button label={t("common.confirm")} onPress={onConfirm} variant="primary" loading={loading} />
        <Button label={t("common.cancel")} onPress={onCancel} variant="secondary" disabled={loading} />
      </View>
    </AppModal>
  );
}
