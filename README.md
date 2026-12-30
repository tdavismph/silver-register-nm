# SILVER Register: New Mexico

A home visit register for the SILVER program (healthy aging through home visitation) in rural, frontier and tribal communities of New Mexico. It is the New Mexico version of the [North Carolina SILVER Register](https://github.com/tdavismph/silver-register), copied from its build 0.4.0 and kept separate from it. Nothing in this repository changes the North Carolina register or its page.

**Build NM 0.8.1. Example data only.** Every person, worker, clinic, host and community in the app is fictitious. Nothing is stored, nothing leaves the device, and there is no sign-in. Records entered are lost when the page is closed.

A version holding real people would contain health information covered by HIPAA (the federal health-privacy law). Sign-in and secure storage will be added only after the privacy questions are settled with the clinic's compliance officer, and a participating tribe's data would be held under that tribe's own agreement.

## The example communities

| Care Group | Community | Kind | Host | Enrolls from age |
| --- | --- | --- | --- | --- |
| 1 | Río Encino | Northern rural: high-elevation villages | Río Encino parish | 60 |
| 2 | Mesa Llano | Frontier: eastern plains, long distances | Mesa Llano Senior Center | 60 |
| 3 | Tribal Community A | Tribal: a placeholder for no real tribe, place or language | Community A chapter house | 55 |

Each community has its own CHW: a promotora, a certified community health worker and a Community Health Representative (CHR). The census example lists households in a further part of Mesa Llano. On the map, the three communities sit in broad regions of the state outline, with the interstate highways; no county, town or tribal land is marked, and there are no links to a maps app because the positions are invented.

## What differs from the North Carolina register

- **Host field.** Volunteers are recruited by a host the community chooses: a senior center, a parish or congregation, a chapter house, or a community center.
- **Age settings.** The youngest age enrolled and the youngest age listed in the census are set for each community (60 by default). A demonstration may start at 65; a tribe may use its own definition of an elder.
- **Seasonal checks by community.** The heating and cooling windows are set for each community.
- **Diabetes risk test.** The CDC and ADA Prediabetes Risk Test, at enrollment and then once a year, skipped for anyone told they have diabetes. Age and sex come from the register; height and weight are scored against the published chart. A score of 5 or more goes to the clinic's list ("offer an A1c test"), not as an urgent flag. Because every adult aged 60 or older starts with 3 points, most elders will reach 5.
- **Routing during an episode.** Repeated high blood pressure and a positive mood screen go to the CHW visiting the elder, copied to the coordinator. Otherwise they go to the coordinator as before. Same-day rules are unchanged.
- **Paper forms.** A printable page for every check, made from the same question text. The coordinator enters returned forms, and the app decides what is flagged.
- **Transportation.** Volunteers help arrange transport and may accompany an elder. They drive only where the host runs a volunteer driver program with driver screening and its own liability coverage.
- **New Mexico programs.** SHIP counseling through the Aging and Disability Resource Center (1-800-432-2080), the state quitline (1-800-QUIT-NOW; Spanish 1-855-DEJELO-YA), LIHEAP through the Health Care Authority, weatherization through Housing New Mexico, the property valuation limit for older homeowners, and Medicaid medical transportation.
- **Worker titles.** Each CHW's title appears with the name; shared text says "CHW".

## Spanish

Each user chooses English or Español with the button at the top. Each elder has a preferred language, set on the elder's page or at the census door. During a visit, the questions read aloud appear in the elder's language, with the volunteer's language underneath when the two differ. Paper forms print in English, Spanish, or both. Answers are saved as codes, so a visit in Spanish is flagged and counted exactly like one in English.

The screens are written in English, and `src/es.js` holds the Spanish for each piece of text, keyed by the English, with names, numbers and dates kept out of the key (`src/i18n.js`). Another language needs only another list. The published instruments use their official Spanish: the PHQ-2 (Pfizer's US Spanish version), the Hunger Vital Sign statements (as printed in FRAC's screening algorithm, to be confirmed with Children's HealthWatch), and the CDC/ADA Prueba de riesgo de prediabetes. Everything else, including the Hunger Vital Sign answer options, is a draft translation pending review by native speakers from New Mexico; one small notice at the top of the page says so.

## Medicaid billing

The referral checklist decides who pays for CHW time. A patient with Medicare Part B is billed to Medicare under the Community Health Integration codes G0019 and G0022, as before; New Mexico Medicaid covers the coinsurance for full dual-eligible patients. A patient without Medicare but with full-benefit New Mexico Medicaid is billed to Medicaid under the CHW and CHR benefit: CPT 98960, each 30 minutes, at most 16 units in any 30 days without prior authorization (Health Care Authority Supplement 25-10, 28 August 2025). Limited-benefit categories are not covered.

The app counts Medicaid units by day of service and applies the 30-day limit; units above it are shown as needing prior authorization. The billing screen, the export for the billing office and the reports show both payers. Three figures in Settings are not confirmed: the rate ($30 a unit, from the $60 an hour that the Health Care Authority presented to the legislature in July 2024), whether a part of 30 minutes on a day can make a unit (the app assumes not), and the Z-codes from Appendix A of the supplement that each claim needs as a diagnosis.

## Household survey (KPC)

A knowledge, practice and coverage survey, separate from the visits, measures the program among everyone at or above each community's census age, not only those enrolled. Enumerators interview one person in each sampled household, chosen at random by the tablet; they may not substitute another person or household. The questionnaire takes about 20 minutes and is built around what the volunteers check and promote: heating, cooling and alarms; home safety and falls; vaccines; eyes and ears; help and services, including whether a SILVER volunteer has visited; nine true-or-false statements; food (Hunger Vital Sign); medicines; mood (PHQ-2); activity; tobacco; and blood pressure, with two readings. Mood, activity, tobacco and blood pressure come last, in case people feel judged.

Yes is the safe answer except in four places: a fall in the past 12 months (Yes is the event, as in the every-visit question), the published hearing question, and two neutral filters (a daily prescribed medicine; ever told of high blood pressure). The statements are answered True, False or Don't know, and five of the nine are false, so that agreeing with everything does not score well. Tobacco used in ceremonies or prayer is not counted.

- **Sample.** Each round draws 341 households, in proportion to each community's census list, so that about 300 give an interview if 88% do (both figures are in Settings). With 300 interviews, a figure near 50% has a margin of about 6 points either way.
- **Results (administrator and coordinator).** About 40 indicators by round, each with its 95% confidence interval (Wilson method), for all three communities or one; the nine statements; and a check of the survey's coverage figure against the register. Round 1 can be split by whether a volunteer has visited; the screen notes that the two groups differ in other ways, so a difference is not proof of effect.
- **Quality check and interviews (administrator only).** Interview length by enumerator and flags for interviews under 12 minutes, sections read too fast, the same answer to every statement, identical readings, or overlapping times. Each interview can be opened.
- **Safety.** A reading of 180 or more on top, or 120 or more underneath, tells the enumerator to call the coordinator at once; no working heat in the heating season, the same day. A mood score of 3 or more means leaving the program card with the 988 number. When the answers show something the program could help with, the person is asked whether the coordinator may call; only people who say yes are passed on, with the reasons.
- **Independence.** Volunteers, CHWs and the clinic never see survey records. The coordinator sees the results and the calls asked for, not the interviews.
- **Paper.** The questionnaire prints in English, Spanish, or both, with every skip rule written out.
- **Example data.** A fictitious census list of 990 households, a complete baseline before the program began, and round 1 in progress. One enumerator has a few rushed baseline interviews so that the quality check has something to show.

## Working without a connection

The app already opened and ran without a connection once loaded. This build shows what happens to records saved with no signal. Each save goes to an outbox on that tablet: with a connection it is uploaded at once; without one it waits, the person is told so, and anything urgent comes with an instruction to phone it through, because the flag cannot reach anyone until the tablet is back online. The flags, visits, work-list jobs, meetings and survey calls it creates stay out of other users' screens until the upload. The header shows the tablet's state, and tapping it opens a screen listing what was saved and whether it has gone. For the demonstration, a button there makes the tablet act as if it had no signal; each person in the role list stands for one tablet. The coordinator and administrator also see when each tablet last uploaded, with those silent for 7 days or more marked (the number is in the code).

In this build the outbox is held in memory and lost when the page closes, like everything else. A real version would keep it encrypted on the tablet until the server confirms receipt, then erase it; would need sign-in; could block a lost tablet and erase its records at its next connection; would keep the first closing of a flag when two people act on the same one; and would remind the user after 3 days without an upload. None of that is built, because it depends on the decisions on sign-in and secure storage.

## Wording: CHW

From build NM 0.6 the Tier 2 worker is called "CHW" throughout the English text, to match the New Mexico SILVER budget calculator. Here CHW means a certified community health worker, a promotora or a tribal Community Health Representative (CHR); a small line at the top of every screen says so. Earlier builds said "health worker". "Community health worker" is still written out where it appears in full, and one household survey question keeps "a doctor, nurse or health worker", because it is read aloud to the respondent. This was a change of wording only: no figure, rule or setting changed. From build NM 0.7 the Spanish text says "promotor(a) de salud" (plural "promotores de salud"), with a line at the top of every Spanish screen saying that the term includes certified community health workers, promotoras and tribal Community Health Representatives.

## Safety rules added in build NM 0.7

These came from a review of the CMD Register against this one.

- **A reading must be plausible.** A blood pressure outside 60 to 300 (upper) or 30 to 200 (lower) is refused at the volunteer visit and the CHW visit, as it already was at the census and the survey, so a typing slip cannot raise or hide a flag.
- **An urgent finding does not wait for the rest of the form.** With a reading at the "call now" line, or a safety concern, the other questions and the checks due are set aside and the visit saves at once. Checks not done stay on the list for the next visit. Draft rule, for clinical review.
- **The example never asks the device where it is.** The census "Record the location here" button makes up a position from the address list.
- **First visit.** The fall question says "in the past month" at a first visit and "since your last visit" afterwards. The paper form carries both.

## Agreement, stopping visits, phone messages and the pulse survey (build NM 0.8)

Also carried over from the CMD Register, in `src/agree.js`.

- **Agreement at the first visit.** Before any measurement the volunteer reads a short statement and asks "Are monthly visits welcome?". After a No, nothing else is asked; the reasons the person gave, if any, are recorded.
- **Stop visits and Resume visits.** On the elder's page, the volunteer or the coordinator can record that a person wants no more visits, with reasons, and reverse it later. A person whose visits are stopped is on no due list and is left out of the month's coverage figure. Nothing is deleted.
- **Phone messages.** Each person is asked once whether the program may send occasional phone messages. The answer can be changed on the elder's page. This version sends no messages.
- **Pulse survey.** The administrator writes one question with three or four answers, in English and Spanish, and sets how many days it runs. It is asked at every volunteer visit in that period and printed on the "Every visit" paper form. Results are on the administrator's Pulse survey screen and in the Volunteer tier report.
- **The clinic and the CHW are told (build NM 0.8.1).** When a clinic patient stops volunteer visits, a card appears on the clinic's To do list until someone marks it seen. The patient's page carries a notice, and so does the routing step of the referral checklist, so that nobody routes the person to a volunteer without asking again.
- None of these is asked at a visit with an urgent finding.
- The Volunteer tier report has two new sections: 8, agreement to visits and to phone messages, and 9, the pulse survey. The coordinator sees the names of people whose visits are stopped; the administrator sees counts.
- **Example data.** Three people were added, one new on the list of each volunteer who can be chosen at the top, so that a first visit can be seen. Nine people have stopped visits and ten stopped earlier and resumed. Two pulse questions have answers. These use their own random series, so the rest of the example is as before.

## Not yet in this build

These wait for agreements or decisions: an approach to tribal languages agreed with each tribe; sign-in and secure storage meeting HIPAA; tribal control of data.

## Files

- `index.html` is the whole app. `build.sh` joins `src/style.css`, `src/data.js` (rules, settings, example data), `src/mapdata.js`, `src/vol.js` (the volunteer tier, the checks and the paper forms), `src/agree.js` (agreement, stopping visits, phone messages, pulse survey), `src/map.js`, `src/census.js`, `src/kpc.js` (the household survey), `src/sync.js` (the outbox), `src/i18n.js` and `src/es.js` (Spanish) and `src/ui.js` (screens).
- `sw.js` keeps the app available offline. Change `VERSION` on every build. The North Carolina register is on the same web address, so this worker touches only stored copies whose names start with `silver-register-nm-`.
- `tools/mapprep.js` makes `src/mapdata.js` from the US Census Bureau state outline (us-atlas) and Natural Earth roads.
- `test/run.js` opens every screen for every role at 390, 820 and 1100 pixels, runs the main flows, and fails if any North Carolina wording appears on a screen (`PW=<path to playwright> node test/run.js`). It also fails if the build number differs between the page, `sw.js` and this file.
- `test/same.js` compares the full example data of this build with the last commit, or with another `index.html` given as an argument, and lists any collection that differs. Run it before every commit. `ALLOW="flag.detail"` leaves out fields that a build changes on purpose.

The example data come from a seeded random-number generator, so every visitor sees the same fictitious program in its eighth month. The billing figures are generated and are not results.
