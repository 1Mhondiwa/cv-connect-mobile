# Architecture

## Where things are

```
index.js              starts the app
src/App.jsx           fonts, providers and navigation
src/navigation/       the tabs each role sees, and the screens above them
src/screens/          one file per screen, put together from features
src/features/         one folder per subject: calls, messages, interviews, hiring…
src/components/ui/    the shared components, and the only place with colours
src/lib/              the API, the sign-in, the live connection, files and dates
tests/                the same folders as src
.maestro/             a walk through the real app on an emulator
```

A screen may use features, components and `lib`. A feature may use components and `lib`. Neither writes its own colours.

## Decisions

### Data from the server has one home

TanStack Query keeps every answer under its path. A change asks for the paths it affects again (`useAction`), so two screens never disagree. There is no second store to keep in step.

### Live news only says what changed

A message arrives in full, because it has to be instant. For everything else the server says "interviews changed" and the app asks for them again. After a lost connection it asks again too, so nothing is missed.

### The live connection rests

Phones stop apps in the background. The app closes the connection itself and opens it again on return. A call holds it open.

### Calls are shared with the web app

`createVideoCall.js` follows the same steps as the web app: the company makes the offer, the freelancer answers, and either can leave and come back. It has no React in it and has its own tests. Only `webrtc.js` knows about the phone.

### One sheet at a time

iPhones cannot open a second sheet while the first one closes. The path from a recommendation to a hire is one sheet whose content changes.

### It also runs in a browser

`webrtc.web.js`, `session.web.js` and `DateInput.web.jsx` replace what only a phone has. This makes it quick to try every screen, and lets two browsers test a real call. The website for visitors is a [separate project](https://github.com/1Mhondiwa/cv-connect-frontend).
