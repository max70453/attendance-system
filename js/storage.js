/**
 * Модуль для работы с localStorage
 */
const Storage = {
    /**
     * Получить данные из хранилища
     */
    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error(`Error getting data for key "${key}":`, error);
            return null;
        }
    },
    
    /**
     * Сохранить данные в хранилище
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error(`Error setting data for key "${key}":`, error);
            return false;
        }
    },
    
    /**
     * Удалить данные из хранилища
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error(`Error removing data for key "${key}":`, error);
            return false;
        }
    },
    
    /**
     * Очистить всё хранилище
     */
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    },
    
    /**
     * Инициализация начальных данных
     */
    init() {
        // Инициализация пользователей
        if (!this.get(CONFIG.STORAGE_KEYS.USERS)) {
            this.set(CONFIG.STORAGE_KEYS.USERS, [CONFIG.DEMO_USER]);
        }
        
        // Инициализация групп
        if (!this.get(CONFIG.STORAGE_KEYS.GROUPS)) {
            this.set(CONFIG.STORAGE_KEYS.GROUPS, []);
        }
        
        // Инициализация студентов
        if (!this.get(CONFIG.STORAGE_KEYS.STUDENTS)) {
            this.set(CONFIG.STORAGE_KEYS.STUDENTS, []);
        }
        
        // Инициализация записей посещаемости
        if (!this.get(CONFIG.STORAGE_KEYS.ATTENDANCE)) {
            this.set(CONFIG.STORAGE_KEYS.ATTENDANCE, []);
        }
        
        // Инициализация настроек
        if (!this.get(CONFIG.STORAGE_KEYS.SETTINGS)) {
            this.set(CONFIG.STORAGE_KEYS.SETTINGS, CONFIG.DEFAULT_SETTINGS);
        }
    }
};

// === CRUD операции для групп ===
const GroupsDB = {
    getAll() {
        return Storage.get(CONFIG.STORAGE_KEYS.GROUPS) || [];
    },
    
    getById(id) {
        const groups = this.getAll();
        return groups.find(g => g.id === id) || null;
    },
    
    create(groupData) {
        const groups = this.getAll();
        const newGroup = {
            id: Utils.generateId(),
            ...groupData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        groups.push(newGroup);
        Storage.set(CONFIG.STORAGE_KEYS.GROUPS, groups);
        return newGroup;
    },
    
    update(id, groupData) {
        const groups = this.getAll();
        const index = groups.findIndex(g => g.id === id);
        if (index === -1) return null;
        
        groups[index] = {
            ...groups[index],
            ...groupData,
            updatedAt: new Date().toISOString()
        };
        Storage.set(CONFIG.STORAGE_KEYS.GROUPS, groups);
        return groups[index];
    },
    
    delete(id) {
        let groups = this.getAll();
        const initialLength = groups.length;
        groups = groups.filter(g => g.id !== id);
        
        if (groups.length < initialLength) {
            Storage.set(CONFIG.STORAGE_KEYS.GROUPS, groups);
            // Удаляем также студентов этой группы
            StudentsDB.deleteByGroupId(id);
            // Удаляем записи посещаемости
            AttendanceDB.deleteByGroupId(id);
            return true;
        }
        return false;
    },
    
    search(query) {
        const groups = this.getAll();
        const lowerQuery = query.toLowerCase();
        return groups.filter(g => 
            g.name.toLowerCase().includes(lowerQuery) ||
            (g.specialty && g.specialty.toLowerCase().includes(lowerQuery))
        );
    },
    
    filterByCourse(course) {
        const groups = this.getAll();
        return groups.filter(g => g.course === course);
    }
};

// === CRUD операции для студентов ===
const StudentsDB = {
    getAll() {
        return Storage.get(CONFIG.STORAGE_KEYS.STUDENTS) || [];
    },
    
    getById(id) {
        const students = this.getAll();
        return students.find(s => s.id === id) || null;
    },
    
    getByGroupId(groupId) {
        const students = this.getAll();
        return students.filter(s => s.groupId === groupId);
    },
    
    create(studentData) {
        const students = this.getAll();
        const newStudent = {
            id: Utils.generateId(),
            ...studentData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        students.push(newStudent);
        Storage.set(CONFIG.STORAGE_KEYS.STUDENTS, students);
        return newStudent;
    },
    
    update(id, studentData) {
        const students = this.getAll();
        const index = students.findIndex(s => s.id === id);
        if (index === -1) return null;
        
        students[index] = {
            ...students[index],
            ...studentData,
            updatedAt: new Date().toISOString()
        };
        Storage.set(CONFIG.STORAGE_KEYS.STUDENTS, students);
        return students[index];
    },
    
    delete(id) {
        let students = this.getAll();
        const initialLength = students.length;
        students = students.filter(s => s.id !== id);
        
        if (students.length < initialLength) {
            Storage.set(CONFIG.STORAGE_KEYS.STUDENTS, students);
            return true;
        }
        return false;
    },
    
    deleteByGroupId(groupId) {
        let students = this.getAll();
        students = students.filter(s => s.groupId !== groupId);
        Storage.set(CONFIG.STORAGE_KEYS.STUDENTS, students);
    },
    
    count() {
        return this.getAll().length;
    },
    
    countByGroupId(groupId) {
        return this.getByGroupId(groupId).length;
    }
};

// === CRUD операции для посещаемости ===
const AttendanceDB = {
    getAll() {
        return Storage.get(CONFIG.STORAGE_KEYS.ATTENDANCE) || [];
    },
    
    getByDate(date) {
        const records = this.getAll();
        return records.filter(r => r.date === date);
    },
    
    getByGroupAndDate(groupId, date) {
        const records = this.getAll();
        return records.filter(r => r.groupId === groupId && r.date === date);
    },
    
    getByStudentId(studentId) {
        const records = this.getAll();
        return records.filter(r => r.studentId === studentId);
    },
    
    save(recordsArray) {
        let allRecords = this.getAll();
        
        recordsArray.forEach(record => {
            // Проверяем, существует ли уже запись
            const existingIndex = allRecords.findIndex(r => 
                r.studentId === record.studentId && 
                r.date === record.date && 
                r.lessonNumber === record.lessonNumber
            );
            
            if (existingIndex !== -1) {
                // Обновляем существующую запись
                allRecords[existingIndex] = {
                    ...allRecords[existingIndex],
                    ...record,
                    updatedAt: new Date().toISOString()
                };
            } else {
                // Создаём новую запись
                allRecords.push({
                    id: Utils.generateId(),
                    ...record,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                });
            }
        });
        
        Storage.set(CONFIG.STORAGE_KEYS.ATTENDANCE, allRecords);
        return true;
    },
    
    deleteByGroupId(groupId) {
        let records = this.getAll();
        records = records.filter(r => r.groupId !== groupId);
        Storage.set(CONFIG.STORAGE_KEYS.ATTENDANCE, records);
    },
    
    getStatistics(groupId, startDate, endDate) {
        const records = this.getAll().filter(r => {
            const matchGroup = !groupId || r.groupId === groupId;
            const matchStart = !startDate || r.date >= startDate;
            const matchEnd = !endDate || r.date <= endDate;
            return matchGroup && matchStart && matchEnd;
        });
        
        const total = records.length;
        const present = records.filter(r => r.status === 'present').length;
        const absent = records.filter(r => r.status === 'absent').length;
        const late = records.filter(r => r.status === 'late').length;
        const excused = records.filter(r => r.status === 'excused').length;
        
        return {
            total,
            present,
            absent,
            late,
            excused,
            presentPercent: total > 0 ? Math.round((present / total) * 100) : 0,
            absentPercent: total > 0 ? Math.round((absent / total) * 100) : 0
        };
    },
    
    getRecentRecords(limit = 10) {
        const records = this.getAll();
        return records
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, limit);
    },
    
    getWeeklyStats() {
        const records = this.getAll();
        const today = new Date();
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000);
            const dateStr = Utils.formatDate(date);
            const dayRecords = records.filter(r => r.date === dateStr);
            const presentCount = dayRecords.filter(r => r.status === 'present' || r.status === 'late').length;
            const totalCount = dayRecords.length;
            
            days.push({
                date: dateStr,
                dayName: Utils.getDayName(date),
                present: presentCount,
                total: totalCount,
                percent: totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0
            });
        }
        
        return days;
    }
};

// Инициализация хранилища при загрузке
Storage.init();