<p align="center"><img src="web/seal.png" width="84" alt="Aditya University emblem"></p>
<h1 align="center">Student Course Registration System</h1>
<p align="center">A student-built course planner for Aditya University’s 2025 B.Tech CSE curriculum.</p>

<p align="center">
  <a href="https://student-course-registration-system-khaki.vercel.app/"><img alt="Try the demo" src="https://img.shields.io/badge/Try_the_demo-0D427D?style=for-the-badge&logo=vercel&logoColor=white"></a>
  <a href="https://github.com/Suryaakhilp18/Student-Course-Registration-System/archive/refs/heads/main.zip"><img alt="Download source" src="https://img.shields.io/badge/Download_source-D25817?style=for-the-badge&logo=github&logoColor=white"></a>
  <a href="#run-locally"><img alt="Local setup" src="https://img.shields.io/badge/Local_setup-156A58?style=for-the-badge"></a>
</p>

## Try the demo

[Open the live course registration portal](https://student-course-registration-system-khaki.vercel.app/)

Use the demo credentials provided by the project owner. This independent academic project has no connection to the university registration service. Never enter a university password.

- Open **Home** to review the 10 semester IV registrations and 22 credits.
- In **Faculty directory**, filter by Java Programming and compare teaching counts. Each number represents times taught, not years of experience.
- Semesters I to III show previous registrations with course names, codes and credits. Semester IV reserves Wednesday through Friday mornings and Saturday afternoons for TH, Saturday mornings for CRT, and 12:10 to 13:10 daily for lunch.
- Edit an existing registration, change faculty or drop a course. The database rejects duplicate courses and overlapping periods.
- Explore all eight semesters, seven minor streams and open electives under **Curriculum**.

## Tech stack

| Layer | Technology | Role |
| --- | --- | --- |
| Interface | HTML5, CSS, JavaScript, SVG | Campus intro, course filters and weekly schedule |
| Server | Java 21, JDK HttpServer | Student sessions, course rules and API |
| Data | JDBC, HSQLDB, Jackson Jr | Transactions, table relationships and catalogue data |
| Deployment | Maven, Docker, Vercel | Dependency resolution and Java container |
| Testing | Node.js, Playwright, Chrome | Sign-in, registration changes, timetable and mobile checks |

## Run locally

Install JDK 21 or newer and Maven. From the repository root, run the following commands.

```sh
mvn dependency:copy-dependencies -DoutputDirectory=.
javac -encoding UTF-8 -cp "*" Portal.java
java -cp ".:*" Portal
```

On Windows, run the Maven command and double-click **Start.cmd**. The launcher compiles Java and opens the browser. For manual launches on Windows, use `java -cp ".;*" Portal`.

On first launch, choose a demo password when prompted. Open [the local portal](http://127.0.0.1:8787/) and sign in as `25B11CS717`. Local registrations persist in the ignored `data/` directory.

## Hosting and data

The Vercel container uses a private `PORTAL_VERIFIER` environment variable. To create a fresh verifier, run `java Verifier.java` in a terminal and copy its output into the project's private environment settings. Never commit it.

The hosted demo stores course choices in the current browser. Each request rebuilds the schedule in an isolated JDBC transaction and rolls it back after validation. Clearing site data resets the schedule. There is no cross-device sync.

The curriculum follows the 2025 intake. Semester IV includes CRT-Aptitude and the four-credit Computer Vision registration from the student screenshot. The curriculum lists Computer Vision as a three-credit minor course. Faculty matches use the supplied directory and semester III sample. Other times and faculty selections are provisional.

## Testing

Install Playwright and Chrome, set the local `DEMO` environment variable to the test password and run `node verify.cjs`. Use a matching `PORTAL_VERIFIER` or local `demo.hash` for the isolated test database.

**Author** · P. Surya Akhil · Computer Science and Engineering

The opening sequence, sign-in panel and dashboard use the official logo and campus photography from [Aditya University](https://www.adityauniversity.in/) and its [university overview](https://www.adityauniversity.in/about-us/overview).
