const newGameButton = document.querySelector('#newGame');
const loadGameButton = document.querySelector('#loadGame');
const howToPlayButton = document.querySelector('#howToPlay');
const app = document.querySelector('#app');

newGameButton.addEventListener('click', (e) => {
    e.preventDefault();
    alert('New Game button clicked!');
});
loadGameButton.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Load Game button clicked!');
}
);

howToPlayButton.addEventListener('click', (e) => {
    e.preventDefault();
    alert('How to Play button clicked!');
});
