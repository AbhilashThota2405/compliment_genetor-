const favList = document.getElementById('fav-list');
 
document.getElementById('fav-btn').addEventListener('click', () => {
    const currentText = document.getElementById('compliment-text').innerText;
    if(currentText.includes("Click the button")) return;
 
    const li = document.createElement('li');
    li.innerText = currentText;
    favList.appendChild(li);
});

