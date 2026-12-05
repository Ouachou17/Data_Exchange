
const API_URL =
  "http://10.0.2.2:8080/TranslatorProject/api/translator/translate";

export interface TranslationResponse {
  originalText: string;
  translatedText: string;
}

export async function login(
  username: string,
  password: string
): Promise<boolean> {
  const credentials = btoa(`${username}:${password}`);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${credentials}`,
      },
      body: JSON.stringify({ text: "" }),
    });

    return response.status === 400;
  } catch (error) {
    console.error("Login error:", error);
    return false;
  }
}

export async function translateText(
  text: string,
  username: string,
  password: string
): Promise<TranslationResponse> {
  const credentials = btoa(`${username}:${password}`);

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${credentials}`,
    },
    body: JSON.stringify({ text }),
  });

  if (response.status === 401) {
    throw new Error("Authentication required.");
  }

  if (response.status === 403) {
    throw new Error("You are not authorized.");
  }

  if (!response.ok) {
    throw new Error(`Server error: HTTP ${response.status}`);
  }

  return await response.json();
}
