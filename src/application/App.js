import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  SafeAreaView,
  StatusBar,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { ActivityFormModal } from "../components/ActivityFormModal";
import { BottomNavigation } from "../components/BottomNavigation";
import { MusicPickerModal } from "../components/MusicPickerModal";
import { SettingsModal } from "../components/SettingsModal";
import { TvRemoteModal } from "../components/TvRemoteModal";
import { PcRemoteModal } from "../components/PcRemoteModal";
import { AgendaScreen } from "../screens/AgendaScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { AuthScreen } from "../screens/AuthScreen";
import { TimetableScreen } from "../screens/TimetableScreen";
import { DailyQuoteScreen } from "../screens/DailyQuoteScreen";
import {
  cancelAgendaReminder,
  scheduleAgendaReminder,
} from "../services/notifications";
import {
  loadAppData,
  loadSession,
  saveAgenda,
  saveProfilePhoto,
  saveSession,
  loadThemeMode,
  saveThemeMode,
} from "../services/storage";
import { getDailyQuote } from "../services/dailyQuote";
import { ThemeProvider, useTheme } from "../theme/ThemeContext";

export default function App() {
  const [themeMode, setThemeMode] = useState("light");

  useEffect(() => {
    loadThemeMode()
      .then(setThemeMode)
      .catch((error) =>
        console.warn("No se pudo cargar el tema guardado.", error),
      );
  }, []);

  function changeTheme(mode) {
    const nextMode = mode === "dark" ? "dark" : "light";
    setThemeMode(nextMode);
    saveThemeMode(nextMode).catch((error) =>
      console.warn("No se pudo guardar el tema.", error),
    );
  }

  return (
    <ThemeProvider mode={themeMode} setMode={changeTheme}>
      <AppContent />
    </ThemeProvider>
  );
}

function AppContent() {
  const { COLORS, styles, mode } = useTheme();
  const [activeTab, setActiveTab] = useState("home");
  const [activities, setActivities] = useState([]);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [isReady, setIsReady] = useState(false);
  const [session, setSession] = useState(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isTvRemoteVisible, setIsTvRemoteVisible] = useState(false);
  const [isPcRemoteVisible, setIsPcRemoteVisible] = useState(false);
  const [isMusicPickerVisible, setIsMusicPickerVisible] = useState(false);
  const [isSettingsVisible, setIsSettingsVisible] = useState(false);
  const [activityBeingEdited, setActivityBeingEdited] = useState(null);
  const [toast, setToast] = useState("");
  const [dailyQuote, setDailyQuote] = useState(null);
  const [quoteLoading, setQuoteLoading] = useState(false);

  useEffect(() => {
    if (!session) return;
    refreshDailyQuote();
  }, [session]);

  async function refreshDailyQuote(options) {
    setQuoteLoading(true);
    try {
      setDailyQuote(await getDailyQuote(options));
    } catch (error) {
      console.warn("No se pudo actualizar la frase del día.", error);
    } finally {
      setQuoteLoading(false);
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        const [data, savedSession] = await Promise.all([
          loadAppData(),
          loadSession(),
        ]);
        setActivities(data.activities);
        setProfilePhoto(data.profilePhoto);
        setSession(savedSession);
      } catch (error) {
        console.warn("No se pudieron cargar los datos guardados.", error);
      } finally {
        setIsReady(true);
      }
    }
    loadData();
  }, []);

  const orderedActivities = useMemo(
    () =>
      [...activities].sort(
        (a, b) => new Date(a.dateTime) - new Date(b.dateTime),
      ),
    [activities],
  );
  const completionRate = activities.length
    ? Math.round(
        activities.reduce(
          (total, activity) => total + (activity.progress || 0),
          0,
        ) / activities.length,
      )
    : 0;

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(""), 2600);
  }

  async function persistActivities(nextActivities) {
    const sortedActivities = [...nextActivities].sort(
      (a, b) => new Date(a.dateTime) - new Date(b.dateTime),
    );
    setActivities(sortedActivities);
    try {
      await saveAgenda(sortedActivities);
    } catch {
      showToast("No se pudo guardar en el teléfono.");
    }
  }

  async function chooseProfilePhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.82,
    });
    const asset = result.assets?.[0];
    if (!result.canceled && asset?.uri) {
      try {
        const savedUri = await saveProfilePhoto(asset.uri);
        setProfilePhoto(savedUri);
        showToast("Tu foto quedó guardada en este teléfono.");
      } catch (error) {
        console.warn("No se pudo guardar la foto de perfil.", error);
        showToast("No se pudo guardar la foto. Probá con otra imagen.");
      }
    }
  }

  async function saveProfileName(name) {
    const nextSession = { ...session, name: name.trim() };
    await saveSession(nextSession);
    setSession(nextSession);
    showToast("Perfil actualizado.");
  }

  async function saveActivity(activity) {
    const previousActivity = activityBeingEdited;
    if (previousActivity?.notificationId) {
      await cancelAgendaReminder(previousActivity.notificationId);
    }

    const savedActivity = { ...activity };
    delete savedActivity.notificationId;
    let reminderMessage = "Actividad guardada en tu agenda.";

    if (activity.remind && new Date(activity.dateTime) > new Date()) {
      const result = await scheduleAgendaReminder(activity);
      if (result.status === "scheduled") {
        savedActivity.notificationId = result.notificationId;
        reminderMessage = "Actividad guardada con alarma.";
      } else if (result.status === "unavailable") {
        reminderMessage =
          "Guardada. La alarma funciona en el celular, no en la vista previa de PC.";
      } else if (result.status === "denied") {
        reminderMessage =
          "Guardada. Activá las notificaciones para recibir la alarma.";
      } else {
        reminderMessage = "Guardada, pero no se pudo programar la alarma.";
      }
    } else if (activity.remind) {
      reminderMessage =
        "Guardada. La fecha ya pasó y no se puede programar la alarma.";
    }

    const nextActivities = activities
      .filter((item) => item.id !== activity.id)
      .concat(savedActivity);
    await persistActivities(nextActivities);
    setIsFormVisible(false);
    setActivityBeingEdited(null);
    showToast(reminderMessage);
  }

  function removeActivity(activity) {
    Alert.alert(
      "Eliminar actividad",
      "¿Quitamos “" + activity.title + "” de tu agenda?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await cancelAgendaReminder(activity.notificationId);
            await persistActivities(
              activities.filter((item) => item.id !== activity.id),
            );
            showToast("Actividad eliminada.");
          },
        },
      ],
    );
  }

  async function openExternalApp(appUrl, webUrl, label) {
    try {
      await Linking.openURL(appUrl);
      showToast("Abriendo " + label + "…");
    } catch {
      try {
        await Linking.openURL(webUrl);
      } catch {
        showToast("No se pudo abrir " + label + ".");
      }
    }
  }

  function openService(serviceName) {
    if (serviceName === "Spotify") {
      return setIsMusicPickerVisible(true);
    }
    if (serviceName === "YouTube Music") {
      return openExternalApp(
        "https://music.youtube.com/",
        "https://music.youtube.com/",
        "YouTube Music",
      );
    }
    if (serviceName === "Alarma") {
      setActiveTab("agenda");
      return showToast("Los avisos se programan desde cada actividad.");
    }
    if (serviceName === "Mi PC") {
      return setIsPcRemoteVisible(true);
    }
    if (serviceName === "Televisor") return setIsTvRemoteVisible(true);
  }

  function openNewActivity() {
    setActivityBeingEdited(null);
    setIsFormVisible(true);
  }

  function editActivity(activity) {
    setActivityBeingEdited(activity);
    setIsFormVisible(true);
  }

  async function updateProgress(activity) {
    await persistActivities(
      activities.map((item) =>
        item.id === activity.id
          ? {
              ...item,
              progress:
                item.progress === 0 ? 50 : item.progress === 50 ? 100 : 0,
            }
          : item,
      ),
    );
  }

  if (!isReady) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.purple} />
        <Text style={styles.muted}>Preparando tu espacio…</Text>
      </SafeAreaView>
    );
  }

  if (!session) {
    return (
      <>
        <StatusBar barStyle="light-content" />
        <AuthScreen
          onContinue={async (newSession) => {
            try {
              await saveSession(newSession);
              setSession(newSession);
            } catch (error) {
              console.warn("No se pudo guardar la sesión.", error);
              Alert.alert(
                "No se pudo continuar",
                "Revisá el almacenamiento del teléfono e intentá otra vez.",
              );
            }
          }}
        />
      </>
    );
  }

  const upcomingActivities = orderedActivities
    .filter(
      (activity) =>
        activity.progress < 100 &&
        new Date(activity.dateTime) >= new Date(Date.now() - 60000),
    )
    .slice(0, 3);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle={mode === "dark" ? "light-content" : "dark-content"}
      />
      <View style={styles.flex}>
        {activeTab === "home" && (
          <HomeScreen
            items={upcomingActivities}
            all={activities}
            avg={completionRate}
            photo={profilePhoto}
            userName={session.name}
            openSettings={() => setIsSettingsVisible(true)}
            agenda={() => setActiveTab("agenda")}
            schedule={() => setActiveTab("schedule")}
            add={openNewActivity}
            service={openService}
            dailyQuote={dailyQuote}
            openDailyQuote={() => setActiveTab("quote")}
          />
        )}
        {activeTab === "agenda" && (
          <AgendaScreen
            items={orderedActivities}
            onAdd={openNewActivity}
            onEdit={editActivity}
            onRemove={removeActivity}
            onProgress={updateProgress}
            onOpenSchedule={() => setActiveTab("schedule")}
          />
        )}
        {activeTab === "schedule" && <TimetableScreen />}
        {activeTab === "quote" && (
          <DailyQuoteScreen
            quote={dailyQuote}
            loading={quoteLoading}
            onRetry={() => refreshDailyQuote({ retry: true })}
          />
        )}
      </View>
      <BottomNavigation activeTab={activeTab} onChange={setActiveTab} />
      {Boolean(toast) && (
        <View style={styles.toast}>
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
      <ActivityFormModal
        visible={isFormVisible}
        entry={activityBeingEdited}
        onClose={() => {
          setIsFormVisible(false);
          setActivityBeingEdited(null);
        }}
        onSave={saveActivity}
      />
      <TvRemoteModal
        visible={isTvRemoteVisible}
        onClose={() => setIsTvRemoteVisible(false)}
      />
      <PcRemoteModal
        visible={isPcRemoteVisible}
        onClose={() => setIsPcRemoteVisible(false)}
      />
      <MusicPickerModal
        visible={isMusicPickerVisible}
        onClose={() => setIsMusicPickerVisible(false)}
        onSelect={(serviceName) => {
          setIsMusicPickerVisible(false);
          if (serviceName === "Spotify") {
            return openExternalApp(
              "spotify://",
              "https://open.spotify.com/",
              "Spotify",
            );
          }
          return openService(serviceName);
        }}
      />
      <SettingsModal
        visible={isSettingsVisible}
        onClose={() => setIsSettingsVisible(false)}
        session={session}
        photo={profilePhoto}
        onPickPhoto={chooseProfilePhoto}
        onSaveProfile={saveProfileName}
      />
    </SafeAreaView>
  );
}
