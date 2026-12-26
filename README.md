# Student Course Registration System

[![Aditya University • Student Course Registration System • B.Tech CSE, 2025 intake](docs/campus.svg)](https://student-course-registration-system-khaki.vercel.app/)

<p align="center">
  <a href="https://student-course-registration-system-khaki.vercel.app/"><img alt="Open live demo" src="https://img.shields.io/badge/Open_live_demo-0B4580?style=for-the-badge&amp;logo=vercel&amp;logoColor=white"></a>
  <a href="#run-locally"><img alt="Run locally" src="https://img.shields.io/badge/Run_locally-14665C?style=for-the-badge&amp;logo=gnubash&amp;logoColor=white"></a>
  <a href="https://github.com/Suryaakhilp18/Student-Course-Registration-System/archive/refs/heads/main.zip"><img alt="Download ZIP" src="https://img.shields.io/badge/Download_ZIP-B74A12?style=for-the-badge&amp;logo=github&amp;logoColor=white"></a>
</p>

**Which faculty members have taught Java Programming, and when can I fit it into my week?** This planner brings teaching records, course choices and free periods into the same registration workflow for Aditya University's 2025 B.Tech Computer Science and Engineering intake.

[Demo tour](#demo-tour) · [Student guide](#student-guide) · [Curriculum](#curriculum) · [Timetable](#timetable) · [Tech stack](#tech-stack) · [Setup](#run-locally) · [Architecture](#architecture) · [API](#api) · [Deployment](#deployment) · [Tests](#testing)

> [!NOTE]
> This independent, single-student project makes no changes to university records. Use a demo password only. Faculty preferences and class times are provisional.

## Demo tour

[Open the portal](https://student-course-registration-system-khaki.vercel.app/) and watch the campus intro or choose **Skip intro**. Sign in with roll number `25B11CS717` and the demo password supplied by the owner. To choose your own password, [run a local copy](#run-locally).

![Filter walkthrough showing 64 department profiles, 24 Java Programming matches and two matches at ten or more times taught](docs/directory.svg)

1. On **Home**, select **Semester IV**. A fresh demo starts with **10 courses and 22 credits**.
2. Open **Faculty directory** and clear any filters. Choose **Entire department**, switch to **Java Programming**, then set **Times taught** to **10 or more**. The results narrow from 64 to 24 to 2.
3. Open **View profile**, choose **Java Programming** and check the selected faculty preference. Pick a free period and choose **Save changes**.
4. In **Timetable**, find `2501IT06` in the period you chose. Select the code to reopen the registration. Changing the time or instructor leaves Java's four credits unchanged.

**Reading the results.** A teaching count records how many times someone taught a subject. It does not measure years of service or teaching quality. A Semester III sample entry can have an unknown count.

## Student guide

| Workspace | What you can do |
| :--- | :--- |
| **Home** | Review registered subjects, faculty choices, credits per course and the semester total. Open an editable row directly. |
| **Course registration** | Search by course title or code. Filter by **Available** or **Registered**. Compare eligible electives, choose faculty and schedule weekly meetings. |
| **Faculty directory** | Narrow results by semester or subject, search by name, combine designation and teaching-count filters, then sort by count or name. Open a profile to see a photo, role and areas taught. |
| **Timetable** | Review Monday through Saturday, identify fixed sessions and edit an active course by selecting its code. |
| **Curriculum** | Switch semesters, compare suggested credits and browse electives by stream, with prerequisite information where supplied. |

<details>
<summary><strong>How to add, reschedule or drop a course</strong></summary>

- **Add** — Select Semester V for a fresh example. Choose **Course registration → Available**, open a course and select **Register**. Choose an eligible option if the slot is elective. You can leave faculty unassigned.
- **Schedule** — Choose the first weekly period. Expand **Additional weekly periods** for a subject that meets more than once. Save using **Register**.
- **Update** — Choose **Registered → Edit registration**, adjust the instructor, elective or weekly periods, then select **Save changes**.
- **Drop** — Open the registration, select **Drop course** and confirm. Its meetings are removed together. The slot becomes available again.
- **Check** — Review the credit total on Home and the occupied periods on Timetable. Adding meetings to the same registration never adds credits.

</details>

<details>
<summary><strong>How faculty filters work</strong></summary>

The default scope is the selected semester's subjects. **Entire department** opens the full directory. A specific subject restricts the results to its recorded matches. Search also recognizes course titles and codes. The department-wide search can match expertise text.

The available minimum counts are **1, 3, 5, 10 and 15**. When all the active filters exclude every instructor, the directory shows an empty result. Lower the threshold or choose **Clear filters** to return to the current semester.

</details>

## Curriculum

The suggested plan spans **eight semesters and 160 credits**. The application keeps the plan separate from the student's registrations.

| Semester | I | II | III | IV | V | VI | VII | VIII |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Suggested credits | 20 | 21 | 19 | 20 | 21 | 22 | 20 | 17 |
| Starting registrations | 8 | 9 | 8 | 10 | 0 | 0 | 0 | 0 |

**Semesters I–III** show read-only course history with codes, titles and credits. **Semester IV** opens with the supplied registrations. **Semesters V–VIII** are available for planning.

<details>
<summary><strong>Semester IV course list and the 22-credit calculation</strong></summary>

| Code | Registered course | Credits |
| :--- | :--- | ---: |
| `2501AI07` | Computer Vision | 4 |
| `CRT-APT` | CRT-Aptitude | 0 |
| `2501MA09` | Probability & Statistics | 3 |
| `2501IT06` | Java Programming | 4 |
| `2501CS13` | Operating Systems | 3 |
| `2501AI02` | Artificial Intelligence | 3 |
| `2501CS11` | Theory of Computation | 3 |
| `2501AI34` | Web Application Development Using MERN Stack | 2 |
| `2501UC14` | Employability Skills III | 0 |
| `2501AC03` | Research Methodology | 0 |
| | **Total** | **22** |

The template assigns two credits to elective slot `E1`. The student's Semester IV record assigns four to Computer Vision in that slot. **20 − 2 + 4 = 22**. The minor catalog separately lists Computer Vision for three credits. CRT-Aptitude contributes zero credits.

</details>

<details>
<summary><strong>83 elective entries across seven minor streams and university open electives</strong></summary>

- Agile Methodology with DevOps (L&T)
- Cloud Infrastructure
- Cyber Security (L&T)
- Data Engineering
- Machine Intelligence
- Mobile Application Development
- Network Security

Select **University Open Electives** in the stream selector to see the open elective list. A course can appear in multiple streams. The registration service uses the slot's allowed choices, normally based on matching credits, with the Semester IV exception above. Prerequisites are displayed for reference. The demo does not evaluate a student's academic eligibility.

</details>

## Timetable

Each week has **42 period positions**. Lunch runs from **12:10 to 13:10** every day. The two ten-minute gaps are outside the selectable periods.

| Session | Periods and times | Fixed Semester IV sessions |
| :--- | :--- | :--- |
| Morning | P1 09:30–10:20 · P2 10:20–11:10 · P3 11:20–12:10 | Wed–Fri **TH** · Sat **CRT** |
| Afternoon | P4 13:10–14:00 · P5 14:00–14:50 · P6 15:00–15:50 · P7 15:50–16:30 | Sat **TH** |

**TH** means T-Hub. **CRT** means campus recruitment training. These blocks reserve 13 TH periods and 3 CRT periods, leaving 26 positions for other classes before course selections. Semester III uses the supplied reference schedule, faculty and rooms mapped to the current bell times. Semesters I and II have no historical period assignments.

[Back to top ↑](#student-course-registration-system)

## Tech stack

[![Java 21](https://img.shields.io/badge/Java_21-963B19?style=for-the-badge&logo=openjdk&logoColor=white)](Portal.java) [![JDBC](https://img.shields.io/badge/JDBC-124673?style=for-the-badge)](Portal.java) [![HSQLDB](https://img.shields.io/badge/HSQLDB-115F65?style=for-the-badge)](schema.sql) [![Jackson Jr](https://img.shields.io/badge/Jackson_Jr-27466A?style=for-the-badge)](pom.xml) [![HTML5](https://img.shields.io/badge/HTML5-AE3915?style=for-the-badge&logo=html5&logoColor=white)](web/index.html) [![CSS](https://img.shields.io/badge/CSS-513B89?style=for-the-badge&logo=css&logoColor=white)](web/style.css) [![JavaScript](https://img.shields.io/badge/JavaScript-383A42?style=for-the-badge&logo=javascript&logoColor=white)](web/app.js) [![Maven](https://img.shields.io/badge/Maven-872343?style=for-the-badge&logo=apachemaven&logoColor=white)](pom.xml) [![Docker](https://img.shields.io/badge/Docker-0866A7?style=for-the-badge&logo=docker&logoColor=white)](Dockerfile) [![Vercel](https://img.shields.io/badge/Vercel-151C2A?style=for-the-badge&logo=vercel&logoColor=white)](vercel.json) [![Playwright](https://img.shields.io/badge/Playwright-13644E?style=for-the-badge)](verify.cjs)

Select a badge to open its implementation or configuration in this repository.

| Layer | Implementation |
| :--- | :--- |
| Browser | HTML, CSS, SVG and vanilla JavaScript render the intro, forms, filters, dialogs and timetable. No frontend build step is required. |
| Server | Java 21 uses the JDK HTTP server with virtual threads. API calls are synchronized around the shared JDBC connection. |
| Storage | JDBC prepared statements read and write HSQLDB 2.7.4. Jackson Jr 2.18.3 reads the catalog and writes JSON responses. |
| Delivery | Maven resolves dependencies. A two-stage Docker build packages the compiled Java server and web assets for Vercel. |
| Verification | Node.js runs Playwright against Chrome and a separate local Java server. |

## Run locally

Install **JDK 21 or newer** and **Maven**. Check that `java`, `javac` and `mvn` are on your PATH. Use a terminal that supports interactive password entry.

```sh
git clone https://github.com/Suryaakhilp18/Student-Course-Registration-System.git
cd Student-Course-Registration-System
mvn dependency:copy-dependencies "-DoutputDirectory=."
```

**Windows** — Double-click [Start.cmd](Start.cmd) after Maven finishes, or run the following in PowerShell.

```powershell
javac -encoding UTF-8 -cp ".;*" Portal.java
java -cp ".;*" Portal
```

**macOS and Linux**

```sh
javac -encoding UTF-8 -cp ".:*" Portal.java
java -cp ".:*" Portal
```

On the first run with an empty database, choose a **new demo-only password** when prompted. Open [127.0.0.1:8787](http://127.0.0.1:8787/) and sign in as `25B11CS717`. Stop the server with **Ctrl+C**.

<details>
<summary><strong>Port, database and password settings</strong></summary>

- The first optional argument is the port. The second is the database file prefix. For example, `java -cp ".:*" Portal 8788 data/practice` starts a separate local database on port 8788. On Windows, use `".;*"` for the classpath.
- An empty local database looks for `PORTAL_VERIFIER`, then `demo.hash`, then an interactive password. The verifier is stored in the student row during setup. Changing the environment variable alone does not reset an existing database.
- To try a clean setup without replacing an existing schedule, use another database prefix. Keep the database files, passwords and verifier private.

</details>

## Architecture

```mermaid
flowchart TD
    UI["Browser · five student workspaces"] -->|Form POST| API["Portal.java · session and registration rules"]
    Catalog["catalog.json · courses and faculty"] --> API
    API -->|JDBC transaction| DB[("HSQLDB")]
    DB -->|Registration rows| API
    API -->|JSON| UI
    UI <-->|Hosted demo only| Saved["Browser local storage"]
```

A **slot** is a place in the curriculum. A core slot usually has the same code as its course. An elective slot such as `E1` can hold one of several course codes. A **meeting** is a single weekly period for that registration.

<details>
<summary><strong>Database relationships and conflict checks</strong></summary>

```mermaid
erDiagram
    STUDENT ||--o{ REGISTRATION : owns
    COURSE ||--o{ REGISTRATION : identifies
    FACULTY o|--o{ REGISTRATION : teaches
    REGISTRATION ||--o{ MEETING : schedules
```

| Table | Purpose and constraints |
| :--- | :--- |
| `student` | Roll number, full name and password verifier. |
| `course` | Course code, title and catalog credits. |
| `faculty` | Faculty ID, name, designation and expertise. |
| `registration` | One row per student and slot. Stores semester, selected course, optional instructor, first period and awarded credits. A student cannot register the same code twice across the plan. |
| `meeting` | Stores the first and additional periods. A student can use a given period only once per semester. Dropping the parent registration cascades to its meetings. |

The editor hides busy and reserved periods. Java also checks the slot, course, instructor and reserved blocks. If an extra period conflicts, the transaction rolls back the entire edit, preserving the previous schedule. See [schema.sql](schema.sql) and [Portal.java](Portal.java).

</details>

## API

The browser sends form-encoded **POST** requests with `X-Portal: 1`. Responses are JSON. Authenticated requests use the `auSession` cookie with a one-hour session lifetime.

| Route | Input | Success response |
| :--- | :--- | :--- |
| `/api/login` | `roll`, `password` | Session cookie, catalog, registrations, roll number and hosting mode |
| `/api/state` | Session | Same data as login without creating a new session |
| `/api/add` | `slot`, `code`, `teacher`, `time`, optional `extra` | Updated registrations |
| `/api/update` | Same fields as add, for an existing slot | Updated registrations |
| `/api/drop` | `slot` | Remaining registrations |
| `/api/logout` | Session | `true` and a cleared cookie |

<details>
<summary><strong>Field conventions and error responses</strong></summary>

- `teacher=0` leaves faculty unassigned. `time` is a zero-based period ID. Monday starts at 0 and Saturday ends at 41. `extra` accepts comma-separated IDs.
- For example, Friday P4 is `4 × 7 + 3 = 31`. Lunch never receives an ID.
- Hosted requests can include `saved`, the browser's serialized schedule. The server rebuilds and checks it before applying the requested change.
- **400** — Invalid course, instructor or time, or a fixed registration.
- **401** — Incorrect credentials or a missing or expired session.
- **403** — Wrong HTTP method or missing portal header.
- **409** — Duplicate course, occupied elective slot or overlapping class.
- **500** — Unexpected server error.

</details>

## Deployment

| | Local Java server | [Hosted demo](https://student-course-registration-system-khaki.vercel.app/) |
| :--- | :--- | :--- |
| Database | File-backed HSQLDB under `data/` by default | In-memory HSQLDB |
| After a successful edit | JDBC commits the changes | The browser saves the validated rows. The server rolls back its temporary transaction. |
| Returning later | Connect to the same local database | Use the same browser profile and site. Clearing site data resets the schedule. |
| Sessions | Server-side session map | Signed cookie with the Secure flag |

The hosted demo has no cross-device sync. Signing out clears the session but leaves the hosted schedule in that browser profile. Avoid using a shared profile for personal plans.

<details>
<summary><strong>Deploy your own Vercel container</strong></summary>

1. Run `java Verifier.java` from the project root in an interactive terminal. Enter a fresh demo password.
2. Import your repository into Vercel. Keep [vercel.json](vercel.json) and the [Dockerfile](Dockerfile) at the repository root.
3. Save the generated value as the private environment variable `PORTAL_VERIFIER` for the deployment environment. Never commit the value or the password.
4. Deploy. The container sets `PORTAL_HOSTED=1` and defaults to port 80. Check sign-in, edit a registration, then sign out and back in using the same browser profile.

The application is designed for a single demonstration account. A multi-student service would need individual accounts, per-user authorization and durable server-side storage.

</details>

## Testing

Install **Node.js** and **Google Chrome**. Compile `Portal.java` and resolve the dependencies as described in [Run locally](#run-locally). The test launches its own server on port **8791** using a separate database under `testdb/`.

```sh
npm install --no-save --package-lock=false playwright
```

Set `DEMO` privately in your test environment to the password matching `PORTAL_VERIFIER` or a local `demo.hash`. If your password exists only in the original database, run `java Verifier.java` and set `PORTAL_VERIFIER` to its output for the test process. Leave `PORTAL_HOSTED` unset.

```sh
node verify.cjs
```

A successful run ends with **OK**. The [test suite](verify.cjs) checks sign-in, the initial 22 credits, faculty changes, combined filters, history, fixed sessions, duplicate and overlapping registrations, course removal, mobile layout and sign-out.

<details>
<summary><strong>Troubleshooting</strong></summary>

| Symptom | What to check |
| :--- | :--- |
| Java cannot find Jackson or HSQLDB | Run the Maven command from the repository root and confirm the JAR files are beside `Portal.java`. |
| The server asks for a verifier | Use an interactive terminal for local setup. For hosted or automated runs, provide `PORTAL_VERIFIER`. |
| The test cannot start Java on another machine | [verify.cjs](verify.cjs) uses a Windows-specific Java executable path. Adjust the `spawn` path to your JDK's `java` executable and make sure Chrome is installed. |
| A subject shows zero faculty | Clear the search and designation, then lower the minimum teaching count. Some subjects have no recorded matches. |
| A period is unavailable | Check other meetings and the [Semester IV reservations](#timetable). |

</details>

## Project files

| Start here | Contents |
| :--- | :--- |
| [Portal.java](Portal.java) · [Verifier.java](Verifier.java) | Request handling, authentication, JDBC operations and verifier generation |
| [catalog.json](catalog.json) · [schema.sql](schema.sql) | Semester plans, electives, faculty matches and database constraints |
| [index.html](web/index.html) · [style.css](web/style.css) · [app.js](web/app.js) | Campus intro, responsive layout, student workspaces and API client |
| [pom.xml](pom.xml) · [Start.cmd](Start.cmd) · [Dockerfile](Dockerfile) | Dependencies, local launch and container build |

**P. Surya Akhil** · Computer Science and Engineering · [GitHub](https://github.com/Suryaakhilp18)

The project uses the supplied CSE curriculum, faculty list, course records and Semester III reference timetable. The emblem and campus photography come from [Aditya University](https://www.adityauniversity.in/), its [overview](https://www.adityauniversity.in/about-us/overview) and [facilities gallery](https://www.adityauniversity.in/facilities).

[Back to top ↑](#student-course-registration-system) · [Open the demo ↗](https://student-course-registration-system-khaki.vercel.app/) · [Report an issue](https://github.com/Suryaakhilp18/Student-Course-Registration-System/issues)
