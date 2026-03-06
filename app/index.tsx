import { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { getAuthState } from "@/lib/auth";

export default function IndexScreen() {
  useEffect(() => {
    if (getAuthState()) {
      router.replace("/(tabs)");
    } else {
      router.replace("/login");
    }
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FF6B8A", "#E84C6E", "#C73A5A"]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
