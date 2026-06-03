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
import { useGetConnections } from "@workspace/api-client-react";

export default function MatchesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: connections, isLoading, refetch, isRefetching } = useGetConnections();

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
    headerSub: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground, marginTop: 2 },
    list: { flex: 1 },
    item: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatarWrap: {
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: colors.muted,
      marginRight: 14,
      overflow: "hidden",
      borderWidth: 2,
      borderColor: colors.accent,
    },
    avatar: { width: "100%", height: "100%" },
    avatarPlaceholder: {
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
    },
    textWrap: { flex: 1 },
    name: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.foreground, marginBottom: 3 },
    meta: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    msgBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40 },
    emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 20, color: colors.foreground, marginTop: 16, marginBottom: 8 },
    emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground, textAlign: "center", lineHeight: 20 },
    loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
    badge: {
      backgroundColor: colors.primary,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 10,
      marginLeft: 6,
    },
    badgeText: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#fff" },
    countRow: { flexDirection: "row", alignItems: "center" },
  });

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.countRow}>
          <Text style={styles.headerTitle}>Connections</Text>
          {connections && connections.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{connections.length}</Text>
            </View>
          )}
        </View>
        <Text style={styles.headerSub}>Mutual likes — start a conversation</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : !connections || connections.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="heart-dislike-outline" size={56} color={colors.muted} />
          <Text style={styles.emptyTitle}>No connections yet</Text>
          <Text style={styles.emptyText}>
            When two people like each other, they become a connection. Discover profiles to get started.
          </Text>
        </View>
      ) : (
        <FlatList
          style={styles.list}
          data={connections}
          keyExtractor={(item) => String(item.id)}
          onRefresh={refetch}
          refreshing={isRefetching}
          scrollEnabled={!!connections.length}
          renderItem={({ item }) => (
            <Pressable
              style={styles.item}
              onPress={() => router.push(`/chat/${item.id}`)}
            >
              <View style={styles.avatarWrap}>
                {item.profile.photos?.[0] ? (
                  <Image
                    source={{ uri: item.profile.photos[0] }}
                    style={styles.avatar}
                    contentFit="cover"
                  />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={28} color={colors.mutedForeground} />
                  </View>
                )}
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.name}>{item.profile.displayName}, {item.profile.age}</Text>
                <Text style={styles.meta}>Connected {formatDate(item.connectedAt)}</Text>
              </View>
              <Pressable
                style={styles.msgBtn}
                onPress={() => router.push(`/chat/${item.id}`)}
              >
                <Ionicons name="chatbubble" size={18} color={colors.primary} />
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
