import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,

        // ✅ Removes the white flash between screens
        contentStyle: { backgroundColor: "#0B1020" },

        // ✅ Smoother + less “janky” than default on many Android devices
        animation: "fade",
      }}
    />
  );
}
