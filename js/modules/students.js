/**
 * Модуль управления студентами
 */
const StudentsModule = {
    currentGroupId: null,
    
    /**
     * Инициализация модуля
     */
    init() {
        this.loadGroups();
        this.initEventListeners();
        this.checkUrlParams();
    },
    
    /**
     * Загрузка списка групп для фильтра
     */
    loadGroups() {
        const select = document.getElementById('filterGroup');
        if (!select) return;
        
        const groups = GroupsDB.getAll();
        select.innerHTML = '<option value="">Все группы</option>' +
            groups.map(g => `<option value="${g.id}">${Utils.escapeHtml(g.name)}</option>`).join('');
    },
    
    /**
     * Загрузка списка студентов
     */
    loadStudents(filter = {}) {
        let students = StudentsDB.getAll();
        
        // Фильтр по группе
        if (filter.groupId) {
            students = students.filter(s => s.groupId === filter.groupId);
        }
        
        // Поиск
        if (filter.search) {
            const query = filter.search.toLowerCase();
            students = students.filter(s => 
                s.fullName.toLowerCase().includes(query) ||
                (s.email && s.email.toLowerCase().includes(query))
            );
        }
        
        // Сортировка по ФИО
        students.sort((a, b) => a.fullName.localeCompare(b.fullName));
        
        this.renderStudents(students);
    },
    
    /**
     * Рендер списка студентов
     */
    renderStudents(students) {
        const container = document.getElementById('studentsTableBody');
        const emptyState = document.getElementById('emptyState');
        const tableWrapper = document.querySelector('.table-wrapper');
        
        if (!container) return;
        
        if (students.length === 0) {
            container.innerHTML = '';
            if (tableWrapper) tableWrapper.style.display = 'none';
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }
        
        if (tableWrapper) tableWrapper.style.display = 'block';
        if (emptyState) emptyState.style.display = 'none';
        
        container.innerHTML = students.map((student, index) => {
            const group = GroupsDB.getById(student.groupId);
            const stats = this.getStudentStats(student.id);
            
            return `
                <tr data-id="${student.id}">
                    <td>${index + 1}</td>
                    <td>
                        <div class="student-info">
                            <div class="student-avatar">${student.fullName.charAt(0)}</div>
                            <div class="student-details">
                                <span class="student-name">${Utils.escapeHtml(student.fullName)}</span>
                                ${student.email ? `<span class="student-email">${Utils.escapeHtml(student.email)}</span>` : ''}
                            </div>
                        </div>
                    </td>
                    <td>${group ? Utils.escapeHtml(group.name) : '-'}</td>
                    <td>
                        <div class="attendance-stats">
                            <span class="badge badge-success">${stats.present}</span>
                            <span class="badge badge-danger">${stats.absent}</span>
                            <span class="stat-percent">${stats.percent}%</span>
                        </div>
                    </td>
                    <td>
                        <div class="table-actions">
                            <button class="btn btn-sm btn-outline" onclick="StudentsModule.editStudent('${student.id}')" title="Редактировать">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                </svg>
                            </button>
                            <button class="btn btn-sm btn-outline" onclick="StudentsModule.viewStudentStats('${student.id}')" title="Статистика">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="18" y1="20" x2="18" y2="10"/>
                                    <line x1="12" y1="20" x2="12" y2="4"/>
                                    <line x1="6" y1="20" x2="6" y2="14"/>
                                </svg>
                            </button>
                            <button class="btn btn-sm btn-outline text-danger" onclick="StudentsModule.deleteStudent('${student.id}')" title="Удалить">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"/>
                                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                                </svg>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    /**
     * Получить статистику студента
     */
    getStudentStats(studentId) {
        const records = AttendanceDB.getByStudentId(studentId);
        const total = records.length;
        const present = records.filter(r => r.status === 'present' || r.status === 'late').length;
        const absent = records.filter(r => r.status === 'absent').length;
        
        return {
            total,
            present,
            absent,
            percent: total > 0 ? Math.round((present / total) * 100) : 0
        };
    },
    
    /**
     * Инициализация обработчиков событий
     */
    initEventListeners() {
        // Кнопка добавления студента
        const addBtn = document.getElementById('addStudentBtn');
        const emptyAddBtn = document.getElementById('emptyAddBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => this.openModal());
        }
        if (emptyAddBtn) {
            emptyAddBtn.addEventListener('click', () => this.openModal());
        }
        
        // Форма
        const form = document.getElementById('studentForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveStudent();
            });
        }
        
        // Закрытие модального окна
        const modalClose = document.getElementById('modalClose');
        const modalCancel = document.getElementById('modalCancel');
        
        if (modalClose) {
            modalClose.addEventListener('click', () => Modal.close('studentModal'));
        }
        if (modalCancel) {
            modalCancel.addEventListener('click', () => Modal.close('studentModal'));
        }
        
        // Поиск
        const searchInput = document.getElementById('searchStudents');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.loadStudents({ 
                    search: e.target.value,
                    groupId: this.currentGroupId
                });
            }, 300));
        }
        
        // Фильтр по группе
        const filterGroup = document.getElementById('filterGroup');
        if (filterGroup) {
            filterGroup.addEventListener('change', (e) => {
                this.currentGroupId = e.target.value;
                this.loadStudents({ groupId: e.target.value });
            });
        }
    },
    
    /**
     * Проверка параметров URL
     */
    checkUrlParams() {
        const params = Utils.getUrlParams();
        
        if (params.group) {
            this.currentGroupId = params.group;
            const filterGroup = document.getElementById('filterGroup');
            if (filterGroup) {
                filterGroup.value = params.group;
            }
            this.loadStudents({ groupId: params.group });
        } else {
            this.loadStudents();
        }
        
        if (params.action === 'add') {
            this.openModal();
        }
    },
    
    /**
     * Открытие модального окна
     */
    openModal(studentId = null) {
        const modal = document.getElementById('studentModal');
        const form = document.getElementById('studentForm');
        const title = document.getElementById('modalTitle');
        const groupSelect = document.getElementById('studentGroup');
        
        if (!modal || !form) return;
        
        // Заполняем список групп
        const groups = GroupsDB.getAll();
        groupSelect.innerHTML = '<option value="">Выберите группу</option>' +
            groups.map(g => `<option value="${g.id}">${Utils.escapeHtml(g.name)}</option>`).join('');
        
        // Сброс формы
        form.reset();
        document.getElementById('studentId').value = '';
        
        if (studentId) {
            // Режим редактирования
            const student = StudentsDB.getById(studentId);
            if (student) {
                title.textContent = 'Редактировать студента';
                document.getElementById('studentId').value = student.id;
                document.getElementById('studentFullName').value = student.fullName;
                document.getElementById('studentGroup').value = student.groupId;
                document.getElementById('studentEmail').value = student.email || '';
                document.getElementById('studentPhone').value = student.phone || '';
                document.getElementById('studentBirthDate').value = student.birthDate || '';
                document.getElementById('studentNotes').value = student.notes || '';
            }
        } else {
            title.textContent = 'Новый студент';
            // Предустановка группы если есть текущая
            if (this.currentGroupId) {
                groupSelect.value = this.currentGroupId;
            }
        }
        
        Modal.open('studentModal');
    },
    
    /**
     * Сохранение студента
     */
    saveStudent() {
        const id = document.getElementById('studentId').value;
        const data = {
            fullName: document.getElementById('studentFullName').value.trim(),
            groupId: document.getElementById('studentGroup').value,
            email: document.getElementById('studentEmail').value.trim(),
            phone: document.getElementById('studentPhone').value.trim(),
            birthDate: document.getElementById('studentBirthDate').value,
            notes: document.getElementById('studentNotes').value.trim()
        };
        
        // Валидация
        if (!data.fullName) {
            Toast.error('Введите ФИО студента');
            return;
        }
        if (!data.groupId) {
            Toast.error('Выберите группу');
            return;
        }
        
        try {
            if (id) {
                StudentsDB.update(id, data);
                Toast.success('Студент успешно обновлён');
            } else {
                StudentsDB.create(data);
                Toast.success('Студент успешно добавлен');
            }
            
            Modal.close('studentModal');
            this.loadStudents({ groupId: this.currentGroupId });
        } catch (error) {
            Toast.error('Произошла ошибка при сохранении');
            console.error(error);
        }
    },
    
    /**
     * Редактирование студента
     */
    editStudent(id) {
        this.openModal(id);
    },
    
    /**
     * Просмотр статистики студента
     */
    viewStudentStats(id) {
        Router.navigate('reports.html', { student: id });
    },
    
    /**
     * Удаление студента
     */
    async deleteStudent(id) {
        const student = StudentsDB.getById(id);
        if (!student) return;
        
        const confirmed = await Modal.confirm({
            title: 'Удаление студента',
            message: `Вы уверены, что хотите удалить студента "${student.fullName}"?`,
            confirmText: 'Удалить',
            cancelText: 'Отмена',
            danger: true
        });
        
        if (confirmed) {
            try {
                StudentsDB.delete(id);
                Toast.success('Студент успешно удалён');
                this.loadStudents({ groupId: this.currentGroupId });
            } catch (error) {
                Toast.error('Ошибка при удалении студента');
                console.error(error);
            }
        }
    },
    
    /**
     * Импорт студентов из CSV
     */
    importFromCSV(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target.result;
                const lines = text.split('\n').filter(line => line.trim());
                const headers = lines[0].split(';').map(h => h.trim().replace(/"/g, ''));
                
                let imported = 0;
                for (let i = 1; i < lines.length; i++) {
                    const values = lines[i].split(';').map(v => v.trim().replace(/"/g, ''));
                    const student = {};
                    
                    headers.forEach((header, index) => {
                        student[header] = values[index];
                    });
                    
                    if (student.fullName && student.groupId) {
                        StudentsDB.create(student);
                        imported++;
                    }
                }
                
                Toast.success(`Импортировано ${imported} студентов`);
                this.loadStudents({ groupId: this.currentGroupId });
            } catch (error) {
                Toast.error('Ошибка при импорте файла');
                console.error(error);
            }
        };
        reader.readAsText(file);
    },
    
    /**
     * Экспорт студентов
     */
    exportStudents() {
        let students = StudentsDB.getAll();
        
        if (this.currentGroupId) {
            students = students.filter(s => s.groupId === this.currentGroupId);
        }
        
        const data = students.map(s => {
            const group = GroupsDB.getById(s.groupId);
            return {
                'ФИО': s.fullName,
                'Группа': group ? group.name : '',
                'Email': s.email || '',
                'Телефон': s.phone || '',
                'Дата рождения': s.birthDate || '',
                'Примечания': s.notes || ''
            };
        });
        
        Utils.exportToCSV(data, 'students');
        Toast.success('Файл успешно экспортирован');
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('students.html')) {
        StudentsModule.init();
    }
});