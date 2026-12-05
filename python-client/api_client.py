
import requests
from requests.auth import HTTPBasicAuth


class TranslatorAPI:

    API_URL = (
        "http://localhost:8080/TranslatorProject/"
        "api/translator/translate"
    )

    def __init__(self):
        self.session = requests.Session()

    def login(self, username, password):
        self.session.auth = HTTPBasicAuth(username, password)

        try:
            response = self.session.post(
                self.API_URL,
                json={"text": ""},
                timeout=15
            )

            if response.status_code == 400:
                return True, "Login successful."

            if response.status_code in (401, 403):
                self.session.auth = None
                return False, "Invalid username or password."

            self.session.auth = None
            return False, f"Server error: HTTP {response.status_code}"

        except requests.RequestException:
            self.session.auth = None
            return False, "Cannot connect to the Java server."

    def translate(self, text):
        try:
            response = self.session.post(
                self.API_URL,
                json={"text": text},
                timeout=60
            )

            if response.status_code == 401:
                return None, "Authentication required."

            if response.status_code == 403:
                return None, "You are not authorized."

            response.raise_for_status()

            data = response.json()
            return data.get("translatedText"), None

        except requests.RequestException as error:
            return None, f"Connection error: {error}"

        except ValueError:
            return None, "Invalid response from the server."
