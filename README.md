# IS Web universal branding

Shared plum and green styling with all seven answering service brands. This repository contains branding assets and a build script. Amtelco application files, compiled libraries, configuration, and logs are excluded.

Build with Node.js 18 or newer:

    node build-release.mjs "path/to/ISWeb_Upgrade.zip" v0.21

The resulting `release/ISWeb-Branding-Public-v0.21.zip` is an overlay for the existing IS Web installation, not a standalone website. Supply the next version suffix for each release. Files are at the ZIP root so they merge directly into the Public folder containing Default.aspx, UserMain.Master, and StyleSheet.css.

v0.10 verifies that the old IS Web application wording is absent from logout pages and adds a release marker and cache-control metadata to their HTML. Replace both Logout.htm and Logout.html, as well as SessionEnd.htm and LogOff.aspx, in the active Public directory. If older wording persists, inspect the served page source for “Branding release v0.10” to check whether the updated file is being served. Server/proxy cache headers can override HTML cache hints.

v0.06 makes SessionEnd.htm identical to Logout.htm, including all seven logos, the logged-out message, and the three-second redirect. Back up and replace SessionEnd.htm when installing; restore it from backup when rolling back.

v0.05 replaces “IS Web application” with “Client Messaging and On Call Portal” in the logout and inactivity logout messages. The three-second redirect remains unchanged.

v0.04 directly changes the OnCall.aspx schedule banner and calendar title BackColor properties to plum and adds explicit CSS classes. It also versions stylesheet URLs to avoid cached styles. This corrects the v0.03 CSS-only change, which did not appear in the deployed screenshot. Calendar day colors and scheduling behavior are unchanged. Be sure to replace OnCall.aspx along with the other matching files, and include OnCall.aspx in your rollback backup.

Back up Public first. Extract the ZIP into that existing folder, merge Images, and replace matching files. Do not delete existing files. The overlay adds seven logos, BrandOverrides.css, and Logout.html. It leaves Web.config, DLLs, data, and application logic untouched. Hard-refresh the browser after installation.

The shared header and both login templates show all seven brands under “Client Messaging and On Call Portal.” Logout.htm (the supplied logout page), Logout.html (an alias), and LogOff.aspx are branded and redirect after three seconds to https://custlogin.newtownanswering.com/. LogOff.aspx retains its existing server controls and code-behind declaration. Common styles apply to pages using the main stylesheet. Separate Mobile and Chat applications retain their existing designs. The desktop application retains its original fixed-width constraints.

Local validation checks logo presence, asset files, ZIP structure, and preserved server control IDs. IIS/Amtelco runtime testing is still required: login, password changes, navigation, inbox actions, messaging, directory, scheduling, AJAX updates, session warnings, help, and printing.

Rollback by restoring Default.aspx, Login.aspx, UserMain.Master, LogOff.aspx, Logout.htm, and StyleSheet.css from the backup, then removing BrandOverrides.css, the added Logout.html alias, and the added Images/Brands folder. Restore Logout.html from backup instead if it existed before installation.

Brand palette: #4c2842, #59ac04, #427b06. DM Sans is requested with Segoe UI/Arial fallbacks; no external font service is required.

Logout and session-ended redirects and Continue links use https://custlogin.newtownanswering.com/ in v0.10. The delay remains three seconds.

## On Call test release v0.10

Grouped toolbars, Shift Assignments heading, hidden Shift creation/editing actions, hidden Message/Search/Comment actions, hidden Call Order and Comment columns, light red unassigned rows, purple selected rows, matching calendar legend, and Assign/Override/Unassign hover instructions. Original control IDs, data bindings, handlers, and column positions remain intact. Hidden features are interface changes, not server permission changes.

Replace OnCall.aspx, OnCallEnhancements.js, both stylesheets, and the remaining matching overlay files. Back up OnCall.aspx first. Test calendar selection, shift selection, contact search/selection, Assign, Override start/end validation, Save, Unassign, all views, schedule switching, and partial page updates. Test assigned/unassigned coloring against your live data; compiled controls can render differently from the sample preview.

Layout keeps the original separate Start, End, Shift, Role columns and the existing contact picker, rather than changing data bindings to reproduce the static mockup exactly. Empty contact labels are displayed as Not assigned. Only existing coverage colors are remapped; the preview sample totals are not added.

Release v0.10 fixes On Call calendar cell sizing and dark day-link colors on pale coverage backgrounds. Assignment instructions now use an explicit white popup with dark text, positioned above other content and initialized after AJAX updates. Escape dismisses the popup. Test both the calendar and hover instructions against the live server.

v0.11 fixes toolbar hover/focus contrast: purple background with white text, matching the selected List button. Instruction popups remain white with dark text.

v0.12 replaces legacy yellow assigned-row backgrounds with white and a subtle hover tint. Selected rows remain purple/white; unassigned rows remain light red. An assigned row means its Contact cell contains a contact; test coloring with an actually unassigned shift.

v0.13 adds radio selectors before the Start value on selectable assignment rows, preserving column positions. Radio clicks invoke the existing row-click or Select link action. Checked state follows Amtelco’s selected-row class after postback. Controls are only added where an existing selection action can be found. Test radio selection followed by Assign/Override/Unassign and date changes.

v0.14 hides the Override Comment label and control while preserving its server ID and binding. Calendar coverage mapping now reads computed cell and date-link backgrounds, including legacy bgcolor attributes, to match the pale legend colors. Orange means partial coverage; light red means no coverage. Test the previously bright-orange date and Override Save.

v0.15 widens the On Call Filter popup to 380px and places Apply Filter/Clear Filter side by side with a 12px gap. Its stacking order is raised above sticky assignment headings. No filtering logic changed.

v0.16 renames Filter to Role Filter, SpreadSheet to Reports, and By Resource to By Contact. Adds By Role (selected day), a second role dropdown over the loaded daily assignment rows, and CSV download / Print-Save as PDF for the visible loaded table. By Role switches to List; it does not query a full month or load additional data. Excel output is CSV, not XLSX. PDF uses the browser print dialog. No external export service is used. Test reports with real data; spreadsheet merged cells may not retain layout in CSV. Add OnCallReports.js on installation.

v0.17 adds Day/Week/Month selection to By Role. Period changes invoke existing List/Week/Month actions; role choices use the existing server Role Filter checkboxes and Apply/Clear actions when available. Date context follows the existing calendar and view navigation. Exports use the loaded table for the current period, not unloaded dates. Test that the chosen role remains filtered after every period change. Week/month controls are compiled Amtelco controls and require live verification of table output and export completeness.

v0.18 cleans up the native month view with consistent weekday headings, wrapped shift text, spacing, pale assigned blocks, and purple selected blocks. Reports > By Contact now offers a contact dropdown over the loaded monthly contact matrix. Choosing a contact hides other contact columns and dates without shifts for that contact; All contacts restores the matrix. The selection is remembered across report reloads. Exports follow the filtered table. Test month view at normal zoom, selecting shifts, contact changes, month changes, and CSV/PDF output; compiled month markup needs live layout verification.

v0.19 removes nested month card decorations and fixed entry heights and increases the month grid minimum width to 1400px, using horizontal scrolling rather than squeezing long shift descriptions. By Contact actual start/end times are not added: the current report output shown contains shift names only. Need the live report HTML (including tooltips/data attributes) or a supported data source with actual assignment times; do not derive them from shift names.

v0.20 displays Period and By Role controls on the initial On Call List view, without requiring Reports > By Role. Replaces the existing Schedules link/arrow/menu display with a native dropdown populated from the server-rendered schedule menu. Each option invokes the original schedule link action; the original menu and controls remain in the DOM. Selected schedule is matched to the existing page heading. Test initial load, date changes, role changes, Week/Month switching, and switching between multiple schedules. No new schedule permissions or options are introduced.

The v0.20 toolbar also moves Reports into its own section, with a native dropdown for By Shift, By Role, and By Contact. Original report links and handlers are retained.

v0.21 removes the duplicate Reports menu item and removes the Select schedule placeholder and Schedules menu heading from schedule options. The schedule dropdown contains only actual schedule links.
