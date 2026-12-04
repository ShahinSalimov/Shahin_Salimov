@echo off
cd /d %~dp0
title Viral Factory
echo ============================================
echo   Viral Factory
echo   Bu pencereni BAGLAMAYIN - proqram onunla isleyir.
echo ============================================
echo.
if not exist .venv (
  echo [1/3] Python muhiti yaradilir...
  python -m venv .venv
)
call .venv\Scripts\activate
echo [2/3] Paketler yoxlanilir / qurasdirilir. Ilk defe 3-10 deqiqe cekir, gozleyin...
pip install --disable-pip-version-check -r requirements.txt
echo.
echo [3/3] Panel acilir: http://127.0.0.1:8770
python run.py
echo.
echo Proqram dayandi. Yuxaridaki xeta metnini Claude-a gonderin.
pause
