import { Pressable, Text } from "react-native";
import { useTheme } from "../theme/ThemeContext";

export function FilterChip({ label, active, onPress }) {
  const { COLORS, styles } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.filter, active && styles.filterActive]}
    >
      <Text style={[styles.filterText, active && { color: COLORS.purple }]}>
        {label}
      </Text>
    </Pressable>
  );
}
