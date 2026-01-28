import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { computeReadinessPercent } from "../src/lib/readiness";

const SUBJECTS = [
  { key: "Math", icon: "➗" },
  { key: "RLA", icon: "📝" },
  { key: "Science", icon: "🧪" },
  { key: "Social Studies", icon: "🏛️" },
];

// readiness now comes from local saved practice sessions
export default function Subjects() {
  const insets = useSafeAreaInsets();

  const [ready, setReady] = useState({
    Math: "—",
    RLA: "—",
    Science: "—",
    "Social Studies": "—",
  });

  const loadReadiness = useCallback(async () => {
    const next = { ...ready };

    for (const s of SUBJECTS) {
      try {
        next[s.key] = await computeReadinessPercent(s.key);
      } catch {
        next[s.key] = "—";
      }
    }

    setReady(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh readiness whenever user returns to this screen
  useFocusEffect(
    useCallback(() => {
      loadReadiness();
    }, [loadReadiness])
  );

  return (
    <LinearGradient
      colors={["#0B1020", "#0F1631"]}
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, 12),
          paddingBottom: Math.max(insets.bottom, 12) + 8,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Subjects</Text>
        <Text style={styles.subtitle}>Choose one to continue</Text>
      </View>

      <View style={styles.list}>
        {SUBJECTS.map((s) => (
          <Pressable
            key={s.key}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.92 }]}
            onPress={() =>
              router.push({
                pathname: "subject",
                params: { subject: s.key, readiness: String(ready[s.key] ?? "—") },
              })
            }
          >
            <View style={styles.left}>
              <View style={styles.iconBubble}>
                <Text style={styles.icon}>{s.icon}</Text>
              </View>
              <Text style={styles.subjectText}>{s.key}</Text>
            </View>

            <View style={styles.pill}>
              <Text style={styles.pillLabel}>Readiness</Text>
              <Text style={styles.pillValue}>
                {ready[s.key] === "—" ? "—%" : `${ready[s.key]}%`}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 22 },

  header: { marginTop: 8, marginBottom: 14, gap: 6 },
  title: { color: "#EAF0FF", fontSize: 28, fontWeight: "900" },
  subtitle: { color: "#A9B4FF", fontSize: 14, fontWeight: "700" },

  list: { gap: 12, marginTop: 6 },

  row: {
    backgroundColor: "#151E44",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  left: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBubble: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(79,108,255,0.20)",
    borderWidth: 1,
    borderColor: "rgba(79,108,255,0.35)",
  },
  icon: { fontSize: 18 },

  subjectText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900" },

  pill: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  pillLabel: { color: "#C9D2FF", fontWeight: "900", fontSize: 12 },
  pillValue: { color: "#FFFFFF", fontWeight: "900", fontSize: 12 },
});
