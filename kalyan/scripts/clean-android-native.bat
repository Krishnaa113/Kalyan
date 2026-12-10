@echo off
setlocal enabledelayedexpansion

set "ROOT=%~dp0.."
set "ANDROID=%ROOT%\android"

if not exist "C:\gradle" mkdir "C:\gradle"
if not exist "C:\tmp" mkdir "C:\tmp"
set GRADLE_USER_HOME=C:\gradle
set TEMP=C:\tmp
set TMP=C:\tmp
set GRADLE_OPTS=-Dgradle.user.home=C:\gradle -Djava.io.tmpdir=C:\tmp

echo [clean] Stopping Gradle daemons...
if exist "%ANDROID%\gradlew.bat" (
  pushd "%ANDROID%"
  call gradlew.bat -g C:\gradle --stop >nul 2>&1
  popd
)

echo [clean] Removing Android build folders...
if exist "%ANDROID%\app\build" rmdir /s /q "%ANDROID%\app\build"
if exist "%ANDROID%\app\.cxx" rmdir /s /q "%ANDROID%\app\.cxx"
if exist "%ANDROID%\build" rmdir /s /q "%ANDROID%\build"
if exist "%ANDROID%\.gradle" rmdir /s /q "%ANDROID%\.gradle"

echo [clean] Removing native CMake caches (.cxx)...
for /d %%D in ("%ROOT%\node_modules\*\android\.cxx") do (
  if exist "%%~D" (
    echo   deleting %%~D
    rmdir /s /q "%%~D" 2>nul
  )
)

for /d %%D in ("%ROOT%\node_modules\@*\*\android\.cxx") do (
  if exist "%%~D" (
    echo   deleting %%~D
    rmdir /s /q "%%~D" 2>nul
  )
)

echo [clean] Done.

endlocal
