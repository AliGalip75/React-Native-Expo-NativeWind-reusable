import { PasswordCard } from "@/components/PasswordCard";
import { SearchBar } from "@/components/SearchBar";
import { Text } from "@/components/ui/text";
import { useVaultStore } from "@/lib/store/useVaultStore";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const { passwords, categories, searchPasswords, canAddPassword } =
    useVaultStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  // Filtered passwords based on search and category
  const filteredPasswords = useMemo(() => {
    let result = searchQuery ? searchPasswords(searchQuery) : passwords;

    if (selectedCategory !== null) {
      result = result.filter((p) => p.category_id === selectedCategory);
    }

    return result;
  }, [passwords, searchQuery, selectedCategory, searchPasswords]);

  const handlePasswordPress = useCallback((id: number) => {
    router.push(`/(main)/passwords/${id}` as any);
  }, []);

  const handleAddPassword = useCallback(() => {
    if (!canAddPassword()) {
      router.push("/paywall");
      return;
    }
    router.push("/(main)/passwords/new");
  }, [canAddPassword]);

  const getCategoryForPassword = useCallback(
    (categoryId: number | null) => {
      if (!categoryId) return undefined;
      return categories.find((c) => c.id === categoryId);
    },
    [categories],
  );

  return (
    <View className="flex-1 bg-background" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="px-4 pb-2 pt-4">
        <Text variant="h3" className="text-foreground">
          My Vault
        </Text>
        <Text variant="muted" className="mt-1">
          {passwords.length} password{passwords.length !== 1 ? "s" : ""} saved
        </Text>
      </View>

      {/* Search */}
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      {/* Category filter chips */}
      <View className="mb-3 px-4">
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ id: null, name: "All" }, ...categories]}
          keyExtractor={(item) => String(item.id ?? "all")}
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                setSelectedCategory(
                  item.id === selectedCategory
                    ? null
                    : (item.id as number | null),
                )
              }
              className={`mr-2 rounded-full px-4 py-2 ${
                (item.id === null && selectedCategory === null) ||
                item.id === selectedCategory
                  ? "bg-primary"
                  : "bg-secondary"
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  (item.id === null && selectedCategory === null) ||
                  item.id === selectedCategory
                    ? "text-primary-foreground"
                    : "text-secondary-foreground"
                }`}
              >
                {item.name}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {/* Password List */}
      <FlatList
        data={filteredPasswords}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
        renderItem={({ item }) => (
          <PasswordCard
            item={item}
            category={getCategoryForPassword(item.category_id)}
            onPress={handlePasswordPress}
          />
        )}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-evenly pt-10">
            <Text className="text-3xl">🔑</Text>
            <Text variant="h4" className="mt-2 text-foreground">
              No passwords yet
            </Text>
            <Text variant="muted" className="mt-2 text-center">
              Tap the + button to add your first password.
            </Text>
          </View>
        }
      />

      {/* FAB - Add Password */}
      <Pressable
        onPress={handleAddPassword}
        className="absolute bottom-8 right-6 h-14 w-14 items-center justify-center rounded-full bg-primary shadow-lg active:opacity-80"
      >
        <Text className="text-2xl font-bold text-primary-foreground">+</Text>
      </Pressable>
    </View>
  );
}
