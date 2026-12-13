@echo off
setlocal
rem Cerceve v2 kurulum: eklenti klasorunu CEP extensions altina kopyalar.
rem Baska eklentilere dokunmaz. PlayerDebugMode yalnizca 1 yapilir (kapatilmaz).

set "KAYNAK=%~dp0eklenti"
set "HEDEF=%APPDATA%\Adobe\CEP\extensions\Cerceve"

if not exist "%KAYNAK%\CSXS\manifest.xml" (
  echo [HATA] eklenti klasoru bulunamadi: %KAYNAK%
  pause & exit /b 1
)

tasklist /FI "IMAGENAME eq Adobe Premiere Pro.exe" | find /I "Adobe Premiere Pro.exe" >nul
if not errorlevel 1 echo [UYARI/WARNING] Premiere acik / Premiere is open: yeniden baslat / restart it.

for %%V in (10 11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%V" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul

if not exist "%APPDATA%\Adobe\CEP\extensions" mkdir "%APPDATA%\Adobe\CEP\extensions"
robocopy "%KAYNAK%" "%HEDEF%" /MIR /NFL /NDL /NJH /NJS /NP >nul
if errorlevel 8 (
  echo [HATA] Kopyalama basarisiz.
  pause & exit /b 1
)

echo.
echo Cerceve kuruldu / installed: %HEDEF%
echo Premiere'de / In Premiere: Pencere ^> Uzantilar ^> Cerceve  (Window ^> Extensions ^> Cerceve)
echo.
pause
