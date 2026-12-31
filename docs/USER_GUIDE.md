# CS-Manager 2.80.0: user guide

Open a sidebar group to see its pages. Collapse the sidebar for icon navigation. Preferences are at the bottom of the sidebar.

Open `index.html` (identified by the CS-Manager icon in the browser tab) and configure the contract workbook and timesheet folder in **Settings**. See `INSTALLATION.md` for setup and permissions. The application reads selected files locally in your browser.

For practical instructions in Italian, French or English, open **Guide** in the application sidebar.

### If an existing DISP request disappears

Run **Analyze** with the correct annual folder and master. Use **Analyze all** to recheck the Excel files of a closed month. The app preserves a saved validation when the file and existing checks still match and the only addition is a passing attendance check.

- **Last known** identifies information from a previous successful read of the same annual folder. While Timesheet review or TM Delivery is visible, the app retries a failed archive read every 30 seconds.
- **Check validation** identifies a previous DISP ID for the same file. Check the existing request and the review history before taking action. This label does not authorize dispatch or confirm a signature.
- For older analyses where a passing attendance check alone cleared validation, automatic recovery requires the original validated revision in the annual history, matching completed Bridge receipts and the matching signed PDF in Delivery. The annual folder must be writable. Recovery preserves the original reviewer and timestamp and records the recovery in the history.
- Changes to the file, unresolved checks, exclusions and explicit revocations require review. Analysis never resubmits a DISP request.

### Deadlines, signatures and CSV exports

Open the calendar in the header to view the current month. On narrow screens the calendar icon stands alone. Select a day to see its events, use the arrows to change month, or choose **Today**. The **Timesheet issues** shortcut opens the review with the attention filter.

- Contract end dates come from the master. For ITS20 TM orders, the monthly report deadline is the fifth working day of the following month when the EP calendar covers that period.
- A DISP status shows the local recording date of the latest known status for a validated timesheet. The archive has no reliable request expiry date.
- Open Delivery to include PDF signature dates from the current scan. The date comes from the PDF when available. CS-Manager does not validate certificates. Reopen the calendar after a scan to refresh the list.

In **Timesheet review**, open **CSV** beside **Results by file**. Choose the visible rows or the full analysis. If no rows match the filters, the full export remains available.

A blank template contains the expected sheets and headers, but no contracts, resources, PO sheets, formulas or historical data. Populate the workbook before analyzing timesheets.

## Contracts and profiles

Use **Contracts** to browse contracts and open a dedicated page to view, create or edit one. Saving writes to the selected workbook after the browser grants access. The contract page shows associated resources, planned NS and OS hours, rates, calculated costs and comparisons with budget and FTU. New resources can use suggestions from existing people and profiles. Resource changes are saved in Persone e tariffe PO. Recalculate and review the workbook in Excel after changes, especially where formulas or queries are involved.

**Profiles and rates** summarizes available people and rates and provides filters for contractor, project manager and status. Contract consumption includes cost, remaining budget, monthly and per-person views, and projections based on available data. Forecasts are estimates and can be incomplete when source information is missing.

The contract Budget tab compares the planned cost with the budget when the required planned hours and rates are available. Missing planned hours remain unavailable until entered in the roster.

## FA budget and funding

The monthly cost trend compares the last three analyzed months up to the selected month. Selecting all months shows the three most recent analyzed months. Timesheet collection and validation appear together. In Timesheet Validation, the month selector marks validated or closed months with a check and open months with a circle. Closure guidance appears above the filters.

The **Portfolio Overview** shows FA appropriations, matched commitments and available amounts for the selected budget year. This year is independent of the timesheet month. The overview identifies PO amounts without a FA, allocations without a matching appropriation and FAs with commitments above their appropriations. **Open FA budget** takes you to the same budget year.

Open **Contract management → FA budget** in the sidebar.

In **Settings**, download the blank Excel template with **Contracts**, **Persone e tariffe PO**, **Calendar**, **FA** and **CS-Distribution**. Enter fiscal years in both **FA** and **CS-Distribution**. The public demo includes a downloadable sample workbook with fictional contracts and budgets based on Disney film projects.


If the contracts workbook contains **FA** and **CS-Distribution**, CS-Manager reads those sheets directly. **FA** supplies the FA code, Heading, Appropriations and CC. **CS-Distribution** supplies PO, FA, FA-Description and Amount. Enter a fiscal year on every populated row of **FA** and **CS-Distribution**, using **Fiscal Year**, **FiscalYear** or **Year**. Allocations use the fiscal year specified on the distribution row, including when a PO or FA spans multiple years. A row without a FA remains unassigned for its specified year. Correct missing or invalid years at the indicated row in Excel and reload the workbook. Provide **CC** in CS-Distribution when a FA occurs in more than one cost centre. CS-Manager associates a PO with its CS when the contract reference is unique.

Filter by year or cost centre and search by FA, PO or CS. The annual view shows appropriations, commitments to contracts and available balances. Select a FA code to open **Funded contracts** and see the FA balance and amounts assigned to each PO and CS. Select a contract reference to open its funding tab. Use **Back to FA budget** to return to the same filters. The balance equals appropriations less matching allocations. Amounts without a FA or matching appropriation appear separately.

Create the CS, define its resources and enter the final contract amount after receiving the offer. Open the contract's **FA funding** tab, choose **Edit FA funding**, and add each year, FA and amount. The app saves the distribution when it equals the CS amount in cents and any new allocations fit the corresponding FA balances. Validation messages appear next to Save. If the workbook was opened without direct write access, choose **Download updated Excel** and use the downloaded workbook to keep your allocations.

The app saves distributions in **CSM FA Distribution**. A saved distribution supplies the allocations for its PO and CS in place of the corresponding rows from **CS-Distribution**. Other POs continue to use their existing allocations. Enter the fiscal year in the **FA** worksheet before funding a contract. For a Pending PRJ, its funding carries over when the temporary PO is replaced.

### Workbook without the FA template

Open **FA budget → Import FA appropriations**. Select the source workbook and sheet or paste the columns from Excel. Include **FA**, **Heading**, **Appropriations**, **CC** and **FiscalYear** on every populated row. Reimporting a year updates matching FA and cost centre pairs in **CSM FA Budget**.

## Timesheet checks

Timesheet Review and the detail header show the PM from the roster for the person, PO and CS. A dash indicates a missing or ambiguous PM.

Each row with positive on-site, near-site or additional hours needs a task description. CS-Manager identifies the **Task** column by its heading. Select a missing cell in **Issues** to locate it in the Excel preview. Saved validations for unchanged timesheets that pass the new check remain valid.

When a timesheet profile ends with a recognized seniority after a hyphen or space, such as `PDVS-STD` or `PDVS Senior`, it is displayed separately if no dedicated seniority value is present.

In Settings, select a contracts workbook or create a blank template in step 1 and choose the annual timesheet folder in step 2, then start the analysis. Settings shows the selected workbook and folder names. The browser does not provide the folder’s full path. The year is read from each timesheet; its month is checked against the folder. An incorrect year cannot be detected without an external expected year. A compact analysis window shows progress through the reading and review phases. It closes automatically three seconds after a completed run. Use **Close** for immediate access to the results or to dismiss the message if analysis stops early. Open a timesheet for its checks, explanations and a preview of values saved in Excel. The preview can show up to 60 columns and may differ from Excel formatting; scroll horizontally for later columns. A diamond marks a formula without a saved value. Select a cell reference in an alert to locate it in a visible sheet. Formula checks cover columns A through J; later columns do not trigger formula anomalies. Contract, NS and OS hours, and total checks remain active. The app does not recalculate formulas. A missing saved value can also mean a formula intentionally returns blank; check in Excel, recalculate, save and reanalyze.

The review checks whether exactly one person, PO and CS association exists in the roster. Missing or duplicate associations require review against the timesheet and contracts workbook. Unreadable or unrecognized files show the underlying read issue. Daily totals of 0, 4.25 and 8.5 hours are accepted; 5 hours is also accepted on Friday. Other totals are flagged for review, and weekend hours are checked separately. Automatic profile, seniority, holiday and NS/OS ratio checks are not applied. Duplicates and extra hours without an NS/OS classification are excluded from costs.

You can record a decision, add a comment and manually mark a timesheet as validated. Review decisions are saved in one `CS-Manager-config/CS-Manager-controls.json` file in the selected annual folder, using relative paths to distinguish files. Previous per-folder control files are imported without deletion and kept as backups. Open the revision history in the timesheet details. When matching content suggests a moved file, verify the proposed old path before linking it manually; otherwise save it as a new record. If a check no longer detects an issue, an earlier anomalous flag does not keep it anomalous; manual rejections remain recorded. A changed timesheet may require validation again. For an anomalous check, you can explicitly select manual OK or accept it with a comment. The original automatic result remains in the record and revision history. After resolving the checks, you can save and validate the review. Unclassified extra hours and duplicates remain excluded from costs even when manually validated. If migration is pending, saving retries it after requesting permission. If the annual folder was not selected through a supported browser, select it in Settings and rerun analysis. The browser must have write permission for the annual folder. Import stops on conflicting or changed legacy files; resolve the conflict before retrying. During analysis, the annual archive is loaded once for the review phase and changed controls are saved together. If the archive or a staged timesheet changes during analysis, no staged changes are saved and analysis must be repeated. Concurrent changes are checked before saving, but simultaneous writes from different computers cannot be fully prevented: avoid concurrent editing and keep backups. Use the filters to find validated entries or those awaiting review.

## Closed months

In Timesheets, select a month and choose **Close month** after saving its validations. The button appears when every timesheet in the month’s folder has a saved validation or an explicit exclusion and the scan completed. CS-Manager records the closure and a result snapshot in the shared annual control archive. Normal analysis skips the closed folder and uses the saved results for monthly and annual totals. It still reads the contracts workbook.

Use **Analyze all** in Settings to read closed folders again. If a file is added, removed or no longer validated, the reanalysis reopens that month. Closed-month snapshots show the outcome saved at closure. Opening a timesheet reads that file on demand for preview and checks that its contents match the saved result. To update its checks, run **Analyze all**. Opening a financial draft still verifies its source files on demand. A changed contracts workbook requires **Analyze all** before sending for a closed month.

A saved validation survives changes to the contracts workbook when its timesheet and validation checks are identical. A changed timesheet or changed checks still require review.

## Financial review email

In Settings, enter the shared annual timesheet base path manually; browsers do not expose the full selected folder path. In Delivery, select a month and either a CS or PO to review file states, costs by profile and the monthly total. The other selector is filled automatically for a unique match; when several match, select the intended one. Calculable costs may include files not yet validated; missing costs make the total partial. Enter separate shared timesheet and PDF locations and prepare the summary. The timesheet location is prefilled from the base path and selected month and can be edited. The English draft lists validated people, hours and costs with profile and monthly totals. Unvalidated or uncosted timesheets in the selected group prevent preparation. Review warnings about unidentified files, missing roster people and exclusions. Open the draft in the default email client and check it before sending; the files are not attached automatically.

## Top bar

Select **Analyze** in the top bar to start the same analysis using the configured sources. A compact window shows progress and any access requests.

Use the button in the top bar, to the right of the sidebar, to collapse or reopen it. Use the language selector and theme control in the top bar. The language applies to the interface and status messages, including an open timesheet preview. The preview shows the cell contents saved in Excel. The bell shows the number of timesheets with issues or read errors from the current analysis and opens the filtered results.

## PDF from the browser

For a saved, validated timesheet, select **Print PDF from browser** and choose A4 portrait and Save as PDF in the print dialog. Preview and print use the calendar colours of the blank timesheet. Weekends and EP closures are grey, short Fridays amber and long Fridays blue. Local holiday labels appear when the master calendar identifies a location. The PDF preserves the recorded tasks, hours and saved totals. V2 keeps each on-site and near-site column, and older Standard forms retain their original hour categories. Other layouts use a generic table. The A4 form uses 12 mm top and bottom margins and 8 mm side margins; a physical printer may require wider margins. Check the values and one-page A4 preview against the workbook: formatting can differ, formula values may be unavailable, and signatures are not added. The timesheet is not modified.

## Release history

Click the version number in the application to view the changelog, or read `docs/CHANGELOG.md`.

Existing `TS-CHECKER-controlli.json` and per-folder `CS-Manager-controls.json` files are imported and left unchanged as backups. If both exist in one folder, resolve the conflict before continuing. History includes changes recorded since this release and any history present in imported records.

In Results by file, select the person or file name in the first column to open the timesheet. Keyboard users can press Enter or Space. In timesheet details, use the Issues and Timesheet details tabs to switch between issues and the Excel preview. Selecting a cell reference in an issue opens the preview.

## Manual exclusions

Use **Period not recognized** in the timesheet month filter to see files with missing or unreadable periods. These files can be excluded from their details when the source file and annual control archive are accessible. The file stays visible and is excluded from costs.

In a timesheet detail, choose **Exclude from validation**, enter a reason and set your user name in the top bar. Excluded files remain visible and are omitted from costs. Restore a file from its detail and run the analysis again before validation. If an excluded file changes, review its exclusion. Exclusions are stored in the annual control archive; a writable annual folder is required.

From a timesheet’s details, select Contact PM to review an editable email draft with the issues in English and the file name. Check the PM and recipient. The file is not attached automatically.

In timesheet details, copy the suggested PDF filename (the Excel filename followed by -VALIDATED.pdf) and paste it into the browser save dialog. The suggestion uses the original Excel filename.

If changes are unsaved, confirm before leaving the details, reopening a timesheet, starting analysis or clearing results. Cancel to keep the draft. Unsaved contract and resource form changes require confirmation before leaving. CSV export follows the table filters.

In Results by file, select the person or file name in the first column to open the timesheet. Keyboard users can press Enter or Space. In timesheet details, use the Checks, Issues, Preview and History tabs. The compact action bar follows the workflow: contact the PM, exclude if necessary, copy the suggested filename and print after validation.

In the checks step, **Save checks** records the current review and **Validate timesheet** saves the validation when the checks are complete. To undo a saved validation, open **More actions** and choose **Revoke validation**.


## EP working calendar (2.1.0)

Add the `Calendar` worksheet to the selected master workbook, with headers `Date` and `Hours` (optional `Month` and `Day`). Include every date in each reporting month, including weekends and closures with explicit numeric zero. Supported daily limits are 0, 4.25, 5 and 8.5 hours. Excel date serials (1900/1904 systems), ISO dates and day/month/year dates are supported. Missing dates, duplicate dates and invalid values are not treated as zero. The application compares daily combined OS/NS hours (including detected additional hours) and calculated and reported monthly totals against the calendar. Review each flagged limit and select OK (manual) or Accepted with comment before validating the timesheet. Review the calendar status in Settings and monthly limit in timesheet details. The demo calendar is fictional and must not be used for actual EP validation. Location-specific holiday metadata and a full visual calendar are planned separately.


## Visual EP calendar (2.2.0)

Open **EP Calendar** under monthly operations or use the calendar links in Delivery and Timesheet Detail. Navigate by month, inspect daily limits and annual totals. A zero-hour day is distinct from missing calendar data; incomplete periods do not display confirmed totals. Optional `Location` (`LU`, `BR`, `LU/BR`) and `Reason` columns in the Calendar sheet provide descriptive holiday labels only; the numeric `Hours` column remains authoritative. Red outlines identify analyzed, non-excluded timesheets exceeding a daily limit. Demo holidays are fictional. No external calendar or holiday lookup is performed.


## TM monthly collection (2.3.0)

In Delivery → TM, select a month to view TM contracts and choose a CS/PO to inspect each expected person. Expected submissions use unique current person–CS–PO associations, excluding explicitly inactive resources, and contracts with verified date overlap and Active or Closed status. Unknown resource status and duplicate associations are flagged. Received means a matching analyzed file (including excluded files); duplicate files count once as received and do not qualify as validated. Missing means no matching analyzed file, not verified absence from a live folder. Reanalyze before using the counts. Historical roster assignments are unavailable; earlier months must be interpreted against the current roster. Financial confirmation for TM requires a complete unambiguous set of saved validations. PDF presence and DISP signatures remain manual checks.


## PDF and DISP tracking (2.4.0)

Select a reporting month and expand the PO in Delivery. TM checks opens the roster comparison and reminders. Signed files are read from MM/Delivery/PO. Keep the expected filename (for example resource-02-01-VALIDATED-signed.pdf) or use Import signed PDF on the matching row. A signed copy named resource-02-01-VALIDATED.pdf also works. Use Refresh list and Confirm signature when no automatic evidence is available. The file hash and validation are checked again before saving. Local signature detection does not validate certificates.


## Financial delivery tracking (2.5.0)

In Delivery, select a TM contract and reporting month, verify the complete collection, saved validations, PDF presence and manual DISP confirmations. Enter the recipient, prepare the financial summary, and send the email through your usual client. After actually sending it, enter the actual date/time and select Confirm sent. The annual control archive records the declared sending date, reviewer, recipient, subject, total, summary hash and exact document revision references. The application does not verify that the email was sent, received or unchanged in the email client. Refresh history to see existing records. Revoke an incorrect record with a reason; prior events remain in the archive. The DEMO only simulates this workflow and never sends actual emails.


## Timesheet calendar review (2.6.0)

Open Timesheet Detail, then Preview. The calendar displays the actual timesheet month and compares declared daily hours with EP calendar limits. Click a date for OS/NS/additional hours, review flags and source cell references. Click a cell reference to highlight its Excel preview cell. Use the issues-only filter to isolate anomalies, missing dates and unavailable calendar data. Blank hours and permitted below-limit hours are distinguished from missing date rows; neither automatically indicates a validation failure. Mixed OS/NS is a visual review flag; existing validation rules and archived control signatures remain unchanged. Local holidays require metadata in the master Calendar sheet. Unrecognized months and incomplete calendar data are explicitly flagged.


## Contract extensions (2.7.0)

Open a contract in **Contracts** and select **Clone for extension**. Review the new dates, budget and planned hours before using the extension. The clone starts as Pending under a generated `TMP-…` PO. The CS, descriptive fields and resources are copied, including profiles, rates and planned hours where available. Dates, budget and available balance start blank. The master workbook stores the new contract and roster rows in one save.

When the new PO is assigned, open the extension, select **Edit contract**, replace the temporary code with the final numeric PO and save. The app updates the extension and its resource associations together. Cloned resources use the roster and can be edited there. Timesheets, financial history and the original PO worksheet are outside the clone.

## Analysis timings

After each run, open **Log** and look for the **Analysis timings** entry. It reports the total time and selected file count, with separate timings for access, folder scan, master workbook, timesheet checks, control preparation, archive and display. If the run stops early, the summary shows the phases reached. A new analysis replaces the previous activity log. If the folder scan or control archive is slow on shared storage, compare the same synthetic or authorized test files in an approved local location. Workbook reuse depends on a fresh content hash, and the archive still checks the source before saving.

The analysis log also shows **Annual control archive size**. Existing control archives remain readable and become compact the next time the app saves a change. Exclusions, saved validations and history are preserved.

In Timesheet Detail, review pending checks and select **Validate timesheet** to save and move to **Print PDF**. Save the PDF from the browser print window, then select **Continue to DISP** to enter and save the numeric request ID. Use **Save checks** to keep an incomplete review. The ID opens the request in DISP from both the detail and Delivery. Signature confirmation remains manual.

Direct workbook saves retain the three most recent pre-save copies per file in this browser profile. Open Settings → Excel backups with the workbook selected to download a copy. Clearing site data removes these backups. Older backups made by filename are marked separately.

If a direct save detects a changed workbook or fails after preparing the changes, download the offered recovery workbook before reloading. The recovery workbook is based on the version originally opened. Review the differences in Excel before applying any changes to the shared file.

Resource balances use the worksheet named after the PO and the person on that sheet. The source sheet and row columns are optional.

After saving a DISP request ID, select **Signature reminder** to open an email draft with the PDF name and the request link. Choose the signer in your email client and send the message.

Timesheet review shows the saved DISP request number under Result when it matches the current file.

## Monthly PM review

After analysis, open Timesheet review and select Publish checks in PM timesheet review. Share the pm.html link and the annual timesheet folder. Keep the master workbook and its backups in a private location. Choose English, Italiano or Français in the PM header. PMs select the month and open Review. Below the checks, the monthly calendar and verified Excel worksheet appear side by side. Select a day to see its hours and jump to its source cell when available. For older checks the PM workspace reads daily hours directly from the verified worksheet. Republish to include EP limits and assessment results. Use Refresh PM decisions in the manager workspace to inspect and apply their decisions.

In Timesheet Review, choose the roster month and expand the missing resources. Select Generate timesheet, review the name and profile, then download the blank workbook. The EP calendar must cover the selected month. Optionally select an activity CSV with Day_of_month, Tickets and Hours. Select the matching month. Entries for the same day share one task cell and one daily total. Choose alternating day counts for an approximate 50/50 hour split, or alternate whole calendar weeks. Review the two totals and adjust individual work locations to match attendance before downloading. Save the template outside the incoming folder until the resource has filled it in.

Once the blank workbook is in the shared monthly folder, choose Prepare reminder beside the person. The email opens in your mail client for review. Configure the annual shared base path to include the full folder location. An optional Email or E-mail column in the roster supplies the address.

Choose **EP** under Preferences → Theme for the blue interface and CS flag icon. Your browser remembers the theme. The expanded sidebar shows the release beside DATASOL.

### Team attendance and self-service timesheets

Open **Team attendance and timesheets** from PM review or **Team timesheets** from the manager. Choose the same dedicated team folder on every computer. The workspace writes under `CS-Manager-config/CS-Team-attendance`. Folder permissions apply to everyone who uses the register. A different local folder creates a separate register. Use **Refresh** to read other contributors’ latest entries.

In the manager, load the master with its EP Calendar and choose **Pubblica roster e calendario**. Select the shared timesheet root. The manager writes `CS-Manager-config/CS-Team-attendance/CS-Manager-team.json` beside the attendance history. It contains active assignments (name, profile, PO and CS) and the calendar dates, hours and available closure labels. Publishing again updates the assignments and supplied days while retaining other calendar years. Each team member opens the same root to load the shared setup automatically. The downloadable roster includes the same calendar and can be imported once from the team workspace.

Existing root-level rosters and annual workbooks remain readable. You can move them into `CS-Manager-config`; files there take priority over root files with the same name. The embedded calendar takes priority on dates it supplies. When the master has no calendar, import a working-hours workbook once using **Team members and working calendar**. Enter PO and CS to enable timesheet generation. People with the same name are grouped; use distinct display names for namesakes.

In **Monthly timesheet**, choose a month, team member and assignment (CS and PO). Expand **Team availability report** to see names and export the month. Click a date to see team availability and record or clear full-day, half-day or hourly absences. Scheduled hours use the shared EP calendar minus declared absences. They represent planned availability, not actual attendance. A question mark flags missing calendar data or concurrent edits needing review. The report can be exported to CSV. No medical reasons or prices are stored.

Select **Generate timesheet** to download a blank template or fill it from an activity CSV. Timesheet generation uses the selected person, assignment and EP calendar. Comparison with absence records during validation is a subsequent step.

### Team calendar events

Five-hour Fridays and weekday closures follow the imported working hours. Select a day for event details, including the closure reason and location when provided. The 2026 and 2027 calendars also show scheduled plenaries and statutory holidays in Luxembourg (LU) and Belgium (BE, including Brussels). Local holidays and plenaries are informational. The working-hours workbook determines availability and timesheet hours.

Plenary sources: [EP 2026](https://www.europarl.europa.eu/news/en/press-room/20250310IPR27231/) and [EP 2027](https://www.europarl.europa.eu/news/en/press-room/20251016IPR30948/).

### Organizing an existing annual folder

Select the annual timesheet folder in each workspace. CS-Manager creates **CS-Manager-config** when it first writes a new store. To consolidate existing data, close the workspaces and move the annual `CS-Manager-controls.json`, the complete `PM-Review` and `CS-Team-attendance` folders, and any loose team roster or working-hours workbook into `CS-Manager-config`. Move the folders with all their contents. Existing stores are used in place until moved. If copies already exist in both locations, the configured copy takes precedence. Keep monthly timesheets and delivery documents in their original folders.

On Windows, the repository includes `tools/Organize-ControlFiles.ps1`. With the workspaces closed, run `.\tools\Organize-ControlFiles.ps1 -AnnualFolder "X:\Timesheets\2026" -WhatIf` to preview the operation, then repeat without `-WhatIf` to move the files. It checks every destination before moving anything and stops if a name is already in use.

### Attendance calendar check

Analyze the shared annual folder to compare each roster member’s daily and monthly hours across included timesheets with EP working hours minus recorded absences. Weekends, holidays and closures require zero hours and allow any task text. On a scheduled workday fully covered by personal leave, a task is flagged even at zero hours. After editing attendance for a closed month, select **Analyze all** to refresh its checks.

### Delivery configuration

In the optional Config sheet, put Drive, Skip and Delivery_FO in column A and their values in column B. Drive is the shared annual folder. Skip accepts semicolon-separated folder prefixes. Analysis reads Excel files directly inside month folders 01–12. For delivery, save the signed report in MM/Delivery/PO or import it on the report row. The draft includes the shared Excel, PDF and report paths. Signature detection checks for an embedded PDF signature and does not authenticate the certificate.

Contract consumption shows the total budget above its estimated depletion date. Monthly budget percentages accumulate included timesheet costs. Remaining budget and depletion use contract budget less included timesheet costs. Remaining NS and OS hours subtract all included hours from the respective contractual allocations.

In Delivery, a check mark in the monthly contract list and CS/PO selectors indicates a recorded send. A fraction shows how many associated deliveries are recorded when only some have been sent. Revoking a send updates the list.

With Drive configured in the Config sheet, opening the contracts workbook starts the standard analysis once its annual folder is available. Select the indicated annual folder the first time, or reconnect it when the browser asks. Supported browsers reuse the authorized folder on later openings. Closed months follow the usual Analyze rules.

Delivery readiness includes the signed Monthly Activity Report. For ITS20, the fifth EP working day after the selected month is the deadline. The latest reported PDF signature date is used for the warning and the €100-per-working-day estimate. Missing dates or calendar coverage are shown as unverifiable. Late signing is advisory and does not prevent sending.

In Contract consumption, select a CS reference to narrow the portfolio and its costs. Use the star beside a contract or in its detail view, then select Starred only. Stars are saved per CS and PO in this browser.

Select a PO number in the consumption table to open its details. The FTU column sums the visible contracts for that PO. A dash indicates missing or ambiguous allocations.

## DISP Bridge for DEV and PROD

### Start production with Bridge 3.0 RC3

Stop the DEV monitor and wait for pending jobs to finish. In the Bridge console, switch to PROD in Configuration, select the production annual folder and check the production profile, Requestor and External Application. Use the connection test before starting the monitor. Keep credentials and annual data off GitHub.

Open CS-Manager from GitHub Pages in your regular browser profile. Select the same production folder and pair the Bridge for this origin. Check that the environment badge shows PROD and the monitor is active. The synthetic demo stays in DEV. Sending a production request requires an explicit confirmation.

In TM Delivery, select or drop a PDF in the report row. Check the proposed name. When the PO cannot be read, verify it in the document and enter it manually. A conflicting PO blocks submission. For a confirmed Observer configuration failure before creation, choose **Send without Observer** and confirm the same HoS and PDF. For an uncertain attempt, check the portal before taking further action. Manual export and signed PDF import remain available without a monitor.


After saving a validation choose Automatic DISP (DEV), Manual PDF or Later. In the automatic path select signers and queue the request. The Bridge writes the ID before sending. For existing drafts enter the number in Test e invio, verify DRAFT and use Invia per firma with the original application token. A 202 response acknowledges the command. Verify the resulting status. The read-only DEV ID in the detail is independent of the manual production field.

Open a saved, validated timesheet and select Create DISP. Review the usernames in order, omit absent signers only when permitted, and optionally add an observer. The expanded demo uses fictional logins and an in-memory simulated SENT receipt. Reloading resets it.

The examples below use DEV. For PROD use the separate annual folder and disp/prod, with the PROD monitor and PROD credentials. For manual review, open Bridge 1.28.0 in DEV on one workstation, select the same year folder and review the generated one-page PDF and recipients before choosing Create draft or Create and send. The local bridge generates the PDF, then calls DISP after confirmation. Use only a restricted test folder. Older jobs without a sheet name are not processed. Never remove a claim or retry after an uncertain POST without first reconciling with DISP. The manual ID and PDF workflow remains available. Do not use real staff data in the preview.

Paths relative to the year folder are disp/dev/pending/<key>.json and disp/dev/results/<key>.json. Keep the pending record until the result is durable. The key hashes the environment, source path and workbook hash. A consumer must independently authorize the operator, check the workbook hash, relative path, saved validation revision, recipients and environment and prevent duplicate submissions across devices. A result must include id, environment, sourceHash, revision, status and a numeric dispId for successful requests. DEV results are never copied to production. Refresh reads the separate result, with five-second checks in the pending dialog. The detail also reads the DEV receipt on opening and checks pending jobs for up to ten minutes. A confirmed send is recorded in disp/dev/sent. The initial result remains unchanged.

CS-Manager tracks DRAFT, SENT, ONGOING, COMPLETED, REJECTED and CANCELLED. In Record DISP, save the request ID, select a status and save it manually. You can correct any state, including returning to DRAFT. The annual control files retain your choice without a running Bridge or server. This changes only the local record. COMPLETED alone does not confirm the signed PDF or authorize delivery.

For optional DEV synchronization, open Bridge 1.28.0 with a DEV token and the same annual folder. Check once or enable minute checks and keep the Bridge tab open. Background tabs can delay checks. The Bridge reads active timesheet requests and writes matching snapshots under `disp/dev/status/<key>.json`. CS-Manager checks local files in Review and Delivery every 30 seconds and in active detail every five seconds. A manual DEV choice takes priority until you resume automatic tracking. Production IDs remain separate. The demo uses simulated receipts in memory.

### Manual alternative

Use Print PDF on a validated timesheet, save the PDF from the browser, then create the request in the DISP portal. Use Record DISP ID to enter the ID returned by the portal. Both shortcuts are also available from Create DISP. Neither queues a job. Check existing requests before creating another one. The demo only previews printing and stores edits in memory. Signer choices are retained for the same row until reanalysis or reload. If a source changes, the dialog remains open and queuing is blocked. Refresh retries the check. Run analysis explicitly to use changed data.

A green check replaces Validate timesheet once validation is saved and the record is ready. More actions → Revoke validation returns to the checks and locks PDF and DISP. The demo shortcut is only available outside timesheet detail.


### Delivery — Signed PDFs by PO

Select a month and expand a PO to review the Monthly Activity Report and each expected timesheet. The counters include the report. Choose a PO or CS to narrow the list. The local scan reads `MM/Delivery/<PO>` in the annual folder. When a contract is selected, the manually selected folder and report can also be used. The list checks again every 30 seconds while Delivery is visible. Refresh list rereads the files immediately.

Bridge 1.15 writes DEV report receipts under `disp/dev/report-results` and status snapshots under `disp/dev/report-status`. The app uses the last matching local status, even with the Bridge closed. A dash means no matching DISP record is available. The local check time refers to the folder scan. Use the Bridge to query DISP.

A completed request can still lack a PDF. Signature detection checks the PDF structure only. It does not authenticate the signer. Check files flagged as different against the Bridge copy. Continue using the existing folder selection, report selection and manual signature confirmations before preparing financial delivery. The dashboard neither sends documents nor confirms delivery.


### Bridge status

Select Bridge in the top bar for the last signal and cycle. The continuous DEV monitor 1.23.0 updates disp/dev/monitor-health.json every 30 seconds. The visible page checks every 15 seconds. After 90 seconds without updates the signal expires. This indicates activity on the shared folder, including from another PC. It does not guarantee API connectivity. Manual workflows remain available.

### Delivery ready and Financial Officer email

The badge next to the contract reference shows the master contract type for that PO and CS. Check the master if the type is missing, unrecognized or inconsistent.

Delivery opens on TM. Monthly checks, signed timesheets, the signed Monthly Activity Report, and the Financial Officer email apply only to TM.

QTM and FP list master contracts independently of the month, annual folder and timesheets. Search by PO, reference, title or owner. Select a PO to open the contract. QTM has a separate process still to be defined. FP orders contracts by their end dates for final deliverables. Contract status describes the agreement and does not confirm delivery. Incomplete or conflicting PO/CS classifications are excluded pending correction in Contracts.

Configure the shared year path and select the month in Delivery. Filter by status and expand a PO to review its documents. Choose Review email on a ready PO for the single Financial Officer preview. The email retains the timesheet breakdown and lists two folders for Excel timesheets and electronically signed PDFs, including the Monthly Activity Report. No attachments or messages are transmitted automatically.
With DEV Bridge 1.22.0, Signers lists only SIGNED assignments from the matching request. The count is for signatures, not unique people. Names are saved in the shared status JSON. Without this information, PDF fields and certificate names are local indications only. For DISP portal certificates the PDF reader also checks each signature’s Reason field for a reported name. These labels do not authenticate the people. Manual files can use the expected original or -signed filename. Open the request ID for the official details.


All expected timesheets and the report need a detected signature. Missing documents, mismatched files, known incomplete DISP states, missing costs or unresolved validation checks prevent the automatic draft. For manual processing, save signed files in the monthly Delivery folder under their PO and use the document controls. The automatic folder lookup uses the existing annual folder and works with the Bridge closed.

Expand a PO for Hours & costs below its documents, including on-site and near-site hours. Dispatch & history contains the delivery record. Confirm any remaining timesheet signatures and verify the Financial Officer address. Open the client manually, review and send. Use Confirm sent only after sending. A recorded delivery is marked as sent and does not trigger a new automatic draft.

### Automatic DEV signature confirmation

Delivery checks DEV timesheets automatically by default. Change the checkbox above the PO list for manual-only mode during the session. A match requires a validated timesheet, an automatic COMPLETED record, matching Bridge result and status, a PDF signature detected locally and the same PDF hash and path in the correct monthly Delivery folder. Use Bridge 1.15 to refresh older receipts. Local files suffice once the Bridge has synchronized them.

A manual status, a production ID on the same source, an incompatible receipt or a missing file prevents automatic confirmation. An explicit revocation stays in force for that validation. Use the existing manual confirmation to restore it. This local check does not validate certificates. The signed Monthly Activity Report remains required. Opening the email, sending and recording dispatch remain manual. The delivery history distinguishes DEV evidence from user confirmations.


### Monthly Activity Report by PO (DEV)

Open Delivery, expand the PO and choose **Add PDF to sign**. Select the unsigned PDF (up to 10 MiB). The annual folder must be writable. CS-Manager saves the original under MM/pdf and a local reference in disp/dev/report-pending. Different files are never replaced. In Bridge 1.16.0, use the same annual folder, refresh reports from CS-Manager, load the report, check signers and choose draft or send. Loading a report sends nothing.

With automatic confirmation enabled, the detected signature, COMPLETED receipt, request, PO, month, filename, Delivery path and signed PDF hash must agree. This checks local evidence, without certificate validation. Turn off automatic confirmation to use **Confirm signature** on the PO row. This manual decision lasts for the session and can be undone. For a different name, use Import signed report on the PO row. Sending the Financial Officer email remains manual.

### Delivery email paths

Config → Drive supplies the shared annual path. When it is blank, a monthly path ending in the selected month (for example 08) can locate PDFs inside that month. Otherwise the draft uses the annual folder name and relative paths. Check that the Financial Officer knows the shared folder before sending. The PO folder determines the PDF path. All document and signature checks still apply.

### Full paths from Bridge 1.17.0 DEV

With the annual folder active, click **Collega percorso per email** in the Bridge, choose the same directory in Java and approve the full path. In Delivery, refresh the list. The Bridge checks the folder using a temporary marker and stores the approved path in disp/dev/annual-path.json. Anyone with access to that folder can read it. Relink after moving or copying the annual folder. Remove this JSON to disconnect it.

Config → Drive takes priority. Prefer a UNC network path when mapped drive letters differ. An explicitly entered monthly Excel location is preserved. If the Bridge path is unavailable, the previous monthly or relative fallback remains available. Review the paths and send the email manually.

### Resume a queued timesheet

In Create DISP choose **Open Bridge and review PDF**. Bridge 1.20 on 127.0.0.1 port 17843 opens the selected pending job after unlocking DEV and connecting the same annual folder. Check the preview and signers, then explicitly choose draft or send. Return to CS-Manager for the receipt. With 1.19 start the web interface separately and select Prepara PDF for the file. Refresh only reads existing results. Check DISP before switching to manual creation.

### Monthly Activity Report awaiting signature

Use the report row for the selected PO. Choose Open report in DEV Bridge (1.21) to load the staged PDF, then check the target and signers before creating a draft or sending. With Bridge 1.20 refresh the reports in Delivery mensile and load the matching file.

For manual signing download the unsigned PDF, check existing requests and use the DISP portal. Import signed report copies the signed PDF to MM/Delivery/PO under the expected filename. Confirm the signature manually after checking the document. Reports saved under the expected name in the PO folder are detected automatically. Detection checks PDF signature structures only. The original and existing different files are preserved.

### Master contacts and direct dispatch in DEV and PROD

Add User Username and PM Username to Persone e tariffe PO. Add Financial Officer Email, HoS Username and Observer Username to Contracts. Use literal logins without an email domain and a single email for the Financial Officer. Match the exact PO and CS and a unique person. The Observer is optional. Verify the configured ROLE_AS_CONSUMER before using it. Existing masters still support manual entry.

Run Configura-Monitor.cmd separately for each environment with its own annual folder and encrypted profile. Stop the monitor before switching with Seleziona-Ambiente.cmd. Start Avvia-Monitor.cmd. In CS-Manager choose Bridge → Pair Bridge and approve the origin, folder and requestor in the local popup. Re-pair once when migrating from 1.26. On subsequent restarts the Windows launcher unlocks the profile for the same Windows account. The Bridge page can stay closed. CS-Manager prepares the lossless page from the validated workbook on Create and send. Java builds the PDF, records the ID and requests sending. For the report, add the unsigned PDF and select Send in DEV. Use Queue in DEV for manual review. If the result is uncertain check DISP before retrying. Revoke the association from the pairing popup. The Financial Officer email remains manual.

The monitor checks authorized commands every three seconds between other operations. Commands expire after three minutes. Keep the Java process running. If the Windows account, annual folder, browser profile or requestor changes, pair again.

After changing the master, reanalyse and validate any timesheets that need review. With the annual folder connected, CS-Manager can reuse a completed request in the same environment for the unchanged Excel file at its original path. Keep the results and status receipts and the original signed PDF in the PO Delivery folder. Recovery never sends a request.


## Annual rollover

1. Open the source master and annual directory. Use **Analyze all** to include closed months. Check for missing months and unresolved timesheets.
2. In Contracts expand **Prepara il nuovo anno**. Check the target year and select active contracts with valid dates overlapping that year. Review the PO, resources and estimates. Temporary POs and explicitly inactive resources are excluded.
3. Download a **new** standard workbook. Preserve the source. Never overwrite an existing working master. Check rates, hours, Available, budget, DISP contacts, calendar coverage and FA funding before working in the new year. Custom sheets and formulas are not transferred.
4. Load the new master and new annual directory. Costs and the contract Consumption tab show monthly history separately from current operational data. Validated costs drive the indicative remaining budget. The estimate adds unvalidated calculable costs. Missing costs and excluded files do not reduce the balance. Historical costs in CSM Consumption are snapshots in cents. Corrections in earlier years do not sync automatically.

Run `node tools/test-annual-rollover.cjs` from the repository root with Node 24 and Python 3 available as python for a synthetic workbook round trip.
