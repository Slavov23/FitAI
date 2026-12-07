
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { deleteToken } from "../../services/auth";

export default function HomeScreen() {
  const router = useRouter();

  async function handleLogout() {
    Alert.alert(
      "Log out",
      "Are you sure you want to log out?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Log out",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteToken();
              router.replace("/login");
            } catch {
              Alert.alert("Error", "Could not log out.");
            }
          },
        },
      ]
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>FitAI</Text>
            <Text style={styles.tagline}>
              YOUR FITNESS COMPANION
            </Text>
          </View>

          <Pressable
            style={styles.profileButton}
            onPress={handleLogout}
          >
            <Text style={styles.profileIcon}>👤</Text>
          </Pressable>
        </View>

        {/* Welcome */}
        <View style={styles.welcome}>
          <Text style={styles.greeting}>
            Let's get stronger.
          </Text>
          <Text style={styles.subtitle}>
            Ready for your next workout?
          </Text>
        </View>

        {/* Activity */}
        <View style={styles.activityCard}>
          <Text style={styles.cardLabel}>
            TODAY'S ACTIVITY
          </Text>

          <View style={styles.activityRow}>
            <Text style={styles.activityNumber}>0</Text>
            <Text style={styles.activityGoal}> / 60 min</Text>
          </View>

          <View style={styles.progressBackground}>
            <View style={styles.progressFill} />
          </View>

          <Text style={styles.mutedText}>
            Your daily workout goal
          </Text>
        </View>

        {/* Training */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Your Training
          </Text>

          <Pressable onPress={() => router.push("/explore")}>
            <Text style={styles.seeAll}>View all →</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.featureCard}
          onPress={() => router.push("/explore")}
        >
          <View style={styles.featureIcon}>
            <Text style={styles.iconText}>🏋️</Text>
          </View>

          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>
              Exercise Library
            </Text>
            <Text style={styles.featureDescription}>
              Explore exercises and muscle groups
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </Pressable>

        <Pressable
          style={styles.featureCard}
          onPress={() => router.push("/workout")}
        >
          <View style={styles.featureIcon}>
            <Text style={styles.iconText}>⚡</Text>
          </View>

          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>
              Start Training
            </Text>
            <Text style={styles.featureDescription}>
              Find your next workout
            </Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </Pressable>

        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>
            Your Progress
          </Text>
          <Text style={styles.mutedText}>
            Your fitness journey starts here.
          </Text>
        </View>

        <Text style={styles.footer}>
          FITAI • BUILT FOR PROGRESS
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#090D1C",
  },
  container: {
    padding: 24,
    paddingTop: 65,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logo: {
    color: "#8B5CF6",
    fontSize: 32,
    fontWeight: "900",
  },
  tagline: {
    color: "#8290A8",
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 3,
  },
  profileButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#17152D",
    borderWidth: 1,
    borderColor: "#38305F",
    alignItems: "center",
    justifyContent: "center",
  },
  profileIcon: {
    fontSize: 21,
  },
  welcome: {
    marginTop: 42,
    marginBottom: 28,
  },
  greeting: {
    color: "#FFFFFF",
    fontSize: 29,
    fontWeight: "800",
  },
  subtitle: {
    color: "#9BA8C0",
    fontSize: 15,
    marginTop: 9,
  },
  activityCard: {
    backgroundColor: "#17152D",
    padding: 22,
    borderRadius: 22,
    marginBottom: 34,
    borderWidth: 1,
    borderColor: "#302950",
  },
  cardLabel: {
    color: "#38BDF8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  activityRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginTop: 15,
  },
  activityNumber: {
    color: "#FFFFFF",
    fontSize: 42,
    fontWeight: "800",
  },
  activityGoal: {
    color: "#9BA8C0",
    fontSize: 18,
  },
  progressBackground: {
    height: 8,
    backgroundColor: "#302950",
    borderRadius: 10,
    marginTop: 15,
  },
  progressFill: {
    width: "0%",
    height: 8,
    backgroundColor: "#8B5CF6",
    borderRadius: 10,
  },
  mutedText: {
    color: "#9BA8C0",
    fontSize: 13,
    marginTop: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 17,
  },
  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
  },
  seeAll: {
    color: "#38BDF8",
    fontSize: 13,
    fontWeight: "600",
  },
  featureCard: {
    backgroundColor: "#17152D",
    borderWidth: 1,
    borderColor: "#302950",
    borderRadius: 18,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },
  featureIcon: {
    width: 52,
    height: 52,
    borderRadius: 15,
    backgroundColor: "#292044",
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 25,
  },
  featureInfo: {
    flex: 1,
    marginLeft: 15,
  },
  featureTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  featureDescription: {
    color: "#9BA8C0",
    fontSize: 12,
    marginTop: 5,
  },
  arrow: {
    color: "#38BDF8",
    fontSize: 28,
  },
  progressCard: {
    backgroundColor: "#17152D",
    padding: 21,
    borderRadius: 18,
    marginTop: 17,
    borderWidth: 1,
    borderColor: "#302950",
  },
  footer: {
    textAlign: "center",
    color: "#68748D",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 35,
  },
});
