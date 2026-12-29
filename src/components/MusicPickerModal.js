import { Modal, Pressable, Text, View } from "react-native";
import { Music2, Play, X } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";

export function MusicPickerModal({ visible, onClose, onSelect }) {
  const { COLORS, styles } = useTheme();
  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.musicBackdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar selección de música"
          onPress={onClose}
          style={styles.musicBackdropTap}
        />
        <View style={styles.musicPicker}>
          <View style={styles.musicPickerHead}>
            <View style={styles.musicPickerIcon}>
              <Music2 size={21} color={COLORS.purple} />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              onPress={onClose}
              style={styles.modalClose}
            >
              <X size={18} color={COLORS.ink} />
            </Pressable>
          </View>
          <Text style={styles.musicPickerTitle}>Elegí tu música</Text>
          <Text style={styles.musicPickerCopy}>
            ¿Con qué servicio querés continuar?
          </Text>
          <MusicOption
            icon={Music2}
            title="Spotify"
            subtitle="Música y podcasts"
            color="#1DB954"
            onPress={() => onSelect("Spotify")}
          />
          <MusicOption
            icon={Play}
            title="YouTube Music"
            subtitle="Canciones y mixes"
            color="#FF0033"
            onPress={() => onSelect("YouTube Music")}
          />
        </View>
      </View>
    </Modal>
  );
}

function MusicOption({ icon: Icon, title, subtitle, color, onPress }) {
  const { styles } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.musicOption}
    >
      <View style={[styles.musicOptionIcon, { backgroundColor: color }]}>
        <Icon size={20} color="#FFF" />
      </View>
      <View style={styles.flex}>
        <Text style={styles.musicOptionTitle}>{title}</Text>
        <Text style={styles.musicOptionSubtitle}>{subtitle}</Text>
      </View>
      <Text style={styles.musicOptionArrow}>›</Text>
    </Pressable>
  );
}
