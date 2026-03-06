import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  Platform,
  Modal,
  KeyboardAvoidingView,
  Alert,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import {
  getMemories,
  saveMemory,
  deleteMemory,
  type Memory,
} from "@/lib/storage";

const EMOJI_OPTIONS = ["💑", "🌹", "🎉", "✈️", "🍕", "🎬", "🎢", "🌙", "⭐", "🎂", "🌸", "🏖️", "🎁", "🥂", "🌅", "🎶"];

function MemoryCard({ memory, onDelete }: {
  memory: Memory;
  onDelete: (id: string) => void;
}) {
  const date = new Date(memory.date);
  const dateStr = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <View style={styles.memCard}>
      <LinearGradient
        colors={["#FFFFFF", "#FFF5F7"]}
        style={StyleSheet.absoluteFill}
        borderRadius={20}
      />
      <View style={styles.memRow}>
        <View style={styles.emojiCircle}>
          <Text style={styles.emojiText}>{memory.emoji}</Text>
        </View>
        <View style={styles.memInfo}>
          <Text style={styles.memTitle}>{memory.title}</Text>
          <Text style={styles.memDate}>{dateStr}</Text>
        </View>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            Alert.alert("Delete Memory", "Are you sure you want to remove this memory?", [
              { text: "Keep It", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: () => onDelete(memory.id),
              },
            ]);
          }}
        >
          <Ionicons name="trash-outline" size={18} color={Colors.light.tabIconDefault} />
        </Pressable>
      </View>
      {!!memory.description && (
        <Text style={styles.memDesc}>{memory.description}</Text>
      )}
    </View>
  );
}

export default function MemoriesScreen() {
  const insets = useSafeAreaInsets();
  const [memories, setMemories] = useState<Memory[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedEmoji, setSelectedEmoji] = useState("💑");
  const [memoryDate, setMemoryDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  useFocusEffect(
    useCallback(() => {
      loadMemories();
    }, [])
  );

  async function loadMemories() {
    const data = await getMemories();
    setMemories(data);
  }

  async function handleSave() {
    if (!title.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const memory: Memory = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      title: title.trim(),
      description: description.trim(),
      date: memoryDate,
      createdAt: new Date().toISOString(),
      emoji: selectedEmoji,
    };
    await saveMemory(memory);
    setTitle("");
    setDescription("");
    setSelectedEmoji("💑");
    setMemoryDate(new Date().toISOString().split("T")[0]);
    setModalVisible(false);
    loadMemories();
  }

  async function handleDelete(id: string) {
    await deleteMemory(id);
    loadMemories();
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FFF0F3", "#FFF8FA"]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.topBar, { paddingTop: topPad + 12 }]}>
        <View>
          <Text style={styles.screenSub}>your story together</Text>
          <Text style={styles.screenTitle}>Memories</Text>
        </View>
        <Pressable
          style={styles.addBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            setModalVisible(true);
          }}
        >
          <LinearGradient
            colors={[Colors.light.primary, Colors.light.primaryDeep]}
            style={StyleSheet.absoluteFill}
            borderRadius={24}
          />
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </Pressable>
      </View>

      <FlatList
        data={memories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad + 120 },
        ]}
        renderItem={({ item }) => (
          <MemoryCard memory={item} onDelete={handleDelete} />
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="images-outline" size={56} color={Colors.light.primaryLight} />
            <Text style={styles.emptyTitle}>No memories yet</Text>
            <Text style={styles.emptyText}>
              Start capturing the special moments you share together.
            </Text>
          </View>
        }
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalScrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.modalSheet}>
              <LinearGradient
                colors={["#FFFFFF", "#FFF8FA"]}
                style={StyleSheet.absoluteFill}
                borderRadius={28}
              />
              <View style={styles.modalHandle} />
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Memory</Text>
                <Pressable onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
                </Pressable>
              </View>

              <Text style={styles.fieldLabel}>Pick an emoji</Text>
              <View style={styles.emojiGrid}>
                {EMOJI_OPTIONS.map((em) => (
                  <Pressable
                    key={em}
                    style={[
                      styles.emojiBtn,
                      selectedEmoji === em && styles.emojiBtnActive,
                    ]}
                    onPress={() => setSelectedEmoji(em)}
                  >
                    <Text style={styles.emojiBtnText}>{em}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Memory title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. First trip together..."
                placeholderTextColor={Colors.light.tabIconDefault}
                value={title}
                onChangeText={setTitle}
                maxLength={60}
              />

              <Text style={styles.fieldLabel}>Date</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.light.tabIconDefault}
                value={memoryDate}
                onChangeText={setMemoryDate}
              />

              <Text style={styles.fieldLabel}>Description (optional)</Text>
              <TextInput
                style={[styles.input, styles.inputMulti]}
                placeholder="Tell the story..."
                placeholderTextColor={Colors.light.tabIconDefault}
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
                maxLength={300}
              />

              <Pressable
                style={[styles.saveBtn, !title.trim() && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={!title.trim()}
              >
                <LinearGradient
                  colors={[Colors.light.primary, Colors.light.primaryDeep]}
                  style={StyleSheet.absoluteFill}
                  borderRadius={16}
                />
                <Ionicons name="images" size={20} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save Memory</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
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
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 6,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 12,
  },
  memCard: {
    borderRadius: 20,
    overflow: "hidden",
    padding: 16,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  memRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  emojiCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.light.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emojiText: { fontSize: 26 },
  memInfo: { flex: 1 },
  memTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: Colors.light.text,
  },
  memDate: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  memDesc: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: Colors.light.textSecondary,
    lineHeight: 21,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  empty: {
    alignItems: "center",
    paddingTop: 80,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: "Nunito_700Bold",
    fontSize: 20,
    color: Colors.light.text,
  },
  emptyText: {
    fontFamily: "Nunito_400Regular",
    fontSize: 14,
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 21,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(45, 27, 34, 0.4)",
  },
  modalScroll: { flex: 1 },
  modalScrollContent: { justifyContent: "flex-end", flexGrow: 1 },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    padding: 24,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.light.border,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: "Nunito_800ExtraBold",
    fontSize: 22,
    color: Colors.light.text,
  },
  fieldLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  emojiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.light.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  emojiBtnActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primarySoft,
  },
  emojiBtnText: { fontSize: 22 },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    borderRadius: 14,
    padding: 13,
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    color: Colors.light.text,
    backgroundColor: Colors.light.primarySoft,
    marginBottom: 16,
  },
  inputMulti: {
    height: 100,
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
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "#FFFFFF",
  },
});
