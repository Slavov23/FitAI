
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";

import {
  WorkoutDetails,
  getActiveWorkout,
  startWorkout,
  finishWorkout,
  addWorkoutSet,
  completeWorkoutSet,
  removeExerciseFromWorkout,
} from "@/services/api";

import { Colors } from "@/constants/theme";

const theme = Colors.dark;

export default function WorkoutScreen() {
  const router = useRouter();

  const [workout, setWorkout] = useState<WorkoutDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);

  const [reps, setReps] = useState<Record<string, string>>({});
  const [weights, setWeights] = useState<Record<string, string>>({});

  const loadWorkout = useCallback(async () => {
    try {
      const data = await getActiveWorkout();
      setWorkout(data);
    } catch {
      setWorkout(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWorkout();
    }, [loadWorkout])
  );

  const handleStartWorkout = async () => {
    try {
      setStarting(true);
      await startWorkout("My Workout");
      await loadWorkout();
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Could not start workout."
      );
    } finally {
      setStarting(false);
    }
  };

  const handleAddSet = async (exerciseId: string, currentSets: number) => {
    const exerciseReps = Number(reps[exerciseId] || "10");
    const exerciseWeight = Number(weights[exerciseId] || "0");

    if (!Number.isInteger(exerciseReps) || exerciseReps < 1) {
      Alert.alert("Invalid reps", "Enter a valid number of repetitions.");
      return;
    }

    if (!Number.isFinite(exerciseWeight) || exerciseWeight < 0) {
      Alert.alert("Invalid weight", "Enter a valid weight.");
      return;
    }

    try {
      setSaving(exerciseId);

      await addWorkoutSet(
        exerciseId,
        currentSets + 1,
        exerciseReps,
        exerciseWeight,
        60
      );

      await loadWorkout();
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Could not add set."
      );
    } finally {
      setSaving(null);
    }
  };

  const handleCompleteSet = async (setId: string) => {
    try {
      setSaving(setId);
      await completeWorkoutSet(setId);
      await loadWorkout();
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Could not complete set."
      );
    } finally {
      setSaving(null);
    }
  };

  const handleRemoveExercise = (workoutExerciseId: string) => {
    if (!workout) return;

    Alert.alert(
      "Remove exercise?",
      "This will remove the exercise and all its sets from your workout.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              setSaving(workoutExerciseId);

              await removeExerciseFromWorkout(
                workout.id,
                workoutExerciseId
              );

              await loadWorkout();
            } catch (error) {
              Alert.alert(
                "Error",
                error instanceof Error
                  ? error.message
                  : "Could not remove exercise."
              );
            } finally {
              setSaving(null);
            }
          },
        },
      ]
    );
  };

  const handleFinishWorkout = () => {
    if (!workout) return;

    Alert.alert(
      "Finish workout?",
      "Are you sure you want to complete this workout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Finish",
          onPress: async () => {
            try {
              await finishWorkout(workout.id);
              setWorkout(null);
              Alert.alert("Great job!", "Workout completed successfully.");
            } catch (error) {
              Alert.alert(
                "Error",
                error instanceof Error ? error.message : "Could not finish workout."
              );
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Workout Mode</Text>
      <Text style={styles.subtitle}>
        Build your workout. Track every set.
      </Text>

      {!workout ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ready to train?</Text>
          <Text style={styles.description}>
            Start a new workout and add exercises to your session.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleStartWorkout}
            disabled={starting}
          >
            {starting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Start Workout</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.activeRow}>
            <View>
              <Text style={styles.activeLabel}>ACTIVE WORKOUT</Text>
              <Text style={styles.cardTitle}>{workout.name}</Text>
            </View>
            <View style={styles.activeDot} />
          </View>

          <Text style={styles.description}>
            {workout.exercises.length} exercises added
          </Text>

          {workout.exercises.length === 0 ? (
            <Text style={styles.emptyText}>
              No exercises yet. Add your first exercise.
            </Text>
          ) : (
            workout.exercises.map((item) => (
              <View key={item.id} style={styles.exerciseCard}>
                <View style={styles.exerciseRow}>
                  <View style={styles.exerciseNumber}>
                    <Text style={styles.numberText}>
                      {item.position + 1}
                    </Text>
                  </View>

                  <View style={styles.exerciseNameContainer}>
                    <Text style={styles.exerciseName}>
                      {item.exercise.name}
                    </Text>
                    <Text style={styles.exerciseInfo}>
                      {item.sets.length} sets
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => handleRemoveExercise(item.id)}
                    disabled={saving === item.id}
                  >
                    {saving === item.id ? (
                      <ActivityIndicator color="#F87171" size="small" />
                    ) : (
                      <Text style={styles.removeButtonText}>Remove</Text>
                    )}
                  </TouchableOpacity>
                </View>

                {item.sets.map((set) => (
                  <View key={set.id} style={styles.setRow}>
                    <View style={styles.setInfo}>
                      <Text style={styles.setTitle}>
                        Set {set.set_number}
                      </Text>
                      <Text style={styles.setDetails}>
                        {set.reps ?? 0} reps • {set.weight_kg ?? 0} kg
                      </Text>
                    </View>

                    {set.is_completed ? (
                      <Text style={styles.completedText}>✓ Completed</Text>
                    ) : (
                      <TouchableOpacity
                        style={styles.completeButton}
                        onPress={() => handleCompleteSet(set.id)}
                        disabled={saving === set.id}
                      >
                        {saving === set.id ? (
                          <ActivityIndicator color="#FFFFFF" size="small" />
                        ) : (
                          <Text style={styles.completeButtonText}>
                            Complete
                          </Text>
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
                ))}

                <View style={styles.inputRow}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>REPS</Text>
                    <TextInput
                      style={styles.smallInput}
                      keyboardType="number-pad"
                      placeholder="10"
                      placeholderTextColor="#78849C"
                      value={reps[item.id] ?? ""}
                      onChangeText={(value) =>
                        setReps((previous) => ({
                          ...previous,
                          [item.id]: value,
                        }))
                      }
                    />
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>WEIGHT (KG)</Text>
                    <TextInput
                      style={styles.smallInput}
                      keyboardType="decimal-pad"
                      placeholder="0"
                      placeholderTextColor="#78849C"
                      value={weights[item.id] ?? ""}
                      onChangeText={(value) =>
                        setWeights((previous) => ({
                          ...previous,
                          [item.id]: value.replace(",", "."),
                        }))
                      }
                    />
                  </View>

                  <TouchableOpacity
                    style={styles.addSetButton}
                    onPress={() => handleAddSet(item.id, item.sets.length)}
                    disabled={saving === item.id}
                  >
                    {saving === item.id ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.addSetText}>+ Set</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/explore")}
          >
            <Text style={styles.buttonText}>+ Add Exercises</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.finishButton}
            onPress={handleFinishWorkout}
          >
            <Text style={styles.finishText}>Finish Workout</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#090D1C",
  },
  content: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#090D1C",
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  subtitle: {
    color: "#9BA8C0",
    fontSize: 15,
    marginTop: 8,
    marginBottom: 28,
  },
  card: {
    backgroundColor: "#17152D",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "#302950",
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
    marginTop: 8,
  },
  description: {
    color: "#9BA8C0",
    fontSize: 14,
    marginTop: 10,
    marginBottom: 20,
  },
  primaryButton: {
    backgroundColor: "#8B5CF6",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 15,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  activeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activeLabel: {
    color: "#38BDF8",
    fontSize: 11,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  activeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#38BDF8",
  },
  emptyText: {
    color: "#9BA8C0",
    textAlign: "center",
    paddingVertical: 20,
  },
  exerciseCard: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#302950",
  },
  exerciseRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  exerciseNumber: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#282044",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  numberText: {
    color: "#8B5CF6",
    fontWeight: "bold",
  },
  exerciseNameContainer: {
    flex: 1,
  },
  exerciseName: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  exerciseInfo: {
    color: "#9BA8C0",
    fontSize: 12,
    marginTop: 4,
  },
  removeButton: {
    backgroundColor: "#3A1D2A",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 9,
    marginLeft: 8,
  },
  removeButtonText: {
    color: "#F87171",
    fontSize: 12,
    fontWeight: "700",
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#211D3A",
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
  },
  setInfo: {
    flex: 1,
  },
  setTitle: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
  setDetails: {
    color: "#9BA8C0",
    fontSize: 12,
    marginTop: 4,
  },
  completeButton: {
    backgroundColor: "#8B5CF6",
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 9,
  },
  completeButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  completedText: {
    color: "#38BDF8",
    fontSize: 12,
    fontWeight: "700",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 9,
    marginTop: 15,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    color: "#9BA8C0",
    fontSize: 9,
    fontWeight: "700",
    marginBottom: 6,
  },
  smallInput: {
    backgroundColor: "#090D1C",
    borderWidth: 1,
    borderColor: "#302950",
    borderRadius: 9,
    padding: 10,
    color: "#FFFFFF",
    fontSize: 14,
  },
  addSetButton: {
    backgroundColor: "#38BDF8",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 9,
    minWidth: 65,
    alignItems: "center",
  },
  addSetText: {
    color: "#090D1C",
    fontSize: 13,
    fontWeight: "800",
  },
  finishButton: {
    padding: 15,
    alignItems: "center",
    marginTop: 8,
  },
  finishText: {
    color: "#F87171",
    fontWeight: "600",
    fontSize: 15,
  },
});
