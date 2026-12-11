@echo off
chcp 65001 >nul
cd /d "%~dp0"
git add -A
git diff --cached --quiet
if not %errorlevel%==0 (
  git commit -m "Update VALSHOP"
) else (
  echo No new changes to commit, pushing existing commits...
)
git push -u origin main
echo.
echo Done!
pause
