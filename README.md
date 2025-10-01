# MindTrack – AI-Powered Mental Health Companion

---

## Table of Contents

- [Problem Statement](#problem-statement)
- [App Overview](#app-overview)
- [Key Innovation](#key-innovation)
- [Features](#features)
- [Screenshots & GIFs](#screenshots--gifs)
- [Technical Highlights](#technical-highlights)
- [Why It Stands Out](#why-it-stands-out)
- [Installation](#installation)
- [Usage](#usage)
- [Contributing](#contributing)
- [License](#license)

---

## Problem Statement

Many mental health apps track mood or allow journaling, but rarely provide **personalized support based on a user’s own history**.  
Users often feel disconnected because generic responses **don’t acknowledge recurring patterns** in their moods and thoughts.

---

## App Overview

**MindTrack** is a mental health companion app that:

- Tracks mood, sleep, and journals
- Provides **personalized, empathetic AI feedback** based on user history
- Incorporates **gamification** to encourage consistent journaling
- Offers **guided meditations** and visual sleep tracking

---

## Key Innovation

The AI chatbot is the core innovation:

- Uses the user’s **past journals** + **current mood** to provide context-aware support
- Responds **empathetically**, recognizing recurring patterns and suggesting actionable guidance

**Example:**

| Without Context                   | With Journaling Context                                                                                                       |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| “I see you’re sad. Tell me more.” | “I notice that when you feel sad, it’s often related to exams. Let’s try a short breathing exercise to help you feel calmer.” |

---

## Features

| Feature        | Description                                                             |
| -------------- | ----------------------------------------------------------------------- |
| Mood Tracker   | Track daily mood with notes and selfies                                 |
| Journal System | Daily journaling with **streaks and stickers**, AI-generated insights   |
| Sleep Tracker  | Visualize sleep patterns with charts and guided meditations             |
| AI Chatbot     | Personalized responses based on **current mood + past journal entries** |
| Gamification   | Unlock achievements and maintain streaks                                |

---

## Screenshots & GIFs

**Onboarding screen**
![Onboarding screen](screenshots/1.jpg)

**Mood Tracker**

![Mood Tracker GIF](screenshots/2.jpg)

**Journaling Screen**  
![Journal GIF](screenshots/3.jpg)

**Sleep Tracker**  
![Sleep Tracker GIF](screenshots/4.jpg)

**Guided Meditation**
![Meditation GIF](screenshots/5.jpg)

**AI Chatbot**  
![AI Chatbot GIF](screenshots/6.jpg)

---

## Technical Highlights

- **Frontend:** React Native + Redux for state management
- **Backend:** Firebase for authentication and data storage
- **AI Integration:** Custom prompt engineering using latest mood, journal history, and chat history
- **UX:** Animated chat interface, dynamic gradients, sleep chart visualization , lottie animation
- **Optional Features:** Guided meditation and sleep stories

---

## Why It Stands Out

- **Personalized:** Remembers user moods and patterns
- **Empathetic:** AI provides emotionally intelligent responses
- **Multi-disciplinary:** Integrates gamification, sleep tracking, and AI
- **Social Impact:** Supports mental well-being, not just tracking data

---

## Installation

```bash
# Clone the repo
git clone https://github.com/SavitarN/MindTrack-Mobile-App.git
cd mindtrack

# Install dependencies
npm install
# or
yarn install

# Run the app on Android
npx react-native run-android

# Run the app on iOS
npx react-native run-ios
```
