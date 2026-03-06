import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  Pressable,
  Platform,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import {
  getCoupleData,
  completeQuest,
  getLevelFromXP,
  isQuestCompleted,
  getTimeUntilReset,
  countActiveCompletions,
  DEFAULT_QUESTS,
  type Quest,
  type CoupleData,
  type QuestCompletion,
} from "@/lib/storage";

function QuestItem({
  quest,
  completed,
  onComplete,
}: {
  quest: Quest;
  completed: boolean;
  onComplete: (quest: Quest) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  function handlePress() {
    if (completed) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    onComplete(quest);
  }

  const iconName =
    quest.category === "special"
      ? "star"
      : quest.category === "weekly"
      ? "calendar"
      : "sunny";

  const catColors: Record<string, [string, string]> = {
    daily: [Colors.light.primary, Colors.light.accent],
    weekly: [Colors.light.primaryDeep, Colors.light.primary],
    special: ["#FFB347", "#FF8C42"],
  };
  const gradColors = catColors[quest.category] ?? [Colors.light.primary, Colors.light.accent];

  return (
    <Animated.View
      style={[
        styles.questCard,
        { transform: [{ scale }] },
        completed && styles.questCardDone,
      ]}
    >
      <LinearGradient
        colors={completed ? ["#F7F7F7", "#F0F0F0"] : ["#FFFFFF", "#FFF5F7"]}
        style={StyleSheet.absoluteFill}
        borderRadius={18}
      />
      <View style={styles.questIconWrap}>
        {completed ? (
          <View style={[styles.questIconCircle, styles.questIconDone]}>
            <Ionicons name="checkmark" size={22} color="#FFFFFF" />
          </View>
        ) : (
          <View style={styles.questIconCircle}>
            <LinearGradient
              colors={gradColors}
              style={StyleSheet.absoluteFill}
              borderRadius={22}
            />
            <Ionicons name={iconName} size={22} color="#FFFFFF" />
          </View>
        )}
      </View>

      <View style={styles.questMiddle}>
        <Text style={[styles.questTitle, completed && styles.questTitleDone]}>
          {quest.title}
        </Text>
        <Text style={styles.questDesc}>{quest.description}</Text>
        <View style={styles.questMeta}>
          <View style={styles.questXpRow}>
            <Ionicons name="star" size={12} color={Colors.light.gold} />
            <Text style={styles.questXp}>{quest.xpReward} XP</Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={handlePress}
        style={[styles.completeBtn, completed && styles.completeBtnDone]}
        disabled={completed}
      >
        {!completed && (
          <LinearGradient
            colors={[Colors.light.primary, Colors.light.primaryDeep]}
            style={StyleSheet.absoluteFill}
            borderRadius={14}
          />
        )}
        <Ionicons
          name={completed ? "checkmark-circle" : "heart"}
          size={20}
          color={completed ? Colors.light.success : "#FFFFFF"}
        />
      </Pressable>
    </Animated.View>
  );
}

export default function QuestsScreen() {
  const insets = useSafeAreaInsets();
  const [coupleData, setCoupleData] = useState<CoupleData | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  async function loadData() {
    const data = await getCoupleData();
    setCoupleData(data);
  }

  async function handleComplete(quest: Quest) {
    await completeQuest(quest.id, quest.category, quest.xpReward);
    loadData();
  }

  const completions: QuestCompletion[] = coupleData?.questCompletions ?? [];
  const totalXP = coupleData?.totalXP ?? 0;
  const levelInfo = getLevelFromXP(totalXP);
  const activeCount = countActiveCompletions(completions);
  const totalCount = DEFAULT_QUESTS.length;

  const daily = DEFAULT_QUESTS.filter((q) => q.category === "daily");
  const weekly = DEFAULT_QUESTS.filter((q) => q.category === "weekly");
  const special = DEFAULT_QUESTS.filter((q) => q.category === "special");

  const sections = [
    {
      title: "Daily Quests",
      subtitle: `Resets in ${getTimeUntilReset("daily")}`,
      data: daily,
      icon: "sunny" as const,
      color: Colors.light.primary,
    },
    {
      title: "Weekly Quests",
      subtitle: `Resets in ${getTimeUntilReset("weekly")}`,
      data: weekly,
      icon: "calendar" as const,
      color: Colors.light.primaryDeep,
    },
    {
      title: "Special Quests",
      subtitle: "Permanent achievements",
      data: special,
      icon: "star" as const,
      color: Colors.light.gold,
    },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FFF0F3", "#FFF8FA"]}
        style={StyleSheet.absoluteFill}
      />
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad + 120 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={{ paddingTop: topPad + 12, marginBottom: 8 }}>
            <Text style={styles.screenSub}>level up your love</Text>
            <Text style={styles.screenTitle}>Quests</Text>

            <View style={styles.statsCard}>
              <LinearGradient
                colors={[Colors.light.primary, Colors.light.primaryDeep]}
                style={StyleSheet.absoluteFill}
                borderRadius={20}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={styles.statsInner}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumWhite}>{activeCount}</Text>
                  <Text style={styles.statLabelWhite}>Active</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumWhite}>{totalXP}</Text>
                  <Text style={styles.statLabelWhite}>Total XP</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statNumWhite}>{levelInfo.level}</Text>
                  <Text style={styles.statLabelWhite}>Level</Text>
                </View>
              </View>
              <View style={styles.levelRow}>
                <Ionicons name="heart" size={14} color="rgba(255,255,255,0.8)" />
                <Text style={styles.levelNameWhite}>{levelInfo.title}</Text>
              </View>
            </View>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View style={styles.sectionLeft}>
              <Ionicons name={section.icon} size={16} color={section.color} />
              <Text style={[styles.sectionTitle, { color: section.color }]}>
                {section.title}
              </Text>
            </View>
            <View style={styles.sectionRight}>
              <Text style={styles.sectionSubtitle}>{section.subtitle}</Text>
              <Text style={styles.sectionCount}>
                {section.data.filter((q) =>
                  isQuestCompleted(q.id, q.category, completions)
                ).length}
                /{section.data.length}
              </Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => (
          <QuestItem
            quest={item}
            completed={isQuestCompleted(item.id, item.category, completions)}
            onComplete={handleComplete}
          />
        )}
        stickySectionHeadersEnabled={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: 20 },
  screenSub: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: Colors.light.textSecondary,
    letterSpacing: 1,
    marginBottom: 2,
  },
  screenTitle: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 28,
    color: Colors.light.text,
    marginBottom: 16,
  },
  statsCard: {
    borderRadius: 20,
    overflow: "hidden",
    padding: 20,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 14,
    elevation: 6,
    marginBottom: 8,
  },
  statsInner: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 14,
  },
  statItem: { alignItems: "center" },
  statNumWhite: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 28,
    color: "#FFFFFF",
  },
  statLabelWhite: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignSelf: "stretch",
  },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  levelNameWhite: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 10,
  },
  sectionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  sectionTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
  },
  sectionSubtitle: {
    fontFamily: "Nunito_400Regular",
    fontSize: 11,
    color: Colors.light.tabIconDefault,
  },
  sectionCount: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 12,
    color: Colors.light.textSecondary,
  },
  questCard: {
    flexDirection: "row",
    borderRadius: 18,
    overflow: "hidden",
    padding: 14,
    marginBottom: 10,
    alignItems: "center",
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  questCardDone: { opacity: 0.6 },
  questIconWrap: { marginRight: 12 },
  questIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  questIconDone: { backgroundColor: Colors.light.success },
  questMiddle: { flex: 1 },
  questTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 15,
    color: Colors.light.text,
  },
  questTitleDone: {
    textDecorationLine: "line-through",
    color: Colors.light.textSecondary,
  },
  questDesc: {
    fontFamily: "Nunito_400Regular",
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  questMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  questXpRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  questXp: {
    fontFamily: "Nunito_700Bold",
    fontSize: 12,
    color: Colors.light.gold,
  },
  completeBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  completeBtnDone: { backgroundColor: "transparent" },
});
