
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
  Image,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";

import {
  getExerciseById,
  getActiveWorkout,
  startWorkout,
  addExerciseToWorkout,
  Exercise,
} from "../../services/api";

import { Colors } from "@/constants/theme";

const colors = Colors.dark;

export default function ExerciseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [error, setError] = useState("");
  const [isAdded, setIsAdded] = useState(false);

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

  const handleAddToWorkout = async () => {
    if (!exercise || adding || isAdded) return;

    try {
      setAdding(true);

      let workout;

      try {
        workout = await getActiveWorkout();
      } catch {
        workout = await startWorkout("My Workout");
      }

      await addExerciseToWorkout(
        workout.id,
        exercise.id,
        workout.exercises.length
      );

      setIsAdded(true);

      Alert.alert(
        "Added!",
        `${exercise.name} was added to your workout.`
      );
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error
          ? error.message
          : "Could not add exercise."
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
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
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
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

      <Pressable
        style={[
          styles.addButton,
          isAdded && styles.addedButton,
          adding && styles.disabledButton,
        ]}
        onPress={handleAddToWorkout}
        disabled={adding || isAdded}
      >
        {adding ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.addButtonText}>
            {isAdded ? "✓ Added to Workout" : "+ Add to Workout"}
          </Text>
        )}
      </Pressable>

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
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 25,
  },
  category: {
    color: colors.secondary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
    textTransform: "capitalize",
  },
  exerciseImage: {
    width: "100%",
    height: 260,
    backgroundColor: colors.backgroundElement,
    borderRadius: 14,
    marginBottom: 20,
  },
  addButton: {
    backgroundColor: colors.primary,
    padding: 17,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 20,
  },
  addedButton: {
    backgroundColor: "#167A60",
  },
  disabledButton: {
    opacity: 0.7,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  card: {
    backgroundColor: colors.backgroundElement,
    padding: 18,
    borderRadius: 14,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heading: {
    color: colors.primary,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  text: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 6,
  },
  backText: {
    color: colors.secondary,
    fontSize: 16,
    marginTop: 15,
    fontWeight: "600",
  },
  error: {
    color: colors.text,
    fontSize: 16,
    textAlign: "center",
  },
});
