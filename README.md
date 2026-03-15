# 📀 CD Library App

A modern React Native app for managing CD borrowing and returns, built with Expo.

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS/Android) OR an emulator

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npx expo start

# 3. Scan the QR code with Expo Go (phone) or press 'a' for Android / 'i' for iOS emulator
```

---

## 📱 Features

### Home Screen
- **Stats Bar**: Total income earned, all-time borrows, pending penalty fees
- **Quick Actions**: One-tap buttons to Borrow or Return
- **Borrowed CDs List**: Shows title, artist, borrower name, borrow date, due date, and live penalty
- **CD Inventory**: All CDs with available copy counts, color-coded by availability

### Borrow a CD
- Browse all CDs with available copy counts
- Unavailable CDs are visually greyed out with a "NONE" badge
- Tap to select → enter borrower name → confirm
- Due date auto-set to **7 days** from borrow date

### Return a CD
- Lists all currently borrowed CDs, sorted by overdue status
- Shows real-time penalty calculation (₱2/day overdue)
- On-time returns = ₱0 penalty
- Confirms return with penalty summary

### Data Persistence
- All data saved via `AsyncStorage`
- Persists across app restarts
- Penalty accrues in real-time based on current date

---

## 📁 Project Structure

```
CDLibrary/
├── App.js                    # Root with navigation
├── data/
│   └── initialCDs.js         # Seed data + constants
├── screens/
│   ├── HomeScreen.js         # Dashboard
│   ├── BorrowScreen.js       # Borrow flow
│   └── ReturnScreen.js       # Return flow
└── utils/
    ├── storage.js            # AsyncStorage service
    ├── helpers.js            # Date & penalty helpers
    └── theme.js              # Colors, typography, spacing
```

---

## ⚙️ Configuration

In `data/initialCDs.js`:
```js
export const PENALTY_PER_DAY = 2;      // PHP per day overdue
export const BORROW_DURATION_DAYS = 7; // Days before due
```

---

## 🎨 Design

- **Theme**: Dark mode — deep navy/black with violet accents
- **Color coding**: Green = available/on-time, Red = overdue/unavailable, Amber = warnings
- **Typography**: System fonts, bold weights for hierarchy
