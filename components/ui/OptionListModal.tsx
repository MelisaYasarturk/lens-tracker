import React from "react";
import { View, Text, Pressable } from "react-native";

import { AppModal } from "@/components/ui/Modal";
import { useTheme } from "@/hooks/useTheme";

interface Option<T extends string> {
  value: T;
  label: string;
}

interface OptionListModalProps<T extends string> {
  visible: boolean;
  title: string;
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
  onClose: () => void;
}

export function OptionListModal<T extends string>({
  visible,
  title,
  options,
  selected,
  onSelect,
  onClose,
}: OptionListModalProps<T>) {
  const { colors } = useTheme();

  return (
    <AppModal visible={visible} onClose={onClose} title={title}>
      <View style={{ gap: 10 }}>
        {options.map((option) => {
          const isSelected = option.value === selected;
          return (
            <Pressable
              key={option.value}
              onPress={() => {
                onSelect(option.value);
                onClose();
              }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: isSelected ? colors.primary : colors.background,
                borderRadius: 16,
                paddingVertical: 14,
                paddingHorizontal: 18,
              }}
            >
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "600",
                  color: isSelected ? colors.background : colors.text,
                }}
              >
                {option.label}
              </Text>
              {isSelected && <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.background }} />}
            </Pressable>
          );
        })}
      </View>
    </AppModal>
  );
}
