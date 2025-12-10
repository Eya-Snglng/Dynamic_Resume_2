<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login - Resume CMS</title>
    <link rel="stylesheet" href="../css/base.css">
    <link rel="stylesheet" href="../css/main.css">
    <style>
        body {
            background: #0a0809;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            font-family: "montserrat-regular", sans-serif;
        }

        .login-container {
            background: #FFFFFF;
            padding: 4rem;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            max-width: 400px;
            width: 100%;
        }

        .login-container h1 {
            text-align: center;
            margin-bottom: 2rem;
            color: #0D0A0B;
            font-family: "librebaskerville-bold", serif;
        }

        .form-group {
            margin-bottom: 2rem;
        }

        .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            color: #0D0A0B;
            font-weight: bold;
        }

        .form-group input {
            width: 100%;
            padding: 1rem;
            border: 2px solid rgba(0, 0, 0, 0.15);
            border-radius: 4px;
            font-size: 1.5rem;
            transition: border-color 0.3s;
        }

        .form-group input:focus {
            outline: none;
            border-color: #862121;
        }

        .btn-login {
            width: 100%;
            padding: 1.2rem;
            background: #862121;
            color: #FFFFFF;
            border: none;
            border-radius: 4px;
            font-size: 1.4rem;
            font-weight: bold;
            cursor: pointer;
            transition: background 0.3s;
        }

        .btn-login:hover {
            background: #af2b2b;
        }

        .error-message {
            background: #ffd1d2;
            color: #e65153;
            padding: 1rem;
            border-radius: 4px;
            margin-bottom: 1.5rem;
            display: none;
        }

        .error-message.show {
            display: block;
        }
    </style>
</head>

<body>
    <div class="login-container">
        <h1>Admin Login</h1>
        <div class="error-message" id="errorMessage"></div>
        <form id="loginForm">
            <div class="form-group">
                <label for="username">Username</label>
                <input type="text" id="username" name="username" required autocomplete="username">
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" required autocomplete="current-password">
            </div>
            <button type="submit" class="btn-login">Login</button>
        </form>
    </div>

    <script src="../js/jquery-3.2.1.min.js"></script>
    <script>
        $(document).ready(function() {
            $('#loginForm').on('submit', function(e) {
                e.preventDefault();

                const username = $('#username').val();
                const password = $('#password').val();

                $.ajax({
                    url: 'api/login.php',
                    method: 'POST',
                    data: {
                        username: username,
                        password: password
                    },
                    dataType: 'json',
                    success: function(response) {
                        if (response.success) {
                            window.location.href = 'dashboard.php';
                        } else {
                            $('#errorMessage').text(response.message || 'Invalid credentials').addClass('show');
                        }
                    },
                    error: function() {
                        $('#errorMessage').text('An error occurred. Please try again.').addClass('show');
                    }
                });
            });
        });
    </script>
</body>

</html>