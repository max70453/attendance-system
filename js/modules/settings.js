/**
 * Модуль настроек
 */
const SettingsModule = {
    /**
     * Инициализация модуля
     */
    init() {
        this.loadSettings();
        this.initEventListeners();
    },
    
    /**
     * Загрузка настроек
     */
    loadSettings() {
        const settings = Storage.get(CONFIG.STORAGE_KEYS.SETTINGS) || CONFIG.DEFAULT_SETTINGS;
        
        // Тема
        const themeSelect = document.getElementById('settingTheme');
        if (themeSelect) {
            themeSelect.value = settings.theme;
        }
        
        // Количество пар
        const lessonsInput = document.getElementById('settingLessons');
        if (lessonsInput) {
            lessonsInput.value = settings.lessonsPerDay;
        }
        
        // Автосохранение
        const autoSaveCheck = document.getElementById('settingAutoSave');
        if (autoSaveCheck) {
            autoSaveCheck.checked = settings.autoSave;
        }
        
        // Применяем тему
        this.applyTheme(settings.theme);
    },
    
    /**
     * Инициализация обработчиков событий
     */
    initEventListeners() {
        // Форма настроек
        const form = document.getElementById('settingsForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }
        
        // Смена темы в реальном времени
        const themeSelect = document.getElementById('settingTheme');
        if (themeSelect) {
            themeSelect.addEventListener('change', (e) => {
                this.applyTheme(e.target.value);
            });
        }
        
        // Экспорт данных
        const exportBtn = document.getElementById('exportDataBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportAllData());
        }
        
        // Импорт данных
        const importInput = document.getElementById('importDataInput');
        if (importInput) {
            importInput.addEventListener('change', (e) => this.importData(e.target.files[0]));
        }
        
        // Очистка данных
        const clearBtn = document.getElementById('clearDataBtn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearAllData());
        }
        
        // Генерация демо-данных
        const demoBtn = document.getElementById('generateDemoBtn');
        if (demoBtn) {
            demoBtn.addEventListener('click', () => this.generateDemoData());
        }
    },
    
    /**
     * Сохранение настроек
     */
    saveSettings() {
        const settings = {
            theme: document.getElementById('settingTheme').value,
            lessonsPerDay: parseInt(document.getElementById('settingLessons').value) || 6,
            autoSave: document.getElementById('settingAutoSave').checked
        };
        
        Storage.set(CONFIG.STORAGE_KEYS.SETTINGS, settings);
        Toast.success('Настройки сохранены');
    },
    
    /**
     * Применение темы
     */
    applyTheme(theme) {
        if (theme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
        } else if (theme === 'light') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            // Авто - по системным настройкам
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                document.documentElement.setAttribute('data-theme', 'dark');
            } else {
                document.documentElement.removeAttribute('data-theme');
            }
        }
    },
    
    /**
     * Экспорт всех данных
     */
    exportAllData() {
        const data = {
            groups: GroupsDB.getAll(),
            students: StudentsDB.getAll(),
            attendance: AttendanceDB.getAll(),
            settings: Storage.get(CONFIG.STORAGE_KEYS.SETTINGS),
            exportedAt: new Date().toISOString(),
            version: '1.0'
        };
        
        Utils.exportToJSON(data, 'attendance_backup');
        Toast.success('Данные экспортированы');
    },
    
    /**
     * Импорт данных
     */
    async importData(file) {
        if (!file) return;
        
        const confirmed = await Modal.confirm({
            title: 'Импорт данных',
            message: 'Текущие данные будут заменены данными из файла. Продолжить?',
            confirmText: 'Импортировать',
            cancelText: 'Отмена',
            danger: true
        });
        
        if (!confirmed) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.groups) {
                    Storage.set(CONFIG.STORAGE_KEYS.GROUPS, data.groups);
                }
                if (data.students) {
                    Storage.set(CONFIG.STORAGE_KEYS.STUDENTS, data.students);
                }
                if (data.attendance) {
                    Storage.set(CONFIG.STORAGE_KEYS.ATTENDANCE, data.attendance);
                }
                if (data.settings) {
                    Storage.set(CONFIG.STORAGE_KEYS.SETTINGS, data.settings);
                }
                
                Toast.success('Данные успешно импортированы');
                setTimeout(() => location.reload(), 1000);
            } catch (error) {
                Toast.error('Ошибка при импорте данных');
                console.error(error);
            }
        };
        reader.readAsText(file);
    },
    
    /**
     * Очистка всех данных
     */
    async clearAllData() {
        const confirmed = await Modal.confirm({
            title: 'Очистка данных',
            message: 'Все данные (группы, студенты, посещаемость) будут удалены. Это действие необратимо!',
            confirmText: 'Удалить всё',
            cancelText: 'Отмена',
            danger: true
        });
        
        if (confirmed) {
            Storage.set(CONFIG.STORAGE_KEYS.GROUPS, []);
            Storage.set(CONFIG.STORAGE_KEYS.STUDENTS, []);
            Storage.set(CONFIG.STORAGE_KEYS.ATTENDANCE, []);
            
            Toast.success('Все данные удалены');
            setTimeout(() => location.reload(), 1000);
        }
    },
    
    /**
     * Генерация демо-данных
     */
    async generateDemoData() {
        const confirmed = await Modal.confirm({
            title: 'Демо-данные',
            message: 'Будут созданы тестовые группы, студенты и записи о посещаемости. Продолжить?',
            confirmText: 'Создать',
            cancelText: 'Отмена'
        });
        
        if (!confirmed) return;
        
        // Создаём группы
        const groups = [
            { name: 'ИТ-11', course: '1', specialty: 'Информационные технологии', curator: 'Иванов И.И.' },
            { name: 'ИТ-21', course: '2', specialty: 'Информационные технологии', curator: 'Петров П.П.' },
            { name: 'ЭК-11', course: '1', specialty: 'Экономика', curator: 'Сидорова А.А.' },
            { name: 'МН-31', course: '3', specialty: 'Менеджмент', curator: 'Козлов К.К.' }
        ];
        
        const createdGroups = groups.map(g => GroupsDB.create(g));
        
        // Имена для студентов
        const firstNames = ['Александр', 'Дмитрий', 'Максим', 'Артём', 'Иван', 'Анна', 'Мария', 'Елена', 'Ольга', 'Наталья'];
        const lastNames = ['Иванов', 'Петров', 'Сидоров', 'Козлов', 'Новиков', 'Морозов', 'Волков', 'Соколов', 'Лебедев', 'Смирнов'];
        const patronymics = ['Александрович', 'Дмитриевич', 'Максимович', 'Артёмович', 'Иванович', 'Александровна', 'Дмитриевна', 'Максимовна', 'Артёмовна', 'Ивановна'];
        
        // Создаём студентов
        createdGroups.forEach(group => {
            const studentsCount = Math.floor(Math.random() * 10) + 15; // 15-25 студентов
            
            for (let i = 0; i < studentsCount; i++) {
                const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
                const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
                const patronymic = patronymics[Math.floor(Math.random() * patronymics.length)];
                
                StudentsDB.create({
                    fullName: `${lastName} ${firstName} ${patronymic}`,
                    groupId: group.id,
                    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`
                });
            }
        });
        
        // Создаём записи посещаемости за последние 30 дней
        const subjects = ['Математика', 'Информатика', 'Физика', 'История', 'Английский язык'];
        const statuses = ['present', 'present', 'present', 'present', 'absent', 'late', 'excused'];
        
        const allStudents = StudentsDB.getAll();
        
        for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
            const date = new Date();
            date.setDate(date.getDate() - dayOffset);
            
            // Пропускаем выходные
            if (date.getDay() === 0 || date.getDay() === 6) continue;
            
            const dateStr = Utils.formatDate(date);
            
            allStudents.forEach(student => {
                // 1-3 пары в день
                const lessonsCount = Math.floor(Math.random() * 3) + 1;
                
                for (let lesson = 1; lesson <= lessonsCount; lesson++) {
                    AttendanceDB.save([{
                        studentId: student.id,
                        groupId: student.groupId,
                        date: dateStr,
                        subject: subjects[Math.floor(Math.random() * subjects.length)],
                        lessonNumber: lesson.toString(),
                        status: statuses[Math.floor(Math.random() * statuses.length)],
                        note: ''
                    }]);
                }
            });
        }
        
        Toast.success('Демо-данные успешно созданы');
        setTimeout(() => location.reload(), 1000);
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('settings.html')) {
        SettingsModule.init();
    }
});