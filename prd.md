# NameHat - Product Requirements Document

## Overview
A minimal gift exchange name-drawing app that randomly assigns givers to recipients while respecting exclusions and avoiding repeat assignments year-over-year.

## Core Features

### 1. Participant Management
- Add/remove participant names
- Participants persist across sessions (localStorage)

### 2. Exclusion Rules
- Define pairs who should never draw each other (e.g., spouses)
- Exclusions are bidirectional by default (A excludes B = B excludes A)
- UI: Simple "A cannot draw B" interface

### 3. Draw Execution
- One-click shuffle that assigns each participant exactly one recipient
- No self-draws
- Respects all exclusion rules
- Fails gracefully with clear message if constraints make a valid draw impossible

### 4. History & Anti-Repeat
- Store past draws by year
- Current draw avoids matching any pairing from the previous N years (configurable, default: 1)
- Manual history entry: ability to input past years' assignments

### 5. Results Display
- Reveal assignments one-at-a-time (pass-the-phone friendly) OR
- Show all at once (organizer view)
- Option to copy/share individual assignments

## Data Model (localStorage JSON)
```json
{
  "participants": ["Alice", "Bob", "Carol"],
  "exclusions": [["Alice", "Bob"]],
  "history": {
    "2023": {"Alice": "Carol", "Bob": "Alice", "Carol": "Bob"},
    "2024": {"Alice": "Bob", "Bob": "Carol", "Carol": "Alice"}
  },
  "settings": { "avoidYears": 1 }
}
```

## Acceptance Criteria
- [ ] Can add/edit/remove participants
- [ ] Can define exclusion pairs
- [ ] Draw produces valid 1:1 assignments with no self-draws
- [ ] Draw respects exclusion rules
- [ ] Draw avoids repeat pairings from configured prior years
- [ ] Can manually enter historical draw data
- [ ] Can reveal results one-by-one or all-at-once
- [ ] All data persists in localStorage
- [ ] Clear error messaging when valid draw is impossible

## Nice-to-Have (v2)
- Export/import data as JSON file
- Email or SMS delivery of assignments
- Wishlist links per participant
- Multiple groups/events support
- Dark mode
