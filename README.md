# Modern Chess (2D) - ISU SFT CSF ASSIGNMENT 2025

Modern Chess is a responsive, full-featured **2D chess application** built with React, TypeScript and Express. It delivers a smooth chess experience with drag-and-drop piece movement, move history, PGN import/export and real-time analysis. The app is designed for chess players who want a modern, accessible interface without unnecessary complexity.

---

## Features

- 🎯 **Play Chess** on a 2D board with drag-and-drop or keyboard navigation  
- 📜 **Move History** with game replay  
- 🔄 **PGN Import/Export** to save and load games  
- 🧠 **Real-Time Analysis** of positions  
- ⚙️ **Persistent Settings** for board orientation, dark mode and preferences  

---

## SDLC (Software Development Life Cycle)

### 1. Requirements
- Goal: Provide a clean, responsive 2D chess app
- Users: Chess players (casual or competitive)
- Core features:
  - Play chess on a 2D board
  - Move history + replay
  - PGN import/export
  - Real-time analysis
  - Persistent user settings

### 2. Design (Wireframe Description)
- **Main Screen**
  - 2D chessboard in the center
  - Move list on the right
  - Buttons: *New Game*, *Import PGN*, *Settings*
- **Settings Screen**
  - Flip board orientation
  - Dark mode toggle
  - Analysis depth options

### 3. Development (Pseudocode Overview)

```text
On App Load:
  if user logged in:
    fetch saved settings and games
  else:
    show guest mode

Render Board:
  render React chessboard component (2D)

When user drags piece:
  validate move with chess.js
  if move valid:
    update game state in Zustand
    push move to history
    trigger analysis

When user imports PGN:
  parse PGN with chess.js
  update board + history

When user changes settings:
  save to localStorage / DB
````

### 4. Testing Plan

* **Unit Tests**

  * Move validation (legal/illegal moves)
  * PGN import/export correctness
  * Settings persistence
* **Integration Tests**

  * Full game playthrough
  * Drag-and-drop works on desktop & mobile
* **User Testing**

  * Let chess players try the app
  * Collect feedback on UI clarity and performance

---

## Tech Stack

* **Frontend:** React 18 + TypeScript, Tailwind CSS, Radix UI primitives
* **State Management:** Zustand
* **Chess Logic:** Chess.js
* **Backend:** Express.js + TypeScript
* **Database:** PostgreSQL with Drizzle ORM (Neon serverless connection)
* **Testing:** Vitest + @testing-library/react

---

## Installation

```bash
git clone https://github.com/yourusername/modern-chess.git
cd modern-chess
npm install
npm run dev   # Start development server
```

---

## License

MIT © 2025 Neel Prabir Singh
