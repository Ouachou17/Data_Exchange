
<?php
session_start();

if (!isset($_SESSION["api_username"], $_SESSION["api_password"])) {
    header("Location: login.php");
    exit;
}

require_once "config.php";

$originalText = "";
$translatedText = "";
$error = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $originalText = trim($_POST["text"] ?? "");

    if ($originalText === "") {
        $error = "Please enter some text.";
    } else {

        $ch = curl_init(API_URL);

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode([
                "text" => $originalText
            ]),
            CURLOPT_HTTPHEADER => [
                "Content-Type: application/json",
                "Authorization: Basic " . base64_encode(
                    $_SESSION["api_username"] . ":" .
                    $_SESSION["api_password"]
                )
            ],
            CURLOPT_TIMEOUT => 60
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        if ($response === false) {
            $error = "Connection error: " . curl_error($ch);
        } else {
            $data = json_decode($response, true);

            if ($httpCode === 200) {
                $translatedText = $data["translatedText"] ?? "";
            } else {
                $error = $data["error"] ?? "API error: HTTP " . $httpCode;
            }
        }

        curl_close($ch);
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Darija Translator</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>

<div class="container">

    <header>
        <h1>Moroccan Darija Translator</h1>
        <p>Welcome, <?= htmlspecialchars($_SESSION["api_username"], ENT_QUOTES, "UTF-8") ?></p>
        <a href="logout.php">Logout</a>
    </header>

    <form method="POST">

        <label for="text">Text to translate</label>

        <textarea
            id="text"
            name="text"
            placeholder="Write something here..."
            required
        ><?= htmlspecialchars($originalText, ENT_QUOTES, "UTF-8") ?></textarea>

        <button type="submit">Translate to Darija</button>

    </form>

    <?php if ($translatedText !== ""): ?>
        <div class="result">
            <h3>Darija Translation</h3>
            <p dir="rtl">
                <?= htmlspecialchars($translatedText, ENT_QUOTES, "UTF-8") ?>
            </p>
        </div>
    <?php endif; ?>

    <?php if ($error !== ""): ?>
        <div class="error">
            <?= htmlspecialchars($error, ENT_QUOTES, "UTF-8") ?>
        </div>
    <?php endif; ?>

</div>

</body>
</html>
