import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  useGetConnections,
  useGetMessages,
  useSendMessage,
} from "@workspace/api-client-react";

export default function ChatScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { connectionId } = useLocalSearchParams<{ connectionId: string }>();
  const { userId } = useAuth();
  const inputRef = useRef<TextInput>(null);

  const connId = parseInt(connectionId ?? "0");

  const { data: connections } = useGetConnections();
  const connection = connections?.find((c) => c.id === connId);

  const {
    data: messages,
    isLoading,
    refetch,
    isRefetching,
  } = useGetMessages(connId);

  const { mutateAsync: send, isPending: sending } = useSendMessage();
  const [text, setText] = useState("");

  const handleSend = async () => {
    const msg = text.trim();
    if (!msg || sending) return;
    setText("");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await send({ connectionId: connId, data: { content: msg } });
      refetch();
      inputRef.current?.focus();
    } catch (e) {
      console.error(e);
    }
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 4,
      paddingHorizontal: 12,
      paddingBottom: 10,
      flexDirection: "row",
      alignItems: "center",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      backgroundColor: colors.background,
      gap: 10,
    },
    backBtn: { padding: 6 },
    avatarWrap: {
      width: 38,
      height: 38,
      borderRadius: 19,
      overflow: "hidden",
      backgroundColor: colors.muted,
    },
    avatar: { width: "100%", height: "100%" },
    avatarPlaceholder: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center" },
    headerName: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.foreground, flex: 1 },
    infoBtn: { padding: 6 },
    messagesContainer: { flex: 1 },
    messagesList: { flex: 1 },
    loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
    emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
    emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground, textAlign: "center" },
    msgWrap: { paddingHorizontal: 14, paddingVertical: 4 },
    msgBubble: {
      maxWidth: "78%",
      borderRadius: 18,
      paddingVertical: 10,
      paddingHorizontal: 14,
    },
    myBubble: {
      backgroundColor: colors.primary,
      borderBottomRightRadius: 4,
      alignSelf: "flex-end",
    },
    theirBubble: {
      backgroundColor: colors.muted,
      borderBottomLeftRadius: 4,
      alignSelf: "flex-start",
    },
    myText: { fontFamily: "Inter_400Regular", fontSize: 15, color: colors.primaryForeground },
    theirText: { fontFamily: "Inter_400Regular", fontSize: 15, color: colors.foreground },
    msgTime: {
      fontFamily: "Inter_400Regular",
      fontSize: 11,
      color: colors.mutedForeground,
      marginTop: 2,
      paddingHorizontal: 14,
    },
    myTime: { textAlign: "right" },
    inputBar: {
      flexDirection: "row",
      alignItems: "flex-end",
      paddingHorizontal: 12,
      paddingTop: 10,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 8,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
      gap: 8,
    },
    input: {
      flex: 1,
      minHeight: 42,
      maxHeight: 120,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 21,
      paddingHorizontal: 16,
      paddingVertical: 10,
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.foreground,
      backgroundColor: colors.card,
    },
    sendBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    sendBtnDisabled: { opacity: 0.4 },
  });

  const profile = connection?.profile;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </Pressable>
        <View style={styles.avatarWrap}>
          {profile?.photos?.[0] ? (
            <Image source={{ uri: profile.photos[0] }} style={styles.avatar} contentFit="cover" />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Ionicons name="person" size={20} color={colors.mutedForeground} />
            </View>
          )}
        </View>
        <Text style={styles.headerName}>{profile?.displayName ?? "Chat"}</Text>
        <Pressable style={styles.infoBtn} onPress={() => profile && router.push(`/profile-detail/${profile.id}`)}>
          <Ionicons name="information-circle-outline" size={22} color={colors.mutedForeground} />
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          style={styles.messagesList}
          data={messages ?? []}
          keyExtractor={(m) => String(m.id)}
          inverted
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          onRefresh={refetch}
          refreshing={isRefetching}
          scrollEnabled={!!(messages && messages.length > 0)}
          ListEmptyComponent={
            <View style={[styles.emptyWrap, { transform: [{ scaleY: -1 }] }]}>
              <Ionicons name="chatbubble-outline" size={40} color={colors.muted} />
              <Text style={styles.emptyText}>
                Say hello to {profile?.displayName ?? "your connection"}!
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isMe = item.senderClerkUserId === userId;
            return (
              <View style={[styles.msgWrap, { alignItems: isMe ? "flex-end" : "flex-start" }]}>
                <View style={[styles.msgBubble, isMe ? styles.myBubble : styles.theirBubble]}>
                  <Text style={isMe ? styles.myText : styles.theirText}>{item.content}</Text>
                </View>
                <Text style={[styles.msgTime, isMe && styles.myTime]}>
                  {formatTime(item.createdAt)}
                </Text>
              </View>
            );
          }}
        />
      )}

      <View style={styles.inputBar}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="Message..."
          placeholderTextColor={colors.mutedForeground}
          multiline
          returnKeyType="default"
        />
        <Pressable
          style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!text.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator color={colors.primaryForeground} size="small" />
          ) : (
            <Ionicons name="arrow-up" size={20} color={colors.primaryForeground} />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
