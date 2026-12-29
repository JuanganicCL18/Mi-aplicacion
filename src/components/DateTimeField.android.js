import { Pressable, Text, View } from "react-native";
import { CalendarDays, Clock3 } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";
import { formatDay, formatTime } from "../utils/date";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";

export function DateTimeField({ value, onChange }) {
  const { COLORS, styles } = useTheme();
  function chooseDate() {
    DateTimePickerAndroid.open({
      value,
      mode: "date",
      onChange: (event, selectedDate) => {
        if (event.type !== "set" || !selectedDate) return;
        onChange((current) => {
          const next = new Date(current);
          next.setFullYear(
            selectedDate.getFullYear(),
            selectedDate.getMonth(),
            selectedDate.getDate(),
          );
          return next;
        });
      },
    });
  }

  function chooseTime() {
    DateTimePickerAndroid.open({
      value,
      mode: "time",
      is24Hour: true,
      onChange: (event, selectedTime) => {
        if (event.type !== "set" || !selectedTime) return;
        onChange((current) => {
          const next = new Date(current);
          next.setHours(
            selectedTime.getHours(),
            selectedTime.getMinutes(),
            0,
            0,
          );
          return next;
        });
      },
    });
  }

  return (
    <View style={styles.dateRow}>
      <Pressable onPress={chooseDate} style={styles.dateSelect}>
        <CalendarDays size={16} color={COLORS.purple} />
        <Text numberOfLines={1} style={styles.dateText}>
          {formatDay(value)}
        </Text>
      </Pressable>
      <Pressable onPress={chooseTime} style={styles.timeSelect}>
        <Clock3 size={16} color={COLORS.purple} />
        <Text style={styles.dateText}>{formatTime(value)}</Text>
      </Pressable>
    </View>
  );
}
