const form = document.getElementById("examForm");
const nameInput = document.getElementById("examName");
const dateInput = document.getElementById("examDate");
const timeInput = document.getElementById("examTime");
const examList = document.getElementById("examList");
const emptyState = document.getElementById("emptyState");
const examCount = document.getElementById("examCount");

let exams = JSON.parse(localStorage.getItem("studentExams") || "[]");

// Do not allow selecting a date in the past.
const today = new Date();
const todayString = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
dateInput.min = todayString;

function saveExams() {
  localStorage.setItem("studentExams", JSON.stringify(exams));
}

function getRemaining(exam) {
  const target = new Date(`${exam.date}T${exam.time || "00:00"}`);
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { value: "Today", label: "Exam day" };
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return { value: days, label: days === 1 ? "day left" : "days left" };
}

function formatDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return {
    day: date.getDate(),
    month: date.toLocaleString("en", { month: "short" }),
    full: date.toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" })
  };
}

function renderExams() {
  exams.sort((a, b) => new Date(a.date) - new Date(b.date));
  examList.innerHTML = "";
  emptyState.hidden = exams.length > 0;
  examCount.textContent = `${exams.length} ${exams.length === 1 ? "exam" : "exams"}`;

  exams.forEach((exam) => {
    const date = formatDate(exam.date);
    const remaining = getRemaining(exam);
    const card = document.createElement("article");
    card.className = "exam-card";

    const dateBox = document.createElement("div");
    dateBox.className = "date-box";
    const day = document.createElement("strong");
    day.textContent = date.day;
    const month = document.createElement("span");
    month.textContent = date.month;
    dateBox.append(day, month);

    const info = document.createElement("div");
    info.className = "exam-info";
    const title = document.createElement("h3");
    title.textContent = exam.name;
    const detail = document.createElement("p");
    detail.textContent = `${date.full}${exam.time ? " · " + exam.time : ""}`;
    info.append(title, detail);

    const remainingBox = document.createElement("div");
    remainingBox.className = "remaining";
    const value = document.createElement("strong");
    value.textContent = remaining.value;
    const label = document.createElement("span");
    label.textContent = remaining.label;
    remainingBox.append(value, label);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${exam.name}`);
    deleteButton.addEventListener("click", () => {
      exams = exams.filter(item => item.id !== exam.id);
      saveExams();
      renderExams();
    });

    card.append(dateBox, info, remainingBox, deleteButton);
    examList.appendChild(card);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const date = dateInput.value;

  if (!name || !date) return;
  if (date < todayString) {
    alert("Please choose today or a future date.");
    return;
  }

  exams.push({
    id: Date.now().toString(),
    name,
    date,
    time: timeInput.value
  });

  saveExams();
  renderExams();
  form.reset();
  dateInput.min = todayString;
  nameInput.focus();
});

renderExams();
// Refresh countdown values every minute.
setInterval(renderExams, 60 * 1000);
