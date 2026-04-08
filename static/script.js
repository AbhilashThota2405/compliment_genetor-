document.addEventListener('DOMContentLoaded', () => {
    
    // Elements - Index Page
    const complimentText = document.getElementById('compliment-text');
    const getAnotherBtn = document.getElementById('get-another-btn');
    const heartBtn = document.getElementById('heart-btn');
    const heartIcon = document.querySelector('.heart-icon');
    let currentComplimentId = null;

    // Elements - Modal
    const addModal = document.getElementById('add-modal');
    const navAddBtn = document.getElementById('nav-add-btn');
    const closeBtn = document.querySelector('.close-btn');
    const submitBtn = document.getElementById('submit-compliment');
    const customInput = document.getElementById('custom-compliment-input');
    const modalMsg = document.getElementById('modal-msg');

    // Fetch Random Compliment
    async function fetchRandomCompliment() {
        if(!complimentText) return; // not index page
        
        try {
            // Fade out text
            complimentText.classList.remove('fade-in');
            complimentText.classList.add('fade-out');

            const res = await fetch('/api/random');
            const data = await res.json();
            
            setTimeout(() => {
                if(data.error) {
                    complimentText.textContent = "You're amazing, but we ran out of compliments.";
                } else {
                    complimentText.textContent = data.text;
                    currentComplimentId = data.id;
                    if(data.is_favorite) {
                        heartIcon.classList.add('filled');
                    } else {
                        heartIcon.classList.remove('filled');
                    }
                }
                // Fade in text
                complimentText.classList.remove('fade-out');
                complimentText.classList.add('fade-in');
            }, 400); // Matches CSS transition time

        } catch (err) {
            console.error(err);
        }
    }

    // Toggle Favorite
    async function toggleFavorite() {
        if(!currentComplimentId) return;

        try {
            const isFav = heartIcon.classList.contains('filled');
            const res = await fetch('/api/favorite/' + currentComplimentId, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_favorite: !isFav })
            });
            const data = await res.json();
            
            if(data.success) {
                // Pop animation
                heartBtn.classList.remove('popping');
                void heartBtn.offsetWidth; // Trigger reflow
                heartBtn.classList.add('popping');
                
                if(data.is_favorite) {
                    heartIcon.classList.add('filled');
                } else {
                    heartIcon.classList.remove('filled');
                }
            }
        } catch (err) {
            console.error(err);
        }
    }

    // Modal Events
    if(navAddBtn) {
        navAddBtn.addEventListener('click', () => {
            addModal.classList.remove('hidden');
        });
        
        closeBtn.addEventListener('click', () => {
            addModal.classList.add('hidden');
            customInput.value = '';
            modalMsg.textContent = '';
            modalMsg.className = 'hidden';
        });

        // Close when clicking outside modal
        window.addEventListener('click', (e) => {
            if(e.target === addModal) {
                addModal.classList.add('hidden');
            }
        });

        submitBtn.addEventListener('click', async () => {
            const text = customInput.value.trim();
            if(!text) return;
            
            try {
                const res = await fetch('/api/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text })
                });
                const data = await res.json();
                
                modalMsg.className = '';
                if(data.success) {
                    modalMsg.textContent = 'Compliment saved successfully!';
                    modalMsg.style.color = '#fff';
                    customInput.value = '';
                    setTimeout(() => addModal.classList.add('hidden'), 2000);
                } else {
                    modalMsg.textContent = data.error || 'Failed to save.';
                    modalMsg.style.color = '#ff9a9e';
                }
            } catch (err) {
                console.error(err);
            }
        });
    }

    // Initial Load - Index
    if(complimentText) {
        fetchRandomCompliment();
        getAnotherBtn.addEventListener('click', fetchRandomCompliment);
        heartBtn.addEventListener('click', toggleFavorite);
    }
    
    // AI Bot Interactions
    const aiBotToggle = document.getElementById('ai-bot-toggle');
    const aiBotWindow = document.getElementById('ai-bot-window');
    const closeBotBtn = document.getElementById('close-bot');
    const sendBotBtn = document.getElementById('send-bot-btn');
    const botInput = document.getElementById('bot-input');
    const botMessages = document.getElementById('bot-messages');
    
    if (aiBotToggle) {
        aiBotToggle.addEventListener('click', () => {
            aiBotWindow.classList.toggle('hidden');
        });
        
        closeBotBtn.addEventListener('click', () => {
            aiBotWindow.classList.add('hidden');
        });
        
        const appendMessage = (text, type = 'bot') => {
            const div = document.createElement('div');
            div.className = `message ${type}-message`;
            div.textContent = text;
            botMessages.appendChild(div);
            botMessages.scrollTop = botMessages.scrollHeight;
        };
        
        const sendBotMessage = async () => {
            const text = botInput.value.trim();
            if (!text) return;
            
            appendMessage(text, 'user');
            botInput.value = '';
            
            try {
                const res = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ message: text })
                });
                const data = await res.json();
                appendMessage(data.reply, 'bot');
            } catch (err) {
                console.error(err);
                appendMessage("Oops, I'm finding it hard to speak right now!", 'bot');
            }
        };
        
        sendBotBtn.addEventListener('click', sendBotMessage);
        botInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendBotMessage();
        });
    }

});
