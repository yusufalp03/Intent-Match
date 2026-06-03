import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useGetMatches, useSendLike } from "@workspace/api-client-react";
import { Ionicons } from "@expo/vector-icons";

const { width: W, height: H } = Dimensions.get("window");
const SWIPE_THRESHOLD = W * 0.3;

function MatchModal({
  name,
  onClose,
}: {
  name: string;
  onClose: () => void;
}) {
  const colors = useColors();
  const styles = StyleSheet.create({
    overlay: {
      position: "absolute",
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.7)",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 32,
      alignItems: "center",
      marginHorizontal: 32,
    },
    heartWrap: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    title: { fontFamily: "Inter_700Bold", fontSize: 26, color: colors.foreground, marginBottom: 8, textAlign: "center" },
    sub: { fontFamily: "Inter_400Regular", fontSize: 15, color: colors.mutedForeground, textAlign: "center", marginBottom: 24 },
    btn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 14,
      paddingHorizontal: 32,
    },
    btnText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.primaryForeground },
  });
  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <View style={styles.heartWrap}>
          <Ionicons name="heart" size={36} color={colors.primary} />
        </View>
        <Text style={styles.title}>It's a match!</Text>
        <Text style={styles.sub}>You and {name} both liked each other.{"\n"}Start a conversation.</Text>
        <Pressable style={styles.btn} onPress={onClose}>
          <Text style={styles.btnText}>Keep Discovering</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function DiscoverScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: matches, isLoading, refetch } = useGetMatches();
  const { mutateAsync: sendLike } = useSendLike();

  const [index, setIndex] = useState(0);
  const [matchName, setMatchName] = useState<string | null>(null);

  const pan = useRef(new Animated.ValueXY()).current;
  const rotate = pan.x.interpolate({
    inputRange: [-W / 2, 0, W / 2],
    outputRange: ["-12deg", "0deg", "12deg"],
    extrapolate: "clamp",
  });
  const likeOpacity = pan.x.interpolate({
    inputRange: [0, W * 0.2],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });
  const passOpacity = pan.x.interpolate({
    inputRange: [-W * 0.2, 0],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  const handleAction = async (action: "like" | "pass") => {
    const card = matches?.[index];
    if (!card) return;
    Haptics.impactAsync(action === "like" ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await sendLike({ data: { targetProfileId: card.profile.id, action } });
      if (result?.isMatch && action === "like") {
        setMatchName(card.profile.displayName);
      }
    } catch { /* continue */ }
    Animated.timing(pan, {
      toValue: { x: action === "like" ? W * 1.5 : -W * 1.5, y: 0 },
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      pan.setValue({ x: 0, y: 0 });
      setIndex((i) => i + 1);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          handleAction("like");
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          handleAction("pass");
        } else {
          Animated.spring(pan, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8,
      paddingHorizontal: 20,
      paddingBottom: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    logoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    logoText: { fontFamily: "Inter_700Bold", fontSize: 22, color: colors.primary },
    filterBtn: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: colors.muted,
      alignItems: "center", justifyContent: "center",
    },
    cardWrap: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 16,
    },
    card: {
      width: W - 32,
      borderRadius: 24,
      overflow: "hidden",
      backgroundColor: colors.card,
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
    },
    photo: { width: "100%", height: H * 0.48 },
    photoPlaceholder: {
      width: "100%",
      height: H * 0.48,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    likeBadge: {
      position: "absolute",
      top: 24,
      right: 24,
      backgroundColor: colors.primary,
      borderRadius: 8,
      paddingVertical: 4,
      paddingHorizontal: 12,
    },
    likeBadgeText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
    passBadge: {
      position: "absolute",
      top: 24,
      left: 24,
      backgroundColor: colors.destructive,
      borderRadius: 8,
      paddingVertical: 4,
      paddingHorizontal: 12,
    },
    passBadgeText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
    info: { padding: 16 },
    nameRow: { flexDirection: "row", alignItems: "flex-end", gap: 6, marginBottom: 4 },
    name: { fontFamily: "Inter_700Bold", fontSize: 22, color: colors.foreground },
    age: { fontFamily: "Inter_400Regular", fontSize: 18, color: colors.mutedForeground, marginBottom: 2 },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 10 },
    location: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    scoreRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 },
    scoreBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.accent,
      borderRadius: 12,
      paddingVertical: 4,
      paddingHorizontal: 10,
    },
    scoreText: { fontFamily: "Inter_600SemiBold", fontSize: 13, color: colors.primary },
    bio: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: colors.mutedForeground,
      lineHeight: 20,
      marginBottom: 10,
      numberOfLines: 2,
    },
    tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
    tag: {
      paddingVertical: 4,
      paddingHorizontal: 10,
      borderRadius: 12,
      backgroundColor: colors.muted,
    },
    tagText: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.foreground },
    actions: {
      flexDirection: "row",
      justifyContent: "center",
      gap: 24,
      paddingVertical: 16,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 60 + 16,
    },
    passBtn: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.card,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      elevation: 2,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.08,
      shadowRadius: 4,
    },
    infoBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
    },
    likeBtn: {
      width: 68,
      height: 68,
      borderRadius: 34,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      elevation: 4,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.35,
      shadowRadius: 8,
    },
    emptyWrap: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
    emptyTitle: { fontFamily: "Inter_600SemiBold", fontSize: 20, color: colors.foreground, marginTop: 16, marginBottom: 8 },
    emptyText: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground, textAlign: "center", lineHeight: 20 },
    refreshBtn: {
      marginTop: 20,
      paddingVertical: 12,
      paddingHorizontal: 24,
      borderRadius: 12,
      backgroundColor: colors.primary,
    },
    refreshBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14, color: colors.primaryForeground },
  });

  const card = matches?.[index];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Ionicons name="heart" size={22} color={colors.primary} />
          <Text style={styles.logoText}>heartfelt</Text>
        </View>
        <Pressable style={styles.filterBtn}>
          <Ionicons name="options-outline" size={18} color={colors.foreground} />
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : !card ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="heart-outline" size={56} color={colors.muted} />
          <Text style={styles.emptyTitle}>You've seen everyone</Text>
          <Text style={styles.emptyText}>
            Come back soon — new people join every day. We carefully curate your discover feed.
          </Text>
          <Pressable style={styles.refreshBtn} onPress={() => { setIndex(0); refetch(); }}>
            <Text style={styles.refreshBtnText}>Start Over</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.cardWrap}>
          {matches && matches[index + 1] && (
            <View style={[styles.card, { position: "absolute", transform: [{ scale: 0.95 }], top: 12, zIndex: 0, opacity: 0.7 }]}>
              {matches[index + 1].profile.photos?.[0] ? (
                <Image source={{ uri: matches[index + 1].profile.photos[0] }} style={styles.photo} contentFit="cover" />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="person" size={60} color={colors.mutedForeground} />
                </View>
              )}
            </View>
          )}

          <Animated.View
            style={[
              styles.card,
              { zIndex: 1, transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }] },
            ]}
            {...panResponder.panHandlers}
          >
            <Animated.View style={[styles.likeBadge, { opacity: likeOpacity }]}>
              <Text style={styles.likeBadgeText}>LIKE</Text>
            </Animated.View>
            <Animated.View style={[styles.passBadge, { opacity: passOpacity }]}>
              <Text style={styles.passBadgeText}>PASS</Text>
            </Animated.View>

            {card.profile.photos?.[0] ? (
              <Image source={{ uri: card.profile.photos[0] }} style={styles.photo} contentFit="cover" />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="person" size={80} color={colors.mutedForeground} />
              </View>
            )}

            <Pressable style={styles.info} onPress={() => router.push(`/profile-detail/${card.profile.id}`)}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{card.profile.displayName}</Text>
                <Text style={styles.age}>{card.profile.age}</Text>
              </View>
              {card.profile.location && (
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={13} color={colors.mutedForeground} />
                  <Text style={styles.location}>{card.profile.location}</Text>
                </View>
              )}
              <View style={styles.scoreRow}>
                <View style={styles.scoreBadge}>
                  <Ionicons name="sparkles" size={13} color={colors.primary} />
                  <Text style={styles.scoreText}>{card.compatibilityScore}% match</Text>
                </View>
              </View>
              <Text style={styles.bio} numberOfLines={2}>{card.profile.bio}</Text>
              <View style={styles.tagsRow}>
                {card.sharedValues.slice(0, 3).map((v) => (
                  <View key={v} style={styles.tag}>
                    <Text style={styles.tagText}>{v}</Text>
                  </View>
                ))}
              </View>
            </Pressable>
          </Animated.View>
        </View>
      )}

      {card && (
        <View style={styles.actions}>
          <Pressable style={styles.passBtn} onPress={() => handleAction("pass")}>
            <Ionicons name="close" size={26} color={colors.destructive} />
          </Pressable>
          <Pressable style={styles.infoBtn} onPress={() => router.push(`/profile-detail/${card.profile.id}`)}>
            <Ionicons name="information-circle-outline" size={20} color={colors.mutedForeground} />
          </Pressable>
          <Pressable style={styles.likeBtn} onPress={() => handleAction("like")}>
            <Ionicons name="heart" size={28} color="#fff" />
          </Pressable>
        </View>
      )}

      {matchName && (
        <MatchModal name={matchName} onClose={() => setMatchName(null)} />
      )}
    </View>
  );
}
