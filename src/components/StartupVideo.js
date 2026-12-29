import { useEffect } from "react";
import { StatusBar, StyleSheet, View } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";

const INTRO_VIDEO = require("../../assets/sigboy-splash.mp4");

export function StartupVideo({ onFinish }) {
  const player = useVideoPlayer(INTRO_VIDEO, (videoPlayer) => {
    videoPlayer.muted = true;
    videoPlayer.loop = false;
  });

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(fallback);
      onFinish();
    };
    // A damaged/unsupported video must never keep startup stuck on a black screen.
    const fallback = setTimeout(finish, 20000);
    const finishPlayback = player.addListener("playToEnd", finish);
    const handlePlaybackError = player.addListener(
      "statusChange",
      ({ status }) => {
        if (status === "error") finish();
      },
    );

    try {
      player.play();
    } catch {
      finish();
    }

    return () => {
      clearTimeout(fallback);
      finishPlayback.remove();
      handlePlaybackError.remove();
    };
  }, [onFinish, player]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
    overflow: "hidden",
  },
});
