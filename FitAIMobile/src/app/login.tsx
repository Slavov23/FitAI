
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { login } from "../services/api";

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert(
        "Missing information",
        "Enter your email and password."
      );
      return;
    }

    try {
      setLoading(true);

      await login(email.trim(), password);

      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "Login failed",
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar barStyle="light-content" />

      <View style={styles.content}>
        {/* Logo */}
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoIcon}>✦</Text>
          </View>

          <Text style={styles.logo}>FitAI</Text>
          <Text style={styles.tagline}>
            TRAIN SMARTER. GET STRONGER.
          </Text>
        </View>

        {/* Welcome */}
        <View style={styles.welcome}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in to continue your fitness journey.
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>EMAIL ADDRESS</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#78849C"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>PASSWORD</Text>

          {/* Password with visibility toggle */}
          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your password"
              placeholderTextColor="#78849C"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
            />

            <Pressable
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
            >
              <Text style={styles.eyeIcon}>
                {showPassword ? "🙈" : "👁️"}
              </Text>
            </Pressable>
          </View>

          {/* Login Button */}
          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Log in
              </Text>
            )}
          </Pressable>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          YOUR FITNESS JOURNEY STARTS HERE
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090D1C",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  logoContainer: {
    alignItems: "center",
    marginBottom: 55,
  },
  logoCircle: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: "#17152D",
    borderWidth: 1,
    borderColor: "#8B5CF6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },
  logoIcon: {
    color: "#38BDF8",
    fontSize: 36,
    fontWeight: "bold",
  },
  logo: {
    color: "#8B5CF6",
    fontSize: 42,
    fontWeight: "900",
  },
  tagline: {
    color: "#8290A8",
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 7,
  },
  welcome: {
    marginBottom: 30,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "800",
  },
  subtitle: {
    color: "#9BA8C0",
    fontSize: 14,
    marginTop: 9,
    lineHeight: 21,
  },
  form: {
    width: "100%",
  },
  label: {
    color: "#38BDF8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 9,
  },
  input: {
    backgroundColor: "#17152D",
    borderWidth: 1,
    borderColor: "#302950",
    color: "#FFFFFF",
    padding: 17,
    borderRadius: 13,
    marginBottom: 22,
    fontSize: 15,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#17152D",
    borderWidth: 1,
    borderColor: "#302950",
    borderRadius: 13,
    marginBottom: 22,
  },
  passwordInput: {
    flex: 1,
    color: "#FFFFFF",
    padding: 17,
    fontSize: 15,
  },
  eyeButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  eyeIcon: {
    fontSize: 20,
  },
  button: {
    backgroundColor: "#8B5CF6",
    padding: 18,
    borderRadius: 13,
    alignItems: "center",
    marginTop: 8,
  },
  buttonPressed: {
    backgroundColor: "#7545D4",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
  },
  footer: {
    color: "#68748D",
    fontSize: 9,
    letterSpacing: 2,
    textAlign: "center",
    marginTop: 55,
  },
});
