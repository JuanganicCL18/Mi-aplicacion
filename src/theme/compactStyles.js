import { StyleSheet } from "react-native";

const COMPACT_FACTOR = 1.0;
const SIZE_KEYS = new Set([
  "width",
  "height",
  "minWidth",
  "minHeight",
  "maxWidth",
  "maxHeight",
  "top",
  "right",
  "bottom",
  "left",
  "padding",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "paddingHorizontal",
  "paddingVertical",
  "margin",
  "marginTop",
  "marginRight",
  "marginBottom",
  "marginLeft",
  "marginHorizontal",
  "marginVertical",
  "gap",
  "rowGap",
  "columnGap",
  "borderRadius",
  "borderTopLeftRadius",
  "borderTopRightRadius",
  "borderBottomLeftRadius",
  "borderBottomRightRadius",
  "fontSize",
  "lineHeight",
  "letterSpacing",
]);

function compactValue(key, value) {
  if (Array.isArray(value)) {
    return value.map((item) => compactValue(key, item));
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([childKey, childValue]) => [
        childKey,
        compactValue(childKey, childValue),
      ]),
    );
  }

  if (
    typeof value === "number" &&
    SIZE_KEYS.has(key) &&
    (key !== "fontSize" || value >= 14)
  ) {
    return Math.round(value * COMPACT_FACTOR * 10) / 10;
  }

  return value;
}

export function createCompactStyles(definitions) {
  const compactDefinitions = Object.fromEntries(
    Object.entries(definitions).map(([name, definition]) => [
      name,
      compactValue("", definition),
    ]),
  );

  return StyleSheet.create(compactDefinitions);
}
