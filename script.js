const newGameButton = document.querySelector('#newGame');
const loadGameButton = document.querySelector('#loadGame');
const howToPlayButton = document.querySelector('#howToPlay');
const backButton = document.querySelector('#backButton');
const backToMainButton = document.querySelector('#backToMain');
const bottomButtons = document.querySelector('.bottomButtons');
const resetGameButton = document.querySelector('#resetGame');
const saveGameButton = document.querySelector('#saveGame');
const app = document.querySelector('#app');
const spinner = document.querySelector('#spinner');
const mainScreen = document.querySelector('.mainScreen');
const desktopBoardScreen = document.querySelector('.desktopBoardScreen');
const desktopBoardQuestion = document.querySelector('#desktopQuestion .question');
const desktopQuestion = document.querySelector('#desktopQuestion');
const categoryScreen = document.querySelector('.categoryScreen');
const questionScreen = document.querySelector('.questionScreen');
const howToPlayScreen = document.querySelector('.howToPlayScreen');
const finalJeopardyScreen = document.querySelector('.finalJeopardyScreen');
const API_URL = "https://rithm-jeopardy.herokuapp.com/api/";
const NUMBER_OF_CATEGORIES = 6;
const NUMBER_OF_CLUES_PER_CATEGORY = 5;
const fadeDuration = 350;
const mobileSize = 900;
const gameSave= 'jeopardyGameSave';
let clueInProgress = false;
let categories = [];

newGameButton.addEventListener('click', async (e) => {
    e.preventDefault();
    spinner.classList.remove('hidden');
    try {
        await setUpGame();

        mainScreen.classList.remove('active');
        mainScreen.classList.add('exitLeft');

        if (renderedLayout()) {
            startDesktopGame();
        } 
        
        else {
            startMobileGame();
        }
    } 
    
    finally {
        spinner.classList.add('hidden');
        bottomButtons.classList.remove('hidden');
    }
});

loadGameButton.addEventListener('click', (e) => {
    e.preventDefault();
    spinner.classList.remove('hidden');
    loadGameFromLocalStorage();
    spinner.classList.add('hidden');
});

howToPlayButton.addEventListener('click', (e) => {
    e.preventDefault();
    // Move the main screen out and the how to play screen in.
    mainScreen.classList.remove('active');
    mainScreen.classList.add('exitLeft');
    howToPlayScreen.classList.remove('inactive');
    howToPlayScreen.classList.add('active');

});

backButton.addEventListener('click', (e) => {
    e.preventDefault();
    // Move the how to play screen out and the main screen back in.
    howToPlayScreen.classList.remove('active');
    howToPlayScreen.classList.add('inactive');
    mainScreen.classList.remove('exitLeft');
    mainScreen.classList.add('active');
});

backToMainButton.addEventListener('click', (e) => {
    e.preventDefault();
    categories = [];
    clueInProgress = false;
    // Move the final jeopardy, category, and question screens out and the main screen back in.
    finalJeopardyScreen.classList.remove('active', 'exitLeft');
    finalJeopardyScreen.classList.add('inactive');
    categoryScreen.classList.remove('active', 'exitLeft');
    categoryScreen.classList.add('inactive');
    questionScreen.classList.remove('active', 'exitLeft');
    questionScreen.classList.add('inactive');
    howToPlayScreen.classList.remove('active', 'exitLeft');
    howToPlayScreen.classList.add('inactive');
    mainScreen.classList.remove('inactive', 'exitLeft');
    mainScreen.classList.add('active');
    desktopBoardScreen.classList.remove('active', 'exitLeft');
    desktopBoardScreen.classList.add('inactive');
    desktopQuestion.classList.add('hidden');
});

resetGameButton.addEventListener('click', (e) => {
    // Resets the game and clear all data to ensure fresh start.
    e.preventDefault();
    categories = [];
    clueInProgress = false;
    finalJeopardyScreen.classList.remove('active', 'exitLeft');
    finalJeopardyScreen.classList.add('inactive');
    categoryScreen.classList.remove('active', 'exitLeft');
    categoryScreen.classList.add('inactive');
    questionScreen.classList.remove('active', 'exitLeft');
    questionScreen.classList.add('inactive');
    howToPlayScreen.classList.remove('active', 'exitLeft');
    howToPlayScreen.classList.add('inactive');
    mainScreen.classList.remove('inactive', 'exitLeft');
    mainScreen.classList.add('active');
    desktopBoardScreen.classList.remove('active', 'exitLeft');
    desktopBoardScreen.classList.add('inactive');
    desktopQuestion.classList.add('hidden');
    bottomButtons.classList.add('hidden');
});

saveGameButton.addEventListener('click', (e) => {
    e.preventDefault();
    saveGameToLocalStorage();
});

async function getCategoryIds() {
    // Array to hold the category ids that will be returned from the API.
    const ids = [];

    // Get 100 categories from the API giving us a good pool to randomly choose from.
    const response = await axios.get(`${API_URL}categories`, { params: { count: 100 }
    });
    // Store the data from the response.
    const data = response.data;
    // Filter the returned categories to make sure they have atleats 5 clues.
    const validCategories = data.filter(category =>
        category.clues_count >= NUMBER_OF_CLUES_PER_CATEGORY
    );
    // Randomly select 6 categories from the valid categories and add their ids to the ids array.
    while (ids.length < NUMBER_OF_CATEGORIES) {
        const randomIndex = Math.floor(Math.random() * validCategories.length);
        const randomCategory = validCategories[randomIndex];

        ids.push(randomCategory.id);
        // This ensures no duplicates are added.
        validCategories.splice(randomIndex, 1);
    }

    return ids;
}

async function getCategoryData(categoryId) {
    // Object to hold category data.
    const categoryWithClues = {
        id: categoryId,
        title: undefined,
        clues: [],
        completed: false
    };
    // Get the category data from the API using the category id passed in.
    const response = await axios.get(`${API_URL}category`, {
        params: { id: categoryId }
    });
    // Store the data from the response.
    const data = response.data;
    categoryWithClues.title = data.title;

    // Filter the clues.
    const validClues = data.clues.filter(clue => clue.question && clue.answer);

    const chosenClues = [];
    // Randomly select 5 clues from the valid clues and add them to the chosenClues array.
    while (
        chosenClues.length < NUMBER_OF_CLUES_PER_CATEGORY &&
        validClues.length > 0
    ) {
        const randomIndex = Math.floor(Math.random() * validClues.length);
        const randomClue = validClues[randomIndex];

        chosenClues.push(randomClue);
        // This ensures no duplicates are added.
        validClues.splice(randomIndex, 1);
    }
    // Add the chosen clues to the categoryWithClues object.
    chosenClues.forEach((clue, index) => {
        categoryWithClues.clues.push({
            id: clue.id,
            value: (index + 1) * 200,
            question: clue.question,
            answer: clue.answer,
            completed: false
        });
    });

    return categoryWithClues;
}

async function setUpGame() {
    // Reset categories so the old ones aren't still there.
    categories = [];
    // Get the category ids that will be used for the game.
    const categoryIds = await getCategoryIds();
    // Get the category data for each category id and add it to the categories array.
    for (let id of categoryIds) {
        const categoryData = await getCategoryData(id);
        categories.push(categoryData);
    }
  
}

function createDesktopBoard() {
    // Clear out the desktop board screen before adding the new content.
    desktopBoardScreen.replaceChildren();

    // Create a column for each category and add it to the desktop board screen.
    categories.forEach(category => {
        const categoryColumn = document.createElement('div');
        categoryColumn.classList.add('categoryColumn');
        const categoryTitle = document.createElement('h2');

        categoryTitle.textContent = category.title;
        categoryColumn.appendChild(categoryTitle);
        // Create a button for each clue in the category and add it to the category column.
        category.clues.forEach(clue => {
            const clueButton = document.createElement('button');
            clueButton.textContent = clue.value;
            // If the clue has already been completed, disable the button.
            if (clue.completed) {
                clueButton.disabled = true;
                clueButton.classList.add('completedClue');
            }
            // When the button is clicked, create a question card for the clue and show the desktop question screen.
            clueButton.addEventListener('click', () => {
                if (clueInProgress || clue.completed) {
                    return;
                }

                clueInProgress = true;
                bottomButtons.classList.add('hidden');
                createQuestionCard(clue, category);
                desktopQuestion.classList.remove('hidden');
            });

            categoryColumn.appendChild(clueButton);
        });

        desktopBoardScreen.appendChild(categoryColumn);
    });

}

function createQuestionCard(clue, category) {
    // Clear out the desktop question screen before adding the new content.
    desktopBoardQuestion.replaceChildren();
    //State tracker for the question card
    let cardState = 0;

    const questionText = document.createElement('p');
    questionText.textContent = clue.question;
    desktopBoardQuestion.appendChild(questionText);

    // When the question card is clicked, update the text on the card to show the answer, then mark the clue as completed and update the desktop board.
    desktopBoardQuestion.onclick = () => {
        if (cardState === 0) {
            questionText.textContent = clue.answer;
            cardState++;
        }

        else if (cardState === 1) {
            clue.completed = true;

            const allCluesCompleted = category.clues.every(clue => clue.completed);
            if (allCluesCompleted) {
                category.completed = true;
            }

            desktopQuestion.classList.add('hidden');

            setTimeout(() => {
                const allCategoriesCompleted = categories.every(category => category.completed);

                if (allCategoriesCompleted) {
                    desktopBoardScreen.classList.remove('active');
                    desktopBoardScreen.classList.add('exitLeft');
                    finalJeopardyScreen.classList.remove('inactive');
                    finalJeopardyScreen.classList.add('active');
                    bottomButtons.classList.add('hidden');
                } 
                
                else {
                    createDesktopBoard();
                    bottomButtons.classList.remove('hidden');
                }

                clueInProgress = false;
            }, fadeDuration);
            cardState++;
        }
    };
}

function createCategoryButtons() {
    // Clear out the category screen before adding the new buttons.
    categoryScreen.replaceChildren();

    // Create a title for the category screen and add it to the category screen.
    const categoryTitle = document.createElement('h2');
    categoryTitle.textContent = 'Select a Category:';
    categoryScreen.appendChild(categoryTitle);

    // Create a button for each category and add it to the category screen.
    categories.forEach(category => {
        const categoryButton = document.createElement('button');
        categoryButton.textContent = category.title;
        categoryButton.addEventListener('click', () => {
            bottomButtons.classList.add('hidden');
            createQuestionButtons(category);
        });
        categoryScreen.appendChild(categoryButton);
        if (category.completed) {
            categoryButton.disabled = true;
            categoryButton.classList.add('completedClue');
        }
    });

    const allCategoriesCompleted = categories.every(category => category.completed);

    if (allCategoriesCompleted) {
        categoryScreen.classList.remove('active');
        categoryScreen.classList.add('exitLeft');
        finalJeopardyScreen.classList.remove('inactive');
        finalJeopardyScreen.classList.add('active');
        return true;
    }

    // Show the category screen and hide the main screen.
    categoryScreen.classList.remove('inactive');
    categoryScreen.classList.add('active');
    mainScreen.classList.remove('active');
    mainScreen.classList.add('exitLeft');
    return false;
}

function createQuestionButtons(category) {
    // Clear out the question screen before adding the new buttons.
    questionScreen.replaceChildren();


    // Create a title for the question screen and add it to the question screen.
    const questionTitle = document.createElement('h2');
    questionTitle.textContent = 'Select a Value:';
    questionScreen.appendChild(questionTitle);

    // Create a button for each clue in the category and add it to the question screen.
    category.clues.forEach(clue => {
        // State variable to keep track of what should be displayed on the button.
        let buttonState = 0;
        const questionButton = document.createElement('button');
        questionButton.textContent = clue.value;
        // If the clue has already been completed, disable the button.
        if (clue.completed) {
            questionButton.disabled = true;
            questionButton.classList.add('completedClue');
        }
        // When the button is clicked, update the text on the button to show the question.
        questionButton.addEventListener('click', () => {
            if (buttonState === 0 && clueInProgress) {
                return;
            }

            if (buttonState === 0) {
                clueInProgress = true;
                questionButton.textContent = clue.question;
                buttonState++;
            }

            else if (buttonState === 1) {
                questionButton.textContent = clue.answer;
                buttonState++;
            }

            else if (buttonState === 2) {
                questionButton.textContent = clue.value;
                clue.completed = true;
                clueInProgress = false;

                const allCluesCompleted = category.clues.every(clue => clue.completed);
                if (allCluesCompleted) {
                    category.completed = true;
                }

                const gameOver = createCategoryButtons();
                questionScreen.classList.remove('active');

                if (gameOver) {
                    questionScreen.classList.add('exitLeft');
                } 
            
                else {
                    questionScreen.classList.add('inactive');
                    categoryScreen.classList.remove('exitLeft');
                    categoryScreen.classList.add('active');
                    bottomButtons.classList.remove('hidden');
                }
            }
        });
        questionScreen.appendChild(questionButton);
    });

    // Show the question screen and hide the category screen.
    questionScreen.classList.remove('exitLeft');
    questionScreen.classList.remove('inactive');
    questionScreen.classList.add('active');
    categoryScreen.classList.remove('active');
    categoryScreen.classList.add('exitLeft');
}

// Function to determine window size
function renderedLayout() {
    return window.innerWidth >= mobileSize;
}

// Function to start the desktop version of the game.
function startDesktopGame() {
    createDesktopBoard();
    desktopBoardScreen.classList.remove('inactive');
    desktopBoardScreen.classList.add('active');
}

// Function to start the mobile version of the game.
function startMobileGame() {
    createCategoryButtons();
    categoryScreen.classList.remove('inactive');
    categoryScreen.classList.add('active');
}

function saveGameToLocalStorage() {
    // Create an object to hold the data we want to save.
    const saveData = {
        categories: categories,
    };
    // Save the data to local storage as a string.
    localStorage.setItem(gameSave, JSON.stringify(saveData));
    alert('Game saved successfully!');
}

function loadGameFromLocalStorage() {
    // Get the saved game data from local storage.
    const savedGame = localStorage.getItem(gameSave);

    // If there is no saved game data, alert the user
    if (!savedGame) {
        alert('No saved game found.');
        return;
    }

    // Try to load game data, if there is an error tell the user.
    try {
        // Parse the saved game data from a string back into an object.
        const parsedGame = JSON.parse(savedGame);
        // Validate the parsed game data to ensure it has the expected structure.
        if (!parsedGame.categories || !Array.isArray(parsedGame.categories) || parsedGame.categories.length === 0) {
            alert('Saved game data is invalid.');
            return;
        }
        // Load the game data into the appropriate variables and render the UI to the loaded game state.
        categories = parsedGame.categories;
        finalJeopardyScreen.classList.remove('active', 'exitLeft');
        finalJeopardyScreen.classList.add('inactive');
        categoryScreen.classList.remove('active', 'exitLeft');
        categoryScreen.classList.add('inactive');
        questionScreen.classList.remove('active', 'exitLeft');
        questionScreen.classList.add('inactive');
        howToPlayScreen.classList.remove('active', 'exitLeft');
        howToPlayScreen.classList.add('inactive');
        desktopBoardScreen.classList.remove('active', 'exitLeft');
        desktopBoardScreen.classList.add('inactive');
        desktopQuestion.classList.add('hidden');
        mainScreen.classList.remove('active', 'inactive');
        mainScreen.classList.add('exitLeft');
        bottomButtons.classList.remove('hidden');

        // Render game based on saved layout mode
        if (renderedLayout()) {
            startDesktopGame();
        } 
        
        else {
            startMobileGame();
        }
    } 
    
    catch (error) {
        console.error('Error loading saved game:', error);
        alert('Could not load the saved game.');
    }
}