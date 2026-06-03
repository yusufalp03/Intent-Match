import { useSignIn, useSignUp } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

export default function AuthScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignIn = async () => {
    if (!signInLoaded || loading) return;
    setLoading(true);
    setError("");
    try {
      const result = await signIn.create({ identifier: email, password });
      if (result.status === "complete") {
        await setSignInActive({ session: result.createdSessionId });
      }
    } catch (e: any) {
      setError(e.errors?.[0]?.longMessage ?? "Sign in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!signUpLoaded || loading) return;
    setLoading(true);
    setError("");
    try {
      await signUp.create({ emailAddress: email, password, firstName });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (e: any) {
      setError(e.errors?.[0]?.longMessage ?? "Sign up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!signUpLoaded || loading) return;
    setLoading(true);
    setError("");
    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === "complete") {
        await setSignUpActive({ session: result.createdSessionId });
      }
    } catch (e: any) {
      setError(e.errors?.[0]?.longMessage ?? "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    scroll: { flexGrow: 1, justifyContent: "center" },
    hero: {
      alignItems: "center",
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 24,
      paddingBottom: 32,
    },
    logoWrap: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    appName: {
      fontFamily: "Inter_700Bold",
      fontSize: 28,
      color: colors.foreground,
      marginBottom: 6,
    },
    tagline: {
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.mutedForeground,
      textAlign: "center",
      paddingHorizontal: 40,
    },
    card: {
      marginHorizontal: 24,
      borderRadius: colors.radius,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 24,
    },
    tabRow: {
      flexDirection: "row",
      backgroundColor: colors.muted,
      borderRadius: 10,
      padding: 3,
      marginBottom: 24,
    },
    tab: {
      flex: 1,
      paddingVertical: 8,
      alignItems: "center",
      borderRadius: 8,
    },
    tabActive: { backgroundColor: colors.card },
    tabText: { fontFamily: "Inter_500Medium", fontSize: 14, color: colors.mutedForeground },
    tabTextActive: { color: colors.foreground },
    label: {
      fontFamily: "Inter_500Medium",
      fontSize: 13,
      color: colors.mutedForeground,
      marginBottom: 6,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.foreground,
      backgroundColor: colors.background,
      marginBottom: 14,
    },
    btn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 4,
    },
    btnDisabled: { opacity: 0.6 },
    btnText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.primaryForeground },
    errorText: {
      fontFamily: "Inter_400Regular",
      fontSize: 13,
      color: colors.destructive,
      textAlign: "center",
      marginTop: 12,
    },
    orRow: { flexDirection: "row", alignItems: "center", marginVertical: 12 },
    orLine: { flex: 1, height: 1, backgroundColor: colors.border },
    orText: {
      fontFamily: "Inter_400Regular",
      fontSize: 12,
      color: colors.mutedForeground,
      marginHorizontal: 8,
    },
    verifyTitle: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 18,
      color: colors.foreground,
      textAlign: "center",
      marginBottom: 8,
    },
    verifySubtitle: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      marginBottom: 20,
    },
    bottomPad: {
      height: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 32,
    },
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <View style={styles.logoWrap}>
            <Ionicons name="heart" size={36} color={colors.primary} />
          </View>
          <Text style={styles.appName}>Heartfelt</Text>
          <Text style={styles.tagline}>A quiet place for intentional connection.</Text>
        </View>

        <View style={styles.card}>
          {pendingVerification ? (
            <>
              <Text style={styles.verifyTitle}>Check your email</Text>
              <Text style={styles.verifySubtitle}>
                We sent a verification code to {email}
              </Text>
              <Text style={styles.label}>Verification Code</Text>
              <TextInput
                style={styles.input}
                value={code}
                onChangeText={setCode}
                placeholder="Enter 6-digit code"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="number-pad"
                autoFocus
              />
              <Pressable
                style={[styles.btn, (loading) && styles.btnDisabled]}
                onPress={handleVerify}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.primaryForeground} />
                ) : (
                  <Text style={styles.btnText}>Verify Email</Text>
                )}
              </Pressable>
              {!!error && <Text style={styles.errorText}>{error}</Text>}
            </>
          ) : (
            <>
              <View style={styles.tabRow}>
                <Pressable
                  style={[styles.tab, mode === "signin" && styles.tabActive]}
                  onPress={() => { setMode("signin"); setError(""); }}
                >
                  <Text style={[styles.tabText, mode === "signin" && styles.tabTextActive]}>
                    Sign In
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.tab, mode === "signup" && styles.tabActive]}
                  onPress={() => { setMode("signup"); setError(""); }}
                >
                  <Text style={[styles.tabText, mode === "signup" && styles.tabTextActive]}>
                    Join
                  </Text>
                </Pressable>
              </View>

              {mode === "signup" && (
                <>
                  <Text style={styles.label}>First Name</Text>
                  <TextInput
                    style={styles.input}
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="Sofia"
                    placeholderTextColor={colors.mutedForeground}
                    autoCapitalize="words"
                  />
                </>
              )}

              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder={mode === "signin" ? "Your password" : "Choose a strong password"}
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry
              />

              <Pressable
                style={[styles.btn, loading && styles.btnDisabled]}
                onPress={mode === "signin" ? handleSignIn : handleSignUp}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={colors.primaryForeground} />
                ) : (
                  <Text style={styles.btnText}>
                    {mode === "signin" ? "Sign In" : "Create Account"}
                  </Text>
                )}
              </Pressable>

              {!!error && <Text style={styles.errorText}>{error}</Text>}
            </>
          )}
        </View>
        <View style={styles.bottomPad} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
