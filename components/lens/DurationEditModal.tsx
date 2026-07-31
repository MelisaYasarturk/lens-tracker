import React, { useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";

import { AppModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { DurationSelector } from "@/components/lens/DurationSelector";
import type { LensDuration, LensDurationPreset } from "@/types";

interface DurationEditModalProps {
  visible: boolean;
  current: LensDuration;
  onClose: () => void;
  onSave: (duration: LensDuration) => void;
}

export function DurationEditModal({ visible, current, onClose, onSave }: DurationEditModalProps) {
  const { t } = useTranslation();
  const [preset, setPreset] = useState<LensDurationPreset>(current.preset);
  const [days, setDays] = useState(current.days);

  React.useEffect(() => {
    if (visible) {
      setPreset(current.preset);
      setDays(current.days);
    }
  }, [visible, current]);

  return (
    <AppModal visible={visible} onClose={onClose} title={t("settings.lensDuration") ?? ""}>
      <DurationSelector
        selectedPreset={preset}
        customDays={preset === "custom" ? days : undefined}
        onSelect={(p, d) => {
          setPreset(p);
          setDays(d);
        }}
      />
      <View style={{ marginTop: 20 }}>
        <Button
          label={t("common.save")}
          onPress={() => {
            if (days > 0) {
              onSave({ preset, days });
              onClose();
            }
          }}
          disabled={days <= 0}
        />
      </View>
    </AppModal>
  );
}
