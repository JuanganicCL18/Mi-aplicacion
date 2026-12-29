import { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { AlarmClock, ArrowUpRight, Check, X } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";
import { DateTimeField } from "./DateTimeField";
import { formatDay, formatTime } from "../utils/date";

export function ActivityFormModal({ visible, entry, onClose, onSave }) {
  const { COLORS, styles } = useTheme();
  const [title, T] = useState(""),
    [category, CAT] = useState("Personal"),
    [notes, N] = useState(""),
    [when, W] = useState(new Date(Date.now() + 3600000)),
    [remind, REM] = useState(true);
  useEffect(() => {
    if (visible) {
      T(entry?.title || "");
      CAT(entry?.category || "Personal");
      N(entry?.notes || "");
      W(entry ? new Date(entry.dateTime) : new Date(Date.now() + 3600000));
      REM(entry ? entry.remind !== false : true);
    }
  }, [visible, entry]);
  function submit() {
    if (!title.trim())
      return Alert.alert(
        "Falta el nombre",
        "Escribí un nombre para la actividad.",
      );
    onSave({
      id:
        entry?.id ||
        String(Date.now()) + Math.random().toString(16).slice(2, 6),
      title: title.trim(),
      category,
      notes: notes.trim(),
      dateTime: when.toISOString(),
      progress: entry?.progress || 0,
      remind,
      ...(entry?.notificationId
        ? { notificationId: entry.notificationId }
        : {}),
    });
  }
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboard}
        >
          <View style={styles.modal}>
            <View style={styles.modalHead}>
              <View>
                <Text style={styles.modalEyebrow}>
                  {entry ? "EDITAR PLAN" : "UN PASO A LA VEZ"}
                </Text>
                <Text style={styles.modalTitle}>
                  {entry ? "Tu actividad" : "Nuevo plan"}
                </Text>
              </View>
              <Pressable onPress={onClose} style={styles.modalClose}>
                <X color={COLORS.ink} />
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>¿Qué vas a hacer?</Text>
              <TextInput
                value={title}
                onChangeText={T}
                placeholder="Ej. Estudiar, hacer compras…"
                placeholderTextColor={COLORS.muted}
                style={styles.input}
                maxLength={70}
              />
              <Text style={styles.label}>Elegí un espacio</Text>
              <View style={styles.chips}>
                {["Personal", "Trabajo", "Estudio", "Salud"].map((x) => (
                  <Pressable
                    key={x}
                    onPress={() => CAT(x)}
                    style={[styles.chip, category === x && styles.chipActive]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        category === x && { color: COLORS.purple },
                      ]}
                    >
                      {x}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.label}>¿Cuándo?</Text>
              <DateTimeField value={when} onChange={W} />
              <Text style={styles.label}>Un detalle (opcional)</Text>
              <TextInput
                value={notes}
                onChangeText={N}
                placeholder="Agregá una nota para acordarte…"
                placeholderTextColor={COLORS.muted}
                multiline
                style={[styles.input, styles.notes]}
                maxLength={180}
              />
              <Pressable onPress={() => REM(!remind)} style={styles.toggle}>
                <View style={[styles.checkbox, remind && styles.checkboxOn]}>
                  {remind && <Check size={13} color="#FFF" />}
                </View>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>Avisarme a esta hora</Text>
                  <Text style={styles.cardSub}>
                    Alarma con sonido en el celular.
                  </Text>
                </View>
                <AlarmClock size={18} color={COLORS.purple} />
              </Pressable>
            </ScrollView>
            <Pressable onPress={submit} style={styles.primary}>
              <Text style={styles.primaryText}>
                {entry ? "Guardar cambios" : "Agregar a mi agenda"}
              </Text>
              <ArrowUpRight size={17} color="#FFF" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
