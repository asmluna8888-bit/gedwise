import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

function safeParseJSON(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function joinSteps(steps) {
  if (!Array.isArray(steps)) return "";
  return steps.join("\n");
}

export default function FeedbackScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const subject = params?.subject ? String(params.subject) : "Math";
  const nextIndex = params?.nextIndex ? String(params.nextIndex) : "0";
  const score = params?.score ? String(params.score) : "0";
  const total = params?.total ? String(params.total) : "10";

  const prompt = params?.prompt ? String(params.prompt) : "";
  const skill = params?.skill ? String(params.skill) : "";

  const selectedIndex = params?.selectedIndex
    ? parseInt(String(params.selectedIndex), 10)
    : -1;

  const correctIndex = params?.correctIndex
    ? parseInt(String(params.correctIndex), 10)
    : -1;

  const choices = safeParseJSON(String(params?.choices || "[]"), []);
  const explanationPack = safeParseJSON(String(params?.explanationPack || "null"), null);

  const isCorrect = selectedIndex === correctIndex;

  const bannerTitle = isCorrect ? "Correct" : "Not quite";
  const bannerText = isCorrect
    ? "Good. Keep your momentum."
    : "Review the explanation and try to spot the pattern.";

  const goNext = () => {
    const priorResults = safeParseJSON(String(params?.results || "[]"), []);

    const justCorrect = String(params?.justCorrect || "0") === "1";
    const justSkill = String(params?.justSkill || skill || "General");

    const nextResults = [
      ...priorResults,
      { skill: justSkill || "General", correct: !!justCorrect },
    ];

    router.replace({
      pathname: "practiceSession",
      params: {
        subject,
        index: nextIndex,
        score,
        questions: String(params.questions || "[]"),
        results: JSON.stringify(nextResults),
      },
    });
  };

  const hasDual =
    explanationPack &&
    (explanationPack.type === "math_dual_v1" || explanationPack.type === "general_v1");

  const goalText = hasDual ? String(explanationPack.goal || "") : "";
  const simplifiedText = hasDual ? joinSteps(explanationPack.simplifiedSteps) : "";
  const officialText = hasDual ? joinSteps(explanationPack.officialSteps) : "";
  const whyText = hasDual ? String(explanationPack.whyItWorks || "") : "";

  // Footer sizing (keeps content from being hidden behind the fixed buttons)
  const FOOTER_CONTENT_HEIGHT = 120; // buttons + spacing (stable)
  const footerPadBottom = Math.max(insets.bottom, 12);
  const scrollPadBottom = FOOTER_CONTENT_HEIGHT + footerPadBottom + 16;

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
          paddingBottom: scrollPadBottom, // IMPORTANT: prevents overlap with fixed footer
        }}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Feedback</Text>
          <Text style={styles.subtitle}>
            {subject} • Score {score}/{total}
          </Text>
        </View>

        <View style={[styles.banner, isCorrect ? styles.bannerGood : styles.bannerWarn]}>
          <Text style={styles.bannerTitle}>{bannerTitle}</Text>
          <Text style={styles.bannerText}>{bannerText}</Text>
        </View>

        <View style={styles.card}>
          {!!skill && <Text style={styles.skillTag}>{skill}</Text>}
          {!!prompt && <Text style={styles.prompt}>{prompt}</Text>}

          {choices.length > 0 && (
            <View style={styles.choiceList}>
              {choices.map((c, i) => {
                const isChosen = i === selectedIndex;
                const isAnswer = i === correctIndex;

                return (
                  <View
                    key={`choice-${i}`}
                    style={[
                      styles.choiceRow,
                      isAnswer && styles.choiceCorrect,
                      isChosen && !isAnswer && styles.choiceChosenWrong,
                    ]}
                  >
                    <Text style={styles.choiceText}>
                      {c}
                      {isAnswer ? "  ✓" : ""}
                      {isChosen && !isAnswer ? "  ✕" : ""}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          {hasDual ? (
            <>
              {!!goalText && (
                <>
                  <Text style={styles.sectionTitle}>Goal</Text>
                  <Text style={styles.explanation}>{goalText}</Text>
                </>
              )}

              {!!simplifiedText && (
                <>
                  <Text style={styles.sectionTitle}>Simplified solution</Text>
                  <Text style={styles.monoBlock}>{simplifiedText}</Text>
                </>
              )}

              {!!officialText && (
                <>
                  <Text style={styles.sectionTitle}>Official method</Text>
                  <Text style={styles.monoBlock}>{officialText}</Text>
                </>
              )}

              {!!whyText && (
                <>
                  <Text style={styles.sectionTitle}>Why the simplified method works</Text>
                  <Text style={styles.explanation}>{whyText}</Text>
                </>
              )}
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Explanation</Text>
              <Text style={styles.explanation}>
                This item does not have a structured explanation yet.
              </Text>
            </>
          )}
        </View>
      </ScrollView>

      {/* Fixed footer: ALWAYS above Android nav/gesture bar */}
      <View
        style={[
          styles.footer,
          {
            paddingBottom: footerPadBottom,
          },
        ]}
      >
        <Pressable style={styles.primaryBtn} onPress={goNext}>
          <Text style={styles.primaryBtnText}>Next Question</Text>
        </Pressable>

        <Pressable style={styles.secondaryBtn} onPress={() => router.replace({ pathname: "practice", params: { subject } })}
>
          <Text style={styles.secondaryBtnText}>Back</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: { marginBottom: 14, gap: 6 },
  title: { color: "#EAF0FF", fontSize: 30, fontWeight: "900" },
  subtitle: { color: "#A9B4FF", fontSize: 14, fontWeight: "800" },

  banner: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  bannerGood: {
    backgroundColor: "rgba(90, 220, 160, 0.10)",
    borderColor: "rgba(90, 220, 160, 0.28)",
  },
  bannerWarn: {
    backgroundColor: "rgba(255, 185, 90, 0.10)",
    borderColor: "rgba(255, 185, 90, 0.28)",
  },
  bannerTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  bannerText: {
    color: "#C9D2FF",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 6,
    lineHeight: 18,
  },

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

  choiceList: { gap: 8, marginTop: 6 },
  choiceRow: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  choiceCorrect: {
    borderColor: "rgba(90, 220, 160, 0.40)",
    backgroundColor: "rgba(90, 220, 160, 0.10)",
  },
  choiceChosenWrong: {
    borderColor: "rgba(255, 185, 90, 0.40)",
    backgroundColor: "rgba(255, 185, 90, 0.10)",
  },
  choiceText: { color: "#EAF0FF", fontSize: 14, fontWeight: "800" },

  sectionTitle: { color: "#FFFFFF", fontSize: 14, fontWeight: "900", marginTop: 8 },
  explanation: { color: "#A9B4FF", fontSize: 13, fontWeight: "700", lineHeight: 18 },

  monoBlock: {
    color: "#EAF0FF",
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 18,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
  },

  footer: {
    paddingHorizontal: 22,
    paddingTop: 12,
    gap: 12,

    // helps readability if content scrolls behind it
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
