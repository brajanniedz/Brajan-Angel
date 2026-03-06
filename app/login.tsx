import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { checkPassword, setAuthenticated } from "@/lib/auth";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const heartAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(heartAnim, { toValue: 1.12, duration: 900, useNativeDriver: true }),
        Animated.timing(heartAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -10, duration: 2000, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  function shake() {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }

  async function handleLogin() {
    if (!password.trim()) return;
    setLoading(true);

    if (checkPassword(password)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setAuthenticated(true);
      router.replace("/(tabs)");
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Wrong password. Try again.");
      shake();
      setPassword("");
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FF6B8A", "#E84C6E", "#C73A5A"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.4, y: 1 }}
      />

      <View style={[styles.decorTop, { top: topPad + 20 }]} pointerEvents="none">
        <Ionicons name="heart" size={14} color="rgba(255,255,255,0.2)" style={{ position: "absolute", top: 0, left: 30 }} />
        <Ionicons name="heart" size={22} color="rgba(255,255,255,0.15)" style={{ position: "absolute", top: 40, right: 50 }} />
        <Ionicons name="heart" size={10} color="rgba(255,255,255,0.25)" style={{ position: "absolute", top: 80, left: 80 }} />
        <Ionicons name="heart" size={18} color="rgba(255,255,255,0.1)" style={{ position: "absolute", top: 20, right: 20 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.kav}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View style={[styles.inner, { paddingTop: topPad + 60, paddingBottom: bottomPad + 20 }]}>
          <Animated.View style={[styles.logoWrap, { transform: [{ scale: heartAnim }, { translateY: floatAnim }] }]}>
            <Ionicons name="heart" size={72} color="#FFFFFF" />
          </Animated.View>

          <Text style={styles.title}>Brajan & Angel</Text>
          <Text style={styles.subtitle}>Our private space{"\n"}Enter the key to continue</Text>

          <Animated.View style={[styles.inputContainer, { transform: [{ translateX: shakeAnim }] }]}>
            <View style={[styles.inputWrap, error ? styles.inputWrapError : null]}>
              <Ionicons
                name="key"
                size={18}
                color={error ? Colors.light.heartRed : "rgba(255,255,255,0.7)"}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  if (error) setError("");
                }}
                placeholder="Enter password..."
                placeholderTextColor="rgba(255,255,255,0.45)"
                secureTextEntry={secure}
                onSubmitEditing={handleLogin}
                returnKeyType="go"
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Pressable onPress={() => setSecure((s) => !s)} style={styles.eyeBtn}>
                <Ionicons
                  name={secure ? "eye-off" : "eye"}
                  size={18}
                  color="rgba(255,255,255,0.6)"
                />
              </Pressable>
            </View>

            {error ? (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={13} color="rgba(255,255,255,0.9)" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : (
              <View style={styles.errorRow} />
            )}
          </Animated.View>

          <Pressable
            style={[styles.loginBtn, (!password.trim() || loading) && styles.loginBtnDisabled]}
            onPress={handleLogin}
            disabled={!password.trim() || loading}
          >
            <View style={styles.loginBtnInner}>
              <Ionicons name="heart" size={18} color={Colors.light.primaryDeep} />
              <Text style={styles.loginBtnText}>
                {loading ? "Opening..." : "Enter"}
              </Text>
            </View>
          </Pressable>

          <View style={styles.hintsRow}>
            <Ionicons name="heart" size={10} color="rgba(255,255,255,0.4)" />
            <Text style={styles.hintText}>Only Brajan & Angel know the way in</Text>
            <Ionicons name="heart" size={10} color="rgba(255,255,255,0.4)" />
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  kav: { flex: 1 },
  decorTop: {
    position: "absolute",
    width: "100%",
    height: 120,
    zIndex: 0,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 32,
    alignItems: "center",
    justifyContent: "center",
    gap: 0,
  },
  logoWrap: {
    marginBottom: 24,
  },
  title: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 34,
    color: "#FFFFFF",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 40,
  },
  inputContainer: {
    width: "100%",
    marginBottom: 8,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.3)",
    paddingHorizontal: 16,
    height: 58,
  },
  inputWrapError: {
    borderColor: "rgba(255,255,255,0.8)",
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 16,
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  eyeBtn: {
    padding: 6,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
    minHeight: 20,
    paddingHorizontal: 4,
  },
  errorText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
  },
  loginBtn: {
    width: "100%",
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    marginTop: 16,
    marginBottom: 20,
    overflow: "hidden",
  },
  loginBtnDisabled: {
    opacity: 0.5,
  },
  loginBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  loginBtnText: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 17,
    color: Colors.light.primaryDeep,
  },
  hintsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hintText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
  },
});
