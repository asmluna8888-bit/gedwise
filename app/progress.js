import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Progress() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Progress</Text>

      <View style={styles.card}>
        <Text style={styles.subject}>Math</Text>
        <Text style={styles.readiness}>~65% ready</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.subject}>RLA</Text>
        <Text style={styles.readiness}>~40% ready</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.subject}>Science</Text>
        <Text style={styles.readiness}>~55% ready</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.subject}>Social Studies</Text>
        <Text style={styles.readiness}>~50% ready</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 24, fontWeight: "800", marginBottom: 6 },
  card: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  subject: { fontSize: 16, fontWeight: "800" },
  readiness: { fontSize: 16, fontWeight: "700", opacity: 0.75 },
});
