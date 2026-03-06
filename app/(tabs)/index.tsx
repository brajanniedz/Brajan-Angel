import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Platform,
  Pressable,
  Modal,
  TextInput,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import {
  getCoupleData,
  getNotes,
  getMemories,
  getLevelFromXP,
  getDaysTogether,
  saveCoupleData,
  countActiveCompletions,
  type CoupleData,
} from "@/lib/storage";

const LOVE_QUOTES = [
  { text: "You are my today and all of my tomorrows.", author: "Leo Christopher" },
  { text: "In all the world, there is no heart for me like yours.", author: "Maya Angelou" },
  { text: "I love you not only for what you are, but for what I am when I am with you.", author: "Roy Croft" },
  { text: "Whatever our souls are made of, his and mine are the same.", author: "Emily Brontë" },
  { text: "You know you're in love when you can't fall asleep because reality is finally better than your dreams.", author: "Dr. Seuss" },
  { text: "The best thing to hold onto in life is each other.", author: "Audrey Hepburn" },
  { text: "I would rather spend one lifetime with you than face all the ages of this world alone.", author: "J.R.R. Tolkien" },
  { text: "Love is composed of a single soul inhabiting two bodies.", author: "Aristotle" },
  { text: "You don't love someone for their looks or their clothes or their fancy car, but because they sing a song only you can hear.", author: "Oscar Wilde" },
  { text: "My heart is and always will be yours.", author: "Jane Austen" },
  { text: "Every love story is beautiful, but ours is my favorite.", author: "Unknown" },
  { text: "To love and be loved is to feel the sun from both sides.", author: "David Viscott" },
  { text: "The greatest happiness of life is the conviction that we are loved.", author: "Victor Hugo" },
  { text: "Where there is love, there is life.", author: "Mahatma Gandhi" },
  { text: "There is only one happiness in this life, to love and be loved.", author: "George Sand" },
  { text: "I am who I am because of you.", author: "Nicholas Sparks" },
  { text: "You are the finest, loveliest, tenderest, and most beautiful person I have ever known.", author: "F. Scott Fitzgerald" },
  { text: "I love you as certain dark things are to be loved, in secret, between the shadow and the soul.", author: "Pablo Neruda" },
  { text: "At the touch of love everyone becomes a poet.", author: "Plato" },
  { text: "If I know what love is, it is because of you.", author: "Hermann Hesse" },
  { text: "You are my sun, my moon, and all my stars.", author: "E.E. Cummings" },
  { text: "Come what may, I will love you until my dying day.", author: "Moulin Rouge" },
  { text: "Being deeply loved by someone gives you strength, while loving someone deeply gives you courage.", author: "Lao Tzu" },
  { text: "The heart wants what it wants — or else it does not care.", author: "Emily Dickinson" },
  { text: "Love is not only something you feel, it is something you do.", author: "David Wilkerson" },
  { text: "A successful marriage requires falling in love many times, always with the same person.", author: "Mignon McLaughlin" },
  { text: "You had me at hello.", author: "Jerry Maguire" },
  { text: "Grow old along with me — the best is yet to be.", author: "Robert Browning" },
  { text: "I have found the one whom my soul loves.", author: "Song of Solomon 3:4" },
];

function getDailyQuote() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return LOVE_QUOTES[dayOfYear % LOVE_QUOTES.length];
}

function QuoteCard() {
  const quote = getDailyQuote();
  return (
    <View style={styles.quoteCard}>
      <LinearGradient
        colors={[Colors.light.primaryDeep, "#C73A5A"]}
        style={StyleSheet.absoluteFill}
        borderRadius={20}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      <View style={styles.quoteLabelRow}>
        <Ionicons name="heart" size={12} color="rgba(255,255,255,0.7)" />
        <Text style={styles.quoteLabel}>quote of the day</Text>
        <Ionicons name="heart" size={12} color="rgba(255,255,255,0.7)" />
      </View>
      <Text style={styles.quoteText}>{"\u201C"}{quote.text}{"\u201D"}</Text>
      <Text style={styles.quoteAuthor}>— {quote.author}</Text>
    </View>
  );
}

interface FloatingHeart {
  id: number;
  x: Animated.Value;
  y: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
  size: number;
  color: string;
}

function FloatingHeartItem({ heart }: { heart: FloatingHeart }) {
  return (
    <Animated.View
      style={[
        styles.floatingHeart,
        {
          left: heart.x,
          top: heart.y,
          opacity: heart.opacity,
          transform: [{ scale: heart.scale }],
        },
      ]}
      pointerEvents="none"
    >
      <Ionicons name="heart" size={heart.size} color={heart.color} />
    </Animated.View>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [coupleData, setCoupleData] = useState<CoupleData | null>(null);
  const [notesCount, setNotesCount] = useState(0);
  const [memoriesCount, setMemoriesCount] = useState(0);
  const [questsDone, setQuestsDone] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeart[]>([]);
  const heartIdRef = useRef(0);
  const heartAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [dateModalVisible, setDateModalVisible] = useState(false);
  const [dateInput, setDateInput] = useState("");
  const [dateError, setDateError] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    const [data, notes, memories] = await Promise.all([
      getCoupleData(),
      getNotes(),
      getMemories(),
    ]);
    setCoupleData(data);
    setNotesCount(notes.length);
    setMemoriesCount(memories.length);
    setQuestsDone(countActiveCompletions(data.questCompletions ?? []));

    const levelInfo = getLevelFromXP(data.totalXP);
    const progress =
      levelInfo.xpNeeded > 0 ? levelInfo.currentXP / levelInfo.xpNeeded : 1;
    progressAnim.setValue(0);
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(heartAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(heartAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  function spawnHeart() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const id = heartIdRef.current++;
    const x = new Animated.Value(Math.random() * 280 + 30);
    const y = new Animated.Value(380);
    const opacity = new Animated.Value(1);
    const scale = new Animated.Value(0.5);
    const size = Math.floor(Math.random() * 20) + 14;
    const heartColors = [
      Colors.light.primary,
      Colors.light.heartRed,
      Colors.light.primaryLight,
      Colors.light.accent,
    ];
    const color = heartColors[Math.floor(Math.random() * heartColors.length)];
    const heart: FloatingHeart = { id, x, y, opacity, scale, size, color };
    setFloatingHearts((prev) => [...prev, heart]);

    Animated.parallel([
      Animated.timing(y, {
        toValue: -60,
        duration: 2000,
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.2, duration: 400, useNativeDriver: false }),
        Animated.timing(scale, { toValue: 0.8, duration: 1600, useNativeDriver: false }),
      ]),
      Animated.sequence([
        Animated.delay(1200),
        Animated.timing(opacity, { toValue: 0, duration: 800, useNativeDriver: false }),
      ]),
    ]).start(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== id));
    });
  }

  function openDateModal() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setDateInput(coupleData?.startDate ?? "2025-11-04");
    setDateError("");
    setDateModalVisible(true);
  }

  async function handleSaveDate() {
    const trimmed = dateInput.trim();
    const valid = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
    if (!valid) {
      setDateError("Please use the format YYYY-MM-DD");
      return;
    }
    const parsed = new Date(trimmed);
    if (isNaN(parsed.getTime())) {
      setDateError("That doesn't look like a valid date");
      return;
    }
    if (parsed > new Date()) {
      setDateError("The date can't be in the future");
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const updated = { ...coupleData!, startDate: trimmed };
    await saveCoupleData(updated);
    setDateModalVisible(false);
    loadData();
  }

  const days = coupleData ? getDaysTogether(coupleData.startDate) : 0;
  const levelInfo = coupleData ? getLevelFromXP(coupleData.totalXP) : null;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
    extrapolate: "clamp",
  });

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FF6B8A", "#FF9BB4", "#FFF0F3"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.3, y: 1 }}
      />

      {floatingHearts.map((heart) => (
        <FloatingHeartItem key={heart.id} heart={heart} />
      ))}

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topPad + 16, paddingBottom: bottomPad + 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerSub}>with love,</Text>
          <Text style={styles.headerTitle}>Brajan & Angel</Text>
          <Pressable onPress={spawnHeart} style={styles.heartBtn}>
            <Animated.View style={{ transform: [{ scale: heartAnim }] }}>
              <Ionicons name="heart" size={44} color="#FFFFFF" />
            </Animated.View>
          </Pressable>
          <Text style={styles.headerHint}>tap the heart</Text>
        </View>

        <Pressable style={styles.daysCard} onLongPress={openDateModal}>
          <LinearGradient
            colors={["#FFFFFF", "#FFF5F7"]}
            style={StyleSheet.absoluteFill}
            borderRadius={24}
          />
          <View style={styles.daysInner}>
            <Text style={styles.daysNumber}>{days}</Text>
            <Text style={styles.daysLabel}>days together</Text>
          </View>
          <View style={styles.daysDecoRow}>
            <Ionicons name="heart" size={16} color={Colors.light.primaryLight} />
            <Ionicons name="heart" size={12} color={Colors.light.accent} />
            <Ionicons name="heart" size={18} color={Colors.light.primary} />
            <Ionicons name="heart" size={12} color={Colors.light.primaryLight} />
            <Ionicons name="heart" size={16} color={Colors.light.accent} />
          </View>
          <View style={styles.daysHintRow}>
            <Ionicons name="pencil" size={12} color={Colors.light.tabIconDefault} />
            <Text style={styles.daysHint}>hold to edit anniversary date</Text>
          </View>
        </Pressable>

        {levelInfo && (
          <View style={styles.levelCard}>
            <LinearGradient
              colors={["#FF6B8A", "#FF9BB4"]}
              style={StyleSheet.absoluteFill}
              borderRadius={20}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <View style={styles.levelTop}>
              <View>
                <Text style={styles.levelTitle}>{levelInfo.title}</Text>
                <Text style={styles.levelNum}>Level {levelInfo.level}</Text>
              </View>
              <View style={styles.xpBadge}>
                <Ionicons name="star" size={14} color="#FFB347" />
                <Text style={styles.xpBadgeText}>{coupleData?.totalXP ?? 0} XP</Text>
              </View>
            </View>
            <View style={styles.progressTrack}>
              <Animated.View
                style={[styles.progressFill, { width: progressWidth }]}
              />
            </View>
            <Text style={styles.progressLabel}>
              {levelInfo.currentXP} / {levelInfo.xpNeeded} XP to next level
            </Text>
          </View>
        )}

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#FFFFFF", "#FFF5F7"]}
              style={StyleSheet.absoluteFill}
              borderRadius={18}
            />
            <Ionicons name="heart" size={28} color={Colors.light.primary} />
            <Text style={styles.statNum}>{notesCount}</Text>
            <Text style={styles.statLabel}>Love Notes</Text>
          </View>
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#FFFFFF", "#FFF5F7"]}
              style={StyleSheet.absoluteFill}
              borderRadius={18}
            />
            <Ionicons name="images" size={28} color={Colors.light.primaryDeep} />
            <Text style={styles.statNum}>{memoriesCount}</Text>
            <Text style={styles.statLabel}>Memories</Text>
          </View>
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#FFFFFF", "#FFF5F7"]}
              style={StyleSheet.absoluteFill}
              borderRadius={18}
            />
            <Ionicons name="star" size={28} color={Colors.light.gold} />
            <Text style={styles.statNum}>{questsDone}</Text>
            <Text style={styles.statLabel}>Quests</Text>
          </View>
        </View>

        <View style={styles.messageCard}>
          <LinearGradient
            colors={["#FFFFFF", "#FFF5F7"]}
            style={StyleSheet.absoluteFill}
            borderRadius={20}
          />
          <Ionicons name="heart-circle" size={32} color={Colors.light.primary} />
          <Text style={styles.messageText}>
            Every day with you is my favorite day.{"\n"}Keep making memories together.
          </Text>
          <View style={styles.messageHeartsRow}>
            <Ionicons name="heart" size={10} color={Colors.light.primaryLight} />
            <Ionicons name="heart" size={14} color={Colors.light.primary} />
            <Ionicons name="heart" size={10} color={Colors.light.primaryLight} />
          </View>
        </View>

        <QuoteCard />
      </ScrollView>

      <Modal
        visible={dateModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDateModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={styles.modalSheet}>
            <LinearGradient
              colors={["#FFFFFF", "#FFF8FA"]}
              style={StyleSheet.absoluteFill}
              borderRadius={28}
            />
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Anniversary Date</Text>
                <Text style={styles.modalSub}>When did your story begin?</Text>
              </View>
              <Pressable onPress={() => setDateModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.inputWrap}>
              <Ionicons name="calendar" size={20} color={Colors.light.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.dateInput}
                value={dateInput}
                onChangeText={(t) => {
                  setDateInput(t);
                  setDateError("");
                }}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.light.tabIconDefault}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
                autoFocus
              />
            </View>
            {dateError ? (
              <Text style={styles.errorText}>{dateError}</Text>
            ) : (
              <Text style={styles.inputHint}>e.g. 2025-11-04 for November 4th 2025</Text>
            )}

            <Pressable style={styles.saveBtn} onPress={handleSaveDate}>
              <LinearGradient
                colors={[Colors.light.primary, Colors.light.primaryDeep]}
                style={StyleSheet.absoluteFill}
                borderRadius={16}
              />
              <Ionicons name="heart" size={18} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Save Date</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  floatingHeart: { position: "absolute", zIndex: 10 },
  header: { alignItems: "center", marginBottom: 24 },
  headerSub: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 2,
    marginBottom: 2,
  },
  headerTitle: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 32,
    color: "#FFFFFF",
    textShadowColor: "rgba(200, 58, 90, 0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
    marginBottom: 16,
  },
  heartBtn: { marginBottom: 8 },
  headerHint: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 1,
  },
  daysCard: {
    borderRadius: 24,
    overflow: "hidden",
    padding: 28,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 8,
  },
  daysInner: { alignItems: "center" },
  daysNumber: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 64,
    color: Colors.light.primaryDeep,
    lineHeight: 70,
  },
  daysLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    color: Colors.light.textSecondary,
    letterSpacing: 1,
    marginTop: 4,
  },
  daysDecoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },
  daysHintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 10,
  },
  daysHint: {
    fontFamily: "Nunito_400Regular",
    fontSize: 11,
    color: Colors.light.tabIconDefault,
  },
  levelCard: {
    borderRadius: 20,
    overflow: "hidden",
    padding: 20,
    marginBottom: 16,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 6,
  },
  levelTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  levelTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 18,
    color: "#FFFFFF",
  },
  levelNum: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  xpBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
  },
  xpBadgeText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 13,
    color: "#FFFFFF",
  },
  progressTrack: {
    height: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
  },
  progressLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
  },
  statsRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  statCard: {
    flex: 1,
    borderRadius: 18,
    overflow: "hidden",
    padding: 16,
    alignItems: "center",
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
  },
  statNum: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 26,
    color: Colors.light.text,
    marginTop: 8,
  },
  statLabel: {
    fontFamily: "Nunito_400Regular",
    fontSize: 11,
    color: Colors.light.textSecondary,
    textAlign: "center",
    marginTop: 2,
  },
  messageCard: {
    borderRadius: 20,
    overflow: "hidden",
    padding: 24,
    alignItems: "center",
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
  },
  messageText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 15,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 12,
    marginBottom: 14,
  },
  messageHeartsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  quoteCard: {
    borderRadius: 20,
    overflow: "hidden",
    padding: 24,
    marginTop: 16,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 6,
  },
  quoteLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },
  quoteLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 11,
    color: "rgba(255,255,255,0.75)",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  quoteText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "#FFFFFF",
    lineHeight: 26,
    marginBottom: 14,
    fontStyle: "italic",
  },
  quoteAuthor: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    textAlign: "right",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(45, 27, 34, 0.45)",
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    padding: 24,
    paddingBottom: 44,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  modalTitle: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 22,
    color: Colors.light.text,
  },
  modalSub: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: Colors.light.primaryLight,
    borderRadius: 16,
    backgroundColor: Colors.light.primarySoft,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  inputIcon: { marginRight: 10 },
  dateInput: {
    flex: 1,
    paddingVertical: 14,
    fontFamily: "Nunito_600SemiBold",
    fontSize: 18,
    color: Colors.light.text,
    letterSpacing: 2,
  },
  inputHint: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: Colors.light.tabIconDefault,
    marginBottom: 24,
  },
  errorText: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    color: Colors.light.heartRed,
    marginBottom: 24,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 16,
    paddingVertical: 16,
    overflow: "hidden",
  },
  saveBtnText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "#FFFFFF",
  },
});
