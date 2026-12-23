# CV Connect Mobile

[![CI](https://github.com/1Mhondiwa/cv-connect-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/1Mhondiwa/cv-connect-mobile/actions/workflows/ci.yml)
[![Android](https://github.com/1Mhondiwa/cv-connect-mobile/actions/workflows/android.yml/badge.svg)](https://github.com/1Mhondiwa/cv-connect-mobile/actions/workflows/android.yml)

The iPhone and Android app for CV Connect, a platform where companies find and hire freelancers.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.webp">
  <img src="docs/screenshot.webp" alt="A company's overview, requests and interviews in the CV Connect app">
</picture>

Part of a three-repo project: [API](https://github.com/1Mhondiwa/cv-connect-backend) · [Web](https://github.com/1Mhondiwa/cv-connect-frontend) ([live site](https://cv-connect-app.vercel.app)) · **Mobile**

**[Open the app in your browser](https://cv-connect-mobile.vercel.app)**, on a phone or a computer. On an iPhone, choose Share, then *Add to Home Screen*, and it opens like an installed app.

**No account needed:** the sign-in screen has a demo for a company and for a freelancer, filled with invented people.

## What it does

- **Freelancers** upload a CV, keep their profile current, answer interview invitations, and return signed contracts
- **Companies** describe the work, compare the people recommended to them, interview them and hire them
- **Staff** review companies, recommend freelancers for a request, and keep internal notes
- **Everyone** gets live messages with typing and unread counts, and one-to-one video interviews with people on a phone or on the web

## How it is built

Expo 54, React Native, React Navigation, TanStack Query, Socket.io, WebRTC, Jest and Testing Library.

- Screens are built only from the components in `src/components/ui`, with light and dark mode
- One folder per feature, and one list that decides which tabs each role sees
- The sign-in is kept in the phone's encrypted storage
- The live connection rests while the app is in the background, except during a call

[ARCHITECTURE.md](ARCHITECTURE.md) explains the structure and the decisions behind it.

## Run it locally

You need Node.js 22.12 or later, and Android Studio or Xcode.

```bash
git clone https://github.com/1Mhondiwa/cv-connect-mobile.git
cd cv-connect-mobile
npm install
npm run android   # or: npm run ios
```

It uses the live API and its demo. To use your own [CV Connect API](https://github.com/1Mhondiwa/cv-connect-backend), copy `.env.example` to `.env` and change `EXPO_PUBLIC_API_URL`.

Without Android Studio or Xcode, `npm run web` opens the same screens in a browser. This needs your own API, started with `MOBILE_URL=http://localhost:8081`.

## Tests and quality

```bash
npm test          # Jest and Testing Library
npm run lint      # fails on any warning
```

CI also checks the Expo project and bundles it for both phones. Two slower workflows build the real apps and walk through the demo with [Maestro](https://maestro.dev), on an Android emulator and an iPhone simulator.

## License

[MIT](LICENSE)
