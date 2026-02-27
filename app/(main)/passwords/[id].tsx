import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { useVaultStore } from "@/lib/store/useVaultStore";
import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PasswordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const {
    passwords,
    categories,
    updatePasswordEntry,
    deletePasswordEntry,
    togglePasswordFavorite,
  } = useVaultStore();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState("");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const passwordData = passwords.find((p) => p.id === Number(id));

  useEffect(() => {
    if (passwordData) {
      setName(passwordData.name);
      setTitle(passwordData.title);
      setUsername(passwordData.username);
      setPassword(passwordData.password);
      setNotes(passwordData.notes ?? "");
      setCategoryId(passwordData.category_id);
    }
  }, [passwordData]);

  const handleCopy = useCallback(async (text: string, field: string) => {
    try {
      await Clipboard.setStringAsync(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (e) {
      // Clipboard not available
    }
  }, []);

  const handleSave = useCallback(() => {
    if (!name.trim() || !username.trim() || !password.trim()) {
      setError("App name, username and password are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const success = updatePasswordEntry(Number(id), {
        category_id: categoryId,
        name: name.trim(),
        title: title.trim() || name.trim(),
        username: username.trim(),
        password: password,
        notes: notes.trim() || null,
      });
      if (success) {
        setIsEditing(false);
      } else {
        setError("Failed to update password.");
      }
    } catch (e) {
      setError("An error occurred.");
    } finally {
      setLoading(false);
    }
  }, [
    id,
    name,
    title,
    username,
    password,
    notes,
    categoryId,
    updatePasswordEntry,
  ]);

  const handleConfirmDelete = useCallback(() => {
    try {
      const success = deletePasswordEntry(Number(id));
      if (success) {
        router.back();
      } else {
        setError("Failed to delete password.");
      }
    } catch (e) {
      setError("Failed to delete password.");
    }
  }, [id, deletePasswordEntry]);

  const handleToggleFavorite = useCallback(() => {
    try {
      togglePasswordFavorite(Number(id));
    } catch (e) {
      // Silent fail
    }
  }, [id, togglePasswordFavorite]);

  if (!passwordData) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text variant="muted">Password not found.</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: 40,
          paddingHorizontal: 16,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="mb-6 flex-row items-center justify-between">
          <Pressable onPress={() => router.back()}>
            <Text className="text-base text-primary">← Back</Text>
          </Pressable>
          <View className="flex-row gap-4">
            <Pressable onPress={handleToggleFavorite}>
              <Text className="text-xl">
                {passwordData.is_favorite ? "⭐" : "☆"}
              </Text>
            </Pressable>
            {!isEditing && (
              <Pressable onPress={() => setIsEditing(true)}>
                <Text className="text-base text-primary">Edit</Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* App Icon */}
        <View className="mb-6 items-center">
          <View
            className="mb-3 h-16 w-16 items-center justify-center rounded-2xl"
            style={{
              backgroundColor:
                categories.find((c) => c.id === categoryId)?.color ?? "#6366f1",
            }}
          >
            <Text className="text-2xl text-white">
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text variant="h3" className="text-foreground">
            {name}
          </Text>
        </View>

        {/* Fields */}
        <View className="gap-4">
          {isEditing ? (
            <>
              {/* Edit Mode */}
              <View>
                <Text variant="small" className="mb-2 text-muted-foreground">
                  App Name
                </Text>
                <Input value={name} onChangeText={setName} />
              </View>
              <View>
                <Text variant="small" className="mb-2 text-muted-foreground">
                  Title
                </Text>
                <Input value={title} onChangeText={setTitle} />
              </View>
              <View>
                <Text variant="small" className="mb-2 text-muted-foreground">
                  Username / Email
                </Text>
                <Input
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                />
              </View>
              <View>
                <Text variant="small" className="mb-2 text-muted-foreground">
                  Password
                </Text>
                <Input
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                />
              </View>
              <View>
                <Text variant="small" className="mb-2 text-muted-foreground">
                  Category
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Pressable
                      key={cat.id}
                      onPress={() =>
                        setCategoryId(categoryId === cat.id ? null : cat.id)
                      }
                      className={`rounded-full px-4 py-2 ${categoryId === cat.id ? "bg-primary" : "bg-secondary"}`}
                    >
                      <Text
                        className={`text-sm ${categoryId === cat.id ? "text-primary-foreground" : "text-secondary-foreground"}`}
                      >
                        {cat.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
              <View>
                <Text variant="small" className="mb-2 text-muted-foreground">
                  Notes
                </Text>
                <Input
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={3}
                  className="h-24"
                  style={{ textAlignVertical: "top" }}
                />
              </View>

              {error ? (
                <View className="rounded-lg bg-destructive/10 px-4 py-3">
                  <Text className="text-sm text-destructive">{error}</Text>
                </View>
              ) : null}

              <View className="flex-row gap-3">
                <Button
                  variant="outline"
                  onPress={() => {
                    setIsEditing(false);
                    if (passwordData) {
                      setName(passwordData.name);
                      setTitle(passwordData.title);
                      setUsername(passwordData.username);
                      setPassword(passwordData.password);
                      setNotes(passwordData.notes ?? "");
                      setCategoryId(passwordData.category_id);
                    }
                  }}
                  className="flex-1"
                >
                  <Text>Cancel</Text>
                </Button>
                <Button
                  onPress={handleSave}
                  disabled={loading}
                  className="flex-1"
                >
                  <Text>{loading ? "Saving..." : "Save"}</Text>
                </Button>
              </View>
            </>
          ) : (
            <>
              {/* View Mode */}
              <View className="rounded-xl border border-border bg-card p-4">
                <Text variant="small" className="mb-1 text-muted-foreground">
                  Username / Email
                </Text>
                <View className="flex-row items-center justify-between">
                  <Text className="text-base text-foreground">{username}</Text>
                  <Pressable onPress={() => handleCopy(username, "username")}>
                    <Text className="text-sm text-primary">
                      {copiedField === "username" ? "✓ Copied" : "Copy"}
                    </Text>
                  </Pressable>
                </View>
              </View>

              <View className="rounded-xl border border-border bg-card p-4">
                <Text variant="small" className="mb-1 text-muted-foreground">
                  Password
                </Text>
                <View className="flex-row items-center justify-between">
                  <Text className="flex-1 text-base text-foreground">
                    {showPassword ? password : "••••••••••"}
                  </Text>
                  <View className="flex-row gap-3">
                    <Pressable onPress={() => setShowPassword(!showPassword)}>
                      <Text className="text-sm text-primary">
                        {showPassword ? "Hide" : "Show"}
                      </Text>
                    </Pressable>
                    <Pressable onPress={() => handleCopy(password, "password")}>
                      <Text className="text-sm text-primary">
                        {copiedField === "password" ? "✓ Copied" : "Copy"}
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              {notes ? (
                <View className="rounded-xl border border-border bg-card p-4">
                  <Text variant="small" className="mb-1 text-muted-foreground">
                    Notes
                  </Text>
                  <Text className="text-base text-foreground">{notes}</Text>
                </View>
              ) : null}

              {error ? (
                <View className="rounded-lg bg-destructive/10 px-4 py-3">
                  <Text className="text-sm text-destructive">{error}</Text>
                </View>
              ) : null}

              {/* Delete Confirmation Dialog */}
              <AlertDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
              >
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    onPress={() => setDeleteDialogOpen(true)}
                    className="mt-2"
                  >
                    <Text>Delete Password</Text>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Password?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This password will be
                      permanently removed from your vault.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>
                      <Text>Cancel</Text>
                    </AlertDialogCancel>
                    <AlertDialogAction onPress={handleConfirmDelete}>
                      <Text>Delete</Text>
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
