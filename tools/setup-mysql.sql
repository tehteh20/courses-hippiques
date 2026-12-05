-- Base et utilisateur du projet (executes une seule fois par MySQL au demarrage, via init-file)
CREATE DATABASE IF NOT EXISTS courses_hippiques CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'hippique'@'localhost' IDENTIFIED WITH mysql_native_password BY 'Hippique2026!';
CREATE USER IF NOT EXISTS 'hippique'@'127.0.0.1' IDENTIFIED WITH mysql_native_password BY 'Hippique2026!';
GRANT ALL PRIVILEGES ON courses_hippiques.* TO 'hippique'@'localhost';
GRANT ALL PRIVILEGES ON courses_hippiques.* TO 'hippique'@'127.0.0.1';
FLUSH PRIVILEGES;
