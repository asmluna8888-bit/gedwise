import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Tutor() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const subject = params?.subject ? String(params.subject) : "Math";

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
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      <Text style={styles.title}>AI Tutor</Text>
      <Text style={styles.subtitle}>Subject: {subject}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Smart Insights</Text>
        <Text style={styles.cardText}>
          • What to study next (based on your answers)
        </Text>
        <Text style={styles.cardText}>
          • Your weak skills + quick explanations
        </Text>
        <Text style={styles.cardText}>
          • Recommended practice session
        </Text>
      </View>

      <Pressable
        style={({ pressed }) => [styles.primaryBtn, pressed && { opacity: 0.85 }]}
        onPress={() =>
          router.push({
            pathname: "practice",
            params: { subject },
          })
        }
      >
        <Text style={styles.primaryBtnText}>Start Recommended Practice</Text>
      </Pressable>

      <View style={styles.note}>
        <Text style={styles.noteText}>
          Next step: we’ll connect this screen to saved progress so it gives real advice.
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 22, gap: 12 },

  backBtn: { paddingVertical: 10 },
  backText: { color: "#A9B4FF", fontWeight: "900" },

  title: { color: "#EAF0FF", fontSize: 28, fontWeight: "900", marginTop: 6 },
  subtitle: { color: "#A9B4FF", fontWeight: "800" },

  card: {
    marginTop: 14,
    backgroundColor: "#151E44",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    gap: 8,
  },
  cardTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },
  cardText: { color: "#C9D2FF", fontWeight: "700", lineHeight: 20 },

  primaryBtn: {
    marginTop: 10,
    backgroundColor: "#4F6CFF",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryBtnText: { color: "#FFFFFF", fontWeight: "900" },

  note: {
    marginTop: 10,
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
  },
  noteText: { color: "#A9B4FF", fontWeight: "700", lineHeight: 20 },
});
