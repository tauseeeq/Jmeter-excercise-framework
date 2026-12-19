#!/usr/bin/env sh
# Runs the test plan in non-GUI mode and builds the HTML dashboard.
# Usage:  ./run-tests.sh [extra JMeter options, e.g. -Jthreads=3 -Jloops=1]
# JMeter is taken from JMETER_HOME if set, otherwise from PATH.
set -e
cd "$(dirname "$0")"

if [ -n "$JMETER_HOME" ]; then
  JMETER="$JMETER_HOME/bin/jmeter"
else
  JMETER="jmeter"
fi

mkdir -p results

# -f deletes the previous results.jtl and results/html first, so old samples never mix into the report
"$JMETER" -n -f \
  -t "Jmeter-API Test Plan.jmx" \
  -q config/report.properties \
  -l results/results.jtl \
  -j results/jmeter.log \
  -e -o results/html \
  "$@"

echo
echo "Dashboard: $(pwd)/results/html/index.html"
