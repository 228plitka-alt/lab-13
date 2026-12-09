
// =====================================
// StudyDay — IndexedDB
// =====================================

const DB_NAME = "StudyDayDB";
const DB_VERSION = 1;

let dbInstance = null;

// Открытие базы данных
function openDatabase() {
    if (dbInstance) {
        return Promise.resolve(dbInstance);
    }

    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = event.target.result;

            if (!db.objectStoreNames.contains("lessons")) {
                db.createObjectStore("lessons", {
                    keyPath: "id"
                });
            }

            if (!db.objectStoreNames.contains("settings")) {
                db.createObjectStore("settings", {
                    keyPath: "id"
                });
            }
        };

        request.onsuccess = () => {
            dbInstance = request.result;
            resolve(dbInstance);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

// Получение всех занятий
async function getAllLessonsFromDB() {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("lessons", "readonly");
        const store = transaction.objectStore("lessons");
        const request = store.getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

// Сохранение или обновление занятия
async function saveLessonToDB(lesson) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("lessons", "readwrite");
        const store = transaction.objectStore("lessons");

        store.put(lesson);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

// Удаление занятия
async function deleteLessonFromDB(id) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("lessons", "readwrite");
        const store = transaction.objectStore("lessons");

        store.delete(id);

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}

// Получение настройки
async function getSettingFromDB(id) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("settings", "readonly");
        const store = transaction.objectStore("settings");
        const request = store.get(id);

        request.onsuccess = () => {
            resolve(request.result ? request.result.value : null);
        };

        request.onerror = () => reject(request.error);
    });
}

// Сохранение настройки
async function saveSettingToDB(id, value) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction("settings", "readwrite");
        const store = transaction.objectStore("settings");

        store.put({ id, value });

        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
    });
}
