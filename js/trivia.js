// Shuffled multiple-choice trivia. Each `ask()` shows the next question and
// resolves only once the player picks the correct option — a hard gate.

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createTrivia(questions) {
  let shuffled = shuffle(questions);
  let idx = 0;

  const modal = document.getElementById("trivia-modal");
  const qEl = document.getElementById("trivia-question");
  const optsEl = document.getElementById("trivia-options");
  const fbEl = document.getElementById("trivia-feedback");
  const progEl = document.getElementById("trivia-progress");

  return {
    get total() { return questions.length; },
    answeredCount: () => idx,
    hasMore: () => idx < shuffled.length,

    reset() {
      shuffled = shuffle(questions);
      idx = 0;
    },

    ask(isQuizMode = false) {
      return new Promise((resolve) => {
        if (idx >= shuffled.length) {
          resolve();
          return;
        }

        const q = shuffled[idx];
        qEl.textContent = q.question;
        
        if (isQuizMode) {
          progEl.textContent = `Post-Game Quiz: Question ${idx + 1} of ${shuffled.length}`;
        } else {
          progEl.textContent = `Pool Trivia: Question ${idx + 1} of ${shuffled.length}`;
        }
        
        fbEl.textContent = "";
        fbEl.className = "feedback";
        optsEl.innerHTML = "";

        q.options.forEach((opt, i) => {
          const btn = document.createElement("button");
          btn.className = "trivia-option";
          btn.textContent = opt;
          btn.addEventListener("click", () => {
            if (i === q.answer) {
              btn.classList.add("correct");
              fbEl.textContent = "Correct!";
              fbEl.className = "feedback correct";
              [...optsEl.children].forEach((c) => (c.disabled = true));
              setTimeout(() => {
                if (!isQuizMode) {
                  modal.classList.remove("show");
                }
                idx++;
                resolve();
              }, 650);
            } else {
              btn.classList.add("wrong");
              btn.disabled = true;
              fbEl.textContent = "Not quite — try again.";
              fbEl.className = "feedback wrong";
            }
          });
          optsEl.appendChild(btn);
        });

        modal.classList.add("show");
      });
    },
  };
}

