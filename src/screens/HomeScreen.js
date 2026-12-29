import { useEffect, useRef } from "react";
import { Animated, Image, Pressable, ScrollView, Text, View } from "react-native";
import {
  AlarmClock,
  ArrowUpRight,
  Camera,
  CalendarDays,
  Check,
  ChevronRight,
  CircleUserRound,
  Laptop,
  Music2,
  Plus,
  Sparkles,
  Tv,
} from "lucide-react-native";
import { AgendaCard } from "../components/AgendaCard";
import { StatCard, ServiceTile } from "../components/DashboardWidgets";
import { useTheme } from "../theme/ThemeContext";
import { formatDay } from "../utils/date";

export function HomeScreen({
  items: upcomingItems,
  all: allActivities,
  avg: completionRate,
  photo: profilePhoto,
  userName,
  openSettings: onOpenSettings,
  agenda: onOpenAgenda,
  schedule: onOpenSchedule,
  add: onAddActivity,
  service: onOpenService,
  dailyQuote,
  openDailyQuote: onOpenDailyQuote,
}) {
  const { COLORS, styles } = useTheme();
  const floatValue = useRef(new Animated.Value(0)).current;
  const sparkleValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const floatAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatValue, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(floatValue, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ]),
    );
    const sparkleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkleValue, {
          toValue: 1.12,
          duration: 950,
          useNativeDriver: true,
        }),
        Animated.timing(sparkleValue, {
          toValue: 1,
          duration: 950,
          useNativeDriver: true,
        }),
      ]),
    );
    floatAnimation.start();
    sparkleAnimation.start();
    return () => {
      floatAnimation.stop();
      sparkleAnimation.stop();
    };
  }, [floatValue, sparkleValue]);

  const floatTransform = floatValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -5],
  });

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.top}>
        <View>
          <Text style={styles.brand}>
            SIGBOY <Text style={{ color: COLORS.yellowAccent }}>•</Text> TU
            ESPACIO
          </Text>
          <Text style={styles.smallDate}>
            {formatDay(new Date()).toUpperCase()}
          </Text>
        </View>
        <Pressable onPress={onOpenSettings} style={styles.avatarButton}>
          {profilePhoto ? (
            <Image source={{ uri: profilePhoto }} style={styles.avatar} />
          ) : (
            <View style={styles.avatar}>
              <CircleUserRound color={COLORS.purple} size={25} />
            </View>
          )}
          <View style={styles.cameraBadge}>
            <Camera size={11} color="#FFF" />
          </View>
        </Pressable>
      </View>
      <Text style={styles.hello}>
        Hola{userName ? ", " + userName : " ¿qué hacemos hoy?"}
      </Text>
      <Text style={styles.subtitle}>
        Tu agenda y tus servicios, en un solo lugar.
      </Text>
      <Pressable onPress={onOpenAgenda} style={styles.hero}>
        <View style={styles.heroText}>
          <View style={styles.pill}>
            <Sparkles size={13} color={COLORS.purple} />
            <Text style={styles.pillText}>TU RITMO, A TU MANERA</Text>
          </View>
          <Text style={styles.heroTitle}>Un día{"\n"}con intención</Text>
          <Text style={styles.heroCopy}>
            {upcomingItems.length
              ? "Tenés " +
                upcomingItems.length +
                " actividad" +
                (upcomingItems.length === 1 ? "" : "es") +
                " por delante."
              : "Armá tu agenda y empezá de a poco."}
          </Text>
          <View style={styles.heroAction}>
            <Text style={styles.heroActionText}>Ver agenda</Text>
            <ArrowUpRight size={16} color="#FFF" />
          </View>
        </View>
        <Animated.View
          style={[styles.heroArt, { transform: [{ translateY: floatTransform }] }]}
        >
          <View style={styles.halo} />
          <View style={styles.artBox}>
            <CalendarDays color={COLORS.ink} size={36} />
          </View>
          <View style={styles.artDot} />
          <Animated.View
            style={[styles.artSpark, { transform: [{ scale: sparkleValue }] }]}
          >
            <Sparkles size={17} color={COLORS.purple} />
          </Animated.View>
        </Animated.View>
      </Pressable>
      <View style={styles.stats}>
        <StatCard
          icon={CalendarDays}
          tint={COLORS.lilac}
          value={allActivities.length}
          label="en tu agenda"
        />
        <StatCard
          icon={Check}
          tint={COLORS.green}
          value={completionRate + "%"}
          label="avance general"
        />
      </View>
      <Pressable onPress={onOpenDailyQuote} style={styles.homeQuoteCard}>
        <View style={styles.homeQuoteIcon}>
          <Sparkles size={17} color={COLORS.purple} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.homeQuoteEyebrow}>FRASE DEL DÍA</Text>
          <Text style={styles.homeQuoteText} numberOfLines={2}>
            {dailyQuote?.text || "Una nueva idea para acompañarte cada día."}
          </Text>
        </View>
        <ChevronRight size={18} color={COLORS.purple} />
      </Pressable>
      <View style={styles.sectionHead}>
        <View>
          <Text style={styles.sectionTitle}>Lo que sigue</Text>
          <Text style={styles.sectionSub}>Tus próximos pasos</Text>
        </View>
        <Pressable onPress={onOpenAgenda} style={styles.link}>
          <Text style={styles.linkText}>Ver todo</Text>
          <ChevronRight size={16} color={COLORS.purple} />
        </Pressable>
      </View>
      {upcomingItems.length ? (
        upcomingItems.map((e) => (
          <AgendaCard key={e.id} entry={e} compact onPress={onOpenAgenda} />
        ))
      ) : (
        <Pressable onPress={onAddActivity} style={styles.emptyCard}>
          <View style={styles.emptyIcon}>
            <Plus color={COLORS.purple} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>Empezá con un plan</Text>
            <Text style={styles.cardSub}>
              Sumá una actividad, una fecha y un recordatorio.
            </Text>
          </View>
          <ChevronRight size={18} color={COLORS.muted} />
        </Pressable>
      )}
      <View style={styles.sectionHead}>
        <View>
          <Text style={styles.sectionTitle}>Accesos rápidos</Text>
          <Text style={styles.sectionSub}>Tus dispositivos y servicios</Text>
        </View>
        <Pressable onPress={onOpenSchedule} style={styles.link}>
          <Text style={styles.linkText}>Ver calendario</Text>
          <ChevronRight size={16} color={COLORS.purple} />
        </Pressable>
      </View>
      <View style={styles.grid}>
        <ServiceTile
          title="Música"
          note="Spotify o YouTube Music"
          tint={COLORS.green}
          icon={Music2}
          onPress={() => onOpenService("Spotify")}
        />
        <ServiceTile
          title="Mi PC"
          note="Control remoto"
          tint={COLORS.coral}
          icon={Laptop}
          onPress={() => onOpenService("Mi PC")}
        />
        <ServiceTile
          title="Televisor"
          note="LG · Sala"
          tint={COLORS.blue}
          icon={Tv}
          onPress={() => onOpenService("Televisor")}
        />
      </View>
      <Pressable
        onPress={() => onOpenService("Alarma")}
        style={styles.alarmBanner}
      >
        <View style={styles.alarmIcon}>
          <AlarmClock size={19} color={COLORS.ink} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>Recordatorios a tiempo</Text>
          <Text style={styles.cardSub}>
            Se programan desde tus actividades.
          </Text>
        </View>
        <ChevronRight size={18} color={COLORS.ink} />
      </Pressable>
      <Text style={styles.footer}>Tu espacio, a tu ritmo ✦</Text>
    </ScrollView>
  );
}
