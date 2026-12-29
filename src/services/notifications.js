import { Platform } from "react-native";

const notificationHandler = {
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
};

async function loadNotifications() {
  if (Platform.OS === "web") return null;

  try {
    const Notifications = await import("expo-notifications");
    Notifications.setNotificationHandler(notificationHandler);
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("agenda", {
        name: "Recordatorios de agenda",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 200, 250],
        sound: "default",
      });
    }
    return Notifications;
  } catch {
    return null;
  }
}

export async function scheduleAgendaReminder(activity) {
  const Notifications = await loadNotifications();
  if (!Notifications) return { status: "unavailable" };

  try {
    let permission = await Notifications.getPermissionsAsync();
    if (!permission.granted)
      permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) return { status: "denied" };

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Sigboy · Agenda",
        body: activity.title,
        sound: "default",
        data: { activityId: activity.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(activity.dateTime),
        ...(Platform.OS === "android" ? { channelId: "agenda" } : {}),
      },
    });
    return { status: "scheduled", notificationId };
  } catch {
    return { status: "error" };
  }
}

export async function cancelAgendaReminder(notificationId) {
  if (!notificationId) return;
  const Notifications = await loadNotifications();
  if (Notifications) {
    await Notifications.cancelScheduledNotificationAsync(notificationId).catch(
      () => {},
    );
  }
}
