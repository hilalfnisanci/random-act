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

const STORAGE_KEY = "random-act-state";

function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed.date !== "string" || typeof parsed.act !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function pickRandomAct(exclude) {
  const options = exclude ? acts.filter((a) => a !== exclude) : acts;
  return options[Math.floor(Math.random() * options.length)];
}

function resolveStateForToday() {
  const today = todayString();
  const saved = loadState();

  if (!saved) {
    const state = { date: today, act: pickRandomAct(), completed: false, savedForNextDay: false };
    saveState(state);
    return state;
  }

  if (saved.date === today) {
    return saved;
  }

  // New day: carry over the skipped act or assign a fresh one
  const act = saved.savedForNextDay ? saved.act : pickRandomAct(saved.act);
  const state = { date: today, act, completed: false, savedForNextDay: false };
  saveState(state);
  return state;
}

const actText = document.querySelector(".act-text");
const actLabel = document.querySelector(".act-label");
const btnComplete = document.querySelector(".btn-complete");
const btnSkip = document.querySelector(".btn-skip");

const state = resolveStateForToday();

function render() {
  if (state.completed) {
    actText.textContent = "Great job! Come back tomorrow for your next act.";
    actLabel.textContent = "Completed";
    btnComplete.disabled = true;
    btnSkip.disabled = true;
  } else if (state.savedForNextDay) {
    actText.textContent = "Act saved! You'll see it again tomorrow.";
    actLabel.textContent = "Saved for tomorrow";
    btnComplete.disabled = true;
    btnSkip.disabled = true;
  } else {
    actText.textContent = state.act;
    actLabel.textContent = "Today's act";
    btnComplete.disabled = false;
    btnSkip.disabled = false;
  }
}

btnComplete.addEventListener("click", () => {
  state.completed = true;
  saveState(state);
  render();
});

btnSkip.addEventListener("click", () => {
  state.savedForNextDay = true;
  saveState(state);
  render();
});

render();
