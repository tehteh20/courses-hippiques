# Cree la base "courses_hippiques" et l'utilisateur "hippique" dans le service MySQL80,
# sans connaitre ni modifier le mot de passe root.
# Principe : MySQL execute le fichier "init-file" au demarrage. On l'ajoute au my.ini,
# on redemarre le service une fois, puis on remet le my.ini d'origine.
# A lancer en administrateur.

#Requires -RunAsAdministrator
$ErrorActionPreference = "Stop"

$dossier = "C:\ProgramData\MySQL\MySQL Server 8.0"
$ini     = Join-Path $dossier "my.ini"
$sauve   = Join-Path $dossier "my.ini.avant-hippique"
$sql     = Join-Path $dossier "setup-hippique.sql"

Copy-Item (Join-Path $PSScriptRoot "setup-mysql.sql") $sql -Force
Copy-Item $ini $sauve -Force

try {
    $lignes = Get-Content $ini
    $sortie = foreach ($l in $lignes) {
        $l
        if ($l -match '^\[mysqld\]') { 'init-file="C:/ProgramData/MySQL/MySQL Server 8.0/setup-hippique.sql"' }
    }
    [IO.File]::WriteAllLines($ini, [string[]]$sortie)   # UTF-8 sans BOM, comme l'original

    Write-Host "Redemarrage de MySQL80 avec le script d'initialisation..."
    Restart-Service MySQL80
}
finally {
    # Remise en etat : my.ini d'origine, fichier SQL supprime
    Copy-Item $sauve $ini -Force
    Remove-Item $sauve, $sql -Force
}

Write-Host "Termine : base courses_hippiques + utilisateur hippique crees. my.ini restaure."
Start-Sleep -Seconds 4
