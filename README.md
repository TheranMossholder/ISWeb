# IS Web universal branding

Shared plum and green styling with all seven answering service brands. This repository contains branding assets and a build script. Amtelco application files, compiled libraries, configuration, and logs are excluded.

Build with Node.js 18 or newer:

    node build-release.mjs "path/to/ISWeb_Upgrade.zip" v0.03

The resulting `release/ISWeb-Branding-Public-v0.03.zip` is an overlay for the existing IS Web installation, not a standalone website. Supply the next version suffix for each release. Files are at the ZIP root so they merge directly into the Public folder containing Default.aspx, UserMain.Master, and StyleSheet.css.

v0.03 brands the On Call schedule comment banner and calendar month title in plum, with a green accent on the banner and white month navigation links. Calendar day colors and scheduling behavior are unchanged.

Back up Public first. Extract the ZIP into that existing folder, merge Images, and replace matching files. Do not delete existing files. The overlay adds seven logos, BrandOverrides.css, and Logout.html. It leaves Web.config, DLLs, data, and application logic untouched. Hard-refresh the browser after installation.

The shared header and both login templates show all seven brands under “Client Messaging and On Call Portal.” Logout.htm (the supplied logout page), Logout.html (an alias), and LogOff.aspx are branded and redirect after three seconds to https://test-server.newtownanswering.com/. LogOff.aspx retains its existing server controls and code-behind declaration. Common styles apply to pages using the main stylesheet. Separate Mobile and Chat applications retain their existing designs. The desktop application retains its original fixed-width constraints.

Local validation checks logo presence, asset files, ZIP structure, and preserved server control IDs. IIS/Amtelco runtime testing is still required: login, password changes, navigation, inbox actions, messaging, directory, scheduling, AJAX updates, session warnings, help, and printing.

Rollback by restoring Default.aspx, Login.aspx, UserMain.Master, LogOff.aspx, Logout.htm, and StyleSheet.css from the backup, then removing BrandOverrides.css, the added Logout.html alias, and the added Images/Brands folder. Restore Logout.html from backup instead if it existed before installation.

Brand palette: #4c2842, #59ac04, #427b06. DM Sans is requested with Segoe UI/Arial fallbacks; no external font service is required.
