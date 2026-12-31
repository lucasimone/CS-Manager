# CS-Manager changelog

## 2.80.0 — Annual contract rollover

- Create a separate annual workbook from selected active contracts, resources and DISP contacts.
- Keep monthly costs at the previous year's rates and distinguish validated consumption, pending estimates and files without a cost. Operational controls remain in the source year.

## 2.79.0 — DISP and monthly delivery

- Show the source of recovered DISP requests and keep the manual workflow available.
- Drop or select PDF files in Delivery. Check the PO and suggest filenames for saved copies.
- Distinguish pending submissions from errors. Retry a blocked report without the Observer with Bridge 3.0 RC3.
- Use the active annual folder to select DEV or PROD. Switching requires a separate production profile and production folder.

## 2.75.1 — Retain timesheet validations and DISP links

- Preserve validation revisions when a passing attendance check first becomes available or JSON property order changes. Keep the saved decision intact during temporary attendance read failures.
- Recover a previous approval lost to that attendance change only with matching annual history, Bridge receipts and signed PDF. Show prior IDs as informational when validation requires review.
- Restore closed-month DISP links, load the annual folder profile before automatic analysis, and retry failed archive reads on the existing refresh cycle.

## 2.75.0 — Calendar and compact CSV exports

- Combine the date and alerts into a calendar of contract deadlines, ITS20 TM report due dates, recorded DISP statuses and PDF signatures.
- Keep the timesheet issues shortcut in the calendar and group both CSV actions in the results heading.

## 2.74.0 — Delivery by contract type

- Scope monthly signatures, PO filters and email actions to TM.
- Show separate QTM and FP contract lists without requiring timesheets. Sort FP by end date.

## 2.73.0 — Separate DEV and PROD profiles

- Bind the active annual directory to the selected monitor, with separate pairing, receipts and signer confirmation.

## 2.72.0 — Java background dispatch in DEV

- Confirm in CS-Manager. Bridge 1.27 creates the PDF, stores the request ID and sends in the background. Manual review remains available.

## 2.71.0 — Persistent DEV Bridge pairing

- Pair once with Bridge 1.26 in the same browser profile. Revoke in the Bridge.

## 2.70.0 — Select signers for direct DEV dispatch

- Review master usernames and send with one, two or three signers via Bridge 1.25. The Observer remains optional.

## 2.69.1 — Recover signed DEV timesheets

- Reconnect completed requests after revalidation when the workbook and signed PDF still match the original receipts and PO.

## 2.69.0 — DISP contacts and direct DEV dispatch

- Fill in accounts and Financial Officer from the master. Send a selected timesheet or report through a paired Bridge session or use the existing manual queue.

## 2.68.0 — Contract types in Delivery

- Identify TM, QTM and FP in the PO list and email review. Flag missing or inconsistent master data.

## 2.67.1 — QTM delivery

- Use the selected month, PO and CS for QTM signature confirmation, delivery recording and history. Recheck signed files before recording. TM roster checks remain mandatory.

## 2.67.0 — Bridge monitor status

- Show a folder-specific DEV monitor indicator in the top bar and last cycle on demand. No Bridge required for manual processing.

## 2.66.1 — Offline DISP names

- Read names from individual DISP PDF signature reasons for manually saved reports and timesheets. Keep the signature count independent of distinct names.

## 2.66.0 — Signers in Delivery

- Show DISP signed assignments for both document types and keep actions beside signature status. Label PDF-only evidence separately.

## 2.65.0 — PO detail and email

- Review hours and costs inline for each PO. The email lists the two shared folders and keeps the report path in the internal record.

## 2.64.0 — Delivery workspace

- Filter purchase orders by progress. Review documents in place, use one Financial Officer email preview and record dispatch separately.

## 2.63.0 — One Delivery table per PO

- Scan the PO folder and import signed timesheets or confirm them directly in each row. Keep TM checks and reminders on demand.

## 2.62.0 — Resume Monthly Activity Report signing

- Open staged reports in DEV Bridge or download the original for manual signing. Import the signed report into the PO folder and retain manual confirmation.

## 2.61.0 — Resume queued DEV timesheets

- Open the exact pending PDF review from Create DISP. Keep the manual alternatives and poll for the receipt without requeuing.

## 2.60.0 — Delivery paths from Bridge DEV

- Use a verified annual path saved by Bridge 1.17.0 for PO folders and reports. List each person with a bullet in Financial Officer drafts.

## 2.59.1 — Delivery email paths

- Prepare automatic and manual drafts using verified PDF folders even when Config Drive is blank. Show a notice when paths are relative.

## 2.59.0 — Monthly Activity Report by PO

- Stage unsigned reports directly in Delivery for Bridge 1.16.0 DEV. Confirm completed matching signed reports automatically or use manual confirmation.

## 2.58.0 — Automatic DEV signature confirmation

- Match completed DEV timesheets to signed files in Delivery by job, source revision, month, contract, PO and file hash. Keep manual confirmations and revocations. Record automatic evidence only when the user confirms dispatch.

## 2.57.0 — Delivery readiness and Financial Officer drafts

- Show a draft for each ready PO and contract with signed timesheets and Monthly Activity Report. The user opens the email client, sends the message and records delivery manually.

## 2.56.0 — Signed PDFs by PO

- Inspect the Monthly Activity Report and expected timesheets from Delivery, grouped by PO and contract.
- Display DEV report status from Bridge 1.15 alongside signature detection and missing or changed PDFs.
- Support signed filenames and the existing manual selection and confirmation workflow.

## 2.55.2 — A4 timesheet preview

- Share print layout and page fitting between Print PDF and preview. Render compact timesheets with the Bridge hour categories and signature blocks.

## 2.55.1 — Timesheet checks

- Open Checks on Needs review even when the list is empty. All remains available.

## 2.55.0 — Offline DISP status tracking

- Record six local statuses in the annual controls. Read optional DEV snapshots from Bridge 1.13.0. Manual overrides take priority until explicitly cleared. Signature checks remain independent.

## 2.54.1 — Timesheet PDF layout (PR #131)

- Preserve the original preview and print form when a blank row separates day 31 from TOTAL.

## 2.54.0 — Automatic DISP registration in DEV

- Record sent DEV receipts in the annual controls, restore the ID and status in step 3 and show them in Timesheet Review and Delivery. Preserve manual production IDs and separate signature checks.

## 2.53.1 — Compact timesheet review

- Open details from the person or file name. Removed the trailing action column.

## 2.53.0 — Validation and DISP DEV

- Choose automatic DISP or manual printing after validation. Restore the DEV number from the matching receipt, independently of production. Bridge 1.10.0 supports sending new and existing drafts.

## 2.52.0 — Bridge 1.8 DEV drafts

- Bind the job to its sheet and month calendar. Resume receipt checks after reopening a waiting job. Keep DEV IDs separate.

## 2.51.2 — Validation status

- Show a green validation badge and keep the demo shortcut from switching timesheets inside the detail view.

## 2.51.1 — Manual workflow and stable demo startup

- Offer PDF and manual ID entry inside the DEV dialog. Keep signer choices for the current row. Wait for demo preparation before enabling navigation.

## 2.51.0 — DISP bridge preview

- Prepare validated timesheets for the separate DEV queue and inspect draft receipts. The demo simulates the receipt in memory.

## 2.50.0 — Contract consumption table

- Open details from the PO number, show FTU allocations, and align numeric columns on alternating rows.

## 2.49.1 — Consumption filter layout

- Align the starred toggle with the contract selectors and compact stars in the portfolio list.

## 2.49.0 — Contract consumption filters

- Filter by CS reference and keep a personal list of starred contracts.

## 2.48.0 — Monthly Activity Report readiness

- Show the signed report, ITS20 deadline and late-signature estimate in Delivery.

## 2.47.0 — Central roster

- Read and update planned NS/OS hours in Persone e tariffe PO. Ignore numbered PO worksheets.

## 2.46.0 — Automatic analysis

- Start normal analysis after opening a workbook with a configured Drive and connecting its annual timesheet folder.

## 2.45.0 — Monthly delivery status

- Show confirmed sends in the monthly contract list and CS/PO selectors.

## 2.44.0 — Activity CSV import

- Drop a CSV in the generator, preserve quotes in ticket descriptions and identify invalid rows by file and line.

## 2.43.1 — Timesheet-based balances

- Calculate remaining budget, depletion and remaining hours in Contract consumption from included timesheets.

## 2.43.0 — Contract consumption

- Show total budget and depletion date, track monthly cumulative budget percentages, and compare remaining NS and OS hours with personal allocations.

## 2.42.0 — Delivery configuration

- Load annual drive, folder prefixes and finance recipient from Config. Scan monthly Excel files at the month root and include the signed activity report in the delivery email.

## 2.41.3 — Attendance timesheet generator

- Simplify the attendance download dialog and use available profile and seniority from the assignment.

## 2.41.2 — Workspace layout

- Match the calendar background and place the local data notice above the Preferences divider.

## 2.41.1 — Non-working days

- Ignore task text on weekends, holidays and closures while checking that hours are zero.

## 2.41.0 — Attendance calendar checks

- Compare monthly and daily timesheet hours with shared attendance and flag tasks on closed or fully absent days.

## 2.40.0 — PM review languages

Choose English, Italian or French in the header and keep editing the current review. Align the reviewer and save action.

## 2.39.1 — PM calendar compatibility

Read daily hours from the verified worksheet when published checks lack the daily calendar.

## 2.39.0 — Monthly calendar in PM review

Show the daily review calendar and Excel preview together below the checks.

## 2.38.0 — Side-by-side PM review

Open the verified timesheet preview alongside editable checks. On narrow screens the preview follows the checks.

## 2.37.2 — PM review header

Show the CS-Manager logo and team workspace background, with navigation and folder actions on the right.

## 2.37.1 — Absence form layout

Align the date, absence type, hourly input and save action. Stack the controls on small screens.

## 2.37.0 — Shared configuration directory

Use CS-Manager-config for new annual, PM and team stores. Existing stores can be moved as a unit and remain readable in their original locations.

## 2.36.0 — Team workspace layout

Group timesheet generation in its own panel. Put folder actions in the header, show contract and PO in assignment labels, and collapse the monthly availability report by default.

## 2.35.0 — Shared roster and working days

Publish the roster with EP calendar days in the attendance register folder, or import the combined export once for the team. Existing root layouts remain supported.

## 2.34.0 — Team calendar events

Show short Fridays, weekday closures, plenaries and Luxembourg and Belgian public holidays in the team calendar.

## 2.33.1 — Automatic team sources

Read the roster and annual working-hours workbooks when opening or refreshing the shared folder.

## 2.33.0 — Shared team attendance

Monthly team availability, shared absence records, active-contract roster export, annual calendar import and self-service timesheets.

## 2.32.0 — Timesheets from activity CSVs

Import daily tickets and hours with an editable on-site and near-site schedule.

## 2.31.0 — Calendar colours in timesheet PDFs

PDF preview and print show roster calendar colours and preserve separate V2 additional hours.

## 2.30.2 — Portfolio layout

Budget amounts stay on one line. Collection and validation share a row, the cost trend follows the selected month, and the toolbar shows today’s date before Analyze, notifications and the reviewer name. Timesheet Validation now marks open, validated and closed months in the filter.

## 2.30.1 — Direct delivery confirmations

DISP signature and sent declarations save on click with an inline progress indicator.

## 2.30.0 — Portfolio overview

Portfolio validation donut, annual FA budget progress and reviewer name in the top bar.

## 2.29.0 — EP theme

Optional institutional blue palette and CS flag icon, with the current version beside DATASOL.

## 2.28.0 — Monthly timesheet reminders

Align the roster actions, include the month folder in reminder drafts, and separate the contract and year in template filenames.

## 2.27.0 — Monthly timesheet templates

Generate a blank calendar-coloured Excel workbook for a missing resource.

## 2.26.5 — Timesheet header recognition

Read the labelled PO and contract reference even when the reference uses hyphens.

## 2.26.4 — Timesheet months after an archive error

Show the months and unverified results available from the scan and previously closed months when final archive verification fails.

## 2.26.3 — Annual archive recovery

Retry transient stale reads during final verification and check the archive revision before retrying an interrupted write.

## 2.26.2 — Delivery confirmation guidance

Identify the fields needed to record a sent delivery.

## 2.26.1 — Timesheet review layout

Align PM actions in a dedicated responsive toolbar above the results.

## 2.26.0 — Monthly PM timesheet review

Publish checks and review decisions from the manager workspace. PMs can inspect the original Excel, filter by month and save independent decisions.

## 2.25.0 — DISP in Timesheet review

Display the recorded DISP ID alongside the validation result.

## 2.24.2 — Timesheet detail button

Use a document icon and visible Details label in the timesheet list.

## 2.24.1 — Manual EP Calendar review

Allow reviewers to resolve daily and monthly calendar warnings before validation and PDF generation.

## 2.24.0 — DISP signature reminders

Group request actions in a compact panel and prepare a localized email reminder for the saved DISP request.

## 2.23.0 — Compact preferences

Choose a language by name, select either theme directly, and open the changelog from the labeled version row.

## 2.22.4 — Preferences alignment

Center the gear and label together in the sidebar footer.

## 2.22.3 — Preferences footer

Show Preferences as a plain sidebar row beneath a single divider.

## 2.22.2 — Compact icon rail

Fit navigation to shorter windows and show only a centered settings icon in the collapsed footer.

## 2.22.1 — Sidebar and header refinements

Move the page description into the header. Center Preferences in a tinted footer and restore the local processing notice.

## 2.22.0 — Compact navigation

Group sidebar pages by activity, place the current page title in the top bar and keep preferences in the sidebar.

## 2.21.1 — Timesheet step layout

Give review, print and DISP consistent responsive action bars, prominent current steps and a contained PDF preview.

## 2.21.0 — Guided timesheet validation

Review pending checks, validate, print the PDF and record the DISP request in separate steps.

## 2.20.4 — Keyboard scrolling in profiles and rates

Make the profiles and rates table reachable and scrollable by keyboard.

## 2.20.3 — Contrast and keyboard accessibility

Improve navigation, settings and email preview contrast. Make the analysis log keyboard-scrollable and require the accessibility checks in browser CI.

## 2.20.2 — Excel save conflict recovery

Use one guarded write path for contracts, resources and FA and identify new backups by file.

## 2.20.1 — Resource lookup and workbook saving

Use the unique contract for a PO and prepare resource changes from a stable workbook snapshot.

## 2.20.0 — Workbook reload indicator

Show a status banner while reopening the saved workbook, including after a page refresh.

## 2.19.2 — Excel FA amount precision

Read numeric Excel amounts at cent precision in budgets and distributions.

## 2.19.1 — Resource balances by PO and person

Resolve resource rows without manual source references.

## 2.19.0 — Rolling Excel backups

Keep three downloadable pre-save copies and rebuild the XLSX archive without obsolete local entries.

## 2.18.0 — DISP request links

Save the DISP request ID in Timesheet Detail and open it from Delivery.

## 2.17.2 — Planned cost comparison and FA budget precision

- Compare complete costs for resources entered in CS-Manager and flag missing PO sheet links separately.
- Round numeric Excel budgets to cents before validating FA allocations.

## 2.17.1 — FA allocation saving

- Show allocation validation errors next to Save and download an updated workbook when direct saving is unavailable.

## 2.17.0 — Timesheet project manager

- Show the associated PM in Timesheet Review and the timesheet detail header.

## 2.16.2 — Explicit CS distribution year

- Require the fiscal year in CS-Distribution and match allocations by FA and fiscal year for each PO.

## 2.16.1 — CS distribution fiscal year

- Resolve undated CS distributions using the contract start year and flag allocations that cannot be matched.

## 2.16.0 — Timesheet task descriptions

- Require a task description on each row with recorded hours and link missing descriptions to the Excel preview. Preserve saved validations for unchanged timesheets that pass the check.

## 2.15.0 — FA funding overview

- Show annual FA appropriations, matched commitments, available balances and exceptions on the overview.

## 2.14.3 — Funded contracts detail

- Show funded contracts and FA balances in a dedicated page accessible from FA budget.

## 2.14.2 — Required fiscal year

- Require a fiscal year on every budget and distribution row, and show the sheet and row when a year is missing or invalid.

## 2.14.1 — FA budget navigation

- Move FA budget to Contract management in the sidebar.

## 2.14.0 — FA template and film demo

- Add Calendar, FA and CS-Distribution to the downloadable Excel template.
- Clarify the optional year picker and provide a film-themed workbook in the public demo.

## 2.13.0 — Contract FA funding

- Show appropriations, commitments and available balances and open per-FA contract details on demand.
- Edit allocations in the contract’s FA funding tab and check that they add up to the CS amount before saving.

## 2.12.0 — FA workbook template

- Read annual appropriations and PO funding directly from the FA and CS-Distribution sheets. Show available balances and amounts without a matching appropriation.

## 2.11.0 — Annual FA budget

- Import annual appropriations from Excel and view committed and available amounts by FA and cost centre.
- Assign FA funding when creating or editing a PO and trace commitments and estimated timesheet spend back to the PO and CS.

## 2.9.1 — Full A4 timesheet template

- Reserve space for the signature section and refit the complete template when the browser switches to print layout.

## 2.9.0 — PDF signature detection

- Detect embedded digital signatures during the PDF scan and display reported signer names when available.
- Keep the DISP confirmation manual.

## 2.8.3 — Restore saved DISP confirmations

- Load saved DISP confirmations from the annual archive when reopening Delivery, including before a PDF folder is selected.
- Distinguish an archived confirmation from a PDF that has been rechecked in the current session.

## 2.8.2 — Confirm Sent date and delivery history

- Preserve the selected send date and check the complete local date and time before requesting archive access.
- Show saving progress and errors beside the delivery history. Update the history from the saved confirmation.

## 2.8.1 — DISP signature confirmation

- Request archive write access before verifying the source files and refresh the confirmed row as soon as the archive save completes.
- Show confirmation errors next to the DISP signature table.

## 2.8.0 — Saved validations and closed months

- Retain saved validation and manual decisions when the source timesheet and its checks are unchanged, even after edits to unrelated contract data.
- Close fully reviewed months, include their saved results in annual totals, and skip their source folders during normal analysis. Use Analyze all to reread them.

## 2.7.6 — Interface language coverage

- Localize timesheet preview labels, navigation, check summaries, and status messages in English and French.
- Apply language changes to open views while preserving Excel preview values and unsaved review comments.

## 2.7.5 — Automatic dismissal of analysis progress

- Close the progress window three seconds after a completed analysis. If analysis stops early, keep the message visible until dismissed.

## 2.7.4 — Faster annual control archive

- Reuse the annual archive snapshot during analysis and verify its raw revision before committing.
- Save compact JSON with the same archive structure and history. Show the archive size in the analysis log.

## 2.7.3 — Unrecognized periods and exclusions

- Show a single month filter option for timesheets whose period could not be determined.
- Allow persistent exclusions when analysis cannot complete a timesheet’s checks, provided its source and the annual archive are available.

## 2.7.2 — Analysis timing log

- Record the total time, selected file count and elapsed time per analysis phase. The activity log also summarizes runs that stop early.

## 2.7.1 — Excel analysis performance

- Reuse unchanged contract data and avoid repeated source workbook reads while analyzing timesheets.
- Report folder, workbook and archive timings in the activity log.

## 2.7.0 — Contract extensions

- Clone a contract and its associated resources into a Pending extension with a generated temporary PO.
- Replace the temporary PO from the contract form to update the extension and its roster rows together.

## 2.6.1 — Timesheet calendar readability

- Restore the daily status colours in the timesheet preview calendar in light and dark mode.

## 2.6.0 — Timesheet calendar review

- Add a daily calendar in Timesheet Detail / Preview, displaying declared versus EP maximum hours and OS/NS breakdown.
- Distinguish missing date rows, blank hour cells, partial hours, zero-hour days and anomalies. Flag duplicate dates, invalid hours, additional hours and mixed OS/NS for review.
- Filter to anomalies/missing data and jump directly to the corresponding Excel preview cells.
- Display local holiday metadata where supplied. Existing automatic validation rules and saved control signatures are unchanged.


## 2.5.0 — Financial delivery tracking

- Explicitly record TM financial email sending after all validation and PDF/signature checks.
- Preserve delivery recipient, declared sending date, reviewer, financial total, summary hash and source/PDF revision references in the annual archive.
- Prevent duplicate confirmations and retain revocation history. No automatic verification of email sending or receipt.


## 2.4.0 — PDF and DISP signature tracking

- Check expected PDF names in a user-selected folder, with ambiguity detection and content hashes.
- Record manual DISP signature confirmations and revocations in the annual control archive, bound to the source, validation revision and PDF hash.
- Recheck PDF presence and confirmations before preparing or opening TM financial delivery drafts. No cryptographic signature verification is performed.
- Add isolated synthetic PDF placeholders to DEMO and regression coverage.


## 2.3.0 — TM monthly collection

- Monitor expected, received, missing, duplicate and validated TM submissions by CS/PO and month, including contracts with no analyzed files.
- Use current roster associations, contract date overlap and explicit resource inactivity; flag uncertain or duplicate associations.
- Add Delivery drill-down, PM reminder draft and Portfolio Overview collection card.
- Require complete, uniquely validated TM submissions before preparing financial confirmation. QTM/FP workflow remains unchanged.


## 2.2.0 — Visual EP working calendar

- Monthly navigation and annual capacity summary from the loaded Excel Calendar sheet.
- Highlight normal, short, zero-hour and unknown days; optional LU/BR location and reason metadata.
- Show analyzed non-excluded timesheets with daily calendar violations; direct links from Delivery and Timesheet Detail.
- Fictional holiday metadata in DEMO; no external holiday lookup or changes to validation limits.


## 2.1.0 — EP calendar validation

- Read the working calendar from the master workbook (`Calendar`, `Date`, `Hours`).
- Check daily OS + NS limits, zero-hour closures and monthly maximum; block manual overrides of failed calendar checks.
- Display calendar coverage and monthly maximum in settings and timesheet details.
- Expand fictional demo calendar and include closure/short-day violations.
- Consolidates portfolio overview, financial workspace, contract/timesheet navigation and online demo improvements since 2.0.3.
- Existing validation records must be reassessed against the new control context. The institutional calendar is not distributed.


### 2.0.3
- Protect contract and resource drafts and correct CSV exports and Excel date handling.
### 2.0.2
- Protect unsaved timesheet drafts when navigating, reopening, analyzing or clearing results.
### 2.0.1
- Fixed the duplicated heading on the timesheet details page.
### 2.0.0
- Redesigned timesheet validation workspace and derive PDF names from source filenames.
### 1.29.0
- Reorganized timesheet details with compact sequential actions and a checks tab.
### 1.28.0
- Added a copyable suggested filename for validated timesheet PDFs.
### 1.27.1
- Report PM contact draft issues in English regardless of interface language.
### 1.27.0
- Improved the PM contact dialog and personalized the greeting.
### 1.26.0
- Added an editable PM contact draft with timesheet issues and file location.
### 1.25.0
- Delivery: linked PO and CS selection and consistent field heights.
### 1.24.0
- Show analysis progress in a compact window, including when started from the top bar.
### 1.23.0
- Delivery: select by CS, use separate timesheet and PDF locations, and prefill the monthly path.
### 1.22.0
- Added Delivery with monthly status and cost review by PO and profile.
### 1.21.0
- Added an email draft by month, contract and PO with validated people and costs.
### 1.20.0
- Added a top bar button to start the analysis quickly.
### 1.19.3
- Recognize STD and seniority separated by spaces in profiles.
### 1.19.2
- Recognize seniority in combined timesheet profile fields.
### 1.19.1
- Increased PDF margins and aligned the note and total with the hour columns.
### 1.19.0
- Simplified timesheet actions and added issue and detail tabs; removed the Excel PDF button.
### 1.18.0
- Manually exclude files from validation and costs with a reason and restore action.
### 1.17.6
- Aligned the sidebar toggle and title together beside the divider.
### 1.17.5
- Moved the sidebar toggle to the top bar so the logo remains visible.
### 1.17.4
- Added balanced A4 print margins with extra space above and below.

### 1.17.3
- Expanded the A4 print area and ensured a white page background.

### 1.17.2
- Added A4 print guidance and a safe margin for one-page browser PDFs.

### 1.17.1
- Render validated V2 timesheets using the embedded PDF template, including the additional-hour categories.

### 1.17.0
- Use the embedded PDF_TEMPLATE workbook for the standard browser PDF layout.

### 1.16.1
- Adjusted the PDF table width and distributed daily rows over the page.

### 1.16.0
- Rebuilt the standard timesheet browser PDF as a single-page form based on the reference document.

### 1.15.4
- Halved the width of the standard PDF hour columns.

### 1.15.3
- Narrowed the standard PDF hour columns and increased the header height.

### 1.15.2
- Restored the full-width PDF form and adjusted the table columns.

### 1.15.1
- Reduced the width of the standard browser PDF form.

### 1.15.0
- Improved browser PDF layout for standard timesheets.

### 1.14.1
- Optimized annual control archive reading and saving during analysis.

### 1.14.0
- Browser PDF printing for validated timesheets using a reconstructed page.

### 1.13.0
- Prepare a one-page PDF for validated timesheets using desktop Excel on Windows.

### 1.12.1
- Fixed saving manual OK decisions for anomalous checks.

### 1.12.0
- Show the Excel file and timesheet folder names in Settings.

### 1.11.0
- Check person, PO and CS associations and show clearer alerts for unreadable files.

### 1.10.2
- Fixed stale anomalous status when the automatic check no longer finds an issue.

### 1.10.1
- Fixed saving and manual validation of checks, including retrying pending migration.

### 1.10.0
- Single annual archive with import of previous checks, revision history and manual linking of moved files.

### 1.9.1
- Excluded formula errors and missing values beyond column J from checks.

### 1.9.0
- Clearer alerts and preview of formula cells without saved values.

### 1.8.1
- Fixed logo alignment when the sidebar is collapsed and improved icon contrast.

### 1.8.0
- Updated top bar and icons, flag-based language selector and access to timesheet alerts.

### 1.7.0
- Simplified settings with workbook format validation, blank Excel template and year read from timesheets.

### 1.6.1
- Fixed long sidebar labels, including French translations.

### 1.6.0
- Multilingual practical guide available from the sidebar.

### 1.5.0
- New CS-Manager icon and browser tab favicon.

### 1.4.0
- Renamed the application CS-Manager and updated the interface, folders and documentation while preserving compatibility with existing reviews.

### 1.3.0
- Overall progress bar with reading and review phases and setup organized into three steps.
- Timesheet checks, comments and manual validation saved in one JSON file per folder.
- Daily and weekend hour checks with explanations and affected cells.
- Filters for validated and awaiting-validation timesheets; duplicates and unclassified extra hours remain excluded from costs.
- Removed automatic checks for profile, seniority, holidays and NS/OS ratio.
- Changelog accessible from the app’s version number.
- Improved version button contrast in light and dark themes.
- Copyable package with installation instructions and distribution build.
- English package file names and documentation; previous releases moved to backup.

### 1.2.0
- Dedicated timesheet detail page with issues and a preview of saved Excel values.

### 1.1.0
- Contract page for viewing, creating and editing data, saved directly to the selected Excel file.
- Manage associated resources, compare FTUs and check planned costs against budget.
- Add resources with suggestions from existing people and profiles; new resources require integration into the PO sheet.

### 1.0.0
- Review timesheets, browse contracts and profiles, and analyze consumption by PO.
- Filters, CSV export, consumption charts, and local file and folder settings.

