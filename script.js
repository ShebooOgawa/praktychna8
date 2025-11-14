// Чекаємо, поки весь HTML-документ завантажиться
document.addEventListener("DOMContentLoaded", () => {
    
    // Отримуємо елементи, з якими будемо працювати
    const gridContainer = document.querySelector(".stats-grid");
    const navButtons = document.querySelectorAll(".user-card__nav-item");

    // Початковий активний вигляд
    let currentView = "weekly";

    /**
     * Головна функція для завантаження та відображення даних
     * @param {string} view - Поточний вигляд ('daily' або 'weekly')
     */
    const loadData = async (view) => {
        try {
            // 1. Завантажуємо дані з data.json
            const response = await fetch("data.json");
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            const data = await response.json();

            // 2. Очищуємо контейнер перед рендерингом
            gridContainer.innerHTML = "";

            // 3. Створюємо та додаємо картки
            data.forEach(activity => {
                const cardElement = createStatCard(activity, view);
                gridContainer.appendChild(cardElement);
            });

        } catch (error) {
            console.error("Не вдалося завантажити дані:", error);
            gridContainer.innerHTML = "<p>Помилка завантаження даних. Спробуйте оновити сторінку.</p>";
        }
    };

    /**
     * Створює HTML-елемент картки
     * @param {object} activity - Об'єкт активності (Work, Play, ...)
     * @param {string} view - Поточний вигляд ('daily' або 'weekly')
     * @returns {HTMLElement} - Готовий DOM-елемент картки
     */
    const createStatCard = (activity, view) => {
        const title = activity.title;
        // Отримуємо потрібний timeframe ('daily' або 'weekly')
        const timeframe = activity.timeframes[view]; 
        
        // Генеруємо текст для "попереднього" періоду
        let previousText = "";
        const prevHours = timeframe.previous;
        if (view === 'daily') {
            previousText = `Yesterday - ${prevHours}${prevHours === 1 ? 'hr' : 'hrs'}`;
        } else if (view === 'weekly') {
            previousText = `Last Week - ${prevHours}${prevHours === 1 ? 'hr' : 'hrs'}`;
        }

        // Створюємо CSS-клас (напр., "Self Care" -> "self-care")
        const cssClass = title.toLowerCase().replace(/\s/g, '-');
        
        // Створюємо div-елемент картки
        const card = document.createElement("div");
        // Додаємо класи
        card.classList.add("stat-card", `stat-card--${cssClass}`);

        // Формуємо HTML-вміст картки
        card.innerHTML = `
            <div class="stat-card__content">
                <div class="stat-card__header">
                    <h2 class="stat-card__title">${title}</h2>
                    <img src="https://svgshare.com/i/18By.svg" alt="menu" class="stat-card__menu">
                </div>
                <div class="stat-card__body">
                    <p class="stat-card__time">${timeframe.current}${timeframe.current === 1 ? 'hr' : 'hrs'}</p>
                    <p class="stat-card__previous">${previousText}</p>
                </div>
            </div>
        `;
        return card;
    };

    /**
     * Обробник кліків на кнопки навігації
     */
    navButtons.forEach(button => {
        button.addEventListener("click", () => {
            // 1. Отримуємо новий вигляд з data-атрибуту
            const newView = button.dataset.view;
            
            // Якщо клікнули на вже активну - нічого не робимо
            if (newView === currentView) {
                return;
            }

            // 2. Оновлюємо стан
            currentView = newView;

            // 3. Знімаємо .active з усіх кнопок
            navButtons.forEach(btn => btn.classList.remove("active"));
            
            // 4. Додаємо .active тій, що натиснули
            button.classList.add("active");

            // 5. Перезавантажуємо дані з новим виглядом
            loadData(currentView);
        });
    });

    // --- Перший запуск ---
    // Завантажуємо дані для початкового (weekly) вигляду
    loadData(currentView);
});