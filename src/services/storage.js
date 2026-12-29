import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";

const AGENDA_KEY = "@nexus/agenda-v1";
const PROFILE_PHOTO_KEY = "@nexus/profile-photo-v1";
const SESSION_KEY = "@nexus/onboarding-profile-v1";
const THEME_KEY = "@sigboy/theme-mode-v1";

export async function loadThemeMode() {
  const mode = await AsyncStorage.getItem(THEME_KEY);
  return mode === "dark" ? "dark" : "light";
}

export function saveThemeMode(mode) {
  return AsyncStorage.setItem(THEME_KEY, mode === "dark" ? "dark" : "light");
}

export async function loadSession() {
  const sessionJson = await AsyncStorage.getItem(SESSION_KEY);
  return sessionJson ? JSON.parse(sessionJson) : null;
}

export function saveSession(session) {
  return AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function loadAppData() {
  const [agendaJson, profilePhoto] = await Promise.all([
    AsyncStorage.getItem(AGENDA_KEY),
    AsyncStorage.getItem(PROFILE_PHOTO_KEY),
  ]);

  let savedPhoto = profilePhoto;
  if (Platform.OS !== "web" && profilePhoto) {
    try {
      const photoInfo = await FileSystem.getInfoAsync(profilePhoto);
      if (!photoInfo.exists) {
        savedPhoto = null;
        await AsyncStorage.removeItem(PROFILE_PHOTO_KEY);
      } else if (
        FileSystem.documentDirectory &&
        !profilePhoto.startsWith(FileSystem.documentDirectory)
      ) {
        // Migrate a photo saved by an older version from the temporary picker folder.
        savedPhoto = await saveProfilePhoto(profilePhoto);
      }
    } catch (error) {
      console.warn("No se pudo comprobar la foto de perfil guardada.", error);
    }
  }

  return {
    activities: agendaJson ? JSON.parse(agendaJson) : [],
    profilePhoto: savedPhoto,
  };
}

export function saveAgenda(activities) {
  return AsyncStorage.setItem(AGENDA_KEY, JSON.stringify(activities));
}

export async function saveProfilePhoto(uri) {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(PROFILE_PHOTO_KEY, uri);
    return uri;
  }

  const documentsDirectory = FileSystem.documentDirectory;
  if (!documentsDirectory) {
    throw new Error("El almacenamiento permanente no está disponible.");
  }

  const photoDirectory = `${documentsDirectory}profile/`;
  await FileSystem.makeDirectoryAsync(photoDirectory, {
    intermediates: true,
  });

  const extension = uri.match(/\.([a-zA-Z0-9]+)(?:[?#].*)?$/)?.[1] || "jpg";
  const destination = `${photoDirectory}profile-${Date.now()}.${extension}`;
  await FileSystem.copyAsync({ from: uri, to: destination });
  await AsyncStorage.setItem(PROFILE_PHOTO_KEY, destination);

  return destination;
}
