import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useGetInbox } from "@workspace/api-client-react";

export default function MessagesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: inbox, isLoading, refetch, isRefetching } = useGetInbox();

  const formatTime = (dateStr?: string | null) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMin = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (diffMin < 1) return "now";
    if (diffMin < 60) return `${diffMin}m`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `${diffH}h`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `${diffD}d`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8,
      paddingHorizontal: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { fontFamily: "Inter_700Bold", fontSize: 22, color: colors.foreground },
    loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
    item: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatarWrap: {
      width: 52,
      height: 52,
      borderRadius: 26,
      marginRight: 12,
      overflow: "hidden",
      backgroundColor: colors.muted,
    },
    avatarBorder: { borderWidth: 2, borderColor: colors.primary },
    avatar: { width: "100%", height: "100%" },
    avatarPlaceholder: {
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
    },
    content: { flex: 1 },
    topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
    name: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.foreground },
    nameUnread: { fontFamily: "Inter_700Bold" },
    time: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground },
    preview: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground, numberOfLines: 1 },
    previewUnread: { color: colors.foreground, fontFamily: "Inter_500Medium" },
    unreadBadge: {
      backgroundColor: colors.primary,
      borderRadius: 10,
      minWidth: 18,
      height: 18,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 4,
      marginLeft: 8,
    },
    unreadText: { fontFamily: "Inter_700Bold", fontSize: 11, color: "#fff" },
    emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40 },
    emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 20, color: colors.foreground, marginTop: 16, marginBottom: 8 },
    emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground, textAlign: "center", lineHeight: 20 },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : !inbox || inbox.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="chatbubbles-outline" size={56} color={colors.muted} />
          <Text style={styles.emptyTitle}>No messages yet</Text>
          <Text style={styles.emptyText}>
            When you connect with someone, you can send them a message. Go discover some profiles!
          </Text>
        </View>
      ) : (
        <FlatList
          data={inbox}
          keyExtractor={(item) => String(item.connection.id)}
          onRefresh={refetch}
          refreshing={isRefetching}
          scrollEnabled={!!inbox.length}
          renderItem={({ item }) => {
            const hasUnread = (item.unreadCount ?? 0) > 0;
            return (
              <Pressable
                style={styles.item}
                onPress={() => router.push(`/chat/${item.connection.id}`)}
              >
                <View style={[styles.avatarWrap, hasUnread && styles.avatarBorder]}>
                  {item.otherProfile.photos?.[0] ? (
                    <Image
                      source={{ uri: item.otherProfile.photos[0] }}
                      style={styles.avatar}
                      contentFit="cover"
                    />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <Ionicons name="person" size={24} color={colors.mutedForeground} />
                    </View>
                  )}
                </View>
                <View style={styles.content}>
                  <View style={styles.topRow}>
                    <Text style={[styles.name, hasUnread && styles.nameUnread]}>
                      {item.otherProfile.displayName}
                    </Text>
                    <Text style={styles.time}>{formatTime(item.lastMessageAt)}</Text>
                  </View>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text
                      style={[styles.preview, hasUnread && styles.previewUnread]}
                      numberOfLines={1}
                    >
                      {item.lastMessage ?? "Say hello!"}
                    </Text>
                    {hasUnread && (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadText}>{item.unreadCount}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}
