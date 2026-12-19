# AutomationExercise — JMeter Performance Test

A small JMeter performance-testing setup for the public practice site [automationexercise.com](https://automationexercise.com). It covers its REST API (signup, login) and two browser flows captured from DevTools (add to cart, full checkout), with a light load of **10 concurrent users**.

## Contents

```
jmeter/
├── Jmeter-API Test Plan.jmx         # the test plan
├── config/
│   └── report.properties            # results-file fields + HTML dashboard settings (loaded with -q)
├── run-tests.bat                     # one-command run on Windows
├── run-tests.sh                      # one-command run on macOS / Linux
└── results/
    ├── results.jtl                   # raw results of the last run (CSV)
    └── html/index.html               # HTML dashboard of the last run
```

## Test plan structure

The four thread groups run in parallel. Settings that apply to the whole plan are defined once at the top:

- **User Defined Variables**: every value you can change from the command line (see [Parameters](#parameters)).
- **HTTP Request Defaults**: protocol, host and timeouts (connect 10s, response 30s), so each request defines only its method and path.
- **HTTP Cookie Manager**: one session per virtual user, cleared on every loop.
- **Summary Report** and **View Results Tree** listeners, for GUI debugging only. Neither writes a file; command-line runs write `results/results.jtl` instead.

| Thread group | Users | Flow | Assertions |
|---|---|---|---|
| **Signup API** | `THREADS` (3) | `POST /api/createAccount` with a unique email | HTTP 200; JSON `responseCode == 201`; body contains `User created!`; response under 8s |
| **Login API** | `THREADS` (3) | Creates its own user, then `POST /api/verifyLogin` with valid credentials, then with an unknown email (negative test) | Valid: HTTP 200, `responseCode == 200`, `User exists!`. Invalid: `responseCode == 404`, `User not found!` |
| **Add To Cart Flow** | `THREADS` (3) | Captured from DevTools, grouped in the transaction **Add two products to cart**: `GET /` (starts the session), then `GET /add_to_cart/1` (Blue Top) and `GET /add_to_cart/2` (Men Tshirt) sent as AJAX, then `GET /view_cart` | HTTP 200 on every step; the cart page contains `Blue Top` and `Men Tshirt` |
| **Website Checkout Flow (bonus)** | 1 (fixed) | Full checkout through the website forms, each security token extracted from the previous page: `GET /login`, `POST /signup` (name and email), `POST /signup` (account details), `GET /add_to_cart/1`, `GET /checkout`, `POST /payment` | Each page's expected text: `Enter Account Information`, `Account Created!`, `Address Details`, `Order Placed!` |

**Load:** 3 + 3 + 3 + 1 = **10 concurrent users**. Each group ramps up over 3s, with a random think time of 200–500 ms between requests, and runs 1 loop by default.

## Parameters

Change any of these with `-J<name>=<value>`, without editing the `.jmx`:

| Property | Default | Meaning |
|---|---|---|
| `protocol` | `https` | Protocol of the site under test |
| `host` | `automationexercise.com` | Host of the site under test |
| `port` | _(empty)_ | Optional port |
| `threads` | `3` | Users in each of the Signup, Login and Add To Cart groups |
| `rampup` | `3` | Ramp-up time in seconds for those groups |
| `loops` | `1` | Iterations per user |
| `password` | `QaTest12345` | Password used for the accounts the test creates |

Example: `run-tests.bat -Jthreads=2 -Jloops=2`

## Test data

- **Unique emails:** a Groovy pre-processor creates a new email before every account creation, built from the current time in milliseconds, the thread number and a random suffix (for example `tauseeq1797689953121_0_523@nextgeni.com`). Emails never repeat across runs or threads, so signups don't fail with "email already exists".
- **Invalid login:** a random email that doesn't exist (`no_such_user_<random>@nextgeni.com`).
- **Form values:** address, birth date and card details are fixed dummy values in each request. The card is the standard test number `4111111111111111`.
- **Security tokens:** extracted from each page's HTML with a CSS extractor and sent with the next form, as a browser would.

## Running the tests

**Prerequisites:** [Apache JMeter](https://jmeter.apache.org/download_jmeter.cgi) 5.6.x on Java 8, 11, 17 or 21. The plan's Groovy scripts don't run on newer Java versions. Either put JMeter's `bin` folder on your `PATH`, or set `JMETER_HOME` to the JMeter install folder.

### Option A: one command (recommended)

```bash
# Windows (cmd or PowerShell)
run-tests.bat

# macOS / Linux
./run-tests.sh
```

The script runs JMeter in non-GUI mode, deletes the previous results first (`-f`), writes `results/results.jtl` and `results/jmeter.log`, and builds the dashboard at **`results/html/index.html`**. Any extra arguments are passed to JMeter, e.g. `run-tests.bat -Jthreads=2`.

Open the dashboard:

```bash
start results\html\index.html      # Windows
open results/html/index.html       # macOS
```

### Option B: plain JMeter command

```bash
jmeter -n -f -t "Jmeter-API Test Plan.jmx" -q config/report.properties \
  -l results/results.jtl -j results/jmeter.log -e -o results/html
```

| Flag | Purpose |
|---|---|
| `-n` | Non-GUI mode (use this for real runs) |
| `-f` | Delete the old `results.jtl` and `results/html` before the run |
| `-t` | The test plan (quoted, because the file name has spaces) |
| `-q` | Load `config/report.properties` (results fields and dashboard settings) |
| `-l` / `-j` | Results file / JMeter log |
| `-e -o` | Build the HTML dashboard into `results/html` |

### Option C: JMeter GUI (for editing and debugging)

1. Start `bin/jmeter.bat` (Windows) or `bin/jmeter` (macOS/Linux) and open the `.jmx` with **File → Open**.
2. Press **Ctrl+E** (Clear All), then **Ctrl+R** (Start).
3. **View Results Tree** shows each request and response with its assertion results; **Summary Report** shows the numbers per request.
4. To build the dashboard from a saved results file: `jmeter -g results/results.jtl -o results/html -q config/report.properties`.

## Reporting

`config/report.properties` sets up the output:

- **Results file (`results.jtl`):** CSV with response messages, assertion failure messages, thread counts, URL, latency, connect time and idle time, so a failure can be diagnosed from the file alone.
- **Dashboard:** report title, APDEX thresholds (satisfied ≤ 1s, tolerated ≤ 3s, sensible for a public site over the internet), and 1-second graph buckets because the run is short.
- **What the dashboard contains:** APDEX per request, request summary, statistics (average, min, max, percentiles, throughput), errors, the five requests with the most errors, and response-time, throughput and active-thread graphs over time.

The **Add two products to cart** row is the whole transaction (four requests). Labels ending in `-0` / `-1` are redirects followed inside one request (e.g. `Place order` → `Place order-0`, `Place order-1`).

## Results summary

Last run: 19 Dec 2026 (3 consecutive runs, all 0 errors; numbers below are from the last one), 10 concurrent users, 1 loop, against the shared public site.

| Metric | Result |
|---|---|
| Samples (incl. redirects and the transaction) | 34 |
| Errors | **0 (0.00%)** |
| Average / min / max response time | 757 ms / 329 ms / 1,968 ms |
| 90th percentile | 1,674 ms |
| APDEX (1s / 3s) | 0.78 |
| Run time | about 7 s |

| Request | Samples | Avg (ms) | Max (ms) |
|---|---|---|---|
| Create Account (Signup API) | 3 | 1,164 | 1,234 |
| Create user for login test | 3 | 1,086 | 1,179 |
| Verify Login - valid | 3 | 401 | 502 |
| Verify Login - invalid | 3 | 388 | 465 |
| Add two products to cart (transaction of 4) | 3 | 2,628 | 3,182 |
| — Home page / Add Blue Top / Add Men Tshirt / View Cart | 3 each | 1,465 / 391 / 392 / 380 | 1,968 / 414 / 452 / 414 |
| Website checkout: signup, account details, checkout page, place order | 1 each | 696 / 1,043 / 409 / 1,871 | — |

**Observations**

- All assertions passed across every API call and both browser flows.
- Read-only API calls (`verifyLogin`) are the fastest (~0.4s). Calls that create data (`createAccount`, account details form, place order) take 1.0–1.9s, which is where the server does the most work.
- The home page (`GET /`) is the slowest single request in the cart flow (~1.5s average) because it returns the whole catalogue page.
- The site occasionally answers **HTTP 503** under bursts (seen once in six runs during development). This is the shared public server throttling, not a test failure, and it shows up as an error in the dashboard when it happens.
- Every run creates 7 accounts on the demo site (3 signup, 3 login, 1 checkout). The site is a practice environment, so they aren't deleted.
