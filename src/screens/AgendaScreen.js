import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { CalendarDays, Plus } from "lucide-react-native";
import { AgendaCard } from "../components/AgendaCard";
import { FilterChip } from "../components/FilterChip";
import { useTheme } from "../theme/ThemeContext";

export function AgendaScreen({
  items,
  onAdd,
  onEdit,
  onRemove,
  onProgress,
  onOpenSchedule,
}) {
  const { COLORS, styles } = useTheme();
  const [filter, F] = useState("Todas"),
    list =
      filter === "Pendientes" ? items.filter((e) => e.progress < 100) : items,
    done = items.filter((e) => e.progress === 100).length;
  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageHead}>
        <View>
          <Text style={styles.brand}>TU PLAN, A TU MANERA</Text>
          <Text style={styles.pageTitle}>Agenda</Text>
          <Text style={styles.subtitle}>
            Fechas, actividades y progreso, todo conectado.
          </Text>
        </View>
        <Pressable onPress={onOpenSchedule} style={styles.round}>
          <CalendarDays color={COLORS.purple} />
        </Pressable>
      </View>
      <View style={styles.overview}>
        <View style={styles.flex}>
          <Text style={styles.overEyebrow}>TU SEMANA</Text>
          <Text style={styles.overTitle}>
            {items.length} {items.length === 1 ? "actividad" : "actividades"}
          </Text>
          <Text style={styles.overCopy}>
            {done} completadas · {items.length - done} por hacer
          </Text>
        </View>
        <View style={styles.circle}>
          <Text style={styles.circleNum}>
            {items.length ? Math.round((done * 100) / items.length) : 0}%
          </Text>
          <Text style={styles.circleLabel}>listo</Text>
        </View>
      </View>
      <View style={styles.filters}>
        <FilterChip
          label="Todas"
          active={filter === "Todas"}
          onPress={() => F("Todas")}
        />
        <FilterChip
          label="Pendientes"
          active={filter === "Pendientes"}
          onPress={() => F("Pendientes")}
        />
      </View>
      <View style={styles.sectionHead}>
        <View>
          <Text style={styles.sectionTitle}>
            {filter === "Todas" ? "Tus actividades" : "Por completar"}
          </Text>
          <Text style={styles.sectionSub}>
            Tocá una actividad para editarla
          </Text>
        </View>
        <Pressable onPress={onAdd} style={styles.addButton}>
          <Plus size={16} color="#FFF" />
          <Text style={styles.addText}>Agregar</Text>
        </Pressable>
      </View>
      {list.length ? (
        list.map((e) => (
          <AgendaCard
            key={e.id}
            entry={e}
            onPress={() => onEdit(e)}
            onRemove={() => onRemove(e)}
            onProgress={() => onProgress(e)}
          />
        ))
      ) : (
        <View style={styles.emptyLarge}>
          <View style={styles.largeIcon}>
            <CalendarDays color={COLORS.purple} size={29} />
          </View>
          <Text style={styles.emptyTitle}>
            {items.length ? "¡Todo al día!" : "Tu agenda empieza acá"}
          </Text>
          <Text style={styles.emptyCopy}>
            {items.length
              ? "No tenés actividades pendientes."
              : "Sumá una actividad y elegí cuándo hacerla."}
          </Text>
          {!items.length && (
            <Pressable onPress={onAdd} style={styles.primary}>
              <Plus size={17} color="#FFF" />
              <Text style={styles.primaryText}>Crear actividad</Text>
            </Pressable>
          )}
        </View>
      )}
      <Text style={styles.privacy}>
        Tus actividades se guardan en este teléfono.
      </Text>
    </ScrollView>
  );
}
