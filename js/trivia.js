// Sequential multiple-choice trivia. Each `ask()` shows the next question and
// resolves only once the player picks the correct option — a hard gate.

export function createTrivia(questions) {
  let idx = 0;

  const modal = document.getElementById("trivia-modal");
  const qEl = document.getElementById("trivia-question");
  const optsEl = document.getElementById("trivia-options");
  const fbEl = document.getElementById("trivia-feedback");
  const progEl = document.getElementById("trivia-progress");

  return {
    total: questions.length,
    answeredCount: () => idx,
    hasMore: () => idx < questions.length,

    ask() {
      return new Promise((resolve) => {
        const q = questions[idx];
        qEl.textContent = q.question;
        progEl.textContent = `Question ${idx + 1} of ${questions.length}`;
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
                modal.classList.remove("show");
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
