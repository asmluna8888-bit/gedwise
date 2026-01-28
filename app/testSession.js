import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import { addPracticeSession } from "../src/lib/storage";

export default function TestSession() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const subject = params?.subject ? String(params.subject) : "math";

  // Questions may be passed as JSON via params.questions OR already available in params as a string.
  const questions = useMemo(() => {
    try {
      if (!params?.questions) return [];
      const raw = String(params.questions);
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }, [params?.questions]);

  const total = questions.length;

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState([]); // { questionId, correct }
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  // Bulletproof question text mapping (handles different bank key names)
  const questionText = useMemo(() => {
    const q =
      current?.question ??
      current?.prompt ??
      current?.stem ??
      current?.text ??
      current?.q ??
      current?.title ??
      "";
    return typeof q === "string" ? q : String(q ?? "");
  }, [current]);

  const choices = useMemo(() => {
    const c = current?.choices ?? current?.options ?? [];
    return Array.isArray(c) ? c : [];
  }, [current]);

  function exitToSubject() {
    router.replace({
      pathname: "subject",
      params: { subject },
    });
  }

  function onSelect(choiceIndex) {
    if (selected !== null) return;
    setSelected(choiceIndex);
  }

  function onNext() {
    if (!current) return;

    const correctIndex =
      typeof current?.correctIndex === "number"
        ? current.correctIndex
        : typeof current?.answerIndex === "number"
        ? current.answerIndex
        : typeof current?.correct === "number"
        ? current.correct
        : null;

    const isCorrect = correctIndex !== null && selected === correctIndex;

    setAnswers((prev) => [
      ...prev,
      {
        questionId: current?.id ?? `${subject}-${index}`,
        correct: Boolean(isCorrect),
      },
    ]);

    setSelected(null);

    if (index + 1 < total) {
      setIndex(index + 1);
    } else {
      setFinished(true);
    }
  }

  function onFinish() {
    const correctCount = answers.filter((a) => a.correct).length;
    const accuracy = answers.length ? correctCount / answers.length : 0;

    // Save as a mock test session (re-uses storage v1)
    addPracticeSession(subject, {
      type: "mock",
      total: answers.length,
      correct: correctCount,
      accuracy,
      timestamp: Date.now(),
    });

    exitToSubject();
  }

  // If questions failed to parse, don't crash. Just exit.
  if (!total) {
    return (
      <LinearGradient
        colors={["#0B1020", "#0F1631"]}
        style={[
          styles.container,
          { paddingTop: Math.max(insets.top, 12) },
        ]}
      >
        <Text style={styles.title}>Mock Test</Text>
        <Text style={styles.muted}>
          No questions loaded. Returning to subject.
        </Text>

        <Pressable style={styles.button} onPress={exitToSubject}>
          <Text style={styles.buttonText}>Back to Subject</Text>
        </Pressable>
      </LinearGradient>
    );
  }

  // Finished screen
  if (finished) {
    const correctCount = answers.filter((a) => a.correct).length;

    return (
      <LinearGradient
        colors={["#0B1020", "#0F1631"]}
        style={[
          styles.container,
          { paddingTop: Math.max(insets.top, 12) },
        ]}
      >
        <View style={styles.topRow}>
          <Text style={styles.title}>Mock Test Complete</Text>
          <Pressable onPress={exitToSubject} style={styles.exitPill}>
            <Text style={styles.exitText}>Exit</Text>
          </Pressable>
        </View>

        <Text style={styles.score}>
          {correctCount} / {answers.length} correct
        </Text>

        <Pressable style={styles.button} onPress={onFinish}>
          <Text style={styles.buttonText}>Save & Back to Subject</Text>
        </Pressable>
      </LinearGradient>
    );
  }

  // Active question screen
  return (
    <LinearGradient
      colors={["#0B1020", "#0F1631"]}
      style={[
        styles.container,
        { paddingTop: Math.max(insets.top, 12) },
      ]}
    >
      <View style={styles.topRow}>
        <Text style={styles.progress}>
          Question {index + 1} of {total}
        </Text>

        <Pressable onPress={exitToSubject} style={styles.exitPill}>
          <Text style={styles.exitText}>Exit</Text>
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <Text style={styles.question}>{questionText}</Text>

        {choices.map((choice, i) => {
          const isSelected = selected === i;

          return (
            <Pressable
              key={i}
              onPress={() => onSelect(i)}
              style={[styles.choice, isSelected && styles.choiceSelected]}
            >
              <Text style={styles.choiceText}>{String(choice)}</Text>
            </Pressable>
          );
        })}

        <Pressable
          style={[
            styles.button,
            selected === null && styles.buttonDisabled,
          ]}
          onPress={onNext}
          disabled={selected === null}
        >
          <Text style={styles.buttonText}>
            {index + 1 === total ? "Finish Test" : "Next"}
          </Text>
        </Pressable>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  progress: {
    color: "#8892B0",
    fontSize: 14,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "700",
  },
  muted: {
    color: "#8892B0",
    marginTop: 10,
    marginBottom: 20,
    lineHeight: 22,
  },
  question: {
    color: "#FFFFFF",
    fontSize: 18,
    lineHeight: 26,
    marginBottom: 18,
  },
  choice: {
    borderWidth: 1,
    borderColor: "#2A335E",
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  choiceSelected: {
    backgroundColor: "#1E2A55",
    borderColor: "#4F6BED",
  },
  choiceText: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 22,
  },
  score: {
    color: "#FFFFFF",
    fontSize: 22,
    marginTop: 12,
    marginBottom: 24,
  },
  button: {
    marginTop: 14,
    backgroundColor: "#4F6BED",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  exitPill: {
    borderWidth: 1,
    borderColor: "#2A335E",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  exitText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
