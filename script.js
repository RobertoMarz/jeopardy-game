const newGameButton = document.querySelector('#newGame');
const loadGameButton = document.querySelector('#loadGame');
const howToPlayButton = document.querySelector('#howToPlay');
const backButton = document.querySelector('#backButton');
const backToMainButton = document.querySelector('#backToMain');
const app = document.querySelector('#app');
const spinner = document.querySelector('#spinner');
const mainScreen = document.querySelector('.mainScreen');
const categoryScreen = document.querySelector('.categoryScreen');
const questionScreen = document.querySelector('.questionScreen');
const howToPlayScreen = document.querySelector('.howToPlayScreen');
const finalJeopardyScreen = document.querySelector('.finalJeopardyScreen');
const API_URL = "https://rithm-jeopardy.herokuapp.com/api/";
const NUMBER_OF_CATEGORIES = 6;
const NUMBER_OF_CLUES_PER_CATEGORY = 5;
let clueInProgress = false;
let categories = [];

newGameButton.addEventListener('click', async (e) => {
    e.preventDefault();
    spinner.classList.remove('hidden');
    try {
        await setUpGame();
        createCategoryButtons();
    } finally {
        spinner.classList.add('hidden');
    }
});
loadGameButton.addEventListener('click', (e) => {
    e.preventDefault();
    alert('This feature is not yet implemented. Please start a new game.');
}
);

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