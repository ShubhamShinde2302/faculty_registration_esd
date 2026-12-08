# Section 3.1 audit and repair

## Changes
- React: fixed null photograph dereference during preview clearing and successful submission; prevent concurrent form submissions and changes while a request is pending; validate course choices in the state update, not just disabled controls; verify the success response; bypass cache for session and catalogue requests.
- Backend: explicit multipart parameter names; JSON errors for missing or malformed fields, missing photo, invalid content type, wrong method, authorization and CSRF failures; null and empty input handling; preserve original errors if photo cleanup fails; handle storage/transaction failures.
- Removed unused Vite configuration (the project uses Rollup/Sucrase); updated build and launch documentation. Recompiled all Java source with `javac --release 17 -parameters` against included runtime jars; repackaged the launchable app with the same manifest. React source and existing compiled bundle were patched correspondingly because npm dependencies could not be downloaded.
- Excluded old `.git` metadata, demo database, personal/runtime photos and build caches; a fresh database is seeded at startup. Back up any original databases/photos before replacing an existing installation. Database schema and Section 3.1 scope are unchanged.

## Verified
- PASS anonymous catalogue 401 {"message":"Sign in to continue."}
- PASS normal user registration 403 {"message":"Access denied or session token expired."}
- PASS missing CSRF 403 {"message":"Access denied or session token expired."}
- PASS secondary meeting clash 409 {"message":"CS302 overlaps CS301."}
- PASS partial overlap 409 {"message":"EC301 overlaps CS301."}
- PASS unknown course 400 {"message":"Choose courses with published schedules."}
- PASS duplicate course 400 {"message":"Select one or more distinct courses."}
- PASS invalid department 400 {"message":"Choose an existing department."}
- PASS malformed department 400 {"message":"Missing or invalid registration fields or photograph."}
- PASS blank name 400 {"message":"Enter a valid first name (maximum 80 characters)."}
- PASS bad email 400 {"message":"Enter a valid email address."}
- PASS invalid image 400 {"message":"The photograph must be a JPEG or PNG image."}
- PASS oversized image 413 {"message":"Choose a photograph up to 2 MB."}
- PASS missing photo 400 {"message":"Missing or invalid registration fields or photograph."}
- PASS missing fields 400 {"message":"Missing or invalid registration fields or photograph."}
- PASS wrong media type 415 {"message":"Submit the registration as multipart form data."}
- PASS registration 201 {"employeeId":1}
- PASS case-insensitive duplicate email 409 {"message":"A faculty member already uses this email."}
- PASS another faculty same course (co-teaching) 201 {"employeeId":2}
- PASS database counts, foreign keys, no orphan photos after rejected requests
- PASS Admin session, catalogue, logout and subsequent unauthorized session; React bundle served by Spring Boot.
- PASS Java 17-target compilation and application startup, including Google profile with placeholder credentials.
- PASS Google authorization endpoint returns a redirect to accounts.google.com. Real sign-in and callback NOT verified.
- PASS JavaScript bundle syntax check and four Node course-overlap tests.

## Not verified / local checks
- Browser navigation in this environment was blocked by policy. Check photo preview, clear/reselect, valid registration/reset, disabled dropdown choices and both demo login views in your own browser.
- No Maven binary or downloadable npm dependencies were available. Existing JUnit/MockMvc tests were not run; live HTTP tests above were executed against the rebuilt application. The normal `npm ci && npm run build` pipeline was not run. Run those locally to regenerate the bundle from source and `mvn test` to run the source tests.
- Google OAuth requires a real client ID, client secret, approved redirect URI and two real test accounts. No credential values were included.
- This is a focused audit, not proof that every possible bug is absent. The supplied database design PDF remains unchanged.
