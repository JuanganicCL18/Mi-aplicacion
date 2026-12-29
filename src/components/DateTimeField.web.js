import { createElement } from "react";
import { View } from "react-native";
import { useTheme } from "../theme/ThemeContext";
import { formatDateInput, formatTime } from "../utils/date";

export function DateTimeField({ value, onChange }) {
  const { COLORS, styles } = useTheme();
  const inputStyle = {
    boxSizing: "border-box",
    flex: 1,
    minHeight: 43,
    border: `1px solid ${COLORS.line}`,
    borderRadius: 13,
    padding: "0 9px",
    backgroundColor: COLORS.white,
    color: COLORS.ink,
    fontFamily: "inherit",
    fontSize: 12,
  };
  function updateDate(event) {
    const [year, month, date] = event.currentTarget.value
      .split("-")
      .map(Number);
    if (!year || !month || !date) return;
    onChange((current) => {
      const next = new Date(current);
      next.setFullYear(year, month - 1, date);
      return next;
    });
  }

  function updateTime(event) {
    const [hours, minutes] = event.currentTarget.value.split(":").map(Number);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return;
    onChange((current) => {
      const next = new Date(current);
      next.setHours(hours, minutes, 0, 0);
      return next;
    });
  }

  return (
    <View style={styles.dateRow}>
      {createElement("input", {
        type: "date",
        value: formatDateInput(value),
        onChange: updateDate,
        "aria-label": "Fecha de la actividad",
        style: inputStyle,
      })}
      {createElement("input", {
        type: "time",
        value: formatTime(value),
        onChange: updateTime,
        "aria-label": "Hora de la actividad",
        style: inputStyle,
      })}
    </View>
  );
}
