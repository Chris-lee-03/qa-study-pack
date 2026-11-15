@echo off
chcp 65001 >nul
cd /d "%~dp0web"

set "PY="
if exist "%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe" set "PY=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\python\python.exe"
if not defined PY if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set "PY=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
if not defined PY where py >nul 2>nul && set "PY=py"
if not defined PY set "PY=python"

echo.
echo   正在生成手机扫码用的二维码...
pushd ..
"%PY%" "tools\make_qr.py" 8000
popd
echo.
echo   手机和电脑要连同一个 Wi-Fi；手机打不开的话，检查 Windows 防火墙有没有允许 Python 联网。
echo   这个窗口关掉，手机就连不上了（想长期用请把它传到免费托管，见 README 第二节）。
echo.
"%PY%" -m http.server 8000 --bind 0.0.0.0
