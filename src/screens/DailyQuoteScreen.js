import { Pressable, ScrollView, Text, View } from "react-native";
import { RefreshCw, Sparkles } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";

export function DailyQuoteScreen({ quote, loading, onRetry }) {
  const { COLORS, styles } = useTheme();
  const dateLabel = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  const isAi = quote?.source === "gemini";

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.quotePage}>
      <View style={styles.pageHead}>
        <View>
          <Text style={styles.brand}>SIGBOY · UNA PAUSA PARA VOS</Text>
          <Text style={styles.pageTitle}>Frase del día</Text>
          <Text style={styles.subtitle}>{dateLabel}</Text>
        </View>
        <View style={styles.round}>
          <Sparkles color={COLORS.purple} />
        </View>
      </View>

      <View style={styles.quoteFeature}>
        <View style={styles.quoteFeatureSpark}>
          <Sparkles size={19} color={COLORS.purple} />
        </View>
        <Text style={styles.quoteEyebrow}>
          {isAi ? "CREADA PARA HOY CON IA" : "TU MOMENTO DE HOY"}
        </Text>
        <Text style={styles.quoteMark}>“</Text>
        <Text style={styles.quoteFeatureText}>
          {loading ? "Buscando tu frase…" : quote?.text}
        </Text>
        <View style={styles.quoteSourcePill}>
          <View
            style={[
              styles.quoteSourceDot,
              isAi && { backgroundColor: COLORS.greenInk },
            ]}
          />
          <Text style={styles.quoteSourceText}>
            {isAi
              ? "Conectada con Gemini"
              : "Frase local · conexión con IA pendiente"}
          </Text>
        </View>
      </View>

      <View style={styles.bibleVerseCard}>
        <Text style={styles.bibleVerseEyebrow}>UN MENSAJE DE LA BIBLIA</Text>
        <Text style={styles.bibleVerseText}>
          “{quote?.verse?.text || "Una palabra de esperanza para acompañarte."}”
        </Text>
        <Text style={styles.bibleVerseReference}>
          {quote?.verse?.reference || "Reina-Valera 1909"}
          {quote?.verse?.version ? ` · ${quote.verse.version}` : ""}
        </Text>
      </View>

      {!isAi && (
        <View style={styles.quoteInfo}>
          <Sparkles size={19} color={COLORS.purple} />
          <Text style={styles.quoteInfoText}>
            El versículo cambia cada día. Cuando la conexión segura esté lista,
            la frase de arriba también se generará con Gemini.
          </Text>
        </View>
      )}

      {!isAi && (
        <Pressable
          onPress={onRetry}
          disabled={loading}
          style={[styles.primary, loading && { opacity: 0.65 }]}
        >
          <RefreshCw size={16} color="#FFF" />
          <Text style={styles.primaryText}>Intentar conectar con la IA</Text>
        </Pressable>
      )}

      <Text style={styles.quoteFooter}>Frases para acompañarte cada día ✦</Text>
    </ScrollView>
  );
}
