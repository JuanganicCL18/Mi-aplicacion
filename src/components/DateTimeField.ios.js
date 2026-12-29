import { View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useTheme } from "../theme/ThemeContext";

export function DateTimeField({ value, onChange }) {
  const { styles } = useTheme();
  function updateDate(_event, selectedDate) {
    if (!selectedDate) return;
    onChange((current) => {
      const next = new Date(current);
      next.setFullYear(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        selectedDate.getDate(),
      );
      return next;
    });
  }

  function updateTime(_event, selectedTime) {
    if (!selectedTime) return;
    onChange((current) => {
      const next = new Date(current);
      next.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
      return next;
    });
  }

  return (
    <View style={styles.dateRow}>
      <DateTimePicker
        value={value}
        mode="date"
        display="compact"
        onChange={updateDate}
      />
      <DateTimePicker
        value={value}
        mode="time"
        display="compact"
        onChange={updateTime}
      />
    </View>
  );
}
