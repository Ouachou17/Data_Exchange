
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { translateText } from "../services/api";

export default function TranslatorScreen() {
  const { username, password } = useLocalSearchParams<{
    username: string;
    password: string;
  }>();

  const [inputText, setInputText] = useState("");
  const [translation, setTranslation] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      Alert.alert("Empty text", "Please enter some text to translate.");
      return;
    }

    if (!username || !password) {
      Alert.alert("Authentication error", "Please log in again.");
      router.replace("/login");
      return;
    }

    setLoading(true);
    setTranslation("");

    try {
      const result = await translateText(
        inputText.trim(),
        username,
        password
      );

      setTranslation(result.translatedText);
    } catch (error) {
      Alert.alert(
        "Translation Error",
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!translation) {
      Alert.alert("Empty result", "There is no translation to copy.");
      return;
    }

    await Clipboard.setStringAsync(translation);
    Alert.alert("Copied", "Translation copied successfully!");
  };

  const handleLogout = () => {
    router.replace("/login");
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Darija Translator</Text>
          <Text style={styles.subtitle}>Moroccan Arabic Translator</Text>
        </View>

        <TouchableOpacity onPress={handleLogout}>
          <Text style={styles.logout}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Text to translate</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your English or French text..."
        multiline
        textAlignVertical="top"
        value={inputText}
        onChangeText={setInputText}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.disabledButton]}
        onPress={handleTranslate}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Translate to Darija</Text>
        )}
      </TouchableOpacity>

      <View style={styles.resultHeader}>
        <Text style={styles.label}>Darija Translation</Text>

        <TouchableOpacity onPress={handleCopy}>
          <Text style={styles.copy}>Copy</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultBox}>
        <Text style={styles.translation} selectable>
          {translation || "Your translation will appear here..."}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0fdf4",
  },
  content: {
    padding: 22,
    paddingTop: 55,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 35,
  },
  title: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#15803d",
  },
  subtitle: {
    color: "#64748b",
    marginTop: 5,
  },
  logout: {
    color: "#dc2626",
    fontWeight: "bold",
    fontSize: 14,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#334155",
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    padding: 15,
    height: 150,
    fontSize: 15,
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#15803d",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: 16,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
  },
  copy: {
    color: "#15803d",
    fontWeight: "bold",
    marginBottom: 10,
  },
  resultBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    minHeight: 150,
    padding: 18,
  },
  translation: {
    fontSize: 21,
    color: "#1e293b",
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 38,
  },
});
