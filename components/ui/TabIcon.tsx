import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

import { useTheme } from "@/hooks/useTheme";

type TabIconName = "home-outline" | "time-outline" | "cube-outline" | "settings-outline";

interface TabIconProps {
  name: TabIconName;
  focused: boolean;
}

export function TabIcon({ name, focused }: TabIconProps) {
  const { colors } = useTheme();
  const color = focused ? colors.primary : colors.tabInactive;
  const common = {
    fill: "none" as const,
    stroke: color,
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" accessibilityLabel={name}>
      {name === "home-outline" && (
        <Path {...common} d="M3.5 10.5 12 3.5l8.5 7M5.5 9.5V20h13V9.5M9.5 20v-5.5h5V20" />
      )}
      {name === "time-outline" && (
        <>
          <Circle {...common} cx="12" cy="12" r="8.5" />
          <Path {...common} d="M12 7.5v5l3.2 2" />
        </>
      )}
      {name === "cube-outline" && (
        <Path {...common} d="m12 3.5 8 4.5v8l-8 4.5-8-4.5V8l8-4.5ZM4.5 8 12 12.3 19.5 8M12 12.3v8.2" />
      )}
      {name === "settings-outline" && (
        <Path
          {...common}
          d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm8 3.5-1.8-.7a6.7 6.7 0 0 0-.5-1.2l.8-1.7-1.9-1.9-1.7.8a6.7 6.7 0 0 0-1.2-.5L13 5h-2l-.7 1.8a6.7 6.7 0 0 0-1.2.5l-1.7-.8-1.9 1.9.8 1.7a6.7 6.7 0 0 0-.5 1.2L4 12v2l1.8.7c.1.4.3.8.5 1.2l-.8 1.7 1.9 1.9 1.7-.8c.4.2.8.4 1.2.5L11 21h2l.7-1.8c.4-.1.8-.3 1.2-.5l1.7.8 1.9-1.9-.8-1.7c.2-.4.4-.8.5-1.2L20 14v-2Z"
        />
      )}
    </Svg>
  );
}
