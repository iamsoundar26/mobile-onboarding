# Tally connect: phone onboarding prototype (v13)

A clickable prototype of how a new user connects their Tally to AI Accountant from a phone. A guide called **Neo** plays four examples on sample data (purchase bill, bank statement, sales invoice, GST recon), then helps the person set up Tally on their computer. The screens are the sign-up / log-in page and Neo's chat.

**Everything shown is made up.** The names, bills, GST numbers and amounts are samples. Nothing is sent to Tally or to any real account.

- **Live:** https://iamsoundar26.github.io/mobile-onboarding/
- **Plain static site:** HTML, CSS and JavaScript only. No build step, no packages, no framework.

> **Voice is hidden for now (31 Dec 2026).** All the voice code is still here. To bring it back, set `VOICE_ON` to `true` in `js/core/env.js`.

## Run it on your computer

```
python3 -m http.server 8000
```

Then open **http://localhost:8000/?live**

`?live` makes it behave like the published site: Neo's lines are recorded clips from `assets/audio/`. Without `?live` it expects a local helper server that isn't in this repo, so recorded voice won't load.

On a computer the page shows the phone version in a 390px column. Add `?signup` to start on the sign-up screen (otherwise the prototype opens as if you had already signed in).

## Folder structure

```
index.html            the one page; it only lists the CSS and scripts, in order
css/                  styles, one file per area (see below)
js/
  core/               env.js (flags), icons.js, views.js, app.js (state, actions, render), start.js (boot)
  assistant/          Neo: character.js (face and pointer), brain.js (answers), voice.js, ear.js, human-voice.js
  screens/            onboard.js (sign-up / log-in), chat.js (the chat panel), demo.js (the four examples),
                      steps.js (steps view, phone column), help.js (questions), phone.js (phone flow), wf.js (example screens)
  talk/               talk.js (last screen, recorded call), talk-live.js (live Gemini call),
                      talk-public.js, talk-visits.js (visit tracking)
assets/
  images/             logos and the Google / Microsoft sign-in icons
  audio/              Neo's recorded lines (named by a hash of the text); audio/talk/ is the recorded call
talk-config.example.js   copy to talk-config.js for live calls on your own computer (git-ignored)
LICENSE-clicky.txt       licence for one third-party piece (see Licence)
```

CSS, in the order the page loads it: `style.css` (base), `eleven.css`, `panel.css`, `onboard.css` (sign-up), `chat.css`, `layout.css` (where the chat sits, phone full screen), `demo.css`, `type.css` (type scale), `steps.css`, `phone.css`, `talk.css`.

### How the code is organised

- **Plain scripts, not modules.** Every file shares one global scope. The order of the `<script>` tags in `index.html` matters: a file can only use names defined by files above it, or things it calls later when something happens.
- **State lives in one place.** `S` (app state) and `A` (the table of actions that buttons trigger with `data-a="..."`) are defined in `js/core/app.js`. Screens add their own actions with `Object.assign(A, {...})`.
- **Later files override earlier ones in places.** For example, `js/talk/talk.js` and `js/screens/wf.js` replace parts of `js/screens/phone.js` and `demo.js`. If something doesn't behave as its own file says, look for a later file that redefines it.
- **Naming.** Lower-case, hyphenated file names; one file per screen or concern; a short comment at the top of each file saying what it is for.
- **No secrets in the repo.** See "Live voice and visit tracking".

## How the flow works

1. `index.html` loads everything and `js/core/start.js` starts it. `js/screens/steps.js` opens the prototype as if the user had just signed up.
2. The user picks one of the four examples (`js/screens/demo.js`).
3. On a phone, the example plays as a small product screen with a row of step boxes (`js/screens/wf.js`).
4. Every example ends on the same screen: send the setup link to your computer by WhatsApp, email or copy (`js/talk/talk.js`).
5. A footer offers other examples, common questions (`js/screens/help.js`) and **Talk to Neo** (`js/talk/talk.js`, `js/talk/talk-live.js`).

## Where to change things

| To change… | Edit |
|---|---|
| The handwritten bill, the statement, the invoice, the step boxes | `js/screens/wf.js` |
| The wording of each example, and what Neo says during it | `js/screens/demo.js` |
| The common questions and their answers | `js/screens/help.js` |
| The last screen, the recorded call and its captions | `js/talk/talk.js` |
| The live voice call with Gemini | `js/talk/talk-live.js` |
| The sign-up and log-in screens | `js/screens/onboard.js`, `css/onboard.css` |
| Colours, spacing, fonts | `css/style.css`, `css/type.css`, `css/phone.css`, `css/steps.css`, `css/demo.css`, `css/talk.css` |
| What gets recorded about each visit | `js/talk/talk-visits.js` |
| Neo's face | `js/assistant/character.js` |

## Live voice and visit tracking (optional)

On the published page, visits and Neo's live call go through a Google Apps Script attached to a Google Sheet. That script, and the dashboard that reads it, are not in this repo.

- **`js/talk/talk-public.js`** holds the script's web link. The link can only add known visit steps and start a short, limited call. It can't read the sheet.
- **`talk-config.js`** is for your own computer only. It holds the team code and **is not committed** (see `.gitignore`). Copy `talk-config.example.js` to `talk-config.js` and fill it in.
- **Never put an API key or team code in a file in this repo.** The Gemini key lives in the script's private settings in Google.
- Without any of this, the prototype still works: **Talk to Neo** plays a recorded call.

## Known gaps

- Some placeholder text is still to be filled in (for example price and trial terms, response time, phone number).
- Not tested on every real phone.
- The assistant files (`js/assistant/`, plus `js/screens/chat.js`) still contain the guided-setup assistant from earlier versions: pointer, spoken guidance and typed answers about Tally setup. The phone flow doesn't use it, but removing it needs more care because the chat and the examples share it.
- There are no automated tests in this repo yet.

## Licence

The MIT licence in `LICENSE-clicky.txt` covers one piece only: the pointer flight in `js/assistant/character.js`, ported from the open-source project Clicky. The rest of this prototype has no licence and is not offered for reuse.
