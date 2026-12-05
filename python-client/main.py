
import tkinter as tk
from tkinter import ttk, messagebox

import arabic_reshaper
from bidi.algorithm import get_display

from api_client import TranslatorAPI


class DarijaTranslatorApp:

    def __init__(self, root):
        self.root = root
        self.root.title("Moroccan Darija Translator")
        self.root.geometry("600x550")
        self.root.resizable(False, False)

        self.api = TranslatorAPI()
        self.current_translation = ""

        self.setup_styles()
        self.show_login()

    def setup_styles(self):
        self.style = ttk.Style()
        self.style.theme_use("clam")

        self.style.configure(
            "Title.TLabel",
            font=("Arial", 20, "bold"),
            foreground="#15803d"
        )

        self.style.configure(
            "Subtitle.TLabel",
            font=("Arial", 11),
            foreground="#64748b"
        )

        self.style.configure(
            "Green.TButton",
            font=("Arial", 11, "bold"),
            padding=10,
            background="#15803d",
            foreground="white"
        )

        self.style.map(
            "Green.TButton",
            background=[("active", "#166534")]
        )

    def clear_window(self):
        for widget in self.root.winfo_children():
            widget.destroy()

    # LOGIN SCREEN

    def show_login(self):
        self.clear_window()

        frame = ttk.Frame(self.root, padding=40)
        frame.pack(expand=True, fill="both")

        ttk.Label(
            frame,
            text="Darija Translator",
            style="Title.TLabel"
        ).pack(pady=(30, 10))

        ttk.Label(
            frame,
            text="Sign in to access the translator",
            style="Subtitle.TLabel"
        ).pack(pady=(0, 30))

        ttk.Label(
            frame,
            text="Username"
        ).pack(anchor="w")

        self.username_entry = ttk.Entry(frame, width=40)
        self.username_entry.pack(fill="x", pady=(5, 20))

        ttk.Label(
            frame,
            text="Password"
        ).pack(anchor="w")

        self.password_entry = ttk.Entry(
            frame,
            width=40,
            show="*"
        )
        self.password_entry.pack(fill="x", pady=(5, 25))

        ttk.Button(
            frame,
            text="Login",
            style="Green.TButton",
            command=self.login
        ).pack(fill="x")

        self.login_status = ttk.Label(
            frame,
            foreground="red"
        )
        self.login_status.pack(pady=15)

        self.username_entry.focus()

        self.root.bind(
            "<Return>",
            lambda event: self.login()
        )

    def login(self):
        username = self.username_entry.get().strip()
        password = self.password_entry.get()

        if not username or not password:
            self.login_status.config(
                text="Please enter your username and password."
            )
            return

        self.login_status.config(text="Authenticating...")
        self.root.update_idletasks()

        success, message = self.api.login(username, password)

        if success:
            self.show_translator()
        else:
            self.login_status.config(text=message)

    # TRANSLATOR SCREEN

    def show_translator(self):
        self.clear_window()
        self.root.unbind("<Return>")

        header = ttk.Frame(self.root, padding=20)
        header.pack(fill="x")

        ttk.Label(
            header,
            text="Moroccan Darija Translator",
            style="Title.TLabel"
        ).pack(side="left")

        ttk.Button(
            header,
            text="Logout",
            command=self.logout
        ).pack(side="right")

        main_frame = ttk.Frame(self.root, padding=25)
        main_frame.pack(fill="both", expand=True)

        # Source text

        ttk.Label(
            main_frame,
            text="Text to translate"
        ).pack(anchor="w", pady=(0, 8))

        self.source_text = tk.Text(
            main_frame,
            height=7,
            font=("Arial", 12),
            wrap="word",
            relief="solid",
            borderwidth=1
        )
        self.source_text.pack(fill="x", pady=(0, 15))

        # Translate button

        self.translate_button = ttk.Button(
            main_frame,
            text="Translate to Darija",
            style="Green.TButton",
            command=self.translate
        )
        self.translate_button.pack(fill="x", pady=(0, 20))

        # Translation result header

        result_header = ttk.Frame(main_frame)
        result_header.pack(fill="x")

        ttk.Label(
            result_header,
            text="Darija Translation"
        ).pack(side="left")

        ttk.Button(
            result_header,
            text="Copy",
            command=self.copy_translation
        ).pack(side="right")

        # Arabic result text

        self.result_text = tk.Text(
            main_frame,
            height=7,
            font=("Noto Naskh Arabic", 16),
            wrap="word",
            relief="solid",
            borderwidth=1
        )
        self.result_text.pack(fill="x", pady=10)

        self.result_text.tag_configure(
            "arabic",
            justify="right"
        )

        # Status

        self.status_label = ttk.Label(
            main_frame,
            text="Ready",
            foreground="#64748b"
        )
        self.status_label.pack(anchor="w", pady=5)

    # TRANSLATION

    def translate(self):
        text = self.source_text.get(
            "1.0",
            "end-1c"
        ).strip()

        if not text:
            messagebox.showwarning(
                "Empty text",
                "Please enter some text to translate."
            )
            return

        self.translate_button.config(state="disabled")
        self.status_label.config(text="Translating...")

        self.result_text.delete("1.0", tk.END)
        self.current_translation = ""

        self.root.update_idletasks()

        translated_text, error = self.api.translate(text)

        if error:
            self.status_label.config(text="Translation failed.")

            messagebox.showerror(
                "Translation Error",
                error
            )

        else:
            self.current_translation = translated_text or ""

            reshaped_text = arabic_reshaper.reshape(
                self.current_translation
            )

            display_text = get_display(reshaped_text)

            self.result_text.insert(
                "1.0",
                display_text,
                "arabic"
            )

            self.status_label.config(
                text="Translation completed."
            )

        self.translate_button.config(state="normal")

    # COPY TRANSLATION

    def copy_translation(self):
        if not self.current_translation:
            messagebox.showwarning(
                "Empty result",
                "There is no translation to copy."
            )
            return

        self.root.clipboard_clear()

        # Copy the original Arabic text, not the reshaped display text
        self.root.clipboard_append(
            self.current_translation
        )

        self.status_label.config(
            text="Translation copied!"
        )

    # LOGOUT

    def logout(self):
        self.api.session.auth = None
        self.current_translation = ""
        self.show_login()


if __name__ == "__main__":
    root = tk.Tk()
    app = DarijaTranslatorApp(root)
    root.mainloop()
