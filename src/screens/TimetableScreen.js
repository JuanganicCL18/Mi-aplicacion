import { ScrollView, Text, View } from "react-native";
import { CalendarDays, Clock3, GraduationCap } from "lucide-react-native";
import { useTheme } from "../theme/ThemeContext";

const DAYS = [
  {
    name: "Lunes",
    lessons: [
      ["Inglés", "Rojas / Poggi"],
      ["Inglés", "Rojas / Poggi"],
      ["Proyecto de investigación en Cs. Sociales", "Juri"],
      ["Proyecto de investigación en Cs. Sociales", "Juri"],
      ["Proyecto de investigación en Cs. Sociales", "Juri"],
    ],
  },
  {
    name: "Martes",
    lessons: [
      ["Literatura", "Barbara"],
      ["Literatura", "Barbara"],
      ["Matemática", "Rolon"],
      ["Matemática", "Rolon"],
      null,
    ],
  },
  {
    name: "Miércoles",
    lessons: [
      ["Geografía", "Avalo Oliva"],
      ["Geografía", "Avalo Oliva"],
      ["Matemática", "Rolon"],
      ["Matemática", "Rolon"],
      ["Proyecto de investigación en Cs. Sociales", "Juri"],
    ],
  },
  {
    name: "Jueves",
    lessons: [
      ["Filosofía", "Cuello Olmos"],
      ["Filosofía", "Cuello Olmos"],
      ["Trabajo y Ciudadanía", "Montagna"],
      ["Trabajo y Ciudadanía", "Montagna"],
      ["Literatura", "Barbara"],
    ],
  },
  {
    name: "Viernes",
    lessons: [
      ["Historia", "Poggi"],
      ["Historia", "Poggi"],
      ["Arte", "Isidro"],
      ["Arte", "Isidro"],
      null,
    ],
  },
];

const HOUR_WIDTH = 42;
const DAY_WIDTH = 112;

export function TimetableScreen() {
  const { COLORS, styles } = useTheme();
  const subjectColors = {
    Inglés: COLORS.coral,
    Literatura: COLORS.lilac,
    Matemática: COLORS.blue,
    Geografía: COLORS.green,
    Filosofía: COLORS.pale,
    "Proyecto de investigación en Cs. Sociales": COLORS.yellow,
    "Trabajo y Ciudadanía": COLORS.green,
    Historia: COLORS.coral,
    Arte: COLORS.blue,
  };
  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.pageHead}>
        <View>
          <Text style={styles.brand}>SIGBOY · MI SEMANA</Text>
          <Text style={styles.pageTitle}>Calendario</Text>
          <Text style={styles.subtitle}>6° · Ciencias Sociales</Text>
        </View>
        <View style={styles.round}>
          <GraduationCap color={COLORS.purple} />
        </View>
      </View>

      <View style={styles.timetableHero}>
        <View style={styles.timetableHeroIcon}>
          <CalendarDays size={19} color={COLORS.purple} />
        </View>
        <Text style={styles.timetableHeroTitle}>Horario de clases</Text>
        <Text style={styles.timetableHeroCopy}>
          Lunes a viernes · Deslizá la tabla para recorrer toda la semana.
        </Text>
      </View>

      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator
        contentContainerStyle={styles.calendarTableContent}
      >
        <View style={styles.calendarTable}>
          <View style={styles.calendarRow}>
            <View style={[styles.calendarHeaderCell, { width: HOUR_WIDTH }]}>
              <Text style={styles.calendarHeaderText}>Hora</Text>
            </View>
            {DAYS.map((day) => (
              <View
                key={day.name}
                style={[styles.calendarHeaderCell, { width: DAY_WIDTH }]}
              >
                <Text style={styles.calendarHeaderText}>{day.name}</Text>
              </View>
            ))}
          </View>

          {Array.from({ length: 5 }, (_, periodIndex) => (
            <View style={styles.calendarRow} key={periodIndex + 1}>
              <View style={[styles.calendarHourCell, { width: HOUR_WIDTH }]}>
                <Text style={styles.calendarHourNumber}>{periodIndex + 1}</Text>
                <Text style={styles.calendarHourLabel}>HORA</Text>
              </View>
              {DAYS.map((day) => {
                const lesson = day.lessons[periodIndex];
                return (
                  <View
                    key={`${day.name}-${periodIndex}`}
                    style={[
                      styles.calendarClassCell,
                      { width: DAY_WIDTH },
                      !lesson && styles.calendarEmptyCell,
                      lesson && {
                        backgroundColor:
                          subjectColors[lesson[0]] || COLORS.white,
                      },
                    ]}
                  >
                    {lesson ? (
                      <>
                        <Text style={styles.calendarSubject}>{lesson[0]}</Text>
                        <View style={styles.calendarTeacherDivider} />
                        <Text style={styles.calendarTeacher}>{lesson[1]}</Text>
                      </>
                    ) : (
                      <Text style={styles.calendarFree}>Libre</Text>
                    )}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.peCard}>
        <View style={styles.peIcon}>
          <Clock3 size={18} color={COLORS.ink} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>Educación Física</Text>
          <Text style={styles.cardSub}>Prof. Pontoriero</Text>
          <Text style={styles.peSchedule}>
            Martes 17:10–18:10 · Jueves 15:50–16:50
          </Text>
        </View>
      </View>
      <Text style={styles.timetableFootnote}>
        Las horas 1 a 5 siguen la numeración del horario del colegio.
      </Text>
    </ScrollView>
  );
}
