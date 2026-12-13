@echo off
setlocal
rem Cerceve kaldirma: yalnizca Cerceve eklenti klasorunu siler. Baska hicbir seye dokunmaz.
set "HEDEF=%APPDATA%\Adobe\CEP\extensions\Cerceve"

if not exist "%HEDEF%" (
  echo Cerceve zaten kurulu degil / not installed.
  pause & exit /b 0
)
rmdir /s /q "%HEDEF%"
if exist "%HEDEF%" (
  echo [HATA/ERROR] Silinemedi / could not delete. Premiere'i kapat / close Premiere.
) else (
  echo Cerceve kaldirildi / removed.
)
pause
