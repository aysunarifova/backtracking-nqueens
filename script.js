// script.js - Backtracking (N-Queens)
// AI-assisted: this file was written with AI help (allowed by the instructor).
// Three parts: (1) section navigation, (2) N-Queens step recorder + viewer, (3) quiz.

/* ---------- 1. Section navigation ---------- */
const slides = Array.from(document.querySelectorAll(".slide"));
const tabsBox = document.getElementById("tabs");
const backBtn = document.getElementById("back");
const forwardBtn = document.getElementById("forward");
let current = 0;

// One tab button per section
slides.forEach(function (slide, i) {
  const b = document.createElement("button");
  b.textContent = slide.dataset.title;
  b.addEventListener("click", function () { showSlide(i); });
  tabsBox.appendChild(b);
});

function showSlide(i) {
  current = i;
  slides.forEach(function (s, k) { s.classList.toggle("active", k === i); });
  Array.from(tabsBox.children).forEach(function (b, k) { b.classList.toggle("active", k === i); });
  backBtn.disabled = i === 0;
  forwardBtn.disabled = i === slides.length - 1;
}
backBtn.addEventListener("click", function () { showSlide(current - 1); });
forwardBtn.addEventListener("click", function () { showSlide(current + 1); });

/* ---------- 2. N-Queens: record every step, then replay ---------- */

// Runs the same backtracking idea as backtracking.py, but saves each action
// as an "event" so the page can step forward and backward through them.
// Stops at the first solution.
function recordSearch(n) {
  const events = [];
  const board = [];   // board[r] = column of queen in row r (same as the Python version)
  let pruned = 0;     // how many squares were rejected
  let done = false;

  // Returns null if (row, col) is safe, otherwise a short reason.
  function conflict(row, col) {
    for (let r = 0; r < row; r++) {
      if (board[r] === col) return { r: r, why: "same column" };
      if (Math.abs(r - row) === Math.abs(board[r] - col)) return { r: r, why: "same diagonal" };
    }
    return null;
  }

  function add(type, row, col, text) {
    events.push({ type: type, row: row, col: col, board: board.slice(), pruned: pruned, text: text });
  }

  function solve(row) {
    if (row === n) {
      done = true;
      add("solution", -1, -1, "Solution found! Every row has a queen and none attack each other.");
      return;
    }
    for (let col = 0; col < n; col++) {
      if (done) return;
      const c = conflict(row, col);
      if (c) {
        pruned++;
        add("conflict", row, col, "Row " + (row + 1) + ", column " + (col + 1) + ": " + c.why +
            " as the queen in row " + (c.r + 1) + ". Rejected (pruned).");
      } else {
        board.push(col);
        add("place", row, col, "Row " + (row + 1) + ", column " + (col + 1) + " is safe. Place a queen and go to the next row.");
        solve(row + 1);
        if (done) return;
        board.pop();
        add("remove", row, col, "Backtrack: row " + (row + 2) + " has no column left to try, so remove the queen at row " +
            (row + 1) + ", column " + (col + 1) + " and try the next column.");
      }
    }
  }

  solve(0);
  return events;
}

const boardEl = document.getElementById("board");
const captionEl = document.getElementById("caption");
const statsEl = document.getElementById("stats");
const sizeEl = document.getElementById("size");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const playBtn = document.getElementById("play");
const resetBtn = document.getElementById("reset");

let n = 4;
let events = [];
let idx = -1;        // -1 means "before the first step"
let timer = null;

// Fill the size selector with 4..8
for (let k = 4; k <= 8; k++) {
  const o = document.createElement("option");
  o.value = k;
  o.textContent = k;
  sizeEl.appendChild(o);
}

function startSearch() {
  stopPlay();
  n = parseInt(sizeEl.value, 10);
  events = recordSearch(n);
  idx = -1;
  draw();
}

// Redraw the board for the current event
function draw() {
  const ev = idx >= 0 ? events[idx] : null;
  const queens = ev ? ev.board : [];
  boardEl.style.setProperty("--n", n);
  boardEl.innerHTML = "";

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cell = document.createElement("div");
      cell.className = "cell " + ((r + c) % 2 === 0 ? "light" : "dark");
      if (queens[r] === c) {
        cell.classList.add(ev && ev.type === "solution" ? "win" : "queen");
        cell.textContent = "\u265B";
      }
      if (ev && ev.type === "conflict" && ev.row === r && ev.col === c) {
        cell.classList.add("bad");
        cell.textContent = "\u2715";
      }
      if (ev && ev.type === "remove" && ev.row === r && ev.col === c) {
        cell.classList.add("ghost");
        cell.textContent = "\u265B";
      }
      boardEl.appendChild(cell);
    }
  }

  captionEl.textContent = ev ? ev.text : "Press Next to place the first queen.";
  statsEl.textContent = "Step " + (idx + 1) + " of " + events.length +
                        " | squares rejected so far: " + (ev ? ev.pruned : 0);
  prevBtn.disabled = idx < 0;
  nextBtn.disabled = idx >= events.length - 1;
  if (nextBtn.disabled) stopPlay();
}

function stopPlay() {
  if (timer) { clearInterval(timer); timer = null; }
  playBtn.textContent = "Auto-play";
}

nextBtn.addEventListener("click", function () { if (idx < events.length - 1) { idx++; draw(); } });
prevBtn.addEventListener("click", function () { if (idx >= 0) { idx--; draw(); } });
resetBtn.addEventListener("click", startSearch);
sizeEl.addEventListener("change", startSearch);
playBtn.addEventListener("click", function () {
  if (timer) { stopPlay(); return; }
  playBtn.textContent = "Pause";
  timer = setInterval(function () {
    if (idx < events.length - 1) { idx++; draw(); } else { stopPlay(); }
  }, 500);
});

/* ---------- 3. Quiz ---------- */
const questions = [
  { q: "What does backtracking do when it reaches a dead end?",
    options: ["Starts again from the very beginning", "Undoes the last choice and tries the next option", "Ignores the rule that was broken"],
    answer: 1, why: "It removes the last choice and tries another one." },
  { q: "Which line in solve() performs the backtrack?",
    options: ["board.append(col)", "solutions.append(board[:])", "board.pop()"],
    answer: 2, why: "board.pop() removes the queen that was just placed." },
  { q: "Why does the code save board[:] and not board?",
    options: ["board[:] is a copy, so later pop() calls do not change the saved solution", "It is faster", "board cannot be appended to a list"],
    answer: 0, why: "Without the copy, the saved solution would be emptied by the later pop() calls." },
  { q: "What is the worst-case time of N-Queens backtracking?",
    options: ["O(N)", "O(N!)", "O(N^2)"],
    answer: 1, why: "Row 1 has N options, row 2 at most N-1, and so on, giving N!." }
];

const quizEl = document.getElementById("quiz");
questions.forEach(function (item, qi) {
  const box = document.createElement("div");
  box.className = "q";
  const title = document.createElement("p");
  title.textContent = (qi + 1) + ". " + item.q;
  const opts = document.createElement("div");
  opts.className = "opts";
  const fb = document.createElement("p");
  fb.className = "feedback";

  item.options.forEach(function (text, oi) {
    const b = document.createElement("button");
    b.textContent = text;
    b.addEventListener("click", function () {
      Array.from(opts.children).forEach(function (x) { x.disabled = true; });
      Array.from(opts.children)[item.answer].classList.add("right");
      if (oi === item.answer) {
        fb.textContent = "Correct. " + item.why;
      } else {
        b.classList.add("wrong");
        fb.textContent = "Not quite. " + item.why;
      }
    });
    opts.appendChild(b);
  });

  box.appendChild(title);
  box.appendChild(opts);
  box.appendChild(fb);
  quizEl.appendChild(box);
});

/* ---------- Start ---------- */
startSearch();
showSlide(0);