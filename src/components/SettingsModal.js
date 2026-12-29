import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronRight,
  CircleUserRound,
  Moon,
  Sun,
  X,
} from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";

export function SettingsModal({
  visible,
  onClose,
  session,
  photo,
  onPickPhoto,
  onSaveProfile,
}) {
  const { COLORS, styles, mode, setMode } = useTheme();
  const [section, setSection] = useState("settings");
  const [name, setName] = useState(session?.name || "");

  useEffect(() => {
    if (visible) {
      setSection("settings");
      setName(session?.name || "");
    }
  }, [visible, session?.name]);

  async function saveName() {
    const nextName = name.trim();
    if (!nextName) {
      Alert.alert("Falta tu nombre", "Escribí el nombre que querés usar.");
      return;
    }
    try {
      await onSaveProfile(nextName);
      setSection("settings");
    } catch {
      Alert.alert("No se pudo guardar", "Probá de nuevo en un momento.");
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={
        section === "profile" ? () => setSection("settings") : onClose
      }
    >
      <View style={styles.settingsBackdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar configuración"
          onPress={onClose}
          style={styles.settingsBackdropTap}
        />
        <View style={styles.settingsSheet}>
          <View style={styles.settingsHandle} />
          <ScrollView
            contentContainerStyle={styles.settingsContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.settingsHeader}>
              {section === "profile" ? (
                <Pressable
                  onPress={() => setSection("settings")}
                  style={styles.settingsBack}
                  accessibilityRole="button"
                  accessibilityLabel="Volver a configuración"
                >
                  <ArrowLeft size={18} color={COLORS.ink} />
                </Pressable>
              ) : (
                <View style={styles.settingsHeaderIcon}>
                  <Sun size={19} color={COLORS.purple} />
                </View>
              )}
              <Text style={styles.settingsTitle}>
                {section === "profile" ? "Perfil" : "Configuración"}
              </Text>
              <Pressable
                onPress={onClose}
                style={styles.settingsClose}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
              >
                <X size={18} color={COLORS.ink} />
              </Pressable>
            </View>

            {section === "settings" ? (
              <>
                <Text style={styles.settingsIntro}>
                  Personalizá tu espacio como más te guste.
                </Text>
                <Pressable
                  onPress={() => setSection("profile")}
                  style={styles.settingsProfileRow}
                  accessibilityRole="button"
                >
                  {photo ? (
                    <Image
                      source={{ uri: photo }}
                      style={styles.settingsAvatar}
                    />
                  ) : (
                    <View style={styles.settingsAvatarPlaceholder}>
                      <CircleUserRound size={24} color={COLORS.purple} />
                    </View>
                  )}
                  <View style={styles.flex}>
                    <Text style={styles.settingsRowTitle}>Perfil</Text>
                    <Text style={styles.settingsRowSubtitle}>
                      {session?.name || "Cambiá tu nombre y foto"}
                    </Text>
                  </View>
                  <ChevronRight size={19} color={COLORS.muted} />
                </Pressable>

                <Text style={styles.settingsSectionLabel}>APARIENCIA</Text>
                <View style={styles.themeChoices}>
                  <ThemeChoice
                    icon={Sun}
                    label="Modo claro"
                    active={mode === "light"}
                    onPress={() => setMode("light")}
                  />
                  <ThemeChoice
                    icon={Moon}
                    label="Modo oscuro"
                    active={mode === "dark"}
                    onPress={() => setMode("dark")}
                  />
                </View>
                <Text style={styles.settingsFootnote}>
                  La apariencia se guarda en este teléfono.
                </Text>
              </>
            ) : (
              <>
                <View style={styles.profileEditor}>
                  {photo ? (
                    <Image
                      source={{ uri: photo }}
                      style={styles.profileAvatarLarge}
                    />
                  ) : (
                    <View style={styles.profileAvatarLarge}>
                      <CircleUserRound size={43} color={COLORS.purple} />
                    </View>
                  )}
                  <Pressable
                    onPress={onPickPhoto}
                    style={styles.changePhotoButton}
                    accessibilityRole="button"
                  >
                    <Camera size={15} color={COLORS.purple} />
                    <Text style={styles.changePhotoText}>Cambiar foto</Text>
                  </Pressable>
                </View>
                <Text style={styles.settingsSectionLabel}>TU NOMBRE</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="¿Cómo te llamás?"
                  placeholderTextColor={COLORS.muted}
                  autoCapitalize="words"
                  autoCorrect={false}
                  maxLength={40}
                  style={styles.settingsNameInput}
                />
                <Pressable
                  onPress={saveName}
                  style={styles.primary}
                  accessibilityRole="button"
                >
                  <Check size={17} color="#FFF" />
                  <Text style={styles.primaryText}>Guardar perfil</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function ThemeChoice({ icon: Icon, label, active, onPress }) {
  const { COLORS, styles } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.themeChoice, active && styles.themeChoiceActive]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Icon size={19} color={active ? COLORS.purple : COLORS.muted} />
      <Text
        style={[styles.themeChoiceText, active && styles.themeChoiceTextActive]}
      >
        {label}
      </Text>
      {active && <Check size={15} color={COLORS.purple} />}
    </Pressable>
  );
}
