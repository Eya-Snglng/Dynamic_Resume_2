<?php
require_once '../config/session.php';
requireLogin();
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - Resume CMS</title>
    <link rel="stylesheet" href="../css/base.css">
    <link rel="stylesheet" href="../css/main.css">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            background: #f1f1f1;
            font-family: "montserrat-regular", sans-serif;
        }

        .dashboard-container {
            display: flex;
            min-height: 100vh;
        }

        .sidebar {
            width: 250px;
            background: #0D0A0B;
            color: #FFFFFF;
            padding: 2rem;
            position: fixed;
            height: 100vh;
            overflow-y: auto;
        }

        .sidebar h2 {
            margin-bottom: 2rem;
            color: #862121;
            font-family: "librebaskerville-bold", serif;
        }

        .sidebar nav ul {
            list-style: none;
        }

        .sidebar nav ul li {
            margin-bottom: 1rem;
        }

        .sidebar nav ul li a {
            color: #FFFFFF;
            text-decoration: none;
            display: block;
            padding: 1rem;
            border-radius: 4px;
            transition: background 0.3s;
        }

        .sidebar nav ul li a:hover,
        .sidebar nav ul li a.active {
            background: #862121;
        }

        .main-content {
            margin-left: 250px;
            flex: 1;
            padding: 2rem;
        }

        .header {
            background: #FFFFFF;
            padding: 1.5rem 2rem;
            margin-bottom: 2rem;
            border-radius: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .header h1 {
            color: #0D0A0B;
            font-family: "librebaskerville-bold", serif;
        }

        .btn-logout {
            background: #862121;
            color: #FFFFFF;
            padding: 0.8rem 1.5rem;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
        }

        .btn-logout:hover {
            background: #af2b2b;
        }

        .content-section {
            background: #FFFFFF;
            padding: 2rem;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
            display: none;
        }

        .content-section.active {
            display: block;
        }

        .section-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 2rem;
        }

        .section-header h2 {
            color: #0D0A0B;
            font-family: "librebaskerville-bold", serif;
        }

        .btn-primary {
            background: #862121;
            color: #FFFFFF;
            padding: 0.8rem 1.5rem;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
        }

        .btn-primary:hover {
            background: #af2b2b;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 1rem;
        }

        table th,
        table td {
            padding: 1rem;
            text-align: left;
            border-bottom: 1px solid #E8E8E8;
        }

        table th {
            background: #f1f1f1;
            font-weight: bold;
            color: #0D0A0B;
        }

        .btn-edit,
        .btn-delete {
            padding: 0.5rem 1rem;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            margin-right: 0.5rem;
            text-decoration: none;
            display: inline-block;
        }

        .btn-edit {
            background: #191A3F;
            color: #FFFFFF;
        }

        .btn-delete {
            background: #e65153;
            color: #FFFFFF;
        }

        .btn-edit:hover {
            background: #2d462c;
        }

        .btn-delete:hover {
            background: #c93e40;
        }

        .modal {
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
        }

        .modal-content {
            background: #FFFFFF;
            margin: 5% auto;
            padding: 2rem;
            border-radius: 8px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
        }

        .form-group {
            margin-bottom: 1.5rem;
        }

        .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            color: #0D0A0B;
            font-weight: bold;
        }

        .form-group input,
        .form-group textarea,
        .form-group select {
            width: 100%;
            padding: 0.8rem;
            border: 2px solid rgba(0, 0, 0, 0.15);
            border-radius: 4px;
            font-size: 1.4rem;
        }

        .form-group textarea {
            min-height: 100px;
        }

        .modal-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
        }

        .close {
            font-size: 2rem;
            cursor: pointer;
            color: #862121;
        }

        .close:hover {
            color: #af2b2b;
        }

        .alert {
            padding: 1rem;
            border-radius: 4px;
            margin-bottom: 1rem;
            display: none;
        }

        .alert.success {
            background: #c8e675;
            color: #758c36;
        }

        .alert.error {
            background: #ffd1d2;
            color: #e65153;
        }
    </style>
</head>

<body>
    <div class="dashboard-container">
        <div class="sidebar">
            <h2>Resume CMS</h2>
            <nav>
                <ul>
                    <li><a href="#" class="nav-link active" data-section="about">About Section</a></li>
                    <li><a href="#" class="nav-link" data-section="skills">Technical Skills</a></li>
                    <li><a href="#" class="nav-link" data-section="work-experience">Work Experience</a></li>
                    <li><a href="#" class="nav-link" data-section="projects">Career Projects</a></li>
                    <li><a href="#" class="nav-link" data-section="education">Education & Certifications</a></li>
                    <li><a href="#" class="nav-link" data-section="media">Media Management</a></li>
                    <li><a href="#" class="nav-link" data-section="testimonials">Testimonials</a></li>
                    <li><a href="#" class="nav-link" data-section="stats">Statistics</a></li>
                </ul>
            </nav>
        </div>
        <div class="main-content">
            <div class="header">
                <h1>Admin Dashboard</h1>
                <a href="api/logout.php" class="btn-logout">Logout</a>
            </div>

            <div id="alertContainer"></div>

            <!-- About Section -->
            <div id="about-section" class="content-section active">
                <div class="section-header">
                    <h2>About/Personal Section</h2>
                </div>
                <div id="about-content"></div>
            </div>

            <!-- Skills Section -->
            <div id="skills-section" class="content-section">
                <div class="section-header">
                    <h2>Technical Skills</h2>
                </div>
                <div id="skills-content"></div>
            </div>

            <!-- Work Experience Section -->
            <div id="work-experience-section" class="content-section">
                <div class="section-header">
                    <h2>Work Experience</h2>
                </div>
                <div id="work-experience-content"></div>
            </div>

            <!-- Projects Section -->
            <div id="projects-section" class="content-section">
                <div class="section-header">
                    <h2>Career Projects</h2>
                </div>
                <div id="projects-content"></div>
            </div>

            <!-- Education Section -->
            <div id="education-section" class="content-section">
                <div class="section-header">
                    <h2>Education & Certifications</h2>
                </div>
                <div id="education-content"></div>
            </div>

            <!-- Media Section -->
            <div id="media-section" class="content-section">
                <div class="section-header">
                    <h2>Media Management</h2>
                </div>
                <div id="media-content"></div>
            </div>

            <!-- Testimonials Section -->
            <div id="testimonials-section" class="content-section">
                <div class="section-header">
                    <h2>Testimonials</h2>
                </div>
                <div id="testimonials-content"></div>
            </div>

            <!-- Stats Section -->
            <div id="stats-section" class="content-section">
                <div class="section-header">
                    <h2>Statistics</h2>
                </div>
                <div id="stats-content"></div>
            </div>
        </div>
    </div>

    <!-- Modals will be inserted here dynamically -->
    <div id="modalContainer"></div>

    <script src="../js/jquery-3.2.1.min.js"></script>
    <script src="js/dashboard.js"></script>
</body>

</html>