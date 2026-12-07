
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Image,
  ScrollView,
} from "react-native";

import { getExercises, Exercise } from "../../services/api";
import { Colors } from "@/constants/theme";

const PAGE_SIZE = 100;
const colors = Colors.dark;

export default function ExploreScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedBodyPart, setSelectedBodyPart] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");
  const [selectedEquipment, setSelectedEquipment] = useState("");

  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const loadingMoreRef = useRef(false);
  const requestId = useRef(0);

  const router = useRouter();

  const activeFilterCount = [
    selectedBodyPart,
    selectedDifficulty,
    selectedEquipment,
  ].filter(Boolean).length;

  // Delay search requests while the user is typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  // Load exercises whenever search or filters change
  useEffect(() => {
    const currentRequest = ++requestId.current;

    async function loadFirstPage() {
      try {
        setLoading(true);
        setError("");
        setExercises([]);
        setHasMore(true);

        loadingMoreRef.current = false;

        const data = await getExercises(PAGE_SIZE, 0, {
          search: debouncedSearch,
          body_part: selectedBodyPart,
          difficulty: selectedDifficulty,
          equipment: selectedEquipment,
        });

        if (currentRequest !== requestId.current) return;

        setExercises(data);
        setHasMore(data.length === PAGE_SIZE);
      } catch (err) {
        if (currentRequest !== requestId.current) return;
        setError("Could not load exercises. Please try again.");
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    }

    loadFirstPage();
  }, [
    debouncedSearch,
    selectedBodyPart,
    selectedDifficulty,
    selectedEquipment,
    retryCount,
  ]);

  async function loadMoreExercises() {
    if (
      loading ||
      loadingMoreRef.current ||
      !hasMore ||
      search !== debouncedSearch
    ) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMore(true);

    const currentRequest = requestId.current;

    try {
      const data = await getExercises(PAGE_SIZE, exercises.length, {
        search: debouncedSearch,
        body_part: selectedBodyPart,
        difficulty: selectedDifficulty,
        equipment: selectedEquipment,
      });

      if (currentRequest !== requestId.current) return;

      setExercises((previous) => {
        const existingIds = new Set(previous.map((item) => item.id));
        const newExercises = data.filter(
          (item) => !existingIds.has(item.id)
        );

        return [...previous, ...newExercises];
      });

      setHasMore(data.length === PAGE_SIZE);
    } catch (err) {
      console.log("Could not load more exercises:", err);
    } finally {
      if (currentRequest === requestId.current) {
        setLoadingMore(false);
      }

      loadingMoreRef.current = false;
    }
  }

  const bodyParts = [
    ...new Set(exercises.map((item) => item.body_part).filter(Boolean)),
  ].sort();

  const difficulties = [
    ...new Set(exercises.map((item) => item.difficulty).filter(Boolean)),
  ].sort();

  const equipmentTypes = [
    ...new Set(
      exercises.flatMap((item) => item.equipment || []).filter(Boolean)
    ),
  ].sort();

  function renderFilter(
    label: string,
    options: string[],
    selected: string,
    onSelect: (value: string) => void,
    formatLabel?: (value: string) => string
  ) {
    return (
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>{label}</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterOptions}
        >
          <Pressable
            style={[
              styles.filterButton,
              !selected && styles.filterButtonActive,
            ]}
            onPress={() => onSelect("")}
          >
            <Text
              style={[
                styles.filterButtonText,
                !selected && styles.filterButtonTextActive,
              ]}
            >
              All
            </Text>
          </Pressable>

          {options.map((option) => (
            <Pressable
              key={option}
              style={[
                styles.filterButton,
                selected === option && styles.filterButtonActive,
              ]}
              onPress={() => onSelect(option)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selected === option && styles.filterButtonTextActive,
                ]}
              >
                {formatLabel ? formatLabel(option) : option}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    );
  }

  function renderExercise({ item }: { item: Exercise }) {
    const images = item.images as {
      flat?: {
        main?: string;
        start?: string;
        peak?: string;
        end?: string;
      };
    } | null;

    const imagePath =
      images?.flat?.main ||
      images?.flat?.start ||
      images?.flat?.peak ||
      images?.flat?.end;

    return (
      <Pressable
        style={styles.exerciseCard}
        onPress={() => router.push(`/exercise/${item.id}`)}
      >
        {imagePath ? (
          <Image
            source={{
              uri: `http://192.168.1.15:8000/${imagePath.replace(/^\/+/, "")}`,
            }}
            style={styles.exerciseImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>
              No image available
            </Text>
          </View>
        )}

        <View style={styles.cardTop}>
          <Text style={styles.exerciseName}>{item.name}</Text>
          <Text style={styles.difficulty}>
            {item.difficulty}
          </Text>
        </View>

        <Text style={styles.bodyPart}>
          {item.body_part.replaceAll("_", " ")}
        </Text>

        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.cardBottom}>
          <Text style={styles.equipment}>
            Equipment: {item.equipment?.join(", ") || "None"}
          </Text>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>FitAI</Text>

      <Text style={styles.title}>Exercise Library</Text>

      <Text style={styles.subtitle}>
        Find the right exercise for your training.
      </Text>

      <TextInput
        style={styles.search}
        placeholder="Search all exercises..."
        placeholderTextColor={colors.textSecondary}
        value={search}
        onChangeText={setSearch}
      />

      {/* Collapsible filters */}
      <Pressable
        style={styles.filterToggle}
        onPress={() => setFiltersExpanded((previous) => !previous)}
      >
        <View style={styles.filterToggleLeft}>
          <Text style={styles.filterToggleText}>
            Filters
          </Text>

          {activeFilterCount > 0 && (
            <View style={styles.filterCountBadge}>
              <Text style={styles.filterCountText}>
                {activeFilterCount}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.filterToggleArrow}>
          {filtersExpanded ? "▲" : "▼"}
        </Text>
      </Pressable>

      {filtersExpanded && (
        <View style={styles.filtersContainer}>
          {renderFilter(
            "MUSCLE GROUP",
            bodyParts,
            selectedBodyPart,
            setSelectedBodyPart,
            (value) => value.replaceAll("_", " ")
          )}

          {renderFilter(
            "DIFFICULTY",
            difficulties,
            selectedDifficulty,
            setSelectedDifficulty
          )}

          {renderFilter(
            "EQUIPMENT",
            equipmentTypes,
            selectedEquipment,
            setSelectedEquipment,
            (value) => value.replaceAll("_", " ")
          )}
        </View>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={colors.primary}
          style={styles.loader}
        />
      ) : error ? (
        <View style={styles.messageContainer}>
          <Text style={styles.error}>{error}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={() => setRetryCount((value) => value + 1)}
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.resultsHeader}>
            <Text style={styles.count}>
              {exercises.length} loaded results
            </Text>

            <Pressable
              onPress={() => {
                setSearch("");
                setSelectedBodyPart("");
                setSelectedDifficulty("");
                setSelectedEquipment("");
              }}
            >
              <Text style={styles.clearFilters}>Clear filters</Text>
            </Pressable>
          </View>

          <FlatList
            data={exercises}
            keyExtractor={(item) => item.id}
            renderItem={renderExercise}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
            onEndReached={loadMoreExercises}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              loadingMore ? (
                <ActivityIndicator
                  size="large"
                  color={colors.primary}
                  style={{ marginVertical: 20 }}
                />
              ) : !hasMore && exercises.length > 0 ? (
                <Text style={styles.endText}>
                  All exercises loaded
                </Text>
              ) : null
            }
            ListEmptyComponent={
              <Text style={styles.empty}>
                No exercises found.
              </Text>
            }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 65,
    paddingHorizontal: 22,
  },
  logo: {
    color: colors.primary,
    fontSize: 25,
    fontWeight: "900",
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
    marginTop: 25,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 7,
    marginBottom: 22,
  },
  search: {
    backgroundColor: colors.backgroundElement,
    color: colors.text,
    padding: 16,
    borderRadius: 14,
    fontSize: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterToggle: {
    backgroundColor: colors.backgroundElement,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  filterToggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  filterToggleText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  filterCountBadge: {
    backgroundColor: colors.primary,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  filterCountText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "900",
  },
  filterToggleArrow: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: "800",
  },
  filtersContainer: {
    backgroundColor: colors.backgroundElement,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterSection: {
    marginBottom: 13,
  },
  filterTitle: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 9,
    letterSpacing: 1,
  },
  filterOptions: {
    gap: 8,
    paddingRight: 10,
  },
  filterButton: {
    backgroundColor: colors.background,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterButtonText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  filterButtonTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  resultsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 5,
    marginBottom: 12,
  },
  count: {
    color: colors.secondary,
    fontSize: 13,
    fontWeight: "700",
  },
  clearFilters: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: "600",
  },
  list: {
    paddingBottom: 35,
  },
  exerciseCard: {
    backgroundColor: colors.backgroundElement,
    padding: 18,
    borderRadius: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exerciseImage: {
    width: "100%",
    height: 190,
    backgroundColor: colors.background,
    borderRadius: 12,
    marginBottom: 15,
  },
  imagePlaceholder: {
    width: "100%",
    height: 190,
    backgroundColor: colors.background,
    borderRadius: 12,
    marginBottom: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
    flex: 1,
  },
  difficulty: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  bodyPart: {
    color: colors.secondary,
    fontSize: 12,
    marginTop: 9,
    textTransform: "capitalize",
  },
  description: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
  },
  cardBottom: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 13,
    paddingTop: 11,
  },
  equipment: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  loader: {
    marginTop: 60,
  },
  messageContainer: {
    alignItems: "center",
    marginTop: 40,
  },
  error: {
    color: "#F87171",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: colors.primary,
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  empty: {
    color: colors.textSecondary,
    textAlign: "center",
    marginTop: 40,
  },
  endText: {
    color: colors.textSecondary,
    textAlign: "center",
    fontSize: 12,
    marginVertical: 20,
  },
});
