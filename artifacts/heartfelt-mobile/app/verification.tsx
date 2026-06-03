import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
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
import { useSubmitVerification } from "@workspace/api-client-react";

const QUESTIONS = [
  {
    id: "q1",
    question: "What are you primarily looking for?",
    options: [
      "A committed, long-term relationship",
      "Marriage and building a family",
      "A serious partner to grow with",
      "Casual dating to see what happens",
    ],
    correctIndex: [0, 1, 2],
  },
  {
    id: "q2",
    question: "How do you approach a relationship?",
    options: [
      "I communicate openly and invest deeply",
      "I prefer to keep things light and flexible",
      "I take things slowly but build something real",
      "I go all in when I find the right person",
    ],
    correctIndex: [0, 2, 3],
  },
  {
    id: "q3",
    question: "When you imagine 5 years from now, what do you see?",
    options: [
      "Settled with a committed partner",
      "Possibly engaged or married",
      "Still figuring things out",
      "Building a life with someone I deeply trust",
    ],
    correctIndex: [0, 1, 3],
  },
  {
    id: "q4",
    question: "How important is emotional availability to you?",
    options: [
      "Extremely — I want deep, genuine connection",
      "Somewhat — I'm working on it",
      "Not that important right now",
      "It's everything to me in a partner",
    ],
    correctIndex: [0, 1, 3],
  },
  {
    id: "q5",
    question: "What does commitment mean to you?",
    options: [
      "Showing up consistently, even when it's hard",
      "Something I'm not fully ready for",
      "Choosing someone every day, intentionally",
      "A natural evolution I hope happens",
    ],
    correctIndex: [0, 2, 3],
  },
];

export default function VerificationScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { mutateAsync: submit, isPending } = useSubmitVerification();

  const [answers, setAnswers] = useState<Record<string, number>>({});

  const allAnswered = QUESTIONS.every((q) => answers[q.id] !== undefined);

  const handleSelect = (questionId: string, optionIndex: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (!allAnswered || isPending) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      await submit({
        data: {
          answers: QUESTIONS.map((q) => ({
            questionId: q.id,
            answer: q.options[answers[q.id]],
          })),
        },
      });
      router.replace("/(tabs)/");
    } catch (e) {
      console.error("Verification failed", e);
      router.replace("/(tabs)/");
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 20,
      paddingHorizontal: 24,
      paddingBottom: 20,
      alignItems: "center",
    },
    iconWrap: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    title: {
      fontFamily: "Inter_700Bold",
      fontSize: 24,
      color: colors.foreground,
      textAlign: "center",
      marginBottom: 8,
    },
    subtitle: {
      fontFamily: "Inter_400Regular",
      fontSize: 14,
      color: colors.mutedForeground,
      textAlign: "center",
      lineHeight: 20,
    },
    scroll: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 16 },
    questionCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
      marginBottom: 14,
    },
    questionNum: {
      fontFamily: "Inter_400Regular",
      fontSize: 11,
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 6,
    },
    questionText: {
      fontFamily: "Inter_600SemiBold",
      fontSize: 16,
      color: colors.foreground,
      marginBottom: 14,
      lineHeight: 22,
    },
    option: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      paddingHorizontal: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 8,
      backgroundColor: colors.background,
    },
    optionSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.accent,
    },
    radio: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 1.5,
      borderColor: colors.border,
      marginRight: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    radioSelected: { borderColor: colors.primary, backgroundColor: colors.primary },
    radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#fff" },
    optionText: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.foreground, flex: 1 },
    optionTextSelected: { color: colors.primary },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 16,
      paddingTop: 12,
    },
    submitBtn: {
      height: 52,
      borderRadius: 14,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    submitBtnDisabled: { opacity: 0.4 },
    submitBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.primaryForeground },
    progressRow: {
      flexDirection: "row",
      justifyContent: "center",
      gap: 6,
      marginBottom: 12,
    },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
    dotFilled: { backgroundColor: colors.primary },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Ionicons name="shield-checkmark" size={26} color={colors.primary} />
        </View>
        <Text style={styles.title}>Intent Verification</Text>
        <Text style={styles.subtitle}>
          Heartfelt is for people serious about finding a real, lasting connection.{"\n"}
          Answer honestly — there are no right or wrong answers.
        </Text>
      </View>

      <View style={styles.progressRow}>
        {QUESTIONS.map((q, i) => (
          <View
            key={q.id}
            style={[styles.dot, answers[q.id] !== undefined && styles.dotFilled]}
          />
        ))}
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {QUESTIONS.map((q, qi) => (
          <View key={q.id} style={styles.questionCard}>
            <Text style={styles.questionNum}>Question {qi + 1}</Text>
            <Text style={styles.questionText}>{q.question}</Text>
            {q.options.map((opt, oi) => {
              const selected = answers[q.id] === oi;
              return (
                <Pressable
                  key={oi}
                  style={[styles.option, selected && styles.optionSelected]}
                  onPress={() => handleSelect(q.id, oi)}
                >
                  <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected && <View style={styles.radioDot} />}
                  </View>
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={{ height: 8 }} />
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          style={[styles.submitBtn, (!allAnswered || isPending) && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={!allAnswered || isPending}
        >
          {isPending ? (
            <ActivityIndicator color={colors.primaryForeground} />
          ) : (
            <Text style={styles.submitBtnText}>Complete Verification</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}
