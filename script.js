const texts = [
   "The quick brown fox jumps over the lazy dog is an English-language pangram, a sentence that contains all the letters of the alphabet. It is commonly used for touch-typing practice, testing typewriters and computer keyboards, displaying font samples, and other applications in which a sample of text containing all the letters of the alphabet is required.",
   "Technology is best when it brings people together. Computers are getting smarter, and soon they will be able to perform complex tasks that currently require human intervention. We must be prepared for a future where artificial intelligence plays a significant role in our daily lives, transforming work and leisure.",
   "A dark forest surrounds the ancient castle, whispering secrets of forgotten kings and lost battles. The air is thick with mist, and the only sound is the rustle of leaves underfoot. Adventurers often seek the hidden treasures rumored to be deep within the ruins, guarded by unseen forces.",
   "The relentless sun beat down on the cracked earth, creating shimmering mirages on the horizon. Water scarcity has become a critical global issue, demanding innovative solutions and responsible consumption practices from every nation to ensure sustainability for future generations. Saving water is saving life.",
   "Programming efficiently requires not only knowing the syntax of a language but also understanding algorithms and data structures. Writing clean, maintainable, and well-documented code is essential for collaborative projects and long-term software health and stability. Always refactor when necessary."
];

let currentText = '';
let charIndex = 0;
let correctChars = 0;
let incorrectChars = 0;
let wordsCompleted = 0; 
const totalTime = 60;
let timeLeft = totalTime;
let timerInterval = null;
let isRunning = false;

const [textContainer, typingInput, wpmDisplay, timerDisplay, accuracyDisplay, startRestartBtn, messageBox, messageText, appContainer] = ['#text-container', '#typing-input', '#wpm-display', '#timer-display', '#accuracy-display', '#start-restart-btn', '#message-box', '#message-text', '#app'].map(sel => document.querySelector(sel));

function getCharSpan(i) {
   return document.getElementById(`char-${i}`);
}

function loadText() {
   const randomIndex = Math.floor(Math.random() * texts.length);
   currentText = texts[randomIndex];

   let textHtml = '';
   for (let i = 0; i < currentText.length; i++) {
      textHtml += `<span id="char-${i}">${currentText[i]}</span>`;
   }
   textContainer.innerHTML = textHtml;
   updateCharHighlight(0, 'current');
}

function updateCharHighlight(i, state) {
   const span = getCharSpan(i);
   if (!span) return;

   if (state === 'current') {
      span.className = 'current-char';
   } else if (state === 'correct') {
      span.className = 'correct-char';
   } else if (state === 'incorrect') {
      span.className = 'incorrect-char';
   } else {
      span.className = '';
   }
}

function clearAllCharHighlights() {
   for (let i = 0; i < currentText.length; i++) {
      const span = getCharSpan(i);
      if (span) {
         span.className = '';
      }
   }
}

function calculateResults() {
   const timeElapsed = totalTime - timeLeft;
   const minutes = timeElapsed / 60;
   const totalChars = correctChars + incorrectChars;

   let finalWPM = 0;
   if (minutes > 0) {
      finalWPM = Math.max(0, Math.round(wordsCompleted / minutes));
   }

   let accuracy = 0;
   if (totalChars > 0) {
      accuracy = Math.round((correctChars / totalChars) * 100);
   }

   wpmDisplay.textContent = finalWPM;
   accuracyDisplay.textContent = accuracy + '%';

   return {
      finalWPM: finalWPM,
      accuracy: accuracy
   };
}

function startTimer() {
   if (timerInterval) {
      clearInterval(timerInterval);
   }

   timerInterval = setInterval(function () {
      timeLeft--;
      timerDisplay.textContent = timeLeft + 's';
      calculateResults();

      if (timeLeft <= 0) {
         endTest(true);
      }
   }, 1000);
}

function handleInput(event) {
   if (!isRunning || charIndex >= currentText.length) {
      return;
   }

   const charPressed = event.key;
   const expectedChar = currentText[charIndex];

   if (charPressed === 'Backspace') {
      if (charIndex > 0) {
         charIndex--;
         updateCharHighlight(charIndex, '');

         const prevSpan = getCharSpan(charIndex);
         if (prevSpan.classList.contains('incorrect-char')) {
            incorrectChars--;
         } else if (prevSpan.classList.contains('correct-char')) {
            correctChars--;
            if (currentText[charIndex] === ' ') {
               wordsCompleted--;
            }
         }

         updateCharHighlight(charIndex, 'current');
      }
      event.preventDefault();
      return;
   }

   if (charPressed.length > 1) {
      return;
   }

   if (charPressed === expectedChar) {
      correctChars++;
      updateCharHighlight(charIndex, 'correct');

      if (charPressed === ' ') {
         wordsCompleted++;
      }

   } else {
      incorrectChars++;
      updateCharHighlight(charIndex, 'incorrect');
   }

   charIndex++;

   if (charIndex < currentText.length) {
      updateCharHighlight(charIndex, 'current');
   } else {
      endTest(false);
   }

   calculateResults();
}

function setupTest(isInitialSetup = true) {
   if (timerInterval) {
      clearInterval(timerInterval);
   }
   timerInterval = null;
   isRunning = false;

   charIndex = 0;
   correctChars = 0;
   incorrectChars = 0;
   wordsCompleted = 0; 
   timeLeft = totalTime;
   typingInput.value = '';

   typingInput.removeEventListener('keydown', handleInput);

   wpmDisplay.textContent = '0';
   accuracyDisplay.textContent = '0%';
   timerDisplay.textContent = totalTime + 's';
   messageBox.classList.add('hidden');
   messageBox.classList.remove('success-mode');

   loadText();

   if (isInitialSetup) {
      startRestartBtn.textContent = 'Start Test (' + totalTime + ' Seconds)';
      startRestartBtn.classList.remove('reset-mode');
   }
}

function startTest() {
   if (isRunning) {
      return;
   }

   setupTest(false);

   isRunning = true;

   startRestartBtn.textContent = 'Reset Test';
   startRestartBtn.classList.add('reset-mode');

   typingInput.focus();

   startTimer();
   typingInput.addEventListener('keydown', handleInput);
}

function endTest(isTimeout) {
   isRunning = false;

   if (timerInterval) {
      clearInterval(timerInterval);
   }

   typingInput.removeEventListener('keydown', handleInput);

   if (!isTimeout) {
      const lastCharIndex = currentText.length - 1;
      const lastSpan = getCharSpan(lastCharIndex);

      if (lastSpan && lastSpan.classList.contains('correct-char')) {
         wordsCompleted++;
      }
   }

   const results = calculateResults();
   const finalWPM = results.finalWPM;
   const accuracy = results.accuracy;

   messageBox.classList.remove('hidden');
   messageBox.classList.add('success-mode');

   const wpmSpan = '<span class="font-bold-yellow">' + finalWPM + ' WPM</span>';
   const accSpan = '<span class="font-bold-yellow">' + accuracy + '% Accuracy</span>';

   let resultMessage;
   if (isTimeout) {
      resultMessage = "Time's up! Your final score: " + wpmSpan + " with " + accSpan + ".";
   } else {
      resultMessage = "Text completed! Excellent! Your final score: " + wpmSpan + " with " + accSpan + ".";
   }

   messageText.innerHTML = resultMessage;

   startRestartBtn.textContent = 'Start New Test';
   startRestartBtn.classList.remove('reset-mode');
   clearAllCharHighlights();
}

document.addEventListener('DOMContentLoaded', function () {
   setupTest(true);

   startRestartBtn.addEventListener('click', function () {
      if (isRunning) {
         setupTest(true);
      } else {
         startTest();
      }
   });

   function focusInput() {
      if (!isRunning) {
         startTest();
      }
      typingInput.focus();
   }

   textContainer.addEventListener('click', focusInput);
   appContainer.addEventListener('click', function (e) {
      if (e.target !== startRestartBtn) {
         focusInput();
      }
   });
});