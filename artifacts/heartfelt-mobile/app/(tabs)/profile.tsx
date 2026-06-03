import { useAuth, useUser } from "@clerk/clerk-expo";
import { Image } from "expo-image";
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
import { Ionicons } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { useGetMyProfile, useGetMyStats } from "@workspace/api-client-react";

function StatCard({ label, value }: { label: string; value: number }) {
  const colors = useColors();
  const styles = StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 14,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    value: { fontFamily: "Inter_700Bold", fontSize: 22, color: colors.primary, marginBottom: 2 },
    label: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.mutedForeground, textAlign: "center" },
  });
  return (
    <View style={styles.card}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signOut } = useAuth();
  const { user } = useUser();
  const { data: profile, isLoading } = useGetMyProfile();
  const { data: stats } = useGetMyStats();

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 8,
      paddingHorizontal: 20,
      paddingBottom: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: { fontFamily: "Inter_700Bold", fontSize: 22, color: colors.foreground },
    settingsBtn: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: colors.muted,
      alignItems: "center", justifyContent: "center",
    },
    loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
    scroll: { flex: 1 },
    scrollContent: { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 80 + 16 },
    profileCard: {
      margin: 16,
      borderRadius: 20,
      overflow: "hidden",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    photoWrap: { position: "relative" },
    photo: { width: "100%", height: 220 },
    photoPlaceholder: {
      width: "100%",
      height: 220,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    verifiedBadge: {
      position: "absolute",
      bottom: 12,
      right: 12,
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: "rgba(0,0,0,0.6)",
      borderRadius: 12,
      paddingVertical: 4,
      paddingHorizontal: 10,
    },
    verifiedText: { fontFamily: "Inter_500Medium", fontSize: 12, color: "#fff" },
    cardBody: { padding: 16 },
    nameRow: { flexDirection: "row", alignItems: "flex-end", gap: 8, marginBottom: 4 },
    name: { fontFamily: "Inter_700Bold", fontSize: 24, color: colors.foreground },
    age: { fontFamily: "Inter_400Regular", fontSize: 20, color: colors.mutedForeground, marginBottom: 2 },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 12 },
    location: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.mutedForeground },
    bio: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.foreground, lineHeight: 20 },
    statsRow: {
      flexDirection: "row",
      gap: 10,
      marginHorizontal: 16,
      marginBottom: 16,
    },
    section: {
      marginHorizontal: 16,
      marginBottom: 14,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    sectionTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 13,
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 10,
    },
    chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      borderRadius: 20,
      backgroundColor: colors.muted,
    },
    chipText: { fontFamily: "Inter_400Regular", fontSize: 13, color: colors.foreground },
    timelineRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    timelineText: { fontFamily: "Inter_500Medium", fontSize: 15, color: colors.foreground },
    editBtn: {
      marginHorizontal: 16,
      marginBottom: 12,
      height: 48,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.card,
    },
    editBtnText: { fontFamily: "Inter_500Medium", fontSize: 15, color: colors.foreground },
    signOutBtn: {
      marginHorizontal: 16,
      height: 48,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    signOutText: { fontFamily: "Inter_500Medium", fontSize: 15, color: colors.destructive },
    noProfile: { flex: 1, alignItems: "center", justifyContent: "center", padding: 40 },
    noProfileText: { fontFamily: "Inter_400Regular", fontSize: 15, color: colors.mutedForeground, textAlign: "center" },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <Pressable style={styles.settingsBtn}>
          <Ionicons name="settings-outline" size={18} color={colors.foreground} />
        </Pressable>
      </View>

      {isLoading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      ) : !profile ? (
        <View style={styles.noProfile}>
          <Ionicons name="person-outline" size={56} color={colors.muted} />
          <Text style={styles.noProfileText}>
            Complete your profile to start connecting with people.
          </Text>
        </View>
      ) : (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.profileCard}>
            <View style={styles.photoWrap}>
              {profile.photos?.[0] ? (
                <Image source={{ uri: profile.photos[0] }} style={styles.photo} contentFit="cover" />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="person" size={80} color={colors.mutedForeground} />
                </View>
              )}
              {profile.verified && (
                <View style={styles.verifiedBadge}>
                  <Ionicons name="shield-checkmark" size={13} color="#fff" />
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
            <View style={styles.cardBody}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{profile.displayName}</Text>
                <Text style={styles.age}>{profile.age}</Text>
              </View>
              {profile.location && (
                <View style={styles.locationRow}>
                  <Ionicons name="location-outline" size={13} color={colors.mutedForeground} />
                  <Text style={styles.location}>{profile.location}</Text>
                </View>
              )}
              <Text style={styles.bio}>{profile.bio}</Text>
            </View>
          </View>

          {stats && (
            <View style={styles.statsRow}>
              <StatCard label="Likes Sent" value={stats.likesSent} />
              <StatCard label="Likes Received" value={stats.likesReceived} />
              <StatCard label="Connections" value={stats.connections} />
            </View>
          )}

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
              <View style={styles.timelineRow}>
                <Ionicons name="time-outline" size={16} color={colors.primary} />
                <Text style={styles.timelineText}>{profile.relationshipTimeline}</Text>
              </View>
            </View>
          )}

          <Pressable style={styles.editBtn}>
            <Ionicons name="pencil-outline" size={16} color={colors.foreground} />
            <Text style={styles.editBtnText}>Edit Profile</Text>
          </Pressable>

          <Pressable style={styles.signOutBtn} onPress={() => signOut()}>
            <Ionicons name="log-out-outline" size={18} color={colors.destructive} />
            <Text style={styles.signOutText}>Sign Out</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}
