# CV-Connect Mobile

[![CI](https://github.com/1Mhondiwa/cv-connect-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/1Mhondiwa/cv-connect-mobile/actions/workflows/ci.yml)

The iOS and Android app for [CV-Connect](https://cv-connect-app.vercel.app), a platform where companies find and hire freelancers.

Part of a three-repo project: [API](https://github.com/1Mhondiwa/cv-connect-backend) · [Web](https://github.com/1Mhondiwa/cv-connect-frontend) · **Mobile**

## What it does

- Separate navigation for freelancers, companies and admins
- CV upload and in-app viewing
- Real-time messaging over Socket.io
- Video interviews over WebRTC
- Layouts that adapt to phones and tablets

## Stack

React Native 0.81, Expo 54, Redux Toolkit, React Navigation, Socket.io, WebRTC

## Run it locally

You need Node.js 20, a running [CV-Connect API](https://github.com/1Mhondiwa/cv-connect-backend), and Xcode or Android Studio.

```bash
git clone https://github.com/1Mhondiwa/cv-connect-mobile.git
cd cv-connect-mobile
npm install
```

Set `API_BASE_URL` for `development` in `src/config/config.js` to your API's address, then build the app:

```bash
npx expo run:android   # or: npx expo run:ios
```

> Video calls and the PDF viewer use native modules, so the full app needs a development build and won't run in Expo Go.

## Project structure

```
src/
├── screens/      Screens by role: freelancer, associate, admin
├── navigation/   Tab and stack navigators
├── components/   Shared, responsive UI
├── services/     API, sockets and WebRTC
├── store/        Redux Toolkit slices
└── config/       API settings per environment
```

## Quality checks

```bash
npm run lint
npx expo-doctor
```

CI runs Expo Doctor and validates the app config. Automated tests haven't been added yet.

## License

[MIT](LICENSE)
