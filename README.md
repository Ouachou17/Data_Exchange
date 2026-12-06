# Moroccan Darija Translator

An LLM-powered RESTful web service that translates text into natural Moroccan Darija using Google's Gemini API. The project provides multiple clients, allowing users to translate text through a web browser, desktop application, or mobile application.

## Project Overview

Moroccan Darija is widely spoken in Morocco but is not always well supported by traditional translation tools. This project aims to make Darija translation more accessible through an AI-powered translation service.

The application uses a Java REST API to communicate with Google's Gemini model and provides several client applications that interact with the same backend.

### Backend Implementation

The backend is developed using Jakarta RESTful Web Services (JAX-RS).

The main REST resource is `TranslatorResource`, which exposes a `translate()` method responsible for receiving translation requests and returning the translated text.

The translation process is delegated to `GeminiService`, which communicates with Google's Gemini API.

The REST endpoint is protected using HTTP Basic Authentication, configured through Jakarta EE declarative security and the WildFly ApplicationRealm.

## Features

- **AI-powered translation:** Translate text into Moroccan Darija using Google Gemini.
- **RESTful API:** Expose translation functionality through a Jakarta REST API.
- **Authentication:** Protect API endpoints using HTTP Basic Authentication.
- **Chrome Extension:** Translate selected webpage text directly from the browser's side panel.
- **Automatic text selection:** Automatically capture selected webpage text and make it available in the extension.
- **Context menu integration:** Access translation functionality through the browser's right-click menu.
- **Voice-to-text:** Convert spoken input into text using the Web Speech API.
- **Text-to-speech:** Read original text and Darija translations aloud.
- **Voice-to-voice translation:** Recognize speech, translate it, and play the translated result.
- **Desktop Client:** A Python Tkinter application for translation.
- **PHP Client:** Access the translation service through a PHP application.
- **Mobile Client:** Access translation functionality through a React Native application.

## Architecture

The project follows a client-server architecture.

```text
                                                                                                     +---------------------+
                                                                                                     |    Google Gemini    |
                                                                                                     |       LLM API       |
                                                                                                     +----------^----------+
                                                                                                                |
                                                                                                     +----------v----------+
                                                                                                     |    Java Backend     |
                                                                                                     |                     |
                                                                                                     |   Jakarta REST API  |
                                                                                                     |  TranslatorResource |
                                                                                                     |    GeminiService    |
                                                                                                     |     Basic Auth      |
                                                                                                     +----------^----------+
                                                                                                                |
                                                                                                           HTTP / JSON
                                                                                                                |
                                                                                       +----------------+----------------+----------------+
                                                                                       |                |                |                |
                                                                                  +----v------+   +-----v------+   +-----v------+   +-----v------+
                                                                                  |  Chrome   |   |   Python   |   |    PHP     |   | React Native|
                                                                                  | Extension |   |   Client   |   |   Client   |   |   Client    |
                                                                                  +-----------+   +------------+   +------------+   +------------+  
```

All clients communicate independently with the same Java REST API. The backend handles authentication, sends translation requests to Gemini, and returns the translated text.

## Technologies Used

### Backend

- Java 21
- Jakarta REST (JAX-RS)
- Jakarta EE 10
- Maven
- WildFly Application Server
- Google Gemini API
- Gson
- dotenv-java

### Chrome Extension

- HTML5
- CSS3
- JavaScript
- Chrome Extension Manifest V3
- Chrome Side Panel API
- Web Speech API

### Desktop Application With Python

- Python
- Tkinter

### PHP Client

- PHP With HTML
- CSS

### Mobile Application

- React Native
- Expo

### Other Tools

- Eclipse IDE
- Postman or ApiDog
- Git and GitHub
- Android Studio

## Project Structure

```text
TranslatorProject/
|
+-- src/
|   +-- main/
|       +-- java/
|       |   +-- com/
|       |       +-- translator/
|       |           +-- ApplicationConfig.java
|       |           +-- TranslatorResource.java
|       |           +-- GeminiService.java
|       |
|       +-- webapp/
|           +-- WEB-INF/
|               +-- web.xml
|
+-- chrome-extension/
|   +-- manifest.json
|   +-- background.js
|   +-- content.js
|   +-- sidepanel.html
|   +-- sidepanel.css
|   +-- sidepanel.js
|
+-- python-client/
|
+-- php-client/
|
+-- mobile-client/
|
+-- .env.example
+-- .gitignore
+-- pom.xml
+-- README.md
```

## Installation and Configuration

### 1. Prerequisites

Make sure you have installed:

- Java JDK 21
- Apache Maven
- WildFly Application Server
- Git
- A Google Gemini API key

### 2. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git

cd TranslatorProject
```

### 3. Configure the Gemini API Key

The backend uses a Gemini API key to communicate with Google's Gemini API.

For the current WildFly deployment configuration, create a `.env` file inside the WildFly `bin` directory:

```bash
sudo nano /opt/wildfly/bin/.env
```

Add your API key:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Secure the configuration file:

```bash
sudo chmod 600 /opt/wildfly/bin/.env
```

### 4. Build the Backend

Run the following command from the project root:

```bash
mvn clean package
```

This generates the WAR file inside the `target/` directory.

### 5. Deploy to WildFly

Start WildFly and deploy the generated WAR file.

You can deploy through the WildFly management console or copy the WAR into the standalone deployments directory.

The backend will be available at:

```text
http://localhost:8080/TranslatorProject
```

### 6. Configure Authentication

The API uses HTTP Basic Authentication.

Create an application user through the WildFly `add-user` utility.

Configure the user with the `user` role, which is required to access the translation endpoint.

### 7. Test the REST API

**Endpoint:**

```http
POST http://localhost:8080/TranslatorProject/api/translator/translate
```

**Authentication:**

```text
Type: Basic Auth
Username: your_username
Password: your_password
```

**Request Body:**

```json
{
    "text": "Hello, how are you today?"
}
```

**Example Response:**

```json
{
    "originalText": "Hello, how are you today?",
    "translatedText": "السلام، كيداير اليوم؟"
}
```

The translated text is illustrative; actual output is generated by Gemini.

## Chrome Extension Installation

1. Open Google Chrome.
2. Navigate to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `chrome-extension` directory.
6. Open the extension from the Chrome toolbar.

### Using the Extension

- Select text on any webpage.
- The extension captures the selected text and makes it available in the side panel.
- Alternatively, right-click selected text and choose **Translate to Moroccan Darija**.
- Enter text manually if needed.
- Click **Translate to Darija**.
- Copy or listen to the translation.
- Use the microphone to translate spoken input.
- Read the original text or Darija translation aloud.

The voice features use the browser's Web Speech API. Recognition and pronunciation quality depend on browser and installed voice support.

## Client Applications

The project includes multiple client applications that communicate with the same REST API.

### Python Desktop Client

A desktop application developed using Python and Tkinter. It provides a graphical interface for entering text and displaying Darija translations.

### PHP Client

A PHP application providing a web-based interface for translation through the Java REST API.

### React Native Mobile Client

A mobile application developed with React Native and Expo, allowing users to access translation functionality from a mobile device.

Each client requires the Java backend to be running and accessible through its configured API URL.

Refer to the respective client directories for installation and execution instructions.

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/translator/translate` | Translate text into Moroccan Darija |

### Request Parameters

| Field | Type | Description |
|---|---|---|
| `text` | String | Text to translate |

### Response Fields

| Field | Type | Description |
|---|---|---|
| `originalText` | String | Original input text |
| `translatedText` | String | Generated Darija translation |

## Security

- HTTP Basic Authentication protects the translation endpoint.
- Gemini API credentials are stored outside the source code.
- The `.env` file is excluded from version control.
- The backend validates incoming translation requests.

For production deployment, HTTPS should be enabled and credentials should be handled securely.
