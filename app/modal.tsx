import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function ModalScreen() {
  const insets = useSafeAreaInsets();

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

      <View style={styles.card}>
        <Text style={styles.title}>Modal</Text>
        <Text style={styles.text}>
          Placeholder screen. This file exists to avoid routing errors.
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 22 },

  backBtn: { paddingVertical: 10 },
  backText: { color: "#A9B4FF", fontWeight: "900" },

  card: {
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  title: { color: "#FFFFFF", fontSize: 18, fontWeight: "900" },
  text: { color: "#C9D2FF", fontSize: 13, fontWeight: "700", lineHeight: 18 },
});
