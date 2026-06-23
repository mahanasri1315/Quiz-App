/**
 * ==========================================
 * QUIZ QUESTIONS DATASET
 * ==========================================
 * A clean array of objects holding the 10 web dev questions.
 * 'answer' is the correct option index (0 = A, 1 = B, 2 = C, 3 = D).
 */
const quizData = [
    { question: "What does HTML stand for?", options: ["Hyper Text Markup Language", "High Text Machine Language", "Home Tool Markup Language", "Hyperlinks Text Mark Language"], answer: 0 },
    { question: "Which CSS property is used to change the background color of an element?", options: ["color", "background-color", "bgcolor", "border-color"], answer: 1 },
    { question: "Which JavaScript keyword is used to declare a variable that cannot be reassigned?", options: ["let", "var", "define", "const"], answer: 3 },
    { question: "What is the correct HTML element for inserting a line break?", options: ["<break>", "<br>", "<lb>", "<hr>"], answer: 1 },
    { question: "Which symbol is used for single-line comments in JavaScript?", options: ["//", "/* */", "#", "<!-- -->"], answer: 0 },
    { question: "Which HTML element is used to define the most important heading?", options: ["<h1>", "<heading>", "<head>", "<h6>"], answer: 0 },
    { question: "How do you select an element with the id 'demo' in CSS?", options: [".demo", "#demo", "demo", "*demo"], answer: 1 },
    { question: "Which method is used to write text directly in the browser console?", options: ["console.print()", "console.write()", "console.log()", "print()"], answer: 2 },
    { question: "Which of the following is NOT a primitive JavaScript data type?", options: ["String", "Boolean", "Number", "Float"], answer: 3 },
    { question: "Which attribute is used to define inline styles in HTML?", options: ["class", "style", "styles", "font"], answer: 1 }
];

// Active Quiz States
let currentIdx = 0, score = 0, selectedOpt = null, userAnswers = [], timer = null, timeLeft = 15;

// Cache DOM Selector references
const select = id => document.getElementById(id);
const screens = { welcome: select("welcome-screen"), quiz: select("quiz-screen"), results: select("results-screen") };
const qText = select("question-text"), optContainer = select("options-container"), nextBtn = select("next-btn");
const pBar = select("progress-bar"), pText = select("progress-text"), scoreDisp = select("score-display");
const feedbackT = select("feedback-text"), feedbackD = select("feedback-desc"), reviewCont = select("review-container");
const themeBtn = select("theme-toggle"), restartHeaderBtn = select("restart-header-btn");

/**
 * ==========================================
 * THEME CONTROLLER & GREETINGS
 * ==========================================
 */
function toggleTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const theme = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    themeBtn.innerText = theme === "dark" ? "☀️" : "🌙";
}

// Initialise theme and username on page load
(function init() {
    const theme = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", theme);
    themeBtn.innerText = theme === "dark" ? "☀️" : "🌙";
    
    const name = localStorage.getItem("username") || "";
    const subtitle = document.querySelector("#welcome-screen .subtitle");
    if (subtitle) {
        subtitle.innerHTML = name.trim() ? `Welcome, <strong>${escapeHtml(name)}</strong>! Test your frontend web development skills with these ${quizData.length} questions.` : `Test your frontend web development skills with these ${quizData.length} questions.`;
    }
})();

/**
 * ==========================================
 * TIMER CONTROLLER
 * ==========================================
 */
function startTimer() {
    clearInterval(timer); // Reset active timers
    timeLeft = 15;
    select("timer-sec").innerText = timeLeft;
    select("timer-pill").classList.remove("warning-flash");

    timer = setInterval(() => {
        timeLeft--;
        select("timer-sec").innerText = timeLeft;
        if (timeLeft <= 5) select("timer-pill").classList.add("warning-flash"); // Flash red when time <= 5s
        if (timeLeft === 0) handleTimeout(); // Advance when time runs out
    }, 1000);
}

// Triggered when 15 seconds run out
function handleTimeout() {
    clearInterval(timer);
    const q = quizData[currentIdx];
    
    // Log selected answer or log timeout (-1)
    userAnswers.push({ question: q.question, options: q.options, userAns: selectedOpt !== null ? selectedOpt : -1, correct: q.answer });
    if (selectedOpt === q.answer) score++;

    // Highlight correct (green) and selected incorrect (red) options immediately
    const btns = optContainer.querySelectorAll(".option-btn");
    btns.forEach((btn, i) => {
        btn.onclick = null; // Disable option clicking
        if (i === q.answer) btn.classList.add("correct-highlight");
        else if (i === selectedOpt) btn.classList.add("incorrect-highlight");
    });

    // Auto-advance after 1.2 seconds so player can see feedback
    setTimeout(() => {
        currentIdx++;
        if (currentIdx < quizData.length) loadQuestion();
        else showResults();
    }, 1200);
}

/**
 * ==========================================
 * QUIZ ENGINE
 * ==========================================
 */
function startQuiz() {
    currentIdx = 0; score = 0; selectedOpt = null; userAnswers = [];
    screens.welcome.classList.remove("active");
    screens.results.classList.remove("active");
    screens.quiz.classList.add("active");
    restartHeaderBtn.style.display = "block"; // Show restart option in header
    loadQuestion();
}

function loadQuestion() {
    const q = quizData[currentIdx];
    selectedOpt = null;
    qText.innerText = q.question;
    optContainer.innerHTML = "";
    nextBtn.disabled = true;

    // Render options list dynamically
    q.options.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.onclick = () => {
            selectedOpt = i;
            optContainer.querySelectorAll(".option-btn").forEach((b, idx) => b.classList.toggle("selected", idx === i));
            nextBtn.disabled = false;
        };
        btn.innerHTML = `<span class="option-badge">${["A", "B", "C", "D"][i]}</span><span>${escapeHtml(opt)}</span>`;
        optContainer.appendChild(btn);
    });

    // Update progress variables
    pBar.style.width = `${((currentIdx + 1) / quizData.length) * 100}%`;
    pText.innerText = `Question ${currentIdx + 1} of ${quizData.length}`;
    startTimer();
}

function nextQuestion() {
    clearInterval(timer);
    if (selectedOpt === null) return;
    
    const q = quizData[currentIdx];
    userAnswers.push({ question: q.question, options: q.options, userAns: selectedOpt, correct: q.answer });
    if (selectedOpt === q.answer) score++;

    currentIdx++;
    if (currentIdx < quizData.length) loadQuestion();
    else showResults();
}

function showResults() {
    clearInterval(timer);
    restartHeaderBtn.style.display = "none";
    screens.quiz.classList.remove("active");
    screens.results.classList.add("active");

    // Print final score metrics
    scoreDisp.innerText = `${score}/${quizData.length}`;
    const pct = (score / quizData.length) * 100;
    feedbackT.innerText = pct === 100 ? "Perfect! 🏆" : pct >= 80 ? "Excellent! 🌟" : pct >= 50 ? "Good Job! 👍" : "Keep Learning! 📚";
    feedbackD.innerText = pct >= 80 ? "Outstanding web dev knowledge!" : "Keep practicing to master frontend concepts.";

    // Render correction review cards
    reviewCont.innerHTML = "";
    userAnswers.forEach((ans, i) => {
        const div = document.createElement("div");
        div.className = "review-item";
        
        let ansHtml = ans.userAns === -1 
            ? `<div class="review-ans-row"><span class="badge badge-error">Timed Out</span><span class="review-text">No option selected.</span></div>`
            : `<div class="review-ans-row"><span class="badge ${ans.userAns === ans.correct ? 'badge-success' : 'badge-error'}">${ans.userAns === ans.correct ? 'Correct' : 'Your Answer'}</span><span class="review-text">${["A", "B", "C", "D"][ans.userAns]}: ${escapeHtml(ans.options[ans.userAns])}</span></div>`;

        if (ans.userAns !== ans.correct) {
            ansHtml += `<div class="review-ans-row"><span class="badge badge-success">Correct Answer</span><span class="review-text">${["A", "B", "C", "D"][ans.correct]}: ${escapeHtml(ans.options[ans.correct])}</span></div>`;
        }

        div.innerHTML = `<div class="review-question">${i + 1}. ${escapeHtml(ans.question)}</div><div class="review-answers">${ansHtml}</div>`;
        reviewCont.appendChild(div);
    });
}

function restartQuiz() {
    clearInterval(timer);
    startQuiz();
}

// Shows the custom restart confirmation modal and pauses timer
function confirmRestartQuiz() {
    clearInterval(timer);
    select("restart-modal").classList.add("active");
}

// Closes the modal and resumes countdown timer
function closeRestartModal() {
    select("restart-modal").classList.remove("active");
    timer = setInterval(() => {
        timeLeft--;
        select("timer-sec").innerText = timeLeft;
        if (timeLeft <= 5) select("timer-pill").classList.add("warning-flash");
        if (timeLeft === 0) handleTimeout();
    }, 1000);
}

// Confirms restart, closes modal, and resets quiz
function confirmRestart() {
    select("restart-modal").classList.remove("active");
    restartQuiz();
}

// Escapes special HTML characters to prevent script injection vulnerabilities
function escapeHtml(text) {
    return text.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
}
