
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Image,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getExerciseById, Exercise } from "../../services/api";

export default function ExerciseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadExercise() {
      try {
        const data = await getExerciseById(id);
        setExercise(data);
      } catch {
        setError("Could not load exercise.");
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadExercise();
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#A3E635" />
      </View>
    );
  }

  if (error || !exercise) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error || "Exercise not found."}
        </Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const imagePath = (
    exercise.images as {
      flat?: { main?: string };
    } | null
  )?.flat?.main;

  return (
    <ScrollView style={styles.container}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.backText}>← Back</Text>
      </Pressable>

      <Text style={styles.title}>{exercise.name}</Text>

      <Text style={styles.category}>
        {exercise.body_part} • {exercise.difficulty}
      </Text>

      {imagePath && (
        <Image
          source={{
            uri: `http://192.168.1.15:8000/${imagePath.replace(/^\/+/, "")}`,
          }}
          style={styles.exerciseImage}
          resizeMode="contain"
        />
      )}

      <View style={styles.card}>
        <Text style={styles.heading}>Description</Text>
        <Text style={styles.text}>
          {exercise.description || "No description available."}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Equipment</Text>
        <Text style={styles.text}>
          {exercise.equipment?.join(", ") || "No equipment"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Primary muscles</Text>
        <Text style={styles.text}>
          {exercise.primary_muscles?.join(", ") || "Not specified"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.heading}>Instructions</Text>
        {exercise.instructions?.map((step, index) => (
          <Text key={index} style={styles.text}>
            {index + 1}. {step}
          </Text>
        ))}
      </View>

      {exercise.tips?.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.heading}>Tips</Text>
          {exercise.tips.map((tip, index) => (
            <Text key={index} style={styles.text}>
              • {tip}
            </Text>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101411",
    padding: 20,
  },
  center: {
    flex: 1,
    backgroundColor: "#101411",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 25,
  },
  category: {
    color: "#A3E635",
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
    textTransform: "capitalize",
  },
  exerciseImage: {
    width: "100%",
    height: 260,
    backgroundColor: "#202820",
    borderRadius: 14,
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#202820",
    padding: 18,
    borderRadius: 14,
    marginBottom: 15,
  },
  heading: {
    color: "#A3E635",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  text: {
    color: "#E5E7EB",
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 6,
  },
  backText: {
    color: "#A3E635",
    fontSize: 16,
    marginTop: 15,
  },
  error: {
    color: "#FFFFFF",
    fontSize: 16,
  },
});
