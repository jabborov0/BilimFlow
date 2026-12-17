// BilimFlow — asosiy JavaScript fayli
// Bu fayl sahifalarni boshqaradi, vazifalarni saqlaydi va interaktiv funksiyalarni ishlatadi.

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const defaultSubjects = [
  { id: 1, name: "Frontend", detail: "HTML, CSS va JavaScript", icon: "⌘", progress: 45, lessons: 12 },
  { id: 2, name: "Matematika", detail: "Mantiq va masalalar", icon: "∑", progress: 68, lessons: 18 },
  { id: 3, name: "Ingliz tili", detail: "Grammar va vocabulary", icon: "文", progress: 32, lessons: 9 }
];
const defaultTasks = [
  { id: 1, name: "HTML semantik teglarini takrorlash", detail: "Frontend · 30 daqiqa", done: false },
  { id: 2, name: "Matematikadan 10 ta misol ishlash", detail: "Matematika · 40 daqiqa", done: false },
  { id: 3, name: "20 ta yangi inglizcha so‘z", detail: "Ingliz tili · 20 daqiqa", done: true },
  { id: 4, name: "CSS Grid mavzusini o‘rganish", detail: "Frontend · 35 daqiqa", done: false }
];

function loadData(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
let subjects = loadData("bf_subjects", defaultSubjects);
let tasks = loadData("bf_tasks", defaultTasks);
let quizHistory = loadData("bf_quizzes", []);

function saveData() {
  localStorage.setItem("bf_subjects", JSON.stringify(subjects));
  localStorage.setItem("bf_tasks", JSON.stringify(tasks));
  localStorage.setItem("bf_quizzes", JSON.stringify(quizHistory));
}
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2300);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}

const pageNames = {
  dashboard: "Bosh sahifa", subjects: "Fanlar", tasks: "Kunlik reja",
  quiz: "Test markazi", progress: "Natijalar", focus: "Focus Mode"
};
function showPage(page) {
  $$(".page").forEach(el => el.classList.toggle("active", el.id === `page-${page}`));
  $$(".nav-link").forEach(el => el.classList.toggle("active", el.dataset.page === page));
  $("#breadcrumbTitle").textContent = pageNames[page] || "Bosh sahifa";
  $("#sidebar").classList.remove("open");
  renderAll();
}
$$(".nav-link").forEach(btn => btn.addEventListener("click", () => showPage(btn.dataset.page)));
$$("[data-goto]").forEach(btn => btn.addEventListener("click", () => showPage(btn.dataset.goto)));
$("#menuToggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

function taskMarkup(task) {
  return `<div class="task-row ${task.done ? "done" : ""}">
    <input class="task-check" type="checkbox" data-task-check="${task.id}" ${task.done ? "checked" : ""} aria-label="Vazifani bajarildi deb belgilash">
    <div class="task-copy"><strong>${escapeHTML(task.name)}</strong><small>${escapeHTML(task.detail || "Shaxsiy vazifa")}</small></div>
    <span class="task-tag">${task.done ? "Bajarildi" : "Rejada"}</span>
    <button class="delete-task" data-task-delete="${task.id}" aria-label="Vazifani o‘chirish">×</button>
  </div>`;
}
function renderTasks() {
  const completed = tasks.filter(t => t.done).length;
  $("#dashboardTasks").innerHTML = tasks.slice(0, 4).map(taskMarkup).join("") || '<p class="empty-state">Hozircha vazifalar yo‘q.</p>';
  $("#allTasks").innerHTML = tasks.map(taskMarkup).join("") || '<p class="empty-state">Hozircha vazifalar yo‘q. “Vazifa qo‘shish” tugmasini bosing.</p>';
  $("#taskCount").textContent = `${completed} / ${tasks.length}`;
  $("#taskProgressBar").style.width = `${tasks.length ? completed / tasks.length * 100 : 0}%`;
  $("#taskSummary").textContent = `${completed} ta bajarildi, ${tasks.length - completed} ta qoldi.`;
  $$("[data-task-check]").forEach(input => input.addEventListener("change", () => {
    const task = tasks.find(t => t.id === Number(input.dataset.taskCheck));
    if (task) task.done = input.checked;
    saveData(); renderAll();
  }));
  $$("[data-task-delete]").forEach(button => button.addEventListener("click", () => {
    tasks = tasks.filter(t => t.id !== Number(button.dataset.taskDelete));
    saveData(); renderAll(); toast("Vazifa o‘chirildi.");
  }));
}
function subjectMarkup(subject) {
  return `<article class="subject-card"><div class="subject-top"><div class="subject-icon">${escapeHTML(subject.icon || "✦")}</div><div><strong>${escapeHTML(subject.name)}</strong><p>${escapeHTML(subject.detail || "Shaxsiy fan")}</p></div></div><div class="subject-progress"><i style="width:${Math.min(100, Math.max(0, subject.progress || 0))}%"></i></div><div class="subject-meta"><span>${subject.lessons || 0} ta dars</span><strong>${subject.progress || 0}%</strong></div></article>`;
}
function renderSubjects() {
  $("#dashboardSubjects").innerHTML = subjects.slice(0, 3).map(subjectMarkup).join("");
  $("#allSubjects").innerHTML = subjects.map(subjectMarkup).join("") || '<p class="empty-state">Hozircha fanlar yo‘q.</p>';
}
function renderProgress() {
  const average = quizHistory.length ? Math.round(quizHistory.reduce((sum, q) => sum + q.score, 0) / quizHistory.length) : null;
  $("#quizAverage").textContent = average === null ? "—" : `${average}%`;
  $("#quizProgressBar").style.width = `${average || 0}%`;
  $("#totalQuizzes").textContent = quizHistory.length;
  $("#progressAverage").textContent = average === null ? "—" : `${average}%`;
  $("#quizHistory").innerHTML = quizHistory.length
    ? [...quizHistory].reverse().map(q => `<div class="history-item"><span>${escapeHTML(q.title)} · ${escapeHTML(q.date)}</span><span class="score-pill">${q.score}%</span></div>`).join("")
    : '<p class="empty-state">Hali test natijalari yo‘q. Test markazidan boshlashing mumkin.</p>';
}
function renderAll() { renderTasks(); renderSubjects(); renderProgress(); }
function updateDate() {
  const now = new Date();
  $("#todayLabel").textContent = new Intl.DateTimeFormat("uz-UZ", { day: "numeric", month: "long", weekday: "long" }).format(now);
}
updateDate();
renderAll();

// Modal orqali yangi vazifa yoki fan qo‘shish
let modalMode = "task";
function openModal(mode) {
  modalMode = mode;
  $("#modalTitle").textContent = mode === "task" ? "Yangi vazifa" : "Yangi fan";
  $("#itemName").placeholder = mode === "task" ? "Masalan, HTML mavzusini takrorlash" : "Masalan, Tarix";
  $("#itemDetail").placeholder = mode === "task" ? "Masalan, 2-bob" : "Masalan, Jahon tarixi";
  $("#modalBackdrop").classList.add("show");
  $("#modalBackdrop").setAttribute("aria-hidden", "false");
  $("#itemName").focus();
}
function closeModal() {
  $("#modalBackdrop").classList.remove("show");
  $("#modalBackdrop").setAttribute("aria-hidden", "true");
  $("#modalForm").reset();
}
$("#addTaskBtn").addEventListener("click", () => openModal("task"));
$("#addSubjectBtn").addEventListener("click", () => openModal("subject"));
$("#modalClose").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", e => { if (e.target === $("#modalBackdrop")) closeModal(); });
$("#modalForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = $("#itemName").value.trim();
  const detail = $("#itemDetail").value.trim();
  if (!name) return;
  if (modalMode === "task") tasks.push({ id: Date.now(), name, detail: detail || "Shaxsiy vazifa", done: false });
  else subjects.push({ id: Date.now(), name, detail: detail || "Yangi yo‘nalish", icon: "✦", progress: 0, lessons: 0 });
  saveData(); closeModal(); renderAll(); toast(modalMode === "task" ? "Yangi vazifa qo‘shildi!" : "Yangi fan qo‘shildi!");
});

// Namuna test: savollar loyiha ishlashini ko‘rsatish uchun kiritilgan.
const questions = [
  { q: "HTML nimaning qisqartmasi?", a: ["HyperText Markup Language", "HighText Machine Language", "Hyper Transfer Main Link"], correct: 0 },
  { q: "CSS asosan nima uchun ishlatiladi?", a: ["Ma’lumot saqlash", "Sahifani bezash va joylashtirish", "Server yaratish"], correct: 1 },
  { q: "JavaScript'da o‘zgaruvchini o‘zgarmas e’lon qilish kalit so‘zi qaysi?", a: ["let", "var", "const"], correct: 2 },
  { q: "DOM nimani anglatadi?", a: ["Document Object Model", "Data Output Mode", "Design Order Method"], correct: 0 },
  { q: "Massiv elementlariga murojaat qilish qaysi indeksdan boshlanadi?", a: ["1", "0", "-1"], correct: 1 }
];
let questionIndex = 0, answers = [];
function renderQuestion() {
  const q = questions[questionIndex];
  $("#quizPanel").innerHTML = `<div style="width:100%;max-width:560px;margin:auto"><div class="question-count">SAVOL ${questionIndex + 1} / ${questions.length}</div><div class="mini-progress"><i style="width:${(questionIndex + 1) / questions.length * 100}%"></i></div><h2 class="quiz-question">${escapeHTML(q.q)}</h2>${q.a.map((answer, i) => `<button class="answer-option ${answers[questionIndex] === i ? "selected" : ""}" data-answer="${i}">${String.fromCharCode(65 + i)}. ${escapeHTML(answer)}</button>`).join("")}<div class="quiz-controls"><button class="secondary-button" id="quizBack" ${questionIndex === 0 ? "disabled" : ""}>← Orqaga</button><button class="primary-button" id="quizNext">${questionIndex === questions.length - 1 ? "Yakunlash" : "Keyingi →"}</button></div></div>`;
  $$("[data-answer]").forEach(btn => btn.addEventListener("click", () => { answers[questionIndex] = Number(btn.dataset.answer); renderQuestion(); }));
  $("#quizBack").addEventListener("click", () => { questionIndex--; renderQuestion(); });
  $("#quizNext").addEventListener("click", () => {
    if (answers[questionIndex] === undefined) return toast("Davom etish uchun javobni tanlang.");
    if (questionIndex < questions.length - 1) { questionIndex++; renderQuestion(); }
    else finishQuiz();
  });
}
function finishQuiz() {
  const correct = questions.filter((q, i) => q.correct === answers[i]).length;
  const score = Math.round(correct / questions.length * 100);
  quizHistory.push({ title: "Frontend asoslari", score, date: new Date().toLocaleDateString("uz-UZ") });
  saveData(); renderAll();
  $("#quizPanel").innerHTML = `<div class="quiz-intro"><div class="quiz-symbol">✓</div><p class="eyebrow">TEST YAKUNLANDI</p><h2>${score}% natija</h2><p class="muted">${questions.length} ta savoldan ${correct} tasiga to‘g‘ri javob berding.</p><button class="primary-button" id="retryQuiz">Qayta ishlash</button></div>`;
  $("#retryQuiz").addEventListener("click", resetQuiz);
}
function resetQuiz() { questionIndex = 0; answers = []; $("#quizPanel").innerHTML = '<div class="quiz-intro"><div class="quiz-symbol">✳</div><p class="eyebrow">NAMUNAVIY TEST</p><h2>Frontend asoslari</h2><p class="muted">5 ta savol · HTML, CSS va JavaScript</p><button class="primary-button" id="startQuiz">Testni boshlash →</button></div>'; $("#startQuiz").addEventListener("click", () => { questionIndex = 0; answers = []; renderQuestion(); }); }
$("#startQuiz").addEventListener("click", () => { questionIndex = 0; answers = []; renderQuestion(); });

// Focus taymeri
let timerMinutes = 25, remaining = 25 * 60, timerInterval = null;
function drawTimer() {
  const m = Math.floor(remaining / 60).toString().padStart(2, "0");
  const s = (remaining % 60).toString().padStart(2, "0");
  $("#bigTimer").textContent = `${m}:${s}`;
}
function stopTimer() { clearInterval(timerInterval); timerInterval = null; $("#timerStart").textContent = "Davom ettirish"; }
$$(".focus-tab").forEach(tab => tab.addEventListener("click", () => {
  $$(".focus-tab").forEach(t => t.classList.remove("active"));
  tab.classList.add("active"); timerMinutes = Number(tab.dataset.minutes); remaining = timerMinutes * 60;
  stopTimer(); $("#timerStart").textContent = "Boshlash";
  $("#timerStatus").textContent = timerMinutes === 25 ? "Diqqat bilan ishlash vaqti" : "Tanaffus vaqti"; drawTimer();
}));
$("#timerStart").addEventListener("click", () => {
  if (timerInterval) { stopTimer(); return; }
  $("#timerStart").textContent = "Pauza";
  timerInterval = setInterval(() => {
    if (remaining > 0) { remaining--; drawTimer(); }
    else { stopTimer(); $("#timerStatus").textContent = "Ajoyib! Vaqt tugadi."; toast("Taymer yakunlandi!"); }
  }, 1000);
});
$("#timerReset").addEventListener("click", () => { stopTimer(); remaining = timerMinutes * 60; drawTimer(); $("#timerStart").textContent = "Boshlash"; });
drawTimer();

// Dark mode
if (localStorage.getItem("bf_theme") === "dark") document.body.classList.add("dark");
$("#themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("bf_theme", document.body.classList.contains("dark") ? "dark" : "light");
});
