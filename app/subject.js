import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SubjectHome() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const subject = params?.subject ? String(params.subject) : "Math";
  const readiness = params?.readiness ? String(params.readiness) : "—";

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
      <Pressable onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backText}>← Subjects</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.title}>{subject}</Text>

        <View style={styles.readinessPill}>
          <Text style={styles.readinessLabel}>Readiness</Text>
          <Text style={styles.readinessValue}>{readiness}%</Text>
        </View>
      </View>

      <View style={styles.menu}>
        <Pressable
          style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
          onPress={() =>
            router.push({
              pathname: "practice",
              params: { subject },
            })
          }
        >
          <Text style={styles.cardTitle}>Practice</Text>
          <Text style={styles.cardDesc}>
            Short sessions with feedback after each question.
          </Text>
          <Text style={styles.cardCta}>Start →</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
          onPress={() =>
            router.push({
              pathname: "test",
              params: { subject },
            })
          }
        >
          <Text style={styles.cardTitle}>Mock Test</Text>
          <Text style={styles.cardDesc}>
            Timed exam simulation. Feedback is shown at the end.
          </Text>
          <Text style={styles.cardCta}>Begin →</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
          onPress={() =>
            router.push({
              pathname: "tutor",
              params: { subject },
            })
          }
        >
          <Text style={styles.cardTitle}>AI Tutor</Text>
          <Text style={styles.cardDesc}>
            Insights and what to study next.
          </Text>
          <Text style={styles.cardCta}>Open →</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 22 },

  backBtn: { paddingVertical: 10 },
  backText: { color: "#A9B4FF", fontWeight: "900" },

  header: { marginTop: 6, marginBottom: 18, gap: 10 },
  title: { color: "#EAF0FF", fontSize: 30, fontWeight: "900" },

  readinessPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  readinessLabel: { color: "#C9D2FF", fontWeight: "900", fontSize: 12 },
  readinessValue: { color: "#FFFFFF", fontWeight: "900", fontSize: 12 },

  menu: { gap: 12 },

  card: {
    backgroundColor: "#151E44",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 10,
  },
  cardTitle: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  cardDesc: { color: "#A9B4FF", fontSize: 13, fontWeight: "700", lineHeight: 18 },
  cardCta: { color: "#4F6CFF", fontWeight: "900", marginTop: 4 },
});
