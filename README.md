# Academic ERP · 3.1 Faculty Registration

A Spring Boot 3 / Java 17 web application with a same-origin React 19 frontend (JSX components, hooks and state), Spring Security Google OpenID Connect and SQLite persistence. The seed data are fictional.

## Start the Windows demo

1. Extract the entire ZIP to a writable folder. Java 17 or later must be on your PATH.
2. Double-click **Start-Faculty-Registration.cmd**. Wait for **Started Application** in its window.
3. Open **http://localhost:8080**, then select **Continue as Admin**. Enter faculty details, upload a PNG or JPEG and select a course. Submit to receive the employee ID.
4. Select **Sign out**, then **Continue as Normal User** to view the course catalogue.

The demo listens on your own computer and saves records in faculty-demo.db and photos in demo-photos beside the launcher. Reuse the extracted folder to keep your data. Press Ctrl+C in the console to stop. If port 8080 is busy, run the command below with an additional argument `--server.port=8081` and open http://localhost:8081.

From any terminal in the extracted folder (including macOS/Linux):

```text
java -jar app/faculty-registration.jar --spring.profiles.active=demo
```

Keep the app folder and its lib subfolder together. Open the folder containing pom.xml in IntelliJ IDEA or VS Code to edit the Maven source.

## Run with Google sign-in

To use the packaged application, complete the Google setup below, set the three variables in your terminal and run `java -jar app/faculty-registration.jar` in that same terminal. Maven and Node.js are needed only to build or test source changes.


1. Install a JDK (17 or 21) and Apache Maven 3.6.3 or later. Extract this project and open a terminal in the folder containing pom.xml.
2. In Google Cloud, configure the OAuth consent screen and create a **Web application** OAuth client. Register this exact authorized redirect URI: `http://localhost:8080/login/oauth2/code/google`. If using an external app in testing mode, add both demonstration accounts as test users.
3. Choose two distinct Google accounts. Set ADMIN_EMAIL to the first account's primary verified Google email. The second receives Normal User permissions automatically. Keep the client secret private. In Windows PowerShell:

   ```powershell
   $env:GOOGLE_CLIENT_ID="your-client-id"
   $env:GOOGLE_CLIENT_SECRET="your-client-secret"
   $env:ADMIN_EMAIL="your-admin-email"
   java -jar app/faculty-registration.jar
   ```

   On macOS/Linux set the same three variables with `export NAME="value"`, then run the same Java command. The automated tests use mock identities and a temporary database, so require no Google credentials.

4. Open http://localhost:8080 and choose **Continue with Google**. Google sign-in needs an internet connection. A first source build with Maven/npm downloads dependencies. Keep the working directory consistent across runs. SQLite creates faculty.db there and the app writes decoded photographs under photos/ (override with PHOTO_DIR). Back up these together.

## Individual demo

| Action | Expected result |
|---|---|
| Sign in as Admin, enter faculty details and a real PNG/JPEG. Select CS301. | CS302 becomes disabled because its Wednesday meeting clashes, although its first meeting is on Tuesday. EC301 is disabled for a partial overlap on Monday. |
| Add CS303 and CS304, then submit. | Back-to-back Monday meetings are allowed. CS304 is in a different academic period. The confirmation shows the new employee ID. |
| Register another faculty member with the same email, using different capitalization. | The server returns 409 and retains the first registration. |
| Submit a text file renamed .png, an oversized image, or omit a required field. | The upload or form is rejected. |
| Sign out and sign in with the second account. | The course catalogue is visible and registration is restricted. The integration test also exercises server-side access control. |

## Design decisions and viva guide

- Each Courses row represents one offering (year and term). All Course_Schedule rows are checked. A clash requires equal year, term and weekday, with startA < endB and startB < endA. The time field contains a validated, single-day 24-hour interval HH:mm-HH:mm. Courses with no published schedule are unavailable.
- Faculty are Employees. SQLite allocates employee_id. Faculty_Courses is authoritative for teaching assignments and permits co-teaching. The diagram's optional Courses.faculty can identify a lead faculty member. Section 3.1 does not designate a lead.
- Admin registers faculty; other authenticated users see the course list. Login identities and faculty personnel records have separate lifecycles. No employee record is created at login. One or more courses and a photograph are required. Capacity enforcement belongs to section 4.2.
- Security.java configures role mapping, endpoint access, session login and CSRF protection. The browser obtains the session CSRF token before submitting. FacultyController.java exposes GET /api/session, GET /api/catalog and POST /api/faculty (multipart).
- Registration.java validates inputs, checks course conflicts, and writes Employees and Faculty_Courses in one JDBC transaction. Course.java contains the interval rule. Catalog.java loads all meetings. Photos.java verifies image content and writes a generated PNG name outside the public web root. A rejected transaction removes its photo. A process crash between filesystem and database writes can leave an unreferenced image.
- app.js handles dropdown filtering and form submission. Update both the user-facing filter and the server rule if timetable policy changes. Errors.java maps validation, upload and persistence errors. RegistrationTest.java covers the HTTP and database paths with Spring MockMvc.
- DatabaseDesign.pdf contains the conceptual diagram, logical relations and complete SQL listing. The executable scripts are under src/main/resources/db. They are idempotent on startup. For a real schema change, migrate existing data explicitly.

## Rebuild after editing source

```powershell
cd frontend
npm ci
npm run build
npm test
cd ..
mvn test
mvn package
java -jar target/faculty-registration-1.0.0.jar --spring.profiles.active=demo
```

The Maven package is a separate executable from `app/faculty-registration.jar`. The supplied `app/` launcher uses the prebuilt release; it does not automatically reflect later source edits. See `AUDIT.md` for the verification status and remaining local checks. Never use the demo profile on a public server.
