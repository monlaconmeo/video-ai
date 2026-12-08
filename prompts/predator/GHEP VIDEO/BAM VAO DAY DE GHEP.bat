@echo off
chcp 65001 >nul
title Ghep video
where ffmpeg >nul 2>nul || (echo Khong tim thay ffmpeg. & pause & exit /b 1)
where node >nul 2>nul || (echo Khong tim thay node. & pause & exit /b 1)
node "%~dp0ghep.mjs" %*
if "%~1"=="" pause
