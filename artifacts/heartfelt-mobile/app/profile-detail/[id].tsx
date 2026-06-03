import { useAuth } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useGetProfile, useSendLike } from "@workspace/api-client-react";

export default function ProfileDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { userId } = useAuth();

  const profileId = parseInt(id ?? "0");
  const { data: profile, isLoading } = useGetProfile(profileId);
  const { mutateAsync: sendLike, isPending: liking } = useSendLike();

  const handleLike = async (action: "like" | "pass") => {
    if (!profile) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await sendLike({ data: { targetProfileId: profile.id, action } });
      router.back();
    } catch (e) {
      console.error(e);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
    backBtn: {
      position: "absolute",
      top: insets.top + (Platform.OS === "web" ? 67 : 0) + 12,
      left: 16,
      zIndex: 10,
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(0,0,0,0.35)",
      alignItems: "center",
      justifyContent: "center",
    },
    heroImage: { width: "100%", height: 420 },
    nameBadge: {
      padding: 20,
      backgroundColor: colors.card,
    },
    nameRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 4 },
    name: { fontFamily: "Inter_700Bold", fontSize: 28, color: colors.foreground },
    age: { fontFamily: "Inter_400Regular", fontSize: 22, color: colors.mutedForeground, marginBottom: 2 },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    location: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.mutedForeground },
    section: { paddingHorizontal: 20, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 13,
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 10,
    },
    bio: { fontFamily: "Inter_400Regular", fontSize: 15, color: colors.foreground, lineHeight: 22 },
    chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 20,
      backgroundColor: colors.accent,
    },
    chipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.accentForeground },
    personalityQ: {
      fontFamily: "Inter_500Medium",
      fontSize: 14,
      color: colors.mutedForeground,
      marginBottom: 4,
    },
    personalityA: {
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.foreground,
      lineHeight: 21,
      marginBottom: 14,
    },
    timeline: { fontFamily: "Inter_500Medium", fontSize: 15, color: colors.foreground },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 16,
      paddingTop: 12,
      flexDirection: "row",
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      backgroundColor: colors.background,
    },
    passBtn: {
      flex: 1,
      height: 52,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 6,
    },
    passBtnText: { fontFamily: "Inter_500Medium", fontSize: 15, color: colors.foreground },
    likeBtn: {
      flex: 1,
      height: 52,
      borderRadius: 14,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "row",
      gap: 6,
    },
    likeBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: colors.primaryForeground },
  });

  if (isLoading || !profile) {
    return (
      <View style={[styles.container, styles.loadingWrap]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={20} color="#fff" />
      </Pressable>

      <ScrollView showsVerticalScrollIndicator={false}>
        {profile.photos?.[0] ? (
          <Image source={{ uri: profile.photos[0] }} style={styles.heroImage} contentFit="cover" />
        ) : (
          <View style={[styles.heroImage, { backgroundColor: colors.muted, alignItems: "center", justifyContent: "center" }]}>
            <Ionicons name="person" size={80} color={colors.mutedForeground} />
          </View>
        )}

        <View style={styles.nameBadge}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{profile.displayName}</Text>
            <Text style={styles.age}>{profile.age}</Text>
          </View>
          {profile.location && (
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color={colors.mutedForeground} />
              <Text style={styles.location}>{profile.location}</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bio}>{profile.bio}</Text>
        </View>

        {profile.values?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Values</Text>
            <View style={styles.chipRow}>
              {profile.values.map((v) => (
                <View key={v} style={styles.chip}>
                  <Text style={styles.chipText}>{v}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {profile.lifeGoals?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Life Goals</Text>
            <View style={styles.chipRow}>
              {profile.lifeGoals.map((g) => (
                <View key={g} style={styles.chip}>
                  <Text style={styles.chipText}>{g}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {profile.relationshipTimeline && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ready in</Text>
            <Text style={styles.timeline}>{profile.relationshipTimeline}</Text>
          </View>
        )}

        {profile.personalityAnswers && profile.personalityAnswers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>In their own words</Text>
            {profile.personalityAnswers.map((pa: any) => (
              <View key={pa.question}>
                <Text style={styles.personalityQ}>{pa.question}</Text>
                <Text style={styles.personalityA}>{pa.answer}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 80 }} />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable style={styles.passBtn} onPress={() => handleLike("pass")} disabled={liking}>
          <Ionicons name="close" size={18} color={colors.foreground} />
          <Text style={styles.passBtnText}>Pass</Text>
        </Pressable>
        <Pressable style={styles.likeBtn} onPress={() => handleLike("like")} disabled={liking}>
          {liking ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <>
              <Ionicons name="heart" size={18} color={colors.primaryForeground} />
              <Text style={styles.likeBtnText}>Like</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}
