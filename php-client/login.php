
<?php
session_start();

if (isset($_SESSION["api_username"])) {
    header("Location: translator.php");
    exit;
}

$error = "";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $username = trim($_POST["username"] ?? "");
    $password = $_POST["password"] ?? "";

    if ($username === "" || $password === "") {
        $error = "Please enter your username and password.";
    } else {

        // Verify credentials through the Java REST API.
        require_once "config.php";

        $ch = curl_init(API_URL);

        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode([
                "text" => "Hello"
            ]),
            CURLOPT_HTTPHEADER => [
                "Content-Type: application/json",
                "Authorization: Basic " . base64_encode(
                    $username . ":" . $password
                )
            ],
            CURLOPT_TIMEOUT => 30
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

        if ($response === false) {
            $error = "Cannot connect to the translation server.";
        } elseif ($httpCode === 200) {

            session_regenerate_id(true);

            $_SESSION["api_username"] = $username;
            $_SESSION["api_password"] = $password;

            header("Location: translator.php");
            exit;

        } elseif ($httpCode === 401 || $httpCode === 403) {
            $error = "Invalid username or password.";
        } else {
            $error = "Server error. HTTP " . $httpCode;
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
    <title>Login - Darija Translator</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>

<div class="login-container">

    <h1>Darija Translator</h1>
    <p>Sign in to access the translator</p>

    <?php if ($error): ?>
        <div class="error">
            <?= htmlspecialchars($error, ENT_QUOTES, "UTF-8") ?>
        </div>
    <?php endif; ?>

    <form method="POST">

        <label>Username</label>
        <input type="text" name="username" required>

        <label>Password</label>
        <input type="password" name="password" required>
		<br />

        <button type="submit">Login</button>

    </form>

</div>

</body>
</html>
