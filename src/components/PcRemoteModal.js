import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ArrowDown, ArrowUp, ChevronLeft, Laptop, Mouse, MousePointer2, X } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";

const SAVED_PC_KEY = "sigboy.pcBridge";

export function PcRemoteModal({ visible, onClose }) {
  const { COLORS } = useTheme();
  const [host, setHost] = useState("");
  const [pin, setPin] = useState("");
  const [token, setToken] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [connected, setConnected] = useState(false);
  const touchOrigin = useRef({ x: 0, y: 0 });
  const movementQueue = useRef({ x: 0, y: 0 });
  const flushTimer = useRef(null);
  const sending = useRef(false);
  const postRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    AsyncStorage.getItem(SAVED_PC_KEY).then(async (raw) => {
      if (!raw) return;
      try {
        const saved = JSON.parse(raw);
        setHost(saved.host || "");
        setToken(saved.token || "");
        if (saved.host && saved.token) {
          const response = await fetch(`http://${saved.host}:19420/api/status`, {
            method: "POST",
            headers: { Authorization: `Bearer ${saved.token}` },
          });
          if (response.ok) setConnected(true);
          else setToken("");
        }
      } catch {
        setError("No pude recuperar la conexión guardada.");
      }
    });
  }, [visible]);

  async function connect() {
    const cleanHost = host.trim().replace(/^https?:\/\//i, "").replace(/:\d+\/$/, "").replace(/:\d+$/, "").replace(/\/$/, "");
    const cleanPin = pin.replace(/\D/g, "").slice(0, 6);
    if (!cleanHost || cleanPin.length !== 6) {
      setError("Ingresá la IP que muestra Bridge y el código de 6 dígitos.");
      return;
    }
    setConnecting(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`http://${cleanHost}:19420/api/pair`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: cleanPin }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudo vincular la PC.");
      const saved = { host: cleanHost, token: result.token };
      await AsyncStorage.setItem(SAVED_PC_KEY, JSON.stringify(saved));
      setHost(cleanHost);
      setToken(result.token);
      setConnected(true);
      setMessage("PC vinculada. Ya podés usar el panel táctil.");
    } catch (cause) {
      setConnected(false);
      setError(cause.message?.includes("Network request failed")
        ? "No responde. Revisá que Bridge esté abierto y que ambos estén en la misma Wi‑Fi."
        : cause.message || "No se pudo conectar.");
    } finally {
      setConnecting(false);
    }
  }

  async function post(path, data) {
    if (!token || !host) return;
    try {
      const response = await fetch(`http://${host}:19420/api/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });
      if (response.status === 401) {
        setConnected(false);
        setError("La conexión venció. Vinculá de nuevo con el código de la PC.");
      }
    } catch {
      setConnected(false);
      setError("Se perdió la conexión con la PC.");
    }
  }

  // The responder is created once; keep its network action pointed at current state.
  postRef.current = post;

  function flushMovement() {
    flushTimer.current = null;
    if (sending.current || (!movementQueue.current.x && !movementQueue.current.y)) return;
    const { x, y } = movementQueue.current;
    movementQueue.current = { x: 0, y: 0 };
    sending.current = true;
    postRef.current?.("move", { dx: x, dy: y }).finally(() => {
      sending.current = false;
      if (movementQueue.current.x || movementQueue.current.y) flushMovement();
    });
  }

  const touchResponder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (_, gesture) => { touchOrigin.current = { x: gesture.dx, y: gesture.dy }; },
    onPanResponderMove: (_, gesture) => {
      const dx = gesture.dx - touchOrigin.current.x;
      const dy = gesture.dy - touchOrigin.current.y;
      touchOrigin.current = { x: gesture.dx, y: gesture.dy };
      movementQueue.current.x += Math.round(dx * 1.65);
      movementQueue.current.y += Math.round(dy * 1.65);
      if (!flushTimer.current) flushTimer.current = setTimeout(flushMovement, 28);
    },
    onPanResponderRelease: () => {
      if (flushTimer.current) { clearTimeout(flushTimer.current); flushMovement(); }
    },
    onPanResponderTerminate: () => {
      if (flushTimer.current) { clearTimeout(flushTimer.current); flushMovement(); }
    },
  })).current;

  async function disconnect() {
    await AsyncStorage.removeItem(SAVED_PC_KEY);
    setConnected(false);
    setToken("");
    setPin("");
    setMessage("");
  }

  const styles = makeStyles(COLORS);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.screen}>
        <View style={styles.header}>
          <Pressable onPress={onClose} style={styles.iconButton}><ChevronLeft size={22} color={COLORS.ink} /></Pressable>
          <View style={{ flex: 1 }}><Text style={styles.title}>Controlar mi PC</Text><Text style={styles.subtitle}>Mouse de esta computadora</Text></View>
          <Pressable onPress={onClose} style={styles.iconButton}><X size={20} color={COLORS.muted} /></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {!connected ? (
            <View style={styles.card}>
              <View style={styles.heroIcon}><Laptop size={25} color={COLORS.purple} /></View>
              <Text style={styles.cardTitle}>Vinculá tu computadora</Text>
              <Text style={styles.body}>Abrí Sigboy Bridge en la PC. Ingresá la dirección y el código que aparecen en su pantalla.</Text>
              <Text style={styles.label}>IP DE LA PC</Text>
              <TextInput value={host} onChangeText={setHost} placeholder="Ej.: 192.168.1.20" placeholderTextColor={COLORS.muted} autoCapitalize="none" keyboardType="decimal-pad" style={styles.input} />
              <Text style={styles.label}>CÓDIGO DE VINCULACIÓN</Text>
              <TextInput value={pin} onChangeText={(value) => setPin(value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" placeholderTextColor={COLORS.muted} keyboardType="number-pad" maxLength={6} style={[styles.input, styles.pinInput]} />
              {Boolean(error) && <Text style={styles.error}>{error}</Text>}
              <Pressable onPress={connect} disabled={connecting} style={styles.primary}>
                {connecting ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Conectar PC</Text>}
              </Pressable>
              <Text style={styles.helper}>Celular y PC deben estar en la misma red Wi‑Fi.</Text>
            </View>
          ) : (
            <>
              <View style={styles.connectedCard}><View style={styles.onlineDot} /><View style={{ flex: 1 }}><Text style={styles.connectedTitle}>PC conectada</Text><Text style={styles.helper}>{host}</Text></View><Pressable onPress={disconnect}><Text style={styles.unlink}>Desvincular</Text></Pressable></View>
              <View style={styles.touchCard}>
                <View style={styles.touchHeader}><MousePointer2 size={18} color={COLORS.purple} /><Text style={styles.cardTitle}>Panel táctil</Text></View>
                <View style={styles.touchpad} {...touchResponder.panHandlers}>
                  <View style={styles.touchGlow} /><Mouse size={30} color={COLORS.purple} /><Text style={styles.touchHint}>Deslizá el dedo para mover el cursor</Text>
                </View>
                <View style={styles.clickRow}>
                  <Pressable onPress={() => post("click", { button: "left" })} style={[styles.clickButton, { borderTopLeftRadius: 18, borderBottomLeftRadius: 18 }]}><Text style={styles.clickLabel}>Clic izquierdo</Text></Pressable>
                  <View style={styles.clickDivider} />
                  <Pressable onPress={() => post("click", { button: "right" })} style={[styles.clickButton, { borderTopRightRadius: 18, borderBottomRightRadius: 18 }]}><Text style={styles.clickLabel}>Clic derecho</Text></Pressable>
                </View>
              </View>
              <View style={styles.scrollCard}>
                <Text style={styles.cardTitle}>Desplazamiento</Text>
                <View style={styles.scrollControls}>
                  <Pressable onPress={() => post("scroll", { amount: 360 })} style={styles.scrollButton}><ArrowUp size={20} color={COLORS.ink} /><Text style={styles.scrollLabel}>Arriba</Text></Pressable>
                  <Pressable onPress={() => post("scroll", { amount: -360 })} style={styles.scrollButton}><ArrowDown size={20} color={COLORS.ink} /><Text style={styles.scrollLabel}>Abajo</Text></Pressable>
                </View>
              </View>
            </>
          )}
          {Boolean(message) && <Text style={styles.success}>{message}</Text>}
          {connected && Boolean(error) && <Text style={styles.error}>{error}</Text>}
          <View style={styles.footer}><Text style={styles.helper}>La conexión es local: la PC y el celular deben permanecer en la misma Wi‑Fi y Bridge abierto.</Text></View>
        </ScrollView>
      </View>
    </Modal>
  );
}

function makeStyles(C) {
  return {
    screen: { flex: 1, backgroundColor: C.bg },
    header: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 18, paddingTop: 22, paddingBottom: 14 },
    iconButton: { width: 42, height: 42, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: C.white },
    title: { color: C.ink, fontSize: 19, fontWeight: "800" }, subtitle: { color: C.muted, fontSize: 12, marginTop: 2 },
    content: { paddingHorizontal: 18, paddingBottom: 32, gap: 14 },
    card: { backgroundColor: C.white, borderRadius: 26, padding: 22, borderWidth: 1, borderColor: C.line },
    heroIcon: { width: 54, height: 54, borderRadius: 18, backgroundColor: C.lilac, alignItems: "center", justifyContent: "center", marginBottom: 15 },
    cardTitle: { color: C.ink, fontSize: 17, fontWeight: "700" }, body: { color: C.muted, lineHeight: 21, marginTop: 8, marginBottom: 22 },
    label: { color: C.muted, fontSize: 10, fontWeight: "800", letterSpacing: 1, marginBottom: 7, marginTop: 12 },
    input: { color: C.ink, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 14, height: 52, paddingHorizontal: 15, fontSize: 16 },
    pinInput: { fontSize: 23, letterSpacing: 8, fontWeight: "800" },
    primary: { height: 52, borderRadius: 16, backgroundColor: C.purpleStrong, alignItems: "center", justifyContent: "center", marginTop: 20 },
    primaryText: { color: "#fff", fontSize: 15, fontWeight: "800" }, helper: { color: C.muted, fontSize: 12, lineHeight: 18 },
    error: { color: "#D1495B", fontSize: 13, lineHeight: 18, marginTop: 12 }, success: { color: C.greenInk, fontSize: 13, marginTop: 4 },
    connectedCard: { flexDirection: "row", alignItems: "center", gap: 11, padding: 16, borderRadius: 20, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
    onlineDot: { width: 11, height: 11, borderRadius: 9, backgroundColor: "#5CB980" }, connectedTitle: { color: C.ink, fontWeight: "800" }, unlink: { color: C.purple, fontSize: 12, fontWeight: "700" },
    touchCard: { padding: 16, borderRadius: 24, backgroundColor: C.white, borderWidth: 1, borderColor: C.line }, touchHeader: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 13 },
    touchpad: { height: 260, borderRadius: 22, backgroundColor: C.pale, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", gap: 12, overflow: "hidden" },
    touchGlow: { position: "absolute", width: 155, height: 155, borderRadius: 100, backgroundColor: C.lilac, opacity: 0.55 }, touchHint: { color: C.muted, fontSize: 12 },
    clickRow: { flexDirection: "row", marginTop: 12, overflow: "hidden", borderRadius: 18, backgroundColor: C.pale }, clickButton: { flex: 1, height: 53, alignItems: "center", justifyContent: "center" }, clickDivider: { width: 1, marginVertical: 10, backgroundColor: C.line }, clickLabel: { color: C.ink, fontSize: 12, fontWeight: "700" },
    scrollCard: { padding: 17, borderRadius: 22, backgroundColor: C.white, borderWidth: 1, borderColor: C.line }, scrollControls: { flexDirection: "row", gap: 10, marginTop: 12 }, scrollButton: { flex: 1, height: 55, borderRadius: 16, backgroundColor: C.pale, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 }, scrollLabel: { color: C.ink, fontSize: 13, fontWeight: "700" },
    footer: { padding: 5, marginTop: 1 },
  };
}
