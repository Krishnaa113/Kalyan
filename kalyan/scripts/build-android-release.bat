@echo off
setlocal

set "ROOT=%~dp0.."

REM Force short paths — Cursor sets TEMP/GRADLE_USER_HOME to cursor-sandbox-cache which breaks native builds.
if not exist "C:\gradle" mkdir "C:\gradle"
if not exist "C:\tmp" mkdir "C:\tmp"

set GRADLE_USER_HOME=C:\gradle
set TEMP=C:\tmp
set TMP=C:\tmp
set GRADLE_OPTS=-Dgradle.user.home=C:\gradle -Djava.io.tmpdir=C:\tmp

echo [release] GRADLE_USER_HOME=%GRADLE_USER_HOME%
echo [release] TEMP=%TEMP%

echo [release] Cleaning stale native build caches...
call "%~dp0clean-android-native.bat"
if errorlevel 1 exit /b 1

cd /d "%ROOT%\android"
echo [release] Building release APK...
call gradlew.bat -g C:\gradle assembleRelease --no-daemon --no-build-cache %*
set BUILD_EXIT=%ERRORLEVEL%

if %BUILD_EXIT% neq 0 (
  echo.
  echo Build failed.
  echo If the error mentions "Filename longer than 260 characters" or "cursor-sandbox-cache":
  echo  1. Run this in Windows PowerShell OUTSIDE Cursor ^(Win+X - Terminal^)
  echo  2. Or move the project to C:\kalyan ^(shorter path^)
  echo  3. Enable long paths: Win+R - gpedit.msc - Computer Config - Admin Templates
  echo     - System - Filesystem - "Enable Win32 long paths" = Enabled
  exit /b %BUILD_EXIT%
)

echo.
echo Release APK:
echo   %ROOT%\android\app\build\outputs\apk\release\
exit /b 0

endlocal
