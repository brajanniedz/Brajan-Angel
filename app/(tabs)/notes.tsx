import React, { useState, useCallback, useRef } from "react";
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
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect } from "expo-router";
import Colors from "@/constants/colors";
import { getNotes, saveNote, deleteNote, heartNote, type LoveNote } from "@/lib/storage";

function NoteCard({ note, onHeart, onDelete }: {
  note: LoveNote;
  onHeart: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  function handleHeart() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.2, duration: 120, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 120, useNativeDriver: true }),
    ]).start();
    onHeart(note.id);
  }

  const date = new Date(note.createdAt);
  const dateStr = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const isAngel = note.author === "angel";

  return (
    <View style={[styles.noteCard, isAngel ? styles.noteCardAngel : styles.noteCardBrajan]}>
      <LinearGradient
        colors={isAngel ? ["#FFF5F7", "#FFFFFF"] : ["#FFF0F8", "#FAFAFA"]}
        style={StyleSheet.absoluteFill}
        borderRadius={20}
      />
      <View style={styles.noteHeader}>
        <View style={[styles.authorBadge, isAngel ? styles.authorAngel : styles.authorBrajan]}>
          <Ionicons name="heart" size={10} color="#FFFFFF" />
          <Text style={styles.authorText}>
            {isAngel ? "Angel" : "Brajan"}
          </Text>
        </View>
        <Text style={styles.noteDate}>{dateStr}</Text>
      </View>
      <Text style={styles.noteContent}>{note.content}</Text>
      <View style={styles.noteFooter}>
        <Pressable onPress={handleHeart} style={styles.heartAction}>
          <Animated.View style={{ transform: [{ scale }] }}>
            <Ionicons
              name={note.hearts > 0 ? "heart" : "heart-outline"}
              size={20}
              color={note.hearts > 0 ? Colors.light.primary : Colors.light.tabIconDefault}
            />
          </Animated.View>
          {note.hearts > 0 && (
            <Text style={styles.heartCount}>{note.hearts}</Text>
          )}
        </Pressable>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            Alert.alert("Delete Note", "Are you sure?", [
              { text: "Cancel", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: () => onDelete(note.id),
              },
            ]);
          }}
        >
          <Ionicons name="trash-outline" size={18} color={Colors.light.tabIconDefault} />
        </Pressable>
      </View>
    </View>
  );
}

export default function NotesScreen() {
  const insets = useSafeAreaInsets();
  const [notes, setNotes] = useState<LoveNote[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState<"brajan" | "angel">("brajan");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : 0;

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [])
  );

  async function loadNotes() {
    const data = await getNotes();
    setNotes(data);
  }

  async function handleSave() {
    if (!content.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const note: LoveNote = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      content: content.trim(),
      author,
      createdAt: new Date().toISOString(),
      hearts: 0,
    };
    await saveNote(note);
    setContent("");
    setModalVisible(false);
    loadNotes();
  }

  async function handleHeart(id: string) {
    await heartNote(id);
    loadNotes();
  }

  async function handleDelete(id: string) {
    await deleteNote(id);
    loadNotes();
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FFF0F3", "#FFF8FA"]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.topBar, { paddingTop: topPad + 12 }]}>
        <View>
          <Text style={styles.screenSub}>your love letters</Text>
          <Text style={styles.screenTitle}>Love Notes</Text>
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
        data={notes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: bottomPad + 120 },
        ]}
        renderItem={({ item }) => (
          <NoteCard note={item} onHeart={handleHeart} onDelete={handleDelete} />
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="heart-outline" size={56} color={Colors.light.primaryLight} />
            <Text style={styles.emptyTitle}>No notes yet</Text>
            <Text style={styles.emptyText}>
              Write your first love note and let your partner know how you feel.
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
          <View style={styles.modalSheet}>
            <LinearGradient
              colors={["#FFFFFF", "#FFF8FA"]}
              style={StyleSheet.absoluteFill}
              borderRadius={28}
            />
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Love Note</Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.light.textSecondary} />
              </Pressable>
            </View>

            <Text style={styles.authorLabel}>Writing as:</Text>
            <View style={styles.authorRow}>
              <Pressable
                style={[
                  styles.authorChip,
                  author === "brajan" && styles.authorChipActive,
                ]}
                onPress={() => setAuthor("brajan")}
              >
                {author === "brajan" && (
                  <LinearGradient
                    colors={[Colors.light.primary, Colors.light.primaryDeep]}
                    style={StyleSheet.absoluteFill}
                    borderRadius={20}
                  />
                )}
                <Ionicons
                  name="heart"
                  size={14}
                  color={author === "brajan" ? "#FFFFFF" : Colors.light.primary}
                />
                <Text
                  style={[
                    styles.authorChipText,
                    author === "brajan" && styles.authorChipTextActive,
                  ]}
                >
                  Brajan
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.authorChip,
                  author === "angel" && styles.authorChipActive,
                ]}
                onPress={() => setAuthor("angel")}
              >
                {author === "angel" && (
                  <LinearGradient
                    colors={[Colors.light.primary, Colors.light.primaryDeep]}
                    style={StyleSheet.absoluteFill}
                    borderRadius={20}
                  />
                )}
                <Ionicons
                  name="heart"
                  size={14}
                  color={author === "angel" ? "#FFFFFF" : Colors.light.primary}
                />
                <Text
                  style={[
                    styles.authorChipText,
                    author === "angel" && styles.authorChipTextActive,
                  ]}
                >
                  Angel
                </Text>
              </Pressable>
            </View>

            <TextInput
              style={styles.noteInput}
              placeholder="Write something sweet..."
              placeholderTextColor={Colors.light.tabIconDefault}
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
              maxLength={500}
            />
            <Text style={styles.charCount}>{content.length}/500</Text>

            <Pressable
              style={[styles.saveBtn, !content.trim() && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={!content.trim()}
            >
              <LinearGradient
                colors={[Colors.light.primary, Colors.light.primaryDeep]}
                style={StyleSheet.absoluteFill}
                borderRadius={16}
              />
              <Ionicons name="heart" size={20} color="#FFFFFF" />
              <Text style={styles.saveBtnText}>Send Note</Text>
            </Pressable>
          </View>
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
  noteCard: {
    borderRadius: 20,
    overflow: "hidden",
    padding: 18,
    shadowColor: Colors.light.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  noteCardAngel: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
  },
  noteCardBrajan: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primaryDeep,
  },
  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  authorBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  authorAngel: { backgroundColor: Colors.light.primary },
  authorBrajan: { backgroundColor: Colors.light.primaryDeep },
  authorText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 11,
    color: "#FFFFFF",
  },
  noteDate: {
    fontFamily: "Nunito_400Regular",
    fontSize: 12,
    color: Colors.light.tabIconDefault,
  },
  noteContent: {
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    color: Colors.light.text,
    lineHeight: 22,
    marginBottom: 12,
  },
  noteFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  heartAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  heartCount: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: Colors.light.primary,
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
  authorLabel: {
    fontFamily: "Nunito_600SemiBold",
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  authorRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  authorChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.light.primaryLight,
    overflow: "hidden",
  },
  authorChipActive: {
    borderColor: "transparent",
  },
  authorChipText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 14,
    color: Colors.light.primary,
  },
  authorChipTextActive: {
    color: "#FFFFFF",
  },
  noteInput: {
    minHeight: 120,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    borderRadius: 16,
    padding: 14,
    fontFamily: "Nunito_400Regular",
    fontSize: 15,
    color: Colors.light.text,
    backgroundColor: Colors.light.primarySoft,
    marginBottom: 8,
  },
  charCount: {
    fontFamily: "Nunito_400Regular",
    fontSize: 11,
    color: Colors.light.tabIconDefault,
    textAlign: "right",
    marginBottom: 16,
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
  saveBtnDisabled: {
    opacity: 0.5,
  },
  saveBtnText: {
    fontFamily: "Nunito_700Bold",
    fontSize: 16,
    color: "#FFFFFF",
  },
});
