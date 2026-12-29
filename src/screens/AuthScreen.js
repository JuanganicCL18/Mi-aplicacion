import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Sparkles,
  UserRound,
} from "lucide-react-native";
import { createCompactStyles } from "../theme/compactStyles";
import { useTheme } from "../theme/ThemeContext";

export function AuthScreen({ onContinue }) {
  const { COLORS } = useTheme();
  const styles = createAuthStyles(COLORS);
  const [step, setStep] = useState("name");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function submit() {
    if (step === "name") {
      if (!name.trim()) {
        setError("Escribí tu nombre para personalizar tu espacio.");
        return;
      }
      setError("");
      setStep("password");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setError("");
    onContinue({ name: name.trim() });
  }

  const isPasswordStep = step === "password";

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.art}>
          <View style={styles.orbLarge} />
          <View style={styles.orbSoft} />
          <View style={styles.orbSmall} />
          <View style={styles.orbBottom} />
          {isPasswordStep && (
            <Pressable
              onPress={() => {
                setError("");
                setStep("name");
              }}
              style={styles.back}
              accessibilityRole="button"
              accessibilityLabel="Volver"
            >
              <ArrowLeft color="#FFF" size={18} />
            </Pressable>
          )}
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Sparkles size={17} color={COLORS.dark} />
            </View>
            <Text style={styles.brand}>SIGBOY</Text>
          </View>
          {!isPasswordStep ? (
            <View style={styles.artCopy}>
              <Text style={styles.kicker}>TU DÍA, MÁS EN CALMA</Text>
              <Text style={styles.heroTitle}>Un espacio{"\n"}solo tuyo.</Text>
              <Text style={styles.heroDescription}>
                Organizá tus planes y conectá lo que usás cada día.
              </Text>
            </View>
          ) : (
            <View style={styles.formArtCopy}>
              <Text style={styles.formArtTitle}>Un último paso</Text>
              <Text style={styles.formArtText}>
                Elegí una contraseña para completar tu espacio.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.panel}>
          {!isPasswordStep ? (
            <>
              <Text style={styles.stepLabel}>PASO 1 DE 2</Text>
              <Text style={styles.panelTitle}>¿Cómo te llamás?</Text>
              <Text style={styles.panelHint}>
                Así podemos hacer que Sigboy se sienta más tuyo.
              </Text>
              <Field
                icon={UserRound}
                label="Tu nombre"
                value={name}
                onChangeText={setName}
                placeholder="¿Cómo te llamás?"
                autoCapitalize="words"
                autoComplete="name"
                returnKeyType="done"
                onSubmitEditing={submit}
              />
              {Boolean(error) && <Text style={styles.error}>{error}</Text>}
              <Pressable
                onPress={submit}
                style={styles.primaryButton}
                accessibilityRole="button"
              >
                <Text style={styles.primaryText}>Continuar</Text>
                <ArrowRight size={18} color="#FFF" />
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.stepLabel}>PASO 2 DE 2</Text>
              <Text style={styles.panelTitle}>Elegí una contraseña</Text>
              <Text style={styles.panelHint}>
                Una clave para terminar de configurar Sigboy.
              </Text>
              <Field
                icon={LockKeyhole}
                label="Contraseña"
                value={password}
                onChangeText={setPassword}
                placeholder="Al menos 6 caracteres"
                secureTextEntry={!showPassword}
                autoComplete="new-password"
                rightAction={() => setShowPassword((visible) => !visible)}
                rightIcon={showPassword ? EyeOff : Eye}
                returnKeyType="done"
                onSubmitEditing={submit}
              />
              {Boolean(error) && <Text style={styles.error}>{error}</Text>}
              <Pressable
                onPress={submit}
                style={styles.primaryButton}
                accessibilityRole="button"
              >
                <Text style={styles.primaryText}>Terminar y entrar</Text>
                <ArrowRight size={18} color="#FFF" />
              </Pressable>
              <Text style={styles.localNote}>
                Esta configuración aparece una sola vez. La contraseña no se
                guarda.
              </Text>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  icon: Icon,
  label,
  rightAction,
  rightIcon: RightIcon,
  ...inputProps
}) {
  const { COLORS } = useTheme();
  const styles = createAuthStyles(COLORS);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputShell}>
        <Icon size={17} color={COLORS.muted} />
        <TextInput
          {...inputProps}
          style={styles.input}
          placeholderTextColor="#AAA6B1"
          autoCorrect={false}
        />
        {RightIcon && (
          <Pressable onPress={rightAction} hitSlop={10}>
            <RightIcon size={18} color={COLORS.muted} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

function createAuthStyles(COLORS) {
  return createCompactStyles({
    screen: { flex: 1, backgroundColor: COLORS.bg },
    scroll: { flexGrow: 1, justifyContent: "center", paddingBottom: 18 },
    art: {
      minHeight: 340,
      backgroundColor: COLORS.isDark ? COLORS.dark : "#7770C8",
      borderBottomLeftRadius: 38,
      borderBottomRightRadius: 38,
      paddingHorizontal: 27,
      paddingTop: Platform.OS === "android" ? 30 : 48,
      paddingBottom: 28,
      overflow: "hidden",
      justifyContent: "space-between",
    },
    orbLarge: {
      position: "absolute",
      width: 205,
      height: 205,
      borderRadius: 110,
      right: -68,
      top: -65,
      backgroundColor: COLORS.isDark ? COLORS.heroGlow : "#9D94E7",
    },
    orbSoft: {
      position: "absolute",
      width: 150,
      height: 150,
      borderRadius: 80,
      right: 28,
      top: 100,
      backgroundColor: COLORS.isDark ? COLORS.lilac : "#C9C3FA",
      opacity: 0.88,
    },
    orbSmall: {
      position: "absolute",
      width: 70,
      height: 70,
      borderRadius: 40,
      right: 88,
      top: 133,
      backgroundColor: COLORS.isDark ? COLORS.pale : "#E9E5FF",
    },
    orbBottom: {
      position: "absolute",
      width: 130,
      height: 130,
      borderRadius: 70,
      left: -65,
      bottom: -62,
      backgroundColor: COLORS.isDark ? COLORS.white : "#625CAD",
    },
    back: {
      position: "absolute",
      zIndex: 3,
      left: 22,
      top: Platform.OS === "android" ? 24 : 45,
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(36,35,50,.28)",
    },
    brandRow: { flexDirection: "row", alignItems: "center", gap: 9 },
    brandMark: {
      width: 34,
      height: 34,
      borderRadius: 12,
      backgroundColor: COLORS.lilac,
      alignItems: "center",
      justifyContent: "center",
    },
    brand: { color: "#FFF", fontSize: 14, fontWeight: "900", letterSpacing: 2 },
    artCopy: { maxWidth: 265, marginBottom: 4 },
    kicker: {
      color: "#E2DEFF",
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.5,
      marginBottom: 11,
    },
    heroTitle: {
      color: "#FFF",
      fontSize: 37,
      lineHeight: 41,
      fontWeight: "900",
      letterSpacing: -1.3,
    },
    heroDescription: {
      color: "#F1EFFF",
      fontSize: 13,
      lineHeight: 19,
      marginTop: 10,
      maxWidth: 235,
    },
    formArtCopy: { marginBottom: 9, maxWidth: 260 },
    formArtTitle: {
      color: "#FFF",
      fontSize: 31,
      fontWeight: "900",
      letterSpacing: -0.8,
    },
    formArtText: { color: "#F1EFFF", fontSize: 12, marginTop: 5 },
    panel: {
      backgroundColor: COLORS.white,
      borderRadius: 28,
      paddingHorizontal: 23,
      paddingTop: 23,
      paddingBottom: 21,
      marginHorizontal: 17,
      marginTop: -24,
      elevation: 5,
      shadowColor: "#3D365F",
      shadowOpacity: 0.1,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 7 },
    },
    panelTitle: {
      color: COLORS.ink,
      fontSize: 21,
      fontWeight: "900",
      letterSpacing: -0.5,
    },
    stepLabel: {
      color: COLORS.purple,
      fontSize: 9,
      fontWeight: "900",
      letterSpacing: 1.3,
      marginBottom: 8,
    },
    panelHint: {
      color: COLORS.muted,
      fontSize: 12,
      marginTop: 5,
      marginBottom: 16,
    },
    primaryButton: {
      minHeight: 52,
      borderRadius: 17,
      paddingHorizontal: 17,
      backgroundColor: COLORS.dark,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      marginTop: 9,
    },
    primaryText: { color: "#FFF", fontSize: 13, fontWeight: "800" },
    fieldWrap: { marginBottom: 12 },
    fieldLabel: {
      color: COLORS.muted,
      fontSize: 11,
      fontWeight: "700",
      marginBottom: 6,
    },
    inputShell: {
      minHeight: 49,
      borderRadius: 15,
      borderWidth: 1,
      borderColor: COLORS.line,
      backgroundColor: COLORS.pale,
      paddingHorizontal: 12,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    input: {
      flex: 1,
      minWidth: 0,
      color: COLORS.ink,
      fontSize: 12,
      paddingVertical: 10,
    },
    error: { color: "#B84257", fontSize: 11, lineHeight: 16, marginTop: 1 },
    localNote: {
      color: COLORS.muted,
      fontSize: 9,
      lineHeight: 14,
      textAlign: "center",
      marginTop: 11,
    },
  });
}
