import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  ArrowDown,
  ArrowUp,
  CircleHelp,
  Power,
  Tv,
  Volume2,
} from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";
import {
  connectLgTv,
  loadLgTvConfig,
  saveLgTvConfig,
  sendLgTvVolumeCommand,
} from "../services/lgTv";

export function TvRemoteModal({ visible, onClose }) {
  const { COLORS, styles } = useTheme();
  const [host, setHost] = useState("");
  const [linked, setLinked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const [connectionError, setConnectionError] = useState("");

  useEffect(() => {
    if (!visible) return;
    loadLgTvConfig().then((config) => {
      setHost(config.host || "");
      setLinked(Boolean(config.connected));
    });
  }, [visible]);

  async function pairTv() {
    setBusy(true);
    setConnectionError("");
    try {
      const result = await connectLgTv(host);
      const config = { host: host.trim(), connected: true };
      await saveLgTvConfig(config);
      setHost(config.host);
      setLinked(true);
      Alert.alert(
        "TV vinculada",
        `${result.deviceName} quedó vinculada. Ya podés controlar el volumen desde Sigboy.`,
      );
    } catch (error) {
      setConnectionError(error.message || "No se pudo conectar con la TV.");
    } finally {
      setBusy(false);
    }
  }

  async function sendAudioCommand(uri, payload = {}, afterSuccess) {
    if (!linked) return;
    setBusy(true);
    setConnectionError("");
    try {
      const command = uri.endsWith("volumeUp")
        ? "up"
        : uri.endsWith("volumeDown")
          ? "down"
          : "mute";
      await sendLgTvVolumeCommand(host, command, payload.mute);
      afterSuccess?.();
    } catch (error) {
      setConnectionError(error.message || "No se pudo enviar la orden.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.pageHead}>
            <View>
              <Text style={styles.brand}>SIGBOY · CONTROL REMOTO</Text>
              <Text style={styles.pageTitle}>Televisor LG</Text>
              <Text style={styles.subtitle}>43UR8750PSA · webOS / ThinQ</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar control remoto"
              onPress={onClose}
              style={styles.round}
            >
              <Text style={{ color: COLORS.ink, fontSize: 20 }}>×</Text>
            </Pressable>
          </View>

          <View style={{ ...styles.overview, marginTop: 4 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.overEyebrow}>ESTADO DEL TELEVISOR</Text>
              <Text style={styles.overTitle}>
                {linked ? "Vínculo guardado" : "Pendiente de vincular"}
              </Text>
              <Text style={styles.overCopy}>
                {linked
                  ? "LG 43UR8750PSA · autorización guardada"
                  : "LG 43UR8750PSA · falta autorizar Sigboy"}
              </Text>
            </View>
            <Tv size={30} color={COLORS.purple} />
          </View>

          <Text style={styles.sectionTitle}>Conectar por Wi‑Fi</Text>
          <Text style={[styles.cardSub, { marginTop: 5, marginBottom: 9 }]}>
            La TV debe estar encendida y en la misma red que el celular.
          </Text>
          <TextInput
            accessibilityLabel="Dirección IP del televisor LG"
            value={host}
            onChangeText={(value) => {
              setHost(value);
              if (value.trim() !== host.trim()) {
                setLinked(false);
                saveLgTvConfig({ host: value.trim(), connected: false });
              }
            }}
            placeholder="IP del televisor · ej. 192.168.1.25"
            placeholderTextColor={COLORS.muted}
            keyboardType="numbers-and-punctuation"
            autoCapitalize="none"
            style={{
              backgroundColor: COLORS.white,
              color: COLORS.ink,
              borderWidth: 1,
              borderColor: COLORS.line,
              borderRadius: 14,
              paddingHorizontal: 13,
              minHeight: 48,
              marginBottom: 9,
            }}
          />
          <Pressable
            accessibilityRole="button"
            onPress={pairTv}
            disabled={busy}
            style={[styles.primary, busy && { opacity: 0.65 }]}
          >
            {busy ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Tv size={17} color="#FFF" />
            )}
            <Text style={styles.primaryText}>
              {busy
                ? "Conectando…"
                : linked
                  ? "Probar conexión"
                  : "Vincular televisor"}
            </Text>
          </Pressable>
          {!!connectionError && (
            <Text style={{ color: "#D96B72", fontSize: 11, marginTop: 8 }}>
              {connectionError}
            </Text>
          )}

          <Text style={[styles.sectionTitle, { marginTop: 22 }]}>Volumen</Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
            <RemoteAction
              icon={ArrowDown}
              label="Bajar"
              disabled={!linked || busy}
              onPress={() => sendAudioCommand("volumeDown")}
            />
            <RemoteAction
              icon={Volume2}
              label={muted ? "Activar" : "Silencio"}
              disabled={!linked || busy}
              onPress={() =>
                sendAudioCommand("setMute", { mute: !muted }, () =>
                  setMuted(!muted),
                )
              }
            />
            <RemoteAction
              icon={ArrowUp}
              label="Subir"
              disabled={!linked || busy}
              onPress={() => sendAudioCommand("volumeUp")}
            />
          </View>
          <View
            style={{
              ...styles.emptyCard,
              marginTop: 12,
              opacity: linked ? 1 : 0.62,
              justifyContent: "center",
            }}
          >
            <Power size={19} color={COLORS.muted} />
            <Text style={styles.cardTitle}>
              Encendido · no disponible desde este control
            </Text>
          </View>

          <View style={{ ...styles.note, marginTop: 20 }}>
            <CircleHelp size={18} color={COLORS.purple} />
            <Text style={styles.noteText}>
              Al vincular, aceptá el pedido que aparece en la pantalla de la TV.
              Sigboy guarda la autorización en este celular; no compartas la
              clave ni datos de tu cuenta ThinQ.
            </Text>
          </View>
          <Pressable
            onPress={() =>
              Alert.alert(
                "Cómo encontrar la IP",
                "En la TV abrí Ajustes → Red → Conexión Wi‑Fi → Configuración avanzada. Copiá la dirección IP que aparece y asegurate de que el celular esté en la misma red.",
              )
            }
            style={styles.link}
          >
            <Text style={styles.linkText}>¿Dónde encuentro la IP?</Text>
          </Pressable>
        </ScrollView>
      </View>
    </Modal>
  );
}

function RemoteAction({ icon: Icon, label, onPress, disabled }) {
  const { COLORS, styles } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={{
        flex: 1,
        minHeight: 85,
        borderRadius: 18,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.line,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        opacity: disabled ? 0.45 : 1,
      }}
    >
      <Icon size={22} color={COLORS.purple} />
      <Text style={styles.cardSub}>{label}</Text>
    </Pressable>
  );
}
