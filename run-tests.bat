@echo off
rem Runs the test plan in non-GUI mode and builds the HTML dashboard.
rem Usage:  run-tests.bat [extra JMeter options, e.g. -Jthreads=3 -Jloops=1]
rem JMeter is taken from JMETER_HOME if set, otherwise from PATH.

setlocal
cd /d "%~dp0"

if defined JMETER_HOME (
  set "JMETER=%JMETER_HOME%\bin\jmeter.bat"
) else (
  set "JMETER=jmeter.bat"
)

if not exist results mkdir results

rem -f deletes the previous results.jtl and results\html first, so old samples never mix into the report
call "%JMETER%" -n -f ^
  -t "Jmeter-API Test Plan.jmx" ^
  -q config\report.properties ^
  -l results\results.jtl ^
  -j results\jmeter.log ^
  -e -o results\html ^
  %*

set EXIT_CODE=%ERRORLEVEL%
echo.
echo Dashboard: %~dp0results\html\index.html
exit /b %EXIT_CODE%
