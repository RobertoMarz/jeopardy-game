# Jeopardy! Game

A responsive Jeopardy-style trivia game built with **HTML, CSS, and vanilla JavaScript**. The project fetches live category and clue data from an external API, supports both **mobile and desktop gameplay**, and includes **localStorage-based save/load functionality** so a player can continue progress later.

## Live Demo
Link: https://robertomarz.github.io/jeopardy-game/

## Overview

This project started as a mobile-first interface and evolved into a fully responsive trivia experience with separate gameplay flows for smaller and larger screens. On mobile, players move through category and clue screens. On desktop, the full game board is rendered at once and clues open in a centered modal-style question card. The game tracks completed clues and categories, transitions to a completion screen when all categories are cleared, and allows the current game state to be saved and loaded from localStorage.

## Features

- Randomly fetches and builds a new Jeopardy board from API data
- Mobile and desktop layouts with different rendering strategies
- Mobile clue flow with sequential question/answer reveal
- Desktop board view with modal-style clue card and fade transitions
- Completion tracking for clues and categories
- Game completion screen after all categories are cleared
- Save and load support using `localStorage`
- Reset game control for starting over cleanly
- Loading spinner while fetching game data
- Responsive UI styling and animated screen transitions

## Tech Stack

- **HTML5**
- **CSS3**
- **JavaScript (ES6+)**
- **Axios** for API requests
- **localStorage** for persistence 

## How It Works

### Mobile
On smaller screens, the game follows a screen-by-screen flow:
1. Start a new game
2. Choose a category
3. Choose a clue value
4. Reveal the question
5. Reveal the answer
6. Return to the category list until all categories are complete 

### Desktop
On larger screens, the game renders a full board:
1. Start a new game
2. View all categories and clue values at once
3. Click a clue to open a centered question card
4. Click again to reveal the answer
5. Click once more to close the card and mark the clue complete
6. Continue until all categories are cleared 

## Persistence

The project saves the active game state to `localStorage` by storing the current category and clue completion data. Loading a saved game restores the board and renders the correct mobile or desktop experience based on the user’s current screen size.

## What I Focused On

This project was a chance to practice more than just DOM manipulation. My main goals were:

- building UI dynamically from API data
- managing application state without frameworks
- designing different rendering flows for mobile and desktop
- handling edge cases around interaction locking and screen transitions
- persisting meaningful game state in localStorage
- improving layout responsiveness and usability across screen sizes 

## Running the Project

Because this project uses API requests, it should be run with Live Server in VS Code rather than opened directly as a file in the browser.

## API Source

Category and clue data are fetched from the Rithm School Jeopardy API: `https://rithm-jeopardy.herokuapp.com/api/`

## Future Improvements

Potential future enhancements include:
- better save-slot management
- score tracking
- keyboard accessibility improvements
- audio feedback
- more polished end-game and settings options

## Author

Built by Roberto Martinezcardozo as a portfolio project focused on front-end development, responsive design, and state-driven UI behavior.