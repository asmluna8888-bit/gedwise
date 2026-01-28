import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export default function Index() {
  return (
    <LinearGradient
      colors={["#0B1020", "#111936"]}
      style={styles.container}
    >
      <View style={styles.card}>
        <Text style={styles.logo}>GEDwise</Text>

        <Text style={styles.headline}>
          Smarter GED prep.
        </Text>

        <Text style={styles.subtext}>
          Practice with purpose.  
          Know exactly how ready you are.
        </Text>

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.85 },
          ]}
          onPress={() => router.push("subjects")}
        >
          <Text style={styles.buttonText}>Start Learning</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },
  card: {
    backgroundColor: "#161F46",
    borderRadius: 24,
    padding: 28,
    gap: 16,
  },
  logo: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: 0.5,
  },
  headline: {
    fontSize: 22,
    fontWeight: "700",
    color: "#EAF0FF",
    textAlign: "center",
  },
  subtext: {
    fontSize: 15,
    color: "#B7C0FF",
    textAlign: "center",
    lineHeight: 22,
  },
  button: {
    marginTop: 10,
    backgroundColor: "#4F6CFF",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
