@echo off
setlocal
title Lam mo video
where ffmpeg >nul 2>nul
if errorlevel 1 goto noff
if "%~1"=="" goto help
if defined LEVEL goto set%LEVEL%
echo.
echo   1 = nhieu manh, nhan vat mo    2 = cuc nhieu    3 = nhieu nhe    4 = mo min, khong nhieu
echo.
choice /C 1234 /N /T 20 /D 1 /M "Chon muc 1 den 4 (tu chon 1 sau 20 giay): "
if errorlevel 4 goto set4
if errorlevel 3 goto set3
if errorlevel 2 goto set2
:set1
set "L=nhieu1" & set "W=200" & set "N=34" & set "C=12" & set "G=0.8"
goto run
:set2
set "L=nhieu2" & set "W=140" & set "N=44" & set "C=16" & set "G=1.1"
goto run
:set3
set "L=nhieu3" & set "W=360" & set "N=18" & set "C=8" & set "G=0.4"
goto run
:set4
set "L=mo"
:run
if "%~1"=="" goto done
call :one "%~1"
shift
goto run

:one
set "OUT=%~dp1da lam mo"
if not exist "%OUT%" mkdir "%OUT%"
echo Dang lam: "%~nx1"
if "%L%"=="mo" goto soft
ffmpeg -v error -nostdin -y -i "%~1" -vf "scale=%W%:-2:flags=area,hqdn3d=8:8:10:10,eq=saturation=0.35:contrast=0.8:brightness='0.018*sin(n*1.9)+0.012*sin(n*0.7)':eval=frame,colorlevels=romin=0.08:gomin=0.08:bomin=0.075:romax=0.9:gomax=0.89:bomax=0.86,scale=360:-2:flags=bicubic,gblur=sigma=%G%,chromashift=cbh=4:crh=-4,noise=c0s=%N%:c0f=t:c1s=%C%:c1f=t:c2s=%C%:c2f=t,scale=720:-16:flags=bilinear,drawgrid=w=0:h=4:t=1:color=black@0.14" -c:v libx264 -preset medium -crf 21 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -af "highpass=f=120,lowpass=f=5000" -c:a aac -b:a 96k -ar 44100 "%OUT%\%~n1_%L%.mp4"
if errorlevel 1 goto bad
echo   Xong.
exit /b 0
:soft
ffmpeg -v error -nostdin -y -i "%~1" -vf "scale=360:-2:flags=area,hqdn3d=4:4:6:6,scale=720:-16:flags=bicubic,gblur=sigma=0.8,eq=saturation=0.75:contrast=0.88:brightness=-0.01,colorlevels=romin=0.05:gomin=0.055:bomin=0.06:romax=0.93:gomax=0.93:bomax=0.93,noise=alls=2:allf=t" -c:v libx264 -preset medium -crf 25 -maxrate 900k -bufsize 1800k -pix_fmt yuv420p -c:a aac -b:a 64k -ar 44100 "%OUT%\%~n1_%L%.mp4"
if errorlevel 1 goto bad
echo   Xong.
exit /b 0
:bad
echo   LOI: khong lam duoc file nay.
exit /b 1

:help
echo Keo tha 1 hoac nhieu file video vao bieu tuong file nay.
goto end
:noff
echo Khong tim thay ffmpeg.
goto end
:done
echo.
echo Video moi nam trong thu muc "da lam mo", canh video goc.
:end
if not defined LEVEL pause
