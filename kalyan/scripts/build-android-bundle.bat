@echo off
setlocal

set "ROOT=%~dp0.."

if not exist "C:\gradle" mkdir "C:\gradle"
if not exist "C:\tmp" mkdir "C:\tmp"

set GRADLE_USER_HOME=C:\gradle
set TEMP=C:\tmp
set TMP=C:\tmp
set GRADLE_OPTS=-Dgradle.user.home=C:\gradle -Djava.io.tmpdir=C:\tmp

call "%~dp0clean-android-native.bat"

cd /d "%ROOT%\android"
call gradlew.bat -g C:\gradle bundleRelease --no-daemon --no-build-cache %*

endlocal
