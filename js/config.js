/**
 * Конфигурация приложения
 */
const CONFIG = {
    // Ключи для localStorage
    STORAGE_KEYS: {
        USERS: 'attendance_users',
        CURRENT_USER: 'attendance_current_user',
        GROUPS: 'attendance_groups',
        STUDENTS: 'attendance_students',
        ATTENDANCE: 'attendance_records',
        SUBJECTS: 'attendance_subjects',
        SETTINGS: 'attendance_settings'
    },
    
    // Статусы посещаемости
    ATTENDANCE_STATUSES: {
        PRESENT: { id: 'present', label: 'Присутствует', color: 'success' },
        ABSENT: { id: 'absent', label: 'Отсутствует', color: 'danger' },
        LATE: { id: 'late', label: 'Опоздал', color: 'warning' },
        EXCUSED: { id: 'excused', label: 'Уважительная', color: 'info' }
    },
    
    // Настройки по умолчанию
    DEFAULT_SETTINGS: {
        theme: 'light',
        language: 'ru',
        lessonsPerDay: 6,
        autoSave: true
    },
    
    // Время показа уведомлений (мс)
    TOAST_DURATION: 3000,
    
    // Демо данные
    DEMO_USER: {
        id: '1',
        username: 'admin',
        password: 'admin',
        name: 'Администратор',
        role: 'admin'
    }
};

// Заморозка объекта для предотвращения изменений
Object.freeze(CONFIG);
Object.freeze(CONFIG.STORAGE_KEYS);
Object.freeze(CONFIG.ATTENDANCE_STATUSES);
Object.freeze(CONFIG.DEFAULT_SETTINGS);
Object.freeze(CONFIG.DEMO_USER);