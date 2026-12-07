
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";

import {
  Workout,
  WorkoutDetails,
  getWorkoutHistory,
  getWorkoutDetails,
} from "@/services/api";

const COLORS = {
  background: "#090D1C",
  card: "#17152D",
  purple: "#8B5CF6",
  blue: "#38BDF8",
  white: "#FFFFFF",
  muted: "#9BA8C0",
  border: "#302950",
  selected: "#282044",
  green: "#34D399",
};

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error) {
    if (error.message && error.message !== "[object Object]") {
      return error.message;
    }
  }

  if (typeof error === "string") {
    return error;
  }

  if (error && typeof error === "object") {
    const value = error as {
      message?: unknown;
      detail?: unknown;
    };

    if (typeof value.detail === "string") {
      return value.detail;
    }

    if (typeof value.message === "string") {
      return value.message;
    }

    if (value.detail !== undefined) {
      try {
        return JSON.stringify(value.detail);
      } catch {
        return fallback;
      }
    }
  }

  return fallback;
}

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function workoutDate(workout: Workout) {
  return new Date(workout.completed_at || workout.started_at);
}

function getWeekStart(date: Date) {
  const result = new Date(date);
  const day = (result.getDay() + 6) % 7;

  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);

  return result;
}

export default function ActivityScreen() {
  const today = new Date();

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [selectedDate, setSelectedDate] = useState(dateKey(today));

  const [month, setMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [selectedWorkout, setSelectedWorkout] =
    useState<WorkoutDetails | null>(null);

  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const data = await getWorkoutHistory();
      setWorkouts(data);
    } catch (error: unknown) {
      console.error("Workout history error:", error);

      Alert.alert(
        "Error",
        getErrorMessage(error, "Could not load workout history.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const workoutsByDate = useMemo(() => {
    const grouped: Record<string, Workout[]> = {};

    workouts.forEach((workout) => {
      const key = dateKey(workoutDate(workout));

      if (!grouped[key]) {
        grouped[key] = [];
      }

      grouped[key].push(workout);
    });

    return grouped;
  }, [workouts]);

  const selectedWorkouts = workoutsByDate[selectedDate] || [];

  const completedWorkoutDays = useMemo(
    () =>
      new Set(
        workouts
          .filter((workout) => workout.status === "completed")
          .map((workout) => dateKey(workoutDate(workout)))
      ),
    [workouts]
  );

  const weeklyCount = useMemo(() => {
    const start = getWeekStart(today);
    const end = new Date(start);

    end.setDate(end.getDate() + 7);

    return workouts.filter((workout) => {
      const date = workoutDate(workout);

      return (
        workout.status === "completed" &&
        date >= start &&
        date < end
      );
    }).length;
  }, [workouts]);

  const streak = useMemo(() => {
    if (completedWorkoutDays.size === 0) {
      return 0;
    }

    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);

    if (!completedWorkoutDays.has(dateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }

    let count = 0;

    while (completedWorkoutDays.has(dateKey(cursor))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }

    return count;
  }, [completedWorkoutDays]);

  const monthLabel = month.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const calendarDays = useMemo(() => {
    const firstDay = new Date(
      month.getFullYear(),
      month.getMonth(),
      1
    );

    const daysInMonth = new Date(
      month.getFullYear(),
      month.getMonth() + 1,
      0
    ).getDate();

    const startingDay = (firstDay.getDay() + 6) % 7;

    return [
      ...Array(startingDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];
  }, [month]);

  const changeMonth = (amount: number) => {
    setMonth(
      new Date(month.getFullYear(), month.getMonth() + amount, 1)
    );
  };

  const handleSelectWorkout = async (workout: Workout) => {
    try {
      setDetailsLoading(true);
      setSelectedWorkout(null);

      const details = await getWorkoutDetails(workout.id);
      setSelectedWorkout(details);
    } catch (error: unknown) {
      console.error("Workout details error:", error);

      Alert.alert(
        "Error",
        getErrorMessage(error, "Could not load workout details.")
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleSelectDate = (day: number) => {
    const date = new Date(
      month.getFullYear(),
      month.getMonth(),
      day
    );

    setSelectedDate(dateKey(date));
    setSelectedWorkout(null);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.purple} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Activity</Text>

      <Text style={styles.subtitle}>
        Your training history and progress.
      </Text>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{weeklyCount}</Text>
          <Text style={styles.statLabel}>This week</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statValue}>{streak}</Text>
          <Text style={styles.statLabel}>Day streak</Text>
        </View>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.monthHeader}>
          <TouchableOpacity
            style={styles.monthButton}
            onPress={() => changeMonth(-1)}
          >
            <Text style={styles.monthArrow}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.monthTitle}>{monthLabel}</Text>

          <TouchableOpacity
            style={styles.monthButton}
            onPress={() => changeMonth(1)}
          >
            <Text style={styles.monthArrow}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.calendarGrid}>
          {WEEKDAYS.map((day, index) => (
            <View key={index} style={styles.dayCell}>
              <Text style={styles.weekday}>{day}</Text>
            </View>
          ))}

          {calendarDays.map((day, index) => {
            if (day === null) {
              return (
                <View
                  key={`empty-${index}`}
                  style={styles.dayCell}
                />
              );
            }

            const date = new Date(
              month.getFullYear(),
              month.getMonth(),
              day
            );

            const key = dateKey(date);
            const isSelected = selectedDate === key;
            const hasWorkout = completedWorkoutDays.has(key);
            const isToday = dateKey(today) === key;

            return (
              <TouchableOpacity
                key={key}
                style={styles.dayCell}
                onPress={() => handleSelectDate(day)}
              >
                <View
                  style={[
                    styles.dayCircle,
                    isSelected && styles.selectedDay,
                    isToday && !isSelected && styles.todayDay,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      isSelected && styles.selectedDayText,
                    ]}
                  >
                    {day}
                  </Text>
                </View>

                <View style={styles.dotContainer}>
                  {hasWorkout && (
                    <View
                      style={[
                        styles.workoutDot,
                        isSelected && styles.selectedDot,
                      ]}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.legend}>
          <View style={styles.workoutDot} />
          <Text style={styles.legendText}>
            Completed workout
          </Text>
        </View>
      </View>

      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>
          {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
            "en-US",
            {
              month: "long",
              day: "numeric",
              year: "numeric",
            }
          )}
        </Text>

        {selectedWorkouts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No workouts</Text>

            <Text style={styles.emptyText}>
              No workout was recorded on this day.
            </Text>
          </View>
        ) : (
          selectedWorkouts.map((workout) => (
            <TouchableOpacity
              key={workout.id}
              style={styles.workoutCard}
              onPress={() => handleSelectWorkout(workout)}
            >
              <View style={styles.workoutCardInfo}>
                <Text style={styles.workoutName}>
                  {workout.name}
                </Text>

                <Text style={styles.workoutTime}>
                  {workoutDate(workout).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {"  •  "}
                  {workout.status === "completed"
                    ? "Completed"
                    : "In progress"}
                </Text>
              </View>

              <Text style={styles.detailsArrow}>›</Text>
            </TouchableOpacity>
          ))
        )}

        {detailsLoading && (
          <ActivityIndicator
            color={COLORS.purple}
            style={styles.detailsLoader}
          />
        )}

        {selectedWorkout && (
          <View style={styles.detailsCard}>
            <Text style={styles.sectionTitle}>
              {selectedWorkout.name}
            </Text>

            {selectedWorkout.exercises.length === 0 ? (
              <Text style={styles.emptyText}>
                No exercises in this workout.
              </Text>
            ) : (
              selectedWorkout.exercises.map((item) => (
                <View
                  key={item.id}
                  style={styles.detailExercise}
                >
                  <Text style={styles.detailExerciseName}>
                    {item.exercise.name}
                  </Text>

                  <Text style={styles.detailExerciseInfo}>
                    {item.sets.length} sets
                  </Text>

                  {item.sets.map((set) => (
                    <View
                      key={set.id}
                      style={styles.detailSet}
                    >
                      <Text style={styles.detailSetText}>
                        Set {set.set_number}: {set.reps ?? 0} reps •{" "}
                        {set.weight_kg ?? 0} kg
                      </Text>

                      <Text
                        style={{
                          color: set.is_completed
                            ? COLORS.green
                            : COLORS.muted,
                          fontSize: 11,
                        }}
                      >
                        {set.is_completed
                          ? "Completed"
                          : "Not completed"}
                      </Text>
                    </View>
                  ))}
                </View>
              ))
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    backgroundColor: COLORS.background,
  },
  title: {
    color: COLORS.white,
    fontSize: 30,
    fontWeight: "bold",
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 15,
    marginTop: 8,
    marginBottom: 25,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
  },
  statValue: {
    color: COLORS.blue,
    fontSize: 28,
    fontWeight: "bold",
  },
  statLabel: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
  },
  calendarCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  monthTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "bold",
  },
  monthButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.selected,
    justifyContent: "center",
    alignItems: "center",
  },
  monthArrow: {
    color: COLORS.white,
    fontSize: 27,
    lineHeight: 30,
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.2857%",
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  weekday: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: "700",
  },
  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    color: COLORS.white,
    fontSize: 13,
  },
  selectedDay: {
    backgroundColor: COLORS.purple,
  },
  selectedDayText: {
    color: COLORS.white,
    fontWeight: "bold",
  },
  todayDay: {
    borderWidth: 1,
    borderColor: COLORS.blue,
  },
  dotContainer: {
    height: 5,
    justifyContent: "center",
  },
  workoutDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.blue,
  },
  selectedDot: {
    backgroundColor: COLORS.white,
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 15,
  },
  legendText: {
    color: COLORS.muted,
    fontSize: 11,
  },
  historySection: {
    marginTop: 28,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 14,
  },
  emptyCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  emptyTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "bold",
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 13,
    textAlign: "center",
    marginTop: 7,
  },
  workoutCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  workoutCardInfo: {
    flex: 1,
  },
  workoutName: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "700",
  },
  workoutTime: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  detailsArrow: {
    color: COLORS.purple,
    fontSize: 28,
  },
  detailsLoader: {
    marginVertical: 20,
  },
  detailsCard: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    marginTop: 10,
  },
  detailExercise: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 13,
  },
  detailExerciseName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "700",
  },
  detailExerciseInfo: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  detailSet: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: COLORS.selected,
    borderRadius: 8,
    padding: 10,
    marginTop: 7,
  },
  detailSetText: {
    color: COLORS.muted,
    fontSize: 12,
  },
});
