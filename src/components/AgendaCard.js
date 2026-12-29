import { Pressable, Text, View } from "react-native";
import { Check, ChevronRight } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";
import { formatDay, formatMonthAbbreviation, formatTime } from "../utils/date";

export function AgendaCard({ entry, compact, onPress, onRemove, onProgress }) {
  const { COLORS, styles } = useTheme();
  const d = new Date(entry.dateTime),
    done = entry.progress === 100;
  return (
    <View style={[styles.agendaCard, done && { borderColor: COLORS.green }]}>
      <Pressable onPress={onPress} style={styles.agendaMain}>
        <View
          style={[
            styles.timeBox,
            { backgroundColor: done ? COLORS.green : COLORS.pale },
          ]}
        >
          <Text
            style={[
              styles.time,
              { color: done ? COLORS.greenInk : COLORS.purple },
            ]}
          >
            {formatTime(entry.dateTime)}
          </Text>
          <View style={styles.timeLine} />
          <Text style={styles.day}>{d.getDate()}</Text>
          <Text style={styles.month}>{formatMonthAbbreviation(d)}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.category}>
            {(entry.category || "Personal").toUpperCase()}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.agendaTitle, done && { color: COLORS.greenInk }]}
          >
            {entry.title}
          </Text>
          {!compact && !!entry.notes && (
            <Text numberOfLines={2} style={styles.cardSub}>
              {entry.notes}
            </Text>
          )}
          <View style={styles.progressLine}>
            <View style={styles.track}>
              <View
                style={[styles.fill, { width: (entry.progress || 0) + "%" }]}
              />
            </View>
            <Text style={styles.progressLabel}>{entry.progress || 0}%</Text>
          </View>
        </View>
        <ChevronRight size={16} color={COLORS.muted} />
      </Pressable>
      {!compact && (
        <View style={styles.cardActions}>
          <Pressable onPress={onProgress} style={styles.progressAction}>
            <Check size={14} color={done ? COLORS.greenInk : COLORS.purple} />
            <Text style={styles.progressActionText}>
              {done
                ? "Completada"
                : entry.progress === 50
                  ? "Marcar lista"
                  : "Actualizar avance"}
            </Text>
          </Pressable>
          <View style={styles.flex} />
          <Text style={styles.dateSmall}>{formatDay(entry.dateTime)}</Text>
          {onRemove && (
            <Pressable onPress={onRemove} style={styles.more}>
              <Text style={styles.moreText}>···</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}
