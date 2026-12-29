import { NativeModules, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const TV_CONFIG_KEY = "@sigboy/lg-tv-config";
const nativeTvSdk = NativeModules.SigboyConnectSDK;

export async function loadLgTvConfig() {
  try {
    const value = await AsyncStorage.getItem(TV_CONFIG_KEY);
    const config = value ? JSON.parse(value) : {};
    return { host: config.host || "", connected: Boolean(config.connected) };
  } catch {
    return { host: "", connected: false };
  }
}

export async function saveLgTvConfig(config) {
  await AsyncStorage.setItem(
    TV_CONFIG_KEY,
    JSON.stringify({ host: config.host || "", connected: Boolean(config.connected) }),
  );
}

function getNativeSdk() {
  if (Platform.OS !== "android" || !nativeTvSdk) {
    throw new Error(
      "El control LG necesita la versión Android de Sigboy con Connect SDK. Instalá la nueva compilación; no funciona desde la vista previa web ni Expo Go.",
    );
  }
  return nativeTvSdk;
}

export async function connectLgTv(host) {
  const ip = host.trim();
  if (!ip) throw new Error("Ingresá la IP del televisor.");
  try {
    const device = await getNativeSdk().connect(ip);
    return { host: ip, connected: true, deviceName: device?.name || "TV LG" };
  } catch (error) {
    throw new Error(error?.message || "No se pudo vincular el televisor LG.");
  }
}

export async function sendLgTvVolumeCommand(host, command, value) {
  const sdk = getNativeSdk();
  if (command === "up") return sdk.volumeUp(host);
  if (command === "down") return sdk.volumeDown(host);
  if (command === "mute") return sdk.setMute(host, Boolean(value));
  throw new Error("Comando de volumen desconocido.");
}
