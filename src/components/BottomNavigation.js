import { Pressable, Text, View } from "react-native";
import {
  CalendarDays,
  CalendarRange,
  House,
  Sparkles,
} from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";

export function BottomNavigation({ activeTab, onChange }) {
  const { COLORS, styles } = useTheme();
  const tabs = [
    ["home", "Hoy", House],
    ["agenda", "Agenda", CalendarDays],
    ["schedule", "Calendario", CalendarRange],
    ["quote", "Frase", Sparkles],
  ];
  return (
    <View style={styles.bottom}>
      {tabs.map(([k, label, Icon]) => (
        <Pressable
          key={k}
          onPress={() => onChange(k)}
          style={styles.nav}
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{ selected: activeTab === k }}
        >
          <View
            style={[styles.navIcon, activeTab === k && styles.navIconActive]}
          >
            <Icon
              size={19}
              color={activeTab === k ? "#FFFFFF" : COLORS.muted}
              strokeWidth={2.1}
            />
          </View>
          <Text
            style={[styles.navLabel, activeTab === k && styles.navLabelActive]}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
