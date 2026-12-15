# IS Web universal branding

Shared plum and green styling with all seven answering service brands. This repository contains branding assets and a build script. Amtelco application files, compiled libraries, configuration, and logs are excluded.

Build with Node.js 18 or newer:

    node build-release.mjs "path/to/ISWeb_Upgrade.zip" v0.08

The resulting `release/ISWeb-Branding-Public-v0.08.zip` is an overlay for the existing IS Web installation, not a standalone website. Supply the next version suffix for each release. Files are at the ZIP root so they merge directly into the Public folder containing Default.aspx, UserMain.Master, and StyleSheet.css.

v0.08 verifies that the old IS Web application wording is absent from logout pages and adds a release marker and cache-control metadata to their HTML. Replace both Logout.htm and Logout.html, as well as SessionEnd.htm and LogOff.aspx, in the active Public directory. If older wording persists, inspect the served page source for “Branding release v0.08” to check whether the updated file is being served. Server/proxy cache headers can override HTML cache hints.

v0.06 makes SessionEnd.htm identical to Logout.htm, including all seven logos, the logged-out message, and the three-second redirect. Back up and replace SessionEnd.htm when installing; restore it from backup when rolling back.

v0.05 replaces “IS Web application” with “Client Messaging and On Call Portal” in the logout and inactivity logout messages. The three-second redirect remains unchanged.

v0.04 directly changes the OnCall.aspx schedule banner and calendar title BackColor properties to plum and adds explicit CSS classes. It also versions stylesheet URLs to avoid cached styles. This corrects the v0.03 CSS-only change, which did not appear in the deployed screenshot. Calendar day colors and scheduling behavior are unchanged. Be sure to replace OnCall.aspx along with the other matching files, and include OnCall.aspx in your rollback backup.

Back up Public first. Extract the ZIP into that existing folder, merge Images, and replace matching files. Do not delete existing files. The overlay adds seven logos, BrandOverrides.css, and Logout.html. It leaves Web.config, DLLs, data, and application logic untouched. Hard-refresh the browser after installation.

The shared header and both login templates show all seven brands under “Client Messaging and On Call Portal.” Logout.htm (the supplied logout page), Logout.html (an alias), and LogOff.aspx are branded and redirect after three seconds to https://custlogin.newtownanswering.com/. LogOff.aspx retains its existing server controls and code-behind declaration. Common styles apply to pages using the main stylesheet. Separate Mobile and Chat applications retain their existing designs. The desktop application retains its original fixed-width constraints.

Local validation checks logo presence, asset files, ZIP structure, and preserved server control IDs. IIS/Amtelco runtime testing is still required: login, password changes, navigation, inbox actions, messaging, directory, scheduling, AJAX updates, session warnings, help, and printing.

Rollback by restoring Default.aspx, Login.aspx, UserMain.Master, LogOff.aspx, Logout.htm, and StyleSheet.css from the backup, then removing BrandOverrides.css, the added Logout.html alias, and the added Images/Brands folder. Restore Logout.html from backup instead if it existed before installation.

Brand palette: #4c2842, #59ac04, #427b06. DM Sans is requested with Segoe UI/Arial fallbacks; no external font service is required.

Logout and session-ended redirects and Continue links use https://custlogin.newtownanswering.com/ in v0.08. The delay remains three seconds.
