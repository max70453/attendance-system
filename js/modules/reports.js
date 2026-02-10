/**
 * Модуль отчётов и статистики
 */
const ReportsModule = {
    filters: {
        groupId: null,
        studentId: null,
        startDate: null,
        endDate: null
    },
    
    /**
     * Инициализация модуля
     */
    init() {
        this.loadFilters();
        this.initEventListeners();
        this.setDefaultDates();
        this.checkUrlParams();
    },
    
    /**
     * Загрузка фильтров
     */
    loadFilters() {
        // Загрузка групп
        const groupSelect = document.getElementById('filterGroup');
        if (groupSelect) {
            const groups = GroupsDB.getAll();
            groupSelect.innerHTML = '<option value="">Все группы</option>' +
                groups.map(g => `<option value="${g.id}">${Utils.escapeHtml(g.name)}</option>`).join('');
        }
        
        // Загрузка студентов
        const studentSelect = document.getElementById('filterStudent');
        if (studentSelect) {
            const students = StudentsDB.getAll();
            studentSelect.innerHTML = '<option value="">Все студенты</option>' +
                students.map(s => `<option value="${s.id}">${Utils.escapeHtml(s.fullName)}</option>`).join('');
        }
    },
    
    /**
     * Установка дат по умолчанию (текущий месяц)
     */
    setDefaultDates() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        
        const startDateInput = document.getElementById('filterStartDate');
        const endDateInput = document.getElementById('filterEndDate');
        
        if (startDateInput) {
            startDateInput.value = Utils.formatDate(startOfMonth);
            this.filters.startDate = startDateInput.value;
        }
        if (endDateInput) {
            endDateInput.value = Utils.formatDate(endOfMonth);
            this.filters.endDate = endDateInput.value;
        }
    },
    
    /**
     * Инициализация обработчиков событий
     */
    initEventListeners() {
        // Фильтр по группе
        const groupSelect = document.getElementById('filterGroup');
        if (groupSelect) {
            groupSelect.addEventListener('change', (e) => {
                this.filters.groupId = e.target.value;
                this.updateStudentFilter();
                this.loadReport();
            });
        }
        
        // Фильтр по студенту
        const studentSelect = document.getElementById('filterStudent');
        if (studentSelect) {
            studentSelect.addEventListener('change', (e) => {
                this.filters.studentId = e.target.value;
                this.loadReport();
            });
        }
        
        // Даты
        const startDateInput = document.getElementById('filterStartDate');
        const endDateInput = document.getElementById('filterEndDate');
        
        if (startDateInput) {
            startDateInput.addEventListener('change', (e) => {
                this.filters.startDate = e.target.value;
                this.loadReport();
            });
        }
        if (endDateInput) {
            endDateInput.addEventListener('change', (e) => {
                this.filters.endDate = e.target.value;
                this.loadReport();
            });
        }
        
        // Кнопка применить фильтры
        const applyBtn = document.getElementById('applyFilters');
        if (applyBtn) {
            applyBtn.addEventListener('click', () => this.loadReport());
        }
        
        // Кнопки экспорта
        const exportCsvBtn = document.getElementById('exportCsv');
        const exportJsonBtn = document.getElementById('exportJson');
        const printBtn = document.getElementById('printReport');
        
        if (exportCsvBtn) {
            exportCsvBtn.addEventListener('click', () => this.exportToCSV());
        }
        if (exportJsonBtn) {
            exportJsonBtn.addEventListener('click', () => this.exportToJSON());
        }
        if (printBtn) {
            printBtn.addEventListener('click', () => window.print());
        }
    },
    
    /**
     * Проверка параметров URL
     */
    checkUrlParams() {
        const params = Utils.getUrlParams();
        
        if (params.group) {
            this.filters.groupId = params.group;
            const groupSelect = document.getElementById('filterGroup');
            if (groupSelect) groupSelect.value = params.group;
        }
        
        if (params.student) {
            this.filters.studentId = params.student;
            const studentSelect = document.getElementById('filterStudent');
            if (studentSelect) studentSelect.value = params.student;
        }
        
        this.loadReport();
    },
    
    /**
     * Обновление фильтра студентов при выборе группы
     */
    updateStudentFilter() {
        const studentSelect = document.getElementById('filterStudent');
        if (!studentSelect) return;
        
        let students = StudentsDB.getAll();
        
        if (this.filters.groupId) {
            students = students.filter(s => s.groupId === this.filters.groupId);
        }
        
        studentSelect.innerHTML = '<option value="">Все студенты</option>' +
            students.map(s => `<option value="${s.id}">${Utils.escapeHtml(s.fullName)}</option>`).join('');
        
        this.filters.studentId = null;
    },
    
    /**
     * Загрузка отчёта
     */
    loadReport() {
        const stats = this.calculateStats();
        this.renderSummary(stats);
        this.renderChart(stats);
        this.renderDetailedTable();
    },
    
    /**
     * Расчёт статистики
     */
    calculateStats() {
        let records = AttendanceDB.getAll();
        
        // Применяем фильтры
        if (this.filters.groupId) {
            records = records.filter(r => r.groupId === this.filters.groupId);
        }
        if (this.filters.studentId) {
            records = records.filter(r => r.studentId === this.filters.studentId);
        }
        if (this.filters.startDate) {
            records = records.filter(r => r.date >= this.filters.startDate);
        }
        if (this.filters.endDate) {
            records = records.filter(r => r.date <= this.filters.endDate);
        }
        
        const total = records.length;
        const present = records.filter(r => r.status === 'present').length;
        const absent = records.filter(r => r.status === 'absent').length;
        const late = records.filter(r => r.status === 'late').length;
        const excused = records.filter(r => r.status === 'excused').length;
        
        // Статистика по дням
        const byDate = {};
        records.forEach(r => {
            if (!byDate[r.date]) {
                byDate[r.date] = { total: 0, present: 0, absent: 0 };
            }
            byDate[r.date].total++;
            if (r.status === 'present' || r.status === 'late') {
                byDate[r.date].present++;
            } else {
                byDate[r.date].absent++;
            }
        });
        
        // Статистика по студентам
        const byStudent = {};
        records.forEach(r => {
            if (!byStudent[r.studentId]) {
                const student = StudentsDB.getById(r.studentId);
                byStudent[r.studentId] = {
                    name: student ? student.fullName : 'Неизвестный',
                    total: 0,
                    present: 0,
                    absent: 0
                };
            }
            byStudent[r.studentId].total++;
            if (r.status === 'present' || r.status === 'late') {
                byStudent[r.studentId].present++;
            } else {
                byStudent[r.studentId].absent++;
            }
        });
        
        return {
            total,
            present,
            absent,
            late,
            excused,
            presentPercent: total > 0 ? Math.round((present / total) * 100) : 0,
            absentPercent: total > 0 ? Math.round((absent / total) * 100) : 0,
            byDate,
            byStudent: Object.values(byStudent).sort((a, b) => b.absent - a.absent)
        };
    },
    
    /**
     * Рендер сводки
     */
    renderSummary(stats) {
        document.getElementById('statTotal').textContent = stats.total;
        document.getElementById('statPresent').textContent = stats.present;
        document.getElementById('statAbsent').textContent = stats.absent;
        document.getElementById('statLate').textContent = stats.late;
        document.getElementById('statExcused').textContent = stats.excused;
        document.getElementById('statPercent').textContent = stats.presentPercent + '%';
        
        // Прогресс-бар
        const progressBar = document.getElementById('attendanceProgress');
        if (progressBar) {
            progressBar.style.width = stats.presentPercent + '%';
            progressBar.className = `progress-bar ${stats.presentPercent >= 80 ? 'success' : stats.presentPercent >= 60 ? 'warning' : 'danger'}`;
        }
    },
    
    /**
     * Рендер графика
     */
    renderChart(stats) {
        const container = document.getElementById('attendanceChart');
        if (!container) return;
        
        const dates = Object.keys(stats.byDate).sort();
        
        if (dates.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>Нет данных для отображения</p></div>';
            return;
        }
        
        const maxTotal = Math.max(...dates.map(d => stats.byDate[d].total));
        
        const barsHtml = dates.slice(-14).map(date => {
            const day = stats.byDate[date];
            const percent = day.total > 0 ? Math.round((day.present / day.total) * 100) : 0;
            const height = (day.total / maxTotal) * 150;
            
            return `
                <div class="chart-bar" title="${Utils.formatDate(date, 'DD.MM.YYYY')}: ${percent}%">
                    <div class="bar-value">${percent}%</div>
                    <div class="bar-fill" style="height: ${height}px; background-color: ${percent >= 80 ? 'var(--color-success)' : percent >= 60 ? 'var(--color-warning)' : 'var(--color-danger)'}"></div>
                    <div class="bar-label">${Utils.formatDate(date, 'DD.MM.YYYY').slice(0, 5)}</div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = `<div class="chart-bars">${barsHtml}</div>`;
    },
    
    /**
     * Рендер детальной таблицы
     */
    renderDetailedTable() {
        const tbody = document.getElementById('reportTableBody');
        if (!tbody) return;
        
        const stats = this.calculateStats();
        
        if (stats.byStudent.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">Нет данных</td></tr>';
            return;
        }
        
        tbody.innerHTML = stats.byStudent.map((student, index) => {
            const percent = student.total > 0 ? Math.round((student.present / student.total) * 100) : 0;
            const badgeClass = percent >= 80 ? 'badge-success' : percent >= 60 ? 'badge-warning' : 'badge-danger';
            
            return `
                <tr>
                    <td>${index + 1}</td>
                    <td>${Utils.escapeHtml(student.name)}</td>
                    <td>${student.total}</td>
                    <td>${student.present}</td>
                    <td>${student.absent}</td>
                    <td><span class="badge ${badgeClass}">${percent}%</span></td>
                </tr>
            `;
        }).join('');
    },
    
    /**
     * Экспорт в CSV
     */
    exportToCSV() {
        const stats = this.calculateStats();
        
        const data = stats.byStudent.map(student => ({
            'ФИО': student.name,
            'Всего занятий': student.total,
            'Присутствовал': student.present,
            'Отсутствовал': student.absent,
            'Процент посещаемости': student.total > 0 ? Math.round((student.present / student.total) * 100) + '%' : '0%'
        }));
        
        Utils.exportToCSV(data, 'attendance_report');
        Toast.success('Отчёт экспортирован в CSV');
    },
    
    /**
     * Экспорт в JSON
     */
    exportToJSON() {
        const stats = this.calculateStats();
        
        const data = {
            period: {
                start: this.filters.startDate,
                end: this.filters.endDate
            },
            summary: {
                total: stats.total,
                present: stats.present,
                absent: stats.absent,
                late: stats.late,
                excused: stats.excused,
                presentPercent: stats.presentPercent
            },
            byStudent: stats.byStudent,
            generatedAt: new Date().toISOString()
        };
        
        Utils.exportToJSON(data, 'attendance_report');
        Toast.success('Отчёт экспортирован в JSON');
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('reports.html')) {
        ReportsModule.init();
    }
});