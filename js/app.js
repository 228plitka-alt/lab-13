// =====================================
// StudyDay — расписание, календарь и статистика
// =====================================

// Элементы страницы
const currentDateElement = document.getElementById("currentDate");
const selectedDateElement = document.getElementById("selectedDate");
const weekDaysElement = document.getElementById("weekDays");
const lessonsListElement = document.getElementById("lessonsList");
const lessonCountElement = document.getElementById("lessonCount");

// Форма
const modal = document.getElementById("lessonModal");
const addLessonBtn = document.getElementById("addLessonBtn");
const closeModalBtn = document.getElementById("closeModal");
const cancelModalBtn = document.getElementById("cancelModal");
const lessonForm = document.getElementById("lessonForm");
const modalTitle = document.getElementById("modalTitle");
const titleInput = document.getElementById("lessonTitle");
const dateInput = document.getElementById("lessonDate");
const timeInput = document.getElementById("lessonTime");
const roomInput = document.getElementById("lessonRoom");
const colorInput = document.getElementById("lessonColor");

// Навигация и дополнительные разделы
const navButtons = document.querySelectorAll(".nav-item");
const scheduleView = document.getElementById("scheduleView");
const calendarView = document.getElementById("calendarView");
const statsView = document.getElementById("statsView");
const calendarMonthElement = document.getElementById("calendarMonth");
const calendarDaysElement = document.getElementById("calendarDays");
const calendarAgenda = document.getElementById("calendarAgenda");
const calendarSelectedDate = document.getElementById("calendarSelectedDate");
const categoryInput = document.getElementById("lessonCategory");
const priorityInput = document.getElementById("lessonPriority");
let statsRange = "week";

// Статистика
const statTotal = document.getElementById("statTotal");
const statCompleted = document.getElementById("statCompleted");
const statRemaining = document.getElementById("statRemaining");
const statPercent = document.getElementById("statPercent");
const progressFill = document.getElementById("progressFill");
const progressRing = document.getElementById("progressRing");
const progressMessage = document.getElementById("progressMessage");
const statsPeriod = document.getElementById("statsPeriod");

// Состояние приложения
let selectedDate = new Date();
let calendarDate = new Date();
let editingLessonId = null;
let currentView = "schedule";

let lessons = [
    {
        id: 1,
        title: "Веб-разработка",
        time: "09:45",
        room: "Аудитория 405",
        date: getDateKey(new Date()),
        color: "#2563eb",
        completed: false
    },
    {
        id: 2,
        title: "Экономика",
        time: "11:30",
        room: "Аудитория 312",
        date: getDateKey(new Date()),
        color: "#9333ea",
        completed: false
    },
    {
        id: 3,
        title: "Информационные системы",
        time: "13:15",
        room: "Аудитория 501",
        date: getDateKey(new Date()),
        color: "#059669",
        completed: false
    }
];

// =====================================
// Работа с датами
// =====================================

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatDate(date) {
    return date.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function getMonday(date) {
    const result = new Date(date);
    const day = result.getDay();
    result.setDate(result.getDate() + (day === 0 ? -6 : 1 - day));
    result.setHours(0, 0, 0, 0);
    return result;
}

function formatMonth(date) {
    return date.toLocaleDateString("ru-RU", {
        month: "long",
        year: "numeric"
    });
}

// =====================================
// Переключение разделов
// =====================================

function switchView(viewName) {
    currentView = viewName;

    scheduleView.hidden = viewName !== "schedule";
    calendarView.hidden = viewName !== "calendar";
    statsView.hidden = viewName !== "stats";

    navButtons.forEach(button => {
        button.classList.toggle("active", button.dataset.view === viewName);
    });

    if (viewName === "calendar") renderCalendar();
    if (viewName === "stats") renderStats();
}

navButtons.forEach(button => {
    button.addEventListener("click", () => {
        switchView(button.dataset.view);
    });
});

// =====================================
// Недельная навигация
// =====================================

function renderWeek() {
    weekDaysElement.innerHTML = "";
    const monday = getMonday(selectedDate);
    const dayNames = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const dayElement = document.createElement("button");
        dayElement.type = "button";
        dayElement.className = "day";

        if (getDateKey(date) === getDateKey(selectedDate)) {
            dayElement.classList.add("active");
        }

        const name = document.createElement("div");
        name.className = "day-name";
        name.textContent = dayNames[i];

        const number = document.createElement("div");
        number.className = "day-number";
        number.textContent = date.getDate();

        dayElement.append(name, number);
        dayElement.addEventListener("click", () => {
            selectedDate = new Date(date);
            renderWeek();
            renderLessons();
        });

        weekDaysElement.appendChild(dayElement);
    }
}

// =====================================
// Отображение занятий
// =====================================

function renderLessons() {
    const dateKey = getDateKey(selectedDate);
    const dayLessons = lessons
        .filter(lesson => lesson.date === dateKey)
        .sort((a, b) => a.time.localeCompare(b.time));

    selectedDateElement.textContent = formatDate(selectedDate);
    lessonCountElement.textContent = `${dayLessons.length} занятий`;
    lessonsListElement.innerHTML = "";

    if (dayLessons.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-message";
        empty.textContent = "На этот день занятий пока нет.";
        lessonsListElement.appendChild(empty);
        return;
    }

    dayLessons.forEach(lesson => {
        const card = document.createElement("div");
        card.className = "lesson";
        if (lesson.completed) card.classList.add("completed");

        const time = document.createElement("div");
        time.className = "lesson-time";
        time.textContent = lesson.time;

        const info = document.createElement("div");
        info.className = "lesson-info";

        const title = document.createElement("h3");
        title.textContent = lesson.title;

        const room = document.createElement("p");
        room.textContent = lesson.room;
        info.append(title, room);

        const actions = document.createElement("div");
        actions.className = "lesson-actions";

        const completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.className = "action-btn complete-btn";
        completeBtn.textContent = lesson.completed ? "✓" : "○";
        completeBtn.title = "Отметить выполнение";
        completeBtn.addEventListener("click", () => toggleCompleted(lesson.id));

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "action-btn";
        editBtn.textContent = "✎";
        editBtn.title = "Редактировать";
        editBtn.addEventListener("click", () => editLesson(lesson.id));

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "action-btn delete-btn";
        deleteBtn.textContent = "×";
        deleteBtn.title = "Удалить";
        deleteBtn.addEventListener("click", () => deleteLesson(lesson.id));

        const indicator = document.createElement("div");
        indicator.className = "lesson-indicator";
        indicator.style.background = lesson.color;

        actions.append(completeBtn, editBtn, deleteBtn);
        card.append(time, info, actions, indicator);
        lessonsListElement.appendChild(card);
    });
}

// =====================================
// Месячный календарь
// =====================================

function renderCalendar() {
    calendarMonthElement.textContent = formatMonth(calendarDate);
    calendarDaysElement.innerHTML = "";
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const mondayOffset = (firstDay.getDay() + 6) % 7;
    const gridStart = new Date(year, month, 1 - mondayOffset);
    const todayKey = getDateKey(new Date());
    const selectedKey = getDateKey(selectedDate);

    for (let i = 0; i < 42; i++) {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + i);
        const dateKey = getDateKey(date);
        const dayLessons = lessons.filter(lesson => lesson.date === dateKey);
        const dayButton = document.createElement("button");
        dayButton.type = "button";
        dayButton.className = "calendar-day";
        dayButton.textContent = date.getDate();

        if (date.getMonth() !== month) dayButton.classList.add("outside-month");
        if (dateKey === todayKey) dayButton.classList.add("today");
        if (dateKey === selectedKey) dayButton.classList.add("selected");
        if (dayLessons.length > 0) {
            dayButton.classList.add("has-lessons");
            dayButton.title = `${dayLessons.length} занятий`;
        }

        dayButton.addEventListener("click", () => {
            selectedDate = new Date(date);
            renderCalendar();
        });
        calendarDaysElement.appendChild(dayButton);
    }
    renderCalendarAgenda();
}

function renderCalendarAgenda() {
    const key = getDateKey(selectedDate);
    const dayLessons = lessons.filter(lesson => lesson.date === key)
        .sort((a, b) => a.time.localeCompare(b.time));
    calendarSelectedDate.textContent = selectedDate.toLocaleDateString("ru-RU", {
        day: "numeric", month: "long", weekday: "long"
    });
    calendarAgenda.innerHTML = "";

    if (dayLessons.length === 0) {
        const empty = document.createElement("p");
        empty.className = "agenda-empty";
        empty.textContent = "На этот день занятий нет.";
        calendarAgenda.appendChild(empty);
        return;
    }

    dayLessons.forEach(lesson => {
        const item = document.createElement("article");
        item.className = "agenda-item";
        const dot = document.createElement("span");
        dot.className = "agenda-dot";
        dot.style.background = lesson.color || "#2563eb";
        const title = document.createElement("div");
        title.className = "agenda-title";
        const name = document.createElement("strong");
        name.textContent = lesson.title;
        const detail = document.createElement("small");
        detail.textContent = `${lesson.room || "Аудитория не указана"}${lesson.completed ? " · Выполнено" : ""}`;
        title.append(name, detail);
        const time = document.createElement("time");
        time.textContent = lesson.time;
        item.append(dot, title, time);
        calendarAgenda.appendChild(item);
    });
}

document.getElementById("prevMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

// =====================================
// Статистика
// =====================================

function getStatsLessons() {
    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (statsRange === "all") return lessons;
    let startDate;
    let endDate;

    if (statsRange === "week") {
        startDate = getMonday(startOfToday);
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7);
    } else if (statsRange === "month") {
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        endDate = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    } else {
        startDate = new Date(today.getFullYear(), 0, 1);
        endDate = new Date(today.getFullYear() + 1, 0, 1);
    }

    return lessons.filter(lesson => {
        const date = new Date(`${lesson.date}T12:00:00`);
        return date >= startDate && date < endDate;
    });
}

function renderStats() {
    const filtered = getStatsLessons();
    const total = filtered.length;
    const completed = filtered.filter(lesson => lesson.completed).length;
    const remaining = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    statTotal.textContent = total;
    statCompleted.textContent = completed;
    statRemaining.textContent = remaining;
    statPercent.textContent = `${percent}%`;
    if (progressFill) progressFill.style.width = `${percent}%`;
    if (progressRing) progressRing.style.background =
        `conic-gradient(#16b981 ${percent * 3.6}deg, #e8edf3 0deg)`;

    const rangeNames = { week: "За неделю", month: "За месяц", year: "За год", all: "За всё время" };
    statsPeriod.textContent = rangeNames[statsRange];

    const categories = [
        { name: "Учёба", color: "#2563eb", match: l => (l.category || "Учёба") === "Учёба" },
        { name: "Работа", color: "#16a36a", match: l => l.category === "Работа" },
        { name: "Личное", color: "#9333ea", match: l => l.category === "Личное" },
        { name: "Другое", color: "#f59e0b", match: l => l.category === "Другое" }
    ];
    const categoryList = document.getElementById("categoryStats");
    categoryList.innerHTML = "";
    categories.forEach(category => {
        const count = filtered.filter(category.match).length;
        if (!count) return;
        const row = document.createElement("div");
        row.className = "category-row";
        const left = document.createElement("span");
        left.className = "category-name";
        const dot = document.createElement("i");
        dot.style.background = category.color;
        const label = document.createElement("span");
        label.textContent = category.name;
        left.append(dot, label);
        const value = document.createElement("strong");
        value.textContent = count;
        row.append(left, value);
        categoryList.appendChild(row);
    });

    const priorities = [
        { name: "Высокий", color: "#ef4444" },
        { name: "Средний", color: "#2563eb" },
        { name: "Низкий", color: "#16a36a" }
    ];
    const priorityList = document.getElementById("priorityStats");
    priorityList.innerHTML = "";
    priorities.forEach(priority => {
        const count = filtered.filter(l => (l.priority || "Средний") === priority.name).length;
        if (!count) return;
        const row = document.createElement("div");
        row.className = "category-row";
        const left = document.createElement("span");
        left.className = "category-name";
        const dot = document.createElement("i");
        dot.style.background = priority.color;
        const label = document.createElement("span");
        label.textContent = priority.name;
        left.append(dot, label);
        const value = document.createElement("strong");
        value.textContent = count;
        row.append(left, value);
        priorityList.appendChild(row);
    });

    if (total === 0) progressMessage.textContent = "За выбранный период занятий пока нет.";
    else if (percent === 100) progressMessage.textContent = "Отлично! Все занятия за выбранный период выполнены.";
    else progressMessage.textContent = `Выполнено ${completed} из ${total} занятий за выбранный период.`;
}

document.querySelectorAll(".stats-range-button").forEach(button => {
    button.addEventListener("click", () => {
        statsRange = button.dataset.range;
        document.querySelectorAll(".stats-range-button").forEach(item => {
            item.classList.toggle("active", item === button);
        });
        renderStats();
    });
});

// =====================================
// Открытие и закрытие формы
// =====================================

function openModal() {
    editingLessonId = null;
    lessonForm.reset();
    modalTitle.textContent = "Новое занятие";
    dateInput.value = getDateKey(selectedDate);
    modal.classList.add("show");
}

function closeModal() {
    modal.classList.remove("show");
    lessonForm.reset();
    editingLessonId = null;
}

addLessonBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelModalBtn.addEventListener("click", closeModal);

modal.addEventListener("click", event => {
    if (event.target === modal) closeModal();
});

// =====================================
// Добавление и редактирование
// =====================================

lessonForm.addEventListener("submit", async event => {
    event.preventDefault();

    const lessonData = {
        title: titleInput.value.trim(),
        date: dateInput.value,
        time: timeInput.value,
        room: roomInput.value.trim(),
        color: colorInput.value,
        category: categoryInput.value,
        priority: priorityInput.value
    };

    if (!lessonData.title || !lessonData.date || !lessonData.time || !lessonData.room) return;

    try {
        if (editingLessonId !== null) {
            const lesson = lessons.find(item => item.id === editingLessonId);
            if (lesson) {
                Object.assign(lesson, lessonData);
                await saveLessonToDB(lesson);
            }
        } else {
            const newLesson = {
                id: Date.now(),
                ...lessonData,
                completed: false
            };
            await saveLessonToDB(newLesson);
            lessons.push(newLesson);
        }

        selectedDate = new Date(`${lessonData.date}T12:00:00`);
        calendarDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        closeModal();
        renderWeek();
        renderLessons();
        if (currentView === "calendar") renderCalendar();
        if (currentView === "stats") renderStats();
    } catch (error) {
        console.error("Ошибка сохранения:", error);
        alert("Не удалось сохранить занятие.");
    }
});

// =====================================
// Редактирование занятия
// =====================================

function editLesson(id) {
    const lesson = lessons.find(item => item.id === id);
    if (!lesson) return;

    editingLessonId = id;
    modalTitle.textContent = "Редактирование занятия";
    titleInput.value = lesson.title;
    dateInput.value = lesson.date;
    timeInput.value = lesson.time;
    roomInput.value = lesson.room;
    colorInput.value = lesson.color;
    categoryInput.value = lesson.category || "Учёба";
    priorityInput.value = lesson.priority || "Средний";
    modal.classList.add("show");
}

// =====================================
// Удаление занятия
// =====================================

async function deleteLesson(id) {
    if (!confirm("Вы действительно хотите удалить это занятие?")) return;

    try {
        await deleteLessonFromDB(id);
        lessons = lessons.filter(lesson => lesson.id !== id);
        renderLessons();
        if (currentView === "calendar") renderCalendar();
        if (currentView === "stats") renderStats();
    } catch (error) {
        console.error("Ошибка удаления:", error);
        alert("Не удалось удалить занятие.");
    }
}

// =====================================
// Отметка выполненного занятия
// =====================================

async function toggleCompleted(id) {
    const lesson = lessons.find(item => item.id === id);
    if (!lesson) return;

    const previousStatus = lesson.completed;
    lesson.completed = !lesson.completed;

    try {
        await saveLessonToDB(lesson);
        renderLessons();
        if (currentView === "stats") renderStats();
    } catch (error) {
        lesson.completed = previousStatus;
        console.error("Ошибка сохранения статуса:", error);
        alert("Не удалось сохранить статус занятия.");
    }
}

// =====================================
// Инициализация
// =====================================

async function initApp() {
    try {
        currentDateElement.textContent = formatDate(new Date());

        const initialized = await getSettingFromDB("initialized");

        if (!initialized) {
            for (const lesson of lessons) {
                await saveLessonToDB(lesson);
            }
            await saveSettingToDB("initialized", true);
        } else {
            lessons = await getAllLessonsFromDB();
        }

        calendarDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
        renderWeek();
        renderLessons();
        renderCalendar();
        renderStats();
        switchView("schedule");
    } catch (error) {
        console.error("Ошибка запуска приложения:", error);
        alert("Не удалось загрузить данные. Проверь подключение IndexedDB.");
    }
}

initApp();
