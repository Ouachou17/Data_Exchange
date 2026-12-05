package com.translator;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;

import io.github.cdimascio.dotenv.Dotenv;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

public class GeminiService {

    private static final String API_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/"
            + "gemini-3.5-flash-lite:generateContent";

    private static final Gson GSON = new Gson();

    private static final HttpClient CLIENT = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    private static final String API_KEY = loadApiKey();

    // Load API key from environment first, then .env
    private static String loadApiKey() {

        String environmentKey = System.getenv("GEMINI_API_KEY");

        if (environmentKey != null && !environmentKey.isBlank()) {
            return environmentKey.trim();
        }


        Dotenv dotenv = Dotenv.configure()
                .ignoreIfMissing()
                .load();

        String dotenvKey = dotenv.get("GEMINI_API_KEY");

        return dotenvKey == null ? null : dotenvKey.trim();
    }

    public String translate(String text) throws InterruptedException {

        if (API_KEY == null || API_KEY.isBlank()) {
            throw new IllegalStateException(
                    "Gemini API key is not configured."
            );
        }

        String prompt = """
                You are a professional Moroccan Darija translator.

                Translate the following text into natural, everyday
                Moroccan Darija (الدارجة المغربية).

                Use Arabic script.

                Do not explain the translation.
                Do not provide alternatives or examples.
                Return only the translated text.

                Text:
                """ + text;

        // Build Gemini request JSON
        JsonObject textPart = new JsonObject();
        textPart.addProperty("text", prompt);

        JsonArray parts = new JsonArray();
        parts.add(textPart);

        JsonObject content = new JsonObject();
        content.add("parts", parts);

        JsonArray contents = new JsonArray();
        contents.add(content);

        JsonObject requestBody = new JsonObject();
        requestBody.add("contents", contents);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(API_URL))
                .timeout(Duration.ofSeconds(60))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", API_KEY)
                .POST(HttpRequest.BodyPublishers.ofString(
                        GSON.toJson(requestBody)
                ))
                .build();

        HttpResponse<String> response;

        try {
            response = CLIENT.send(
                    request,
                    HttpResponse.BodyHandlers.ofString()
            );

        } catch (IOException e) {
            throw new GeminiApiException(
                    "Could not communicate with Gemini.",
                    e
            );
        }

        // Check Gemini HTTP status
        if (response.statusCode() < 200 ||
                response.statusCode() >= 300) {

            throw new GeminiApiException(
                    "Gemini returned HTTP status: "
                    + response.statusCode()
            );
        }

        return extractTranslation(response.body());
    }

    private String extractTranslation(String responseBody) {

        try {
            JsonObject root = JsonParser.parseString(responseBody)
                    .getAsJsonObject();

            JsonArray candidates = root.getAsJsonArray("candidates");

            if (candidates == null || candidates.isEmpty()) {
                throw new GeminiApiException(
                        "Gemini returned no candidates."
                );
            }

            JsonObject candidate = candidates.get(0).getAsJsonObject();

            JsonObject content = candidate.getAsJsonObject("content");

            if (content == null) {
                throw new GeminiApiException(
                        "Gemini response has no content."
                );
            }

            JsonArray parts = content.getAsJsonArray("parts");

            if (parts == null || parts.isEmpty()) {
                throw new GeminiApiException(
                        "Gemini response has no text parts."
                );
            }

            StringBuilder translatedText = new StringBuilder();

            for (JsonElement element : parts) {

                if (!element.isJsonObject()) {
                    continue;
                }

                JsonObject part = element.getAsJsonObject();

                // Ignore Gemini thinking parts
                JsonElement thought = part.get("thought");

                if (thought != null &&
                        thought.isJsonPrimitive() &&
                        thought.getAsJsonPrimitive().isBoolean() &&
                        thought.getAsBoolean()) {

                    continue;
                }

                JsonElement textElement = part.get("text");

                if (textElement != null &&
                        textElement.isJsonPrimitive()) {

                    translatedText.append(textElement.getAsString());
                }
            }

            String result = translatedText.toString().trim();

            if (result.isEmpty()) {
                throw new GeminiApiException(
                        "Gemini returned an empty translation."
                );
            }

            return result;

        } catch (GeminiApiException e) {
            throw e;

        } catch (RuntimeException e) {
            throw new GeminiApiException(
                    "Could not parse Gemini response.",
                    e
            );
        }
    }

    // Custom exception for upstream Gemini failures
    public static class GeminiApiException extends RuntimeException {

        public GeminiApiException(String message) {
            super(message);
        }

        public GeminiApiException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}