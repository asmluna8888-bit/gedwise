import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ✅ OLD WORKING BANK (stable)
import mathBank from "../src/subjects/math";

const DEFAULT_PRACTICE_LENGTH = 20;

// --------- NEW (necessary): randomness + shuffle answers ---------
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandomUnique(bank, n) {
  return shuffle(bank).slice(0, Math.min(n, bank.length));
}

function shuffleChoicesFixIndex(q) {
  // If a question is malformed, don't crash
  if (!q || !Array.isArray(q.choices) || typeof q.correctIndex !== "number") return q;

  const correctValue = q.choices[q.correctIndex];
  const newChoices = shuffle(q.choices);
  const newCorrectIndex = newChoices.findIndex((c) => c === correctValue);

  return {
    ...q,
    choices: newChoices,
    correctIndex: newCorrectIndex,
  };
}
// ----------------------------------------------------------------

export default function PracticeSetup() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const subject = params?.subject ? String(params.subject) : "Math";
  const sessionLength = DEFAULT_PRACTICE_LENGTH;

  // ✅ Build questions from bank (stable) BUT now truly random + shuffled answers
  const bank = subject === "Math" ? mathBank : [];
  const questions = [];

  if (subject === "Math" && Array.isArray(bank) && bank.length > 0) {
    const picked = pickRandomUnique(bank, sessionLength);

    for (let i = 0; i < sessionLength; i++) {
      const base = picked[i] || bank[i % bank.length];
      questions.push(
        shuffleChoicesFixIndex({
          ...base,
          sessionIndex: i,
        })
      );
    }
  } else {
    for (let i = 0; i < sessionLength; i++) {
      questions.push({
        id: `${subject.toLowerCase()}_placeholder_${i}`,
        skill: `${subject} (Placeholder)`,
        prompt: `${subject} bank/generator is next. For now, use Math.`,
        choices: ["OK"],
        correctIndex: 0,
        explanationPack: {
          type: "general_v1",
          goal: "Continue building GEDwise step by step.",
          simplifiedSteps: ["Math bank is active."],
          officialSteps: ["Next: add generators safely."],
          whyItWorks: "Stable flow first, then upgrade.",
        },
        sessionIndex: i,
      });
    }
  }

  const questionsJSON = JSON.stringify(questions);

  const footerPadBottom = Math.max(insets.bottom, 12);
  const FOOTER_HEIGHT = 120;
  const scrollPadBottom = FOOTER_HEIGHT + footerPadBottom + 16;

  const onStart = () => {
    router.push({
      pathname: "practiceSession",
      params: {
        subject,
        index: "0",
        score: "0",
        questions: questionsJSON,
        results: "[]",
      },
    });
  };

  return (
    <LinearGradient
      colors={["#0B1020", "#0F1631"]}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 12),
        },
      ]}
    >
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 6,
          paddingBottom: scrollPadBottom,
        }}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Subject</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>Practice</Text>
          <Text style={styles.subtitle}>{subject}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>How practice works</Text>
          <Text style={styles.cardText}>
            You’ll answer {sessionLength} questions. After each question, GEDwise shows feedback immediately.
          </Text>

          {subject === "Math" ? (
            <Text style={styles.cardText}>
              Math is using the stable bank — now randomized (questions + answer order).
            </Text>
          ) : (
            <Text style={styles.cardText}>This subject is next. Use Math for now.</Text>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: footerPadBottom }]}>
        <Pressable style={styles.primaryBtn} onPress={onStart}>
          <Text style={styles.primaryBtnText}>Start Practice</Text>
        </Pressable>

        <Pressable style={styles.secondaryBtn} onPress={() => router.back()}>
          <Text style={styles.secondaryBtnText}>Back</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  backBtn: { paddingVertical: 10 },
  backText: { color: "#A9B4FF", fontWeight: "900" },

  header: { marginTop: 6, marginBottom: 18, gap: 6 },
  title: { color: "#EAF0FF", fontSize: 30, fontWeight: "900" },
  subtitle: { color: "#A9B4FF", fontSize: 14, fontWeight: "800" },

  card: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  cardTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  cardText: { color: "#C9D2FF", fontSize: 13, fontWeight: "700", lineHeight: 18 },

  footer: {
    paddingHorizontal: 22,
    paddingTop: 12,
    gap: 12,
    backgroundColor: "rgba(11,16,32,0.92)",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },

  primaryBtn: {
    backgroundColor: "rgba(159,178,255,0.22)",
    borderWidth: 1,
    borderColor: "rgba(159,178,255,0.45)",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryBtnText: { color: "#EAF0FF", fontSize: 15, fontWeight: "900" },

  secondaryBtn: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
  },
  secondaryBtnText: { color: "rgba(234,240,255,0.85)", fontSize: 15, fontWeight: "800" },
});
