import React, { useCallback } from "react";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  Alert,
  BackHandler,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { addPracticeSession } from "../src/lib/storage";

function safeParseJSON(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function buildWeakSkills(results) {
  const bySkill = {};

  for (const r of results || []) {
    const skill = r.skill || "General";
    if (!bySkill[skill]) bySkill[skill] = { correct: 0, wrong: 0, total: 0 };
    bySkill[skill].total += 1;
    if (r.correct) bySkill[skill].correct += 1;
    else bySkill[skill].wrong += 1;
  }

  const ranked = Object.entries(bySkill)
    .map(([skill, s]) => ({
      skill,
      wrong: s.wrong,
      total: s.total,
      accuracy: s.total ? s.correct / s.total : 0,
    }))
    .sort((a, b) => {
      if (b.wrong !== a.wrong) return b.wrong - a.wrong;
      return a.accuracy - b.accuracy;
    });

  return ranked.filter((x) => x.wrong > 0).slice(0, 3);
}

export default function PracticeSession() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const subject = params?.subject ? String(params.subject) : "Math";
  const index = params?.index ? parseInt(String(params.index), 10) : 0;
  const score = params?.score ? parseInt(String(params.score), 10) : 0;

  const questions = safeParseJSON(String(params?.questions || "[]"), []);
  const results = safeParseJSON(String(params?.results || "[]"), []);

  const total = questions.length || 10;
  const current = questions[index];

  const exitToPractice = useCallback(() => {
    router.replace({ pathname: "practice", params: { subject } });
  }, [subject]);

  const confirmExitPractice = useCallback(() => {
    Alert.alert(
      "Exit practice?",
      "Your current progress in this session will be lost.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Exit", style: "destructive", onPress: exitToPractice },
      ]
    );
  }, [exitToPractice]);

  // ✅ Android hardware back exits practice (not previous question)
  React.useEffect(() => {
    if (Platform.OS !== "android") return;

    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      confirmExitPractice();
      return true;
    });

    return () => sub.remove();
  }, [confirmExitPractice]);

  // ✅ If session missing, hard exit (no router.back)
  if (!Array.isArray(questions) || questions.length === 0) {
    return (
      <LinearGradient
        colors={["#0B1020", "#0F1631"]}
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <Pressable onPress={exitToPractice} style={styles.backBtn}>
          <Text style={styles.backText}>← Practice</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>Practice Session</Text>
          <Text style={styles.subtitle}>{subject}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Session not ready</Text>
          <Text style={styles.cardText}>
            The practice session didn’t receive the question set. Go back and
            start again.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.primaryBtn} onPress={exitToPractice}>
            <Text style={styles.primaryBtnText}>Back</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  // Completed
  if (index >= total) {
    const weakSkills = buildWeakSkills(results);

    const session = {
      id: `ps_${Date.now()}`,
      subject,
      createdAt: Date.now(),
      score,
      total,
      results,
      // ✅ Optional (helps readiness.js): store counts
      correctCount: score,
      totalCount: total,
    };

    const onSave = async () => {
      try {
        await addPracticeSession(subject, session);
      } catch {
        // allow navigation even if storage fails
      }
    };

    const recommended =
      weakSkills.length > 0
        ? `Recommended: Practice more "${weakSkills[0].skill}".`
        : "Recommended: Increase difficulty next session.";

    return (
      <LinearGradient
        colors={["#0B1020", "#0F1631"]}
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <Pressable
          onPress={async () => {
            await onSave();
            exitToPractice();
          }}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Practice</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>Practice Complete</Text>
          <Text style={styles.subtitle}>{subject}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Session Score</Text>
          <Text style={styles.bigScore}>
            {score} / {total}
          </Text>

          <Text style={styles.cardText}>{recommended}</Text>

          {weakSkills.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Weak skills this session</Text>
              <View style={{ gap: 8, marginTop: 6 }}>
                {weakSkills.map((w) => (
                  <View key={w.skill} style={styles.skillRow}>
                    <Text style={styles.skillText}>{w.skill}</Text>
                    <Text style={styles.skillMeta}>
                      {w.wrong} wrong / {w.total}
                    </Text>
                  </View>
                ))}
              </View>
            </>
          )}

          {weakSkills.length === 0 && (
            <Text style={[styles.cardText, { marginTop: 10 }]}>
              No weak skills detected in this set. Keep going.
            </Text>
          )}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.primaryBtn}
            onPress={async () => {
              await onSave();
              router.replace({ pathname: "practice", params: { subject } });
            }}
          >
            <Text style={styles.primaryBtnText}>Practice Again</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryBtn}
            onPress={async () => {
              await onSave();
              router.replace({ pathname: "subject", params: { subject } });
            }}
          >
            <Text style={styles.secondaryBtnText}>Back to Subject</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  if (!current) {
    return (
      <LinearGradient
        colors={["#0B1020", "#0F1631"]}
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 12),
            paddingBottom: Math.max(insets.bottom, 12),
          },
        ]}
      >
        <Pressable onPress={exitToPractice} style={styles.backBtn}>
          <Text style={styles.backText}>← Practice</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.title}>Practice Session</Text>
          <Text style={styles.subtitle}>{subject}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Session not ready</Text>
          <Text style={styles.cardText}>
            The practice session didn’t receive the question set. Go back and
            start again.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable style={styles.primaryBtn} onPress={exitToPractice}>
            <Text style={styles.primaryBtnText}>Back</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  const questionNumber = index + 1;

  const onChoose = (selectedIndex) => {
    const correct = selectedIndex === current.correctIndex;
    const nextScore = correct ? score + 1 : score;

    // ✅ CRITICAL: replace instead of push to avoid deep back-stack
    router.replace({
      pathname: "feedback",
      params: {
        subject,
        index: String(index),
        nextIndex: String(index + 1),
        score: String(nextScore),
        total: String(total),

        selectedIndex: String(selectedIndex),
        correctIndex: String(current.correctIndex),
        prompt: String(current.prompt),
        skill: String(current.skill || ""),
        choices: JSON.stringify(current.choices || []),

        explanationPack: JSON.stringify(current.explanationPack || null),

        questions: JSON.stringify(questions),
        results: JSON.stringify(results),
        justCorrect: String(correct ? 1 : 0),
        justSkill: String(current.skill || "General"),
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
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <Pressable onPress={confirmExitPractice} style={styles.backBtn}>
        <Text style={styles.backText}>← Exit Practice</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>Practice</Text>
        <Text style={styles.subtitle}>
          {subject} • Question {questionNumber} of {total}
        </Text>
      </View>

      <View style={styles.card}>
        {!!current.skill && <Text style={styles.skillTag}>{current.skill}</Text>}
        <Text style={styles.prompt}>{current.prompt}</Text>
      </View>

      <View style={styles.menu}>
        {(current.choices || []).map((choice, i) => (
          <Pressable
            key={`${current.id || "q"}-${i}`}
            style={({ pressed }) => [styles.choiceBtn, pressed && { opacity: 0.9 }]}
            onPress={() => onChoose(i)}
          >
            <Text style={styles.choiceText}>{choice}</Text>
          </Pressable>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 22 },

  backBtn: { paddingVertical: 10 },
  backText: { color: "#A9B4FF", fontWeight: "900" },

  header: { marginTop: 6, marginBottom: 14, gap: 6 },
  title: { color: "#EAF0FF", fontSize: 30, fontWeight: "900" },
  subtitle: { color: "#A9B4FF", fontSize: 14, fontWeight: "800" },

  card: {
    backgroundColor: "#151E44",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 10,
  },
  skillTag: {
    alignSelf: "flex-start",
    color: "#C9D2FF",
    fontWeight: "900",
    fontSize: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  prompt: { color: "#FFFFFF", fontSize: 16, fontWeight: "900", lineHeight: 22 },

  menu: { marginTop: 12, gap: 10 },

  choiceBtn: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  choiceText: { color: "#EAF0FF", fontSize: 14, fontWeight: "800" },

  actions: { marginTop: 16, gap: 12 },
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

  bigScore: { color: "#FFFFFF", fontSize: 32, fontWeight: "900", marginTop: 8 },
  cardTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  cardText: { color: "#A9B4FF", fontSize: 13, fontWeight: "700", lineHeight: 18, marginTop: 8 },

  sectionTitle: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", marginTop: 12 },
  skillRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  skillText: { color: "#EAF0FF", fontSize: 13, fontWeight: "900" },
  skillMeta: { color: "#A9B4FF", fontSize: 12, fontWeight: "800" },
});
