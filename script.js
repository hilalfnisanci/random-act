const STORAGE_KEY = "randomAct";

const acts = [
  "Send a thank-you message to someone who helped you recently.",
  "Hold the door open for a stranger today.",
  "Leave a kind note for a coworker or neighbour.",
  "Donate something you no longer need.",
  "Check in on a friend you haven't spoken to in a while.",
  "Pay for someone's coffee or tea.",
  "Compliment a stranger sincerely.",
  "Pick up a piece of litter you see on your walk.",
  "Share a book, recipe, or playlist you love with someone.",
  "Offer to help someone carry something heavy.",
];

function getRandomAct(exclude) {
  const options = acts.filter((a) => a !== exclude);
  return options[Math.floor(Math.random() * options.length)];
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (typeof state !== "object" || state === null) return null;
    return state;
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

const actText = document.querySelector(".act-text");
const btnComplete = document.querySelector(".btn-complete");
const btnSkip = document.querySelector(".btn-skip");

function renderCompleted() {
  actText.textContent = "Great job! Come back tomorrow for your next act.";
  btnComplete.disabled = true;
  btnSkip.disabled = true;
}

function init() {
  const todayStr = today();
  let state = loadState();
  let currentAct;

  if (state && state.date === todayStr) {
    currentAct = state.act;
    if (state.completed) {
      actText.textContent = currentAct;
      renderCompleted();
      return;
    }
    if (state.skippedForTomorrow) {
      btnSkip.disabled = true;
      btnSkip.textContent = "Saved for tomorrow";
    }
  } else {
    // New day: carry over a skipped act, otherwise pick a fresh one
    if (state && state.skippedForTomorrow && state.act) {
      currentAct = state.act;
    } else {
      currentAct = getRandomAct();
    }
    state = { date: todayStr, act: currentAct, completed: false, skippedForTomorrow: false };
    saveState(state);
  }

  actText.textContent = currentAct;

  btnComplete.addEventListener("click", () => {
    state.completed = true;
    saveState(state);
    renderCompleted();
  });

  btnSkip.addEventListener("click", () => {
    state.skippedForTomorrow = true;
    saveState(state);
    btnSkip.disabled = true;
    btnSkip.textContent = "Saved for tomorrow";
  });
}

init();
