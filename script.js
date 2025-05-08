// Global variables to track game state
let boopCount = 0;
let snootCount = 0;
let currentPrompt = '';
let snootHistory = [];
let userHasInteracted = false;
let loadingTimeoutId = null;

// DOM Elements
const snootImage = document.getElementById('snoot-image');
const boopButton = document.getElementById('boop-button');
const randomSnootButton = document.getElementById('random-snoot');
const generateCustomButton = document.getElementById('generate-custom');
const customPromptInput = document.getElementById('custom-prompt');
const boopCountDisplay = document.getElementById('boop-count');
const snootCountDisplay = document.getElementById('snoot-count');
const boopMarker = document.getElementById('boop-marker');
const loadingIndicator = document.getElementById('loading-indicator');
const snootHistoryContainer = document.getElementById('snoot-history');
const suggestionChips = document.querySelectorAll('.chip');

// Sound effects
const boopSound = new Audio('boop_sound.mp3');
const newSnootSound = new Audio('new_snoot.mp3');

// Random snoot ideas
const randomSnootIdeas = [
    "Fluffy dragon with a big nose",
    "Adorable space cat with whiskers",
    "Sleepy fox with a tiny snoot",
    "Baby sloth with a button nose",
    "Rainbow unicorn with a sparkly nose",
    "Tiny hedgehog with a wet nose",
    "Blue alien with three snoots",
    "Cloud puppy with a cotton candy nose",
    "Curious otter with whiskers",
    "Grumpy toad with a wide snoot",
    "Curious raccoon with a striped nose",
    "Magical bunny with a glowing nose",
    "Friendly axolotl with a tiny snoot",
    "Chubby hamster with twitchy nose",
    "Baby elephant with a little trunk",
    "Cartoon penguin with an orange beak",
    "Cosmic wolf with a starry nose"
];

// Initialize the game
function init() {
    // Set up event listeners
    boopButton.addEventListener('click', () => {
        userHasInteracted = true;
        boopSnoot();
    });
    
    snootImage.addEventListener('click', () => {
        userHasInteracted = true;
        boopSnoot();
    });
    
    randomSnootButton.addEventListener('click', () => {
        userHasInteracted = true;
        generateRandomSnoot();
    });
    
    generateCustomButton.addEventListener('click', () => {
        userHasInteracted = true;
        generateCustomSnoot();
    });
    
    customPromptInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            userHasInteracted = true;
            generateCustomSnoot();
        }
    });
    
    // Set up suggestion chips
    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            userHasInteracted = true;
            customPromptInput.value = chip.textContent;
            generateCustomSnoot();
        });
    });
    
    // Instead of automatically generating a snoot, just show the placeholder
    // and wait for user interaction
}

// Function to boop the snoot
function boopSnoot() {
    boopCount++;
    boopCountDisplay.textContent = boopCount;
    
    // Play boop sound only if the user has interacted
    if (userHasInteracted) {
        boopSound.currentTime = 0;
        boopSound.play().catch(e => console.log("Sound playback error:", e));
    }
    
    // Show visual feedback
    const rect = snootImage.getBoundingClientRect();
    boopMarker.style.left = `${Math.random() * (rect.width - 80) + 40}px`;
    boopMarker.style.top = `${Math.random() * (rect.height - 80) + 40}px`;
    boopMarker.classList.remove('hidden');
    
    // Trigger animation restart
    void boopMarker.offsetWidth;
    boopMarker.style.animation = 'none';
    setTimeout(() => {
        boopMarker.style.animation = 'boop-animation 0.7s forwards';
    }, 10);
    
    // Apply a quick "boop" animation to the image
    snootImage.style.transform = 'scale(0.95)';
    setTimeout(() => {
        snootImage.style.transform = 'scale(1)';
    }, 150);
    
    // Milestone achievements
    if (boopCount % 10 === 0) {
        showAchievement(`${boopCount} Boops!`);
    }
}

// Generate a random snoot
async function generateRandomSnoot() {
    const randomPrompt = randomSnootIdeas[Math.floor(Math.random() * randomSnootIdeas.length)];
    customPromptInput.value = randomPrompt;
    await generateSnoot(randomPrompt);
}

// Generate a custom snoot based on user input
async function generateCustomSnoot() {
    const prompt = customPromptInput.value.trim();
    if (prompt === '') {
        customPromptInput.placeholder = 'Please enter a description...';
        customPromptInput.classList.add('error');
        setTimeout(() => {
            customPromptInput.classList.remove('error');
            customPromptInput.placeholder = 'Describe your own snoot creature...';
        }, 2000);
        return;
    }
    
    await generateSnoot(prompt);
}

// Generate a snoot using AI
async function generateSnoot(prompt) {
    // Show loading indicator
    loadingIndicator.classList.remove('hidden');
    boopButton.disabled = true;
    randomSnootButton.disabled = true;
    generateCustomButton.disabled = true;
    
    // Clear any existing safety timeout
    if (loadingTimeoutId) {
        clearTimeout(loadingTimeoutId);
    }
    
    // Add safety timeout to ensure loading indicator is eventually hidden
    loadingTimeoutId = setTimeout(() => {
        console.log("Safety timeout triggered: forcing loading indicator to hide");
        hideLoadingIndicator();
    }, 10000); // 10 second safety timeout
    
    try {
        currentPrompt = prompt;
        const fullPrompt = `Close-up of a cute ${prompt}, focused on the nose/snoot area, cartoon style, adorable, colorful, happy`;
        
        // Generate the image using AI
        const result = await websim.imageGen({
            prompt: fullPrompt,
            aspect_ratio: "1:1",
        });
        
        // Update the snoot image
        const newImage = new Image();
        newImage.src = result.url;
        
        // Make sure the image is fully loaded before hiding the loading indicator
        newImage.onload = () => {
            snootImage.src = result.url;
            
            // Hide loading and update stats
            hideLoadingIndicator();
            snootCount++;
            snootCountDisplay.textContent = snootCount;
            
            // Play new snoot sound only if the user has interacted
            if (userHasInteracted) {
                newSnootSound.currentTime = 0;
                newSnootSound.play().catch(e => console.log("Sound playback error:", e));
            }
            
            // Add to history
            addToHistory(result.url, prompt);
        };
        
        // Add error handler for image loading
        newImage.onerror = () => {
            console.error("Failed to load snoot image");
            hideLoadingIndicator();
            alert("Failed to load the image. Please try again.");
        };
        
        // Additional safety - if neither onload nor onerror fires within 5 seconds of getting URL
        setTimeout(() => {
            if (!loadingIndicator.classList.contains('hidden')) {
                console.log("Image event timeout: forcing loading indicator to hide");
                snootImage.src = result.url;
                hideLoadingIndicator();
                
                // Still add to history and update count
                snootCount++;
                snootCountDisplay.textContent = snootCount;
                addToHistory(result.url, prompt);
            }
        }, 5000);
        
    } catch (error) {
        console.error("Error generating snoot:", error);
        alert("Oops! There was an error generating your snoot. Please try again.");
        hideLoadingIndicator();
    }
}

// Helper function to hide loading indicator and re-enable buttons
function hideLoadingIndicator() {
    loadingIndicator.classList.add('hidden');
    boopButton.disabled = false;
    randomSnootButton.disabled = false;
    generateCustomButton.disabled = false;
    
    // Clear the safety timeout if it exists
    if (loadingTimeoutId) {
        clearTimeout(loadingTimeoutId);
        loadingTimeoutId = null;
    }
}

// Add a snoot to the history
function addToHistory(imageUrl, prompt) {
    // Create history item
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    historyItem.title = prompt;
    
    // Create image
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = prompt;
    
    // Add click event to restore this snoot
    historyItem.addEventListener('click', () => {
        snootImage.src = imageUrl;
        currentPrompt = prompt;
        customPromptInput.value = prompt;
    });
    
    // Add to DOM
    historyItem.appendChild(img);
    snootHistoryContainer.prepend(historyItem);
    
    // Store in history array
    snootHistory.push({
        url: imageUrl,
        prompt: prompt
    });
    
    // Limit history items shown (keep the most recent 12)
    if (snootHistoryContainer.children.length > 12) {
        snootHistoryContainer.removeChild(snootHistoryContainer.lastChild);
    }
}

// Show achievement message
function showAchievement(message) {
    const achievement = document.createElement('div');
    achievement.className = 'achievement';
    achievement.innerHTML = `
        <div class="achievement-inner">
            <span>🎉</span>
            <p>${message}</p>
        </div>
    `;
    document.body.appendChild(achievement);
    
    setTimeout(() => {
        achievement.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        achievement.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(achievement);
        }, 500);
    }, 3000);
}

// Initialize when the page loads
window.addEventListener('load', init);