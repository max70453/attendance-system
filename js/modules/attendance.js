/**
 * Модуль отметки посещаемости
 */
const AttendanceModule = {
    currentGroupId: null,
    currentDate: null,
    attendanceData: [],
    
    /**
     * Инициализация модуля
     */
    init() {
        this.currentDate = Utils.getCurrentDate();
        this.loadGroups();
        this.initEventListeners();
        this.setDefaultDate();
    },
    
    /**
     * Загрузка списка групп
     */
    loadGroups() {
        const select = document.getElementById('selectGroup');
        if (!select) return;
        
        const groups = GroupsDB.getAll();
        select.innerHTML = '<option value="">Выберите группу</option>' +
            groups.map(g => `<option value="${g.id}">${Utils.escapeHtml(g.name)}</option>`).join('');
    },
    
    /**
     * Установка текущей даты
     */
    setDefaultDate() {
        const dateInput = document.getElementById('selectDate');
        if (dateInput) {
            dateInput.value = this.currentDate;
        }
    },
    
    /**
     * Инициализация обработчиков событий
     */
    initEventListeners() {
        // Выбор группы
        const groupSelect = document.getElementById('selectGroup');
        if (groupSelect) {
            groupSelect.addEventListener('change', (e) => {
                this.currentGroupId = e.target.value;
                this.loadAttendance();
            });
        }
        
        // Выбор даты
        const dateInput = document.getElementById('selectDate');
        if (dateInput) {
            dateInput.addEventListener('change', (e) => {
                this.currentDate = e.target.value;
                this.loadAttendance();
            });
        }
        
        // Кнопка "Все присутствуют"
        const markAllPresentBtn = document.getElementById('markAllPresent');
        if (markAllPresentBtn) {
            markAllPresentBtn.addEventListener('click', () => this.markAll('present'));
        }
        
        // Кнопка "Все отсутствуют"
        const markAllAbsentBtn = document.getElementById('markAllAbsent');
        if (markAllAbsentBtn) {
            markAllAbsentBtn.addEventListener('click', () => this.markAll('absent'));
        }
        
        // Кнопка сохранения
        const saveBtn = document.getElementById('saveAttendance');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveAttendance());
        }
    },
    
    /**
     * Загрузка данных посещаемости
     */
    loadAttendance() {
        if (!this.currentGroupId) {
            this.showEmptyState();
            return;
        }
        
        const students = StudentsDB.getByGroupId(this.currentGroupId);
        if (students.length === 0) {
            this.showEmptyState('В этой группе нет студентов');
            return;
        }
        
        // Получаем существующие записи
        const existingRecords = AttendanceDB.getByGroupAndDate(this.currentGroupId, this.currentDate);
        
        // Формируем данные
        this.attendanceData = students.map(student => {
            const record = existingRecords.find(r => r.studentId === student.id);
            return {
                studentId: student.id,
                studentName: student.fullName,
                status: record ? record.status : 'present',
                note: record ? record.note : ''
            };
        });
        
        this.renderAttendance();
    },
    
    /**
     * Показать пустое состояние
     */
    showEmptyState(message = 'Выберите группу и дату для отметки посещаемости') {
        const tableWrapper = document.querySelector('.attendance-table-wrapper');
        const emptyState = document.getElementById('attendanceEmpty');
        const actions = document.getElementById('attendanceActions');
        const table = document.getElementById('attendanceTable');
        
        if (table) table.style.display = 'none';
        if (emptyState) {
            emptyState.style.display = 'flex';
            emptyState.querySelector('p').textContent = message;
        }
        if (actions) actions.style.display = 'none';
    },
    
    /**
     * Рендер таблицы посещаемости
     */
    renderAttendance() {
        const tbody = document.getElementById('attendanceBody');
        const emptyState = document.getElementById('attendanceEmpty');
        const actions = document.getElementById('attendanceActions');
        const table = document.getElementById('attendanceTable');
        
        if (!tbody) return;
        
        if (table) table.style.display = 'table';
        if (emptyState) emptyState.style.display = 'none';
        if (actions) actions.style.display = 'flex';
        
        tbody.innerHTML = this.attendanceData.map((item, index) => `
            <tr data-student-id="${item.studentId}">
                <td class="col-number">${index + 1}</td>
                <td class="col-name">${Utils.escapeHtml(item.studentName)}</td>
                <td class="col-status">
                    <select class="status-select ${item.status}" data-student-id="${item.studentId}" onchange="AttendanceModule.updateStatus('${item.studentId}', this.value)">
                        <option value="present" ${item.status === 'present' ? 'selected' : ''}>✓ Присутствует</option>
                        <option value="absent" ${item.status === 'absent' ? 'selected' : ''}>✗ Отсутствует</option>
                        <option value="late" ${item.status === 'late' ? 'selected' : ''}>◐ Опоздал</option>
                        <option value="excused" ${item.status === 'excused' ? 'selected' : ''}>◑ Уважительная</option>
                    </select>
                </td>
                <td class="col-note">
                    <input type="text" class="note-input" placeholder="Примечание..." value="${Utils.escapeHtml(item.note)}" data-student-id="${item.studentId}" onchange="AttendanceModule.updateNote('${item.studentId}', this.value)">
                </td>
            </tr>
        `).join('');
        
        // Обновляем цвета селектов
        this.updateSelectColors();
    },
    
    /**
     * Обновление статуса студента
     */
    updateStatus(studentId, status) {
        const item = this.attendanceData.find(a => a.studentId === studentId);
        if (item) {
            item.status = status;
        }
        
        // Обновляем цвет селекта
        const select = document.querySelector(`select[data-student-id="${studentId}"]`);
        if (select) {
            select.className = `status-select ${status}`;
        }
    },
    
    /**
     * Обновление примечания
     */
    updateNote(studentId, note) {
        const item = this.attendanceData.find(a => a.studentId === studentId);
        if (item) {
            item.note = note;
        }
    },
    
    /**
     * Обновление цветов селектов
     */
    updateSelectColors() {
        document.querySelectorAll('.status-select').forEach(select => {
            select.className = `status-select ${select.value}`;
        });
    },
    
    /**
     * Отметить всех
     */
    markAll(status) {
        this.attendanceData.forEach(item => {
            item.status = status;
        });
        
        document.querySelectorAll('.status-select').forEach(select => {
            select.value = status;
            select.className = `status-select ${status}`;
        });
        
        Toast.info(status === 'present' ? 'Все отмечены как присутствующие' : 'Все отмечены как отсутствующие');
    },
    
    /**
     * Сохранение посещаемости
     */
    saveAttendance() {
        if (!this.currentGroupId || !this.currentDate) {
            Toast.error('Выберите группу и дату');
            return;
        }
        
        const subject = document.getElementById('selectSubject').value.trim();
        const lessonNumber = document.getElementById('selectLessonNum').value;
        
        const records = this.attendanceData.map(item => ({
            studentId: item.studentId,
            groupId: this.currentGroupId,
            date: this.currentDate,
            subject: subject,
            lessonNumber: lessonNumber,
            status: item.status,
            note: item.note
        }));
        
        try {
            AttendanceDB.save(records);
            Toast.success('Посещаемость успешно сохранена');
        } catch (error) {
            Toast.error('Ошибка при сохранении');
            console.error(error);
        }
    },
    
    /**
     * Получить сводку по текущей отметке
     */
    getSummary() {
        const total = this.attendanceData.length;
        const present = this.attendanceData.filter(a => a.status === 'present').length;
        const absent = this.attendanceData.filter(a => a.status === 'absent').length;
        const late = this.attendanceData.filter(a => a.status === 'late').length;
        const excused = this.attendanceData.filter(a => a.status === 'excused').length;
        
        return { total, present, absent, late, excused };
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('attendance.html')) {
        AttendanceModule.init();
    }
});