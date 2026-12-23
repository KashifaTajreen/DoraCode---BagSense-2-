# BagSense — Futuristic Smart Backpack Assistant

Inspired by Doraemon's **Forgetting Bird** gadget, **BagSense** is an interactive, futuristic-yet-playful web application that helps you pack smarter and never leave essentials behind.

> **Note:** Bluetooth tag ringing, signal strength, and item locations are **simulated** in-browser for an authentic gadget experience—no physical hardware or external APIs required.

## Features

- **Interactive 3D Backpack Centerpiece:** Built with Three.js in a soft sky-blue and white aesthetic with a golden bell charm, hovering Forgetting Bird mini-drone, drag-to-rotate controls, and a live holographic scan ring.
- **Smart Bag Scanner:** Click **Scan My Bag** to run a simulated sensor sweep showing which required essentials are detected inside your bag and which are missing, with animated visual indicators.
- **Find My Item (Simulated Radar & BLE Tag):** Select any missing item to view its simulated last-known location, distance, and signal strength on an animated radar, **Ring Bluetooth Tag** with soundwave ripples, or mark it as found & packed.
- **Daily Checklist:** Add, rename, remove, star/unstar required items, and toggle packed status.
- **Smart Timetable:** Select any day of the week (`Mon`–`Sun`) to automatically generate and sync the required items for that day's classes, or add custom classes on the fly.
- **Ready-to-Go Status:** Live packing completion percentage gauge with a celebratory confetti and sound-effect animation when 100% of required items are secured.
- **Scan History:** Automatically logs every bag scan with date, time, detected items, missing items, and packing completion percentage in a dedicated **History** tab.
- **Local Persistence:** Automatically saves your checklist, timetable, scan history, and preferences to `localStorage`.

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Three.js** (Interactive 3D Backpack)
- **Lucide React** & **canvas-confetti**
- **Web Audio API** (Synthesized gadget sound effects with mute toggle)

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```
