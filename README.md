# FlowSwitch

A mobile-first account organizer for opening Google Flow and Google account management quickly.

## MVP
- Add Gmail account labels and addresses (metadata only)
- Search, favorites, and quick account chooser links
- Export/import your account list as JSON
- Local browser storage

## Important security note
FlowSwitch does **not** collect or store Gmail passwords, Google session cookies, recovery codes, or authentication tokens. Google sign-in and account selection happen on Google's own pages. This app does not bypass Google credit limits, automate account rotation to evade limits, or promise to switch an already-authenticated Flow session. For reliable separation, use Google's supported account chooser or separate browser profiles.

## Run
Open `index.html` in a browser or deploy the static files to GitHub Pages / any static host. No server or API keys are required.

## Privacy
The saved account labels and email addresses stay in this browser's local storage unless you export them or clear browser data. Do not add passwords or sensitive recovery information.
