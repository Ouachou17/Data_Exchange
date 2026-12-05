package com.translator;

import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.Map;

@Path("/translator")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class TranslatorResource {

    // Request JSON: {"text": "Hello"}
    public record TranslationRequest(String text) {}

    // Response JSON
    public record TranslationResponse(
            String originalText,
            String translatedText
    ) {}

    private final GeminiService geminiService = new GeminiService();

    @POST
    @Path("/translate")
    public Response translate(TranslationRequest request) {

        // Validate request
        if (request == null ||
                request.text() == null ||
                request.text().isBlank()) {

            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of(
                            "error", "Text cannot be empty."
                    ))
                    .build();
        }

        try {
            String translatedText =
                    geminiService.translate(request.text().trim());

            TranslationResponse response =
                    new TranslationResponse(
                            request.text(),
                            translatedText
                    );

            return Response.ok(response).build();

        } catch (IllegalStateException e) {

            // Missing API key or server configuration problem
            return Response.status(
                    Response.Status.INTERNAL_SERVER_ERROR
            ).entity(Map.of(
                    "error", "Translation service is not configured."
            )).build();

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            return Response.status(
                    Response.Status.INTERNAL_SERVER_ERROR
            ).entity(Map.of(
                    "error", "Translation request was interrupted."
            )).build();

        } catch (GeminiService.GeminiApiException e) {

            // Gemini API failure
            return Response.status(
                    Response.Status.BAD_GATEWAY
            ).entity(Map.of(
                    "error", "The translation provider could not process the request."
            )).build();
        }
    }
}