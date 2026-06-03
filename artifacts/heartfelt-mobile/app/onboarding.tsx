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
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { useUpsertMyProfile } from "@workspace/api-client-react";

const STEPS = ["basics", "bio", "values", "goals", "timeline", "personality"] as const;
type Step = typeof STEPS[number];

const VALUES_OPTIONS = [
  "Honesty", "Loyalty", "Family", "Growth", "Creativity",
  "Ambition", "Kindness", "Humor", "Spirituality", "Education",
  "Health", "Community", "Adventure", "Stability", "Sustainability",
];

const GOALS_OPTIONS = [
  "Start a family", "Build a home", "Travel the world",
  "Financial stability", "Make a positive impact",
  "Grow in my career", "Live abroad", "Travel intentionally",
];

const TIMELINE_OPTIONS = [
  { label: "Within 1 year", value: "within 1 year" },
  { label: "1–2 years", value: "1-2 years" },
  { label: "2–3 years", value: "2-3 years" },
  { label: "Not sure yet", value: "not sure yet" },
];

const PERSONALITY_QUESTIONS = [
  "What does a Sunday morning look like for you?",
  "What's your love language?",
];

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { mutateAsync: upsertProfile, isPending } = useUpsertMyProfile();

  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [timeline, setTimeline] = useState("");
  const [answers, setAnswers] = useState<string[]>(PERSONALITY_QUESTIONS.map(() => ""));

  const currentStep = STEPS[step];
  const progress = (step + 1) / STEPS.length;

  const toggleItem = (
    item: string,
    selected: string[],
    setSelected: (v: string[]) => void,
    max = 5
  ) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (selected.includes(item)) {
      setSelected(selected.filter((v) => v !== item));
    } else if (selected.length < max) {
      setSelected([...selected, item]);
    }
  };

  const canAdvance = () => {
    if (currentStep === "basics") return displayName.trim() && age && gender;
    if (currentStep === "bio") return bio.trim().length >= 20;
    if (currentStep === "values") return selectedValues.length >= 3;
    if (currentStep === "goals") return selectedGoals.length >= 2;
    if (currentStep === "timeline") return !!timeline;
    if (currentStep === "personality") return answers.every((a) => a.trim().length > 0);
    return true;
  };

  const handleNext = async () => {
    if (!canAdvance()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      await handleSubmit();
    }
  };

  const handleSubmit = async () => {
    try {
      await upsertProfile({
        data: {
          displayName,
          age: parseInt(age, 10),
          gender,
          location,
          bio,
          photos: [],
          values: selectedValues.map((v) => v.toLowerCase()),
          lifeGoals: selectedGoals.map((g) => g.toLowerCase()),
          dealbreakers: [],
          relationshipTimeline: timeline,
          personalityAnswers: PERSONALITY_QUESTIONS.map((q, i) => ({
            question: q,
            answer: answers[i],
          })),
        },
      });
      router.replace("/verification");
    } catch (e) {
      console.error("Failed to save profile", e);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) + 16,
      paddingHorizontal: 24,
      paddingBottom: 16,
    },
    progressTrack: {
      height: 3,
      backgroundColor: colors.muted,
      borderRadius: 2,
      marginBottom: 20,
    },
    progressFill: {
      height: 3,
      backgroundColor: colors.primary,
      borderRadius: 2,
      width: `${progress * 100}%`,
    },
    stepLabel: {
      fontFamily: "Inter_400Regular",
      fontSize: 12,
      color: colors.mutedForeground,
      marginBottom: 4,
      textTransform: "uppercase",
      letterSpacing: 0.8,
    },
    stepTitle: {
      fontFamily: "Inter_700Bold",
      fontSize: 26,
      color: colors.foreground,
      marginBottom: 6,
    },
    stepSubtitle: {
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      color: colors.mutedForeground,
    },
    body: { flex: 1, paddingHorizontal: 24, paddingTop: 8 },
    label: {
      fontFamily: "Inter_500Medium",
      fontSize: 13,
      color: colors.mutedForeground,
      marginBottom: 6,
      marginTop: 14,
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
      backgroundColor: colors.card,
    },
    textarea: { minHeight: 100, textAlignVertical: "top" },
    genderRow: { flexDirection: "row", gap: 10 },
    genderBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    genderBtnActive: {
      borderColor: colors.primary,
      backgroundColor: colors.accent,
    },
    genderText: { fontFamily: "Inter_500Medium", fontSize: 14, color: colors.mutedForeground },
    genderTextActive: { color: colors.primary },
    chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },
    chip: {
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.card,
    },
    chipActive: { borderColor: colors.primary, backgroundColor: colors.accent },
    chipText: { fontFamily: "Inter_400Regular", fontSize: 14, color: colors.foreground },
    chipTextActive: { color: colors.primary, fontFamily: "Inter_500Medium" },
    timelineOption: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 10,
      backgroundColor: colors.card,
    },
    timelineOptionActive: {
      borderColor: colors.primary,
      backgroundColor: colors.accent,
    },
    timelineText: { fontFamily: "Inter_400Regular", fontSize: 15, color: colors.foreground, flex: 1 },
    timelineTextActive: { color: colors.primary, fontFamily: "Inter_500Medium" },
    checkIcon: { marginLeft: 8 },
    pQuestion: {
      fontFamily: "Inter_500Medium",
      fontSize: 15,
      color: colors.foreground,
      marginTop: 20,
      marginBottom: 8,
    },
    footer: {
      paddingHorizontal: 24,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 16,
      paddingTop: 12,
    },
    btnRow: { flexDirection: "row", gap: 10 },
    backBtn: {
      width: 48,
      height: 52,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    nextBtn: {
      flex: 1,
      height: 52,
      borderRadius: 12,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    nextBtnDisabled: { opacity: 0.4 },
    nextBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 16, color: colors.primaryForeground },
    charCount: {
      fontFamily: "Inter_400Regular",
      fontSize: 12,
      color: colors.mutedForeground,
      textAlign: "right",
      marginTop: 4,
    },
  });

  const renderStep = () => {
    if (currentStep === "basics") {
      return (
        <>
          <Text style={styles.label}>First Name</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Sofia"
            placeholderTextColor={colors.mutedForeground}
            autoFocus
          />
          <Text style={styles.label}>Age</Text>
          <TextInput
            style={styles.input}
            value={age}
            onChangeText={setAge}
            placeholder="28"
            placeholderTextColor={colors.mutedForeground}
            keyboardType="number-pad"
          />
          <Text style={styles.label}>I am a...</Text>
          <View style={[styles.genderRow, { marginTop: 4 }]}>
            {["Woman", "Man", "Non-binary"].map((g) => (
              <Pressable
                key={g}
                style={[styles.genderBtn, gender === g.toLowerCase() && styles.genderBtnActive]}
                onPress={() => setGender(g.toLowerCase())}
              >
                <Text
                  style={[styles.genderText, gender === g.toLowerCase() && styles.genderTextActive]}
                >
                  {g}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.label}>Location (optional)</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="San Francisco, CA"
            placeholderTextColor={colors.mutedForeground}
          />
        </>
      );
    }

    if (currentStep === "bio") {
      return (
        <>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={bio}
            onChangeText={setBio}
            placeholder="What makes you, you? Tell us about what you're looking for and what matters to you in life. This is your chance to be real."
            placeholderTextColor={colors.mutedForeground}
            multiline
            maxLength={400}
            autoFocus
          />
          <Text style={styles.charCount}>{bio.length}/400</Text>
        </>
      );
    }

    if (currentStep === "values") {
      return (
        <View style={styles.chipWrap}>
          {VALUES_OPTIONS.map((v) => {
            const active = selectedValues.includes(v);
            return (
              <Pressable
                key={v}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleItem(v, selectedValues, setSelectedValues)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{v}</Text>
              </Pressable>
            );
          })}
        </View>
      );
    }

    if (currentStep === "goals") {
      return (
        <View style={styles.chipWrap}>
          {GOALS_OPTIONS.map((g) => {
            const active = selectedGoals.includes(g);
            return (
              <Pressable
                key={g}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleItem(g, selectedGoals, setSelectedGoals, 4)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{g}</Text>
              </Pressable>
            );
          })}
        </View>
      );
    }

    if (currentStep === "timeline") {
      return (
        <>
          {TIMELINE_OPTIONS.map((opt) => {
            const active = timeline === opt.value;
            return (
              <Pressable
                key={opt.value}
                style={[styles.timelineOption, active && styles.timelineOptionActive]}
                onPress={() => {
                  setTimeline(opt.value);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Text style={[styles.timelineText, active && styles.timelineTextActive]}>
                  {opt.label}
                </Text>
                {active && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.primary} style={styles.checkIcon} />
                )}
              </Pressable>
            );
          })}
        </>
      );
    }

    if (currentStep === "personality") {
      return (
        <>
          {PERSONALITY_QUESTIONS.map((q, i) => (
            <View key={q}>
              <Text style={styles.pQuestion}>{q}</Text>
              <TextInput
                style={[styles.input, styles.textarea]}
                value={answers[i]}
                onChangeText={(text) => {
                  const next = [...answers];
                  next[i] = text;
                  setAnswers(next);
                }}
                placeholder="Be honest and specific — it's what stands out."
                placeholderTextColor={colors.mutedForeground}
                multiline
              />
            </View>
          ))}
        </>
      );
    }

    return null;
  };

  const stepTitles: Record<Step, { label: string; title: string; subtitle: string }> = {
    basics: { label: "Step 1 of 6", title: "About you", subtitle: "The basics to get started." },
    bio: { label: "Step 2 of 6", title: "Your story", subtitle: "In your own words — be genuine." },
    values: { label: "Step 3 of 6", title: "What you value", subtitle: "Pick 3–5 that define you." },
    goals: { label: "Step 4 of 6", title: "Where you're headed", subtitle: "Pick 2–4 life goals." },
    timeline: { label: "Step 5 of 6", title: "Your timeline", subtitle: "How soon are you ready to commit?" },
    personality: { label: "Step 6 of 6", title: "Who you are", subtitle: "Two questions. Real answers." },
  };

  const info = stepTitles[currentStep];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.stepLabel}>{info.label}</Text>
        <Text style={styles.stepTitle}>{info.title}</Text>
        <Text style={styles.stepSubtitle}>{info.subtitle}</Text>
      </View>

      <ScrollView style={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {renderStep()}
        <View style={{ height: 24 }} />
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.btnRow}>
          {step > 0 && (
            <Pressable style={styles.backBtn} onPress={() => setStep(step - 1)}>
              <Ionicons name="arrow-back" size={20} color={colors.foreground} />
            </Pressable>
          )}
          <Pressable
            style={[styles.nextBtn, !canAdvance() && styles.nextBtnDisabled]}
            onPress={handleNext}
            disabled={!canAdvance() || isPending}
          >
            {isPending ? (
              <ActivityIndicator color={colors.primaryForeground} />
            ) : (
              <Text style={styles.nextBtnText}>
                {step === STEPS.length - 1 ? "Complete Profile" : "Continue"}
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}
