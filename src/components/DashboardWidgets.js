import { Pressable, Text, View } from "react-native";
import { ArrowUpRight } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";

export function StatCard({ icon: Icon, tint, value, label }) {
  const { COLORS, styles } = useTheme();
  return (
    <View style={styles.stat}>
      <View style={[styles.statIcon, { backgroundColor: tint }]}>
        <Icon
          color={tint === COLORS.green ? COLORS.greenInk : COLORS.purple}
          size={18}
        />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function ServiceTile({ title, note, tint, icon: Icon, onPress }) {
  const { COLORS, styles } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.tile, { backgroundColor: tint }]}
    >
      <View style={styles.tileTop}>
        <View style={styles.tileIcon}>
          <Icon size={19} color={COLORS.ink} />
        </View>
        <ArrowUpRight size={16} color={COLORS.ink} />
      </View>
      <View>
        <Text style={styles.tileTitle}>{title}</Text>
        <Text style={styles.tileNote}>{note}</Text>
      </View>
    </Pressable>
  );
}
