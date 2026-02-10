/**
 * Главный модуль приложения
 */
const App = {
    /**
     * Инициализация приложения
     */
    init() {
        // Инициализация хранилища
        Storage.init();
        
        // Инициализация навигации
        Router.init();
        
        // Загрузка данных для dashboard
        if (window.location.pathname.includes('dashboard')) {
            this.loadDashboard();
        }
    },
    
    /**
     * Загрузка данных для dashboard
     */
    loadDashboard() {
        this.updateStats();
        this.loadRecentActivity();
        this.loadWeeklyChart();
    },
    
    /**
     * Обновление статистики
     */
    updateStats() {
        const groups = GroupsDB.getAll();
        const students = StudentsDB.getAll();
        const attendance = AttendanceDB.getAll();
        
        // Уникальные дни занятий
        const uniqueDates = [...new Set(attendance.map(a => a.date))];
        
        // Средняя посещаемость
        const stats = AttendanceDB.getStatistics();
        
        document.getElementById('totalGroups').textContent = groups.length;
        document.getElementById('totalStudents').textContent = students.length;
        document.getElementById('totalLessons').textContent = uniqueDates.length;
        document.getElementById('avgAttendance').textContent = stats.presentPercent + '%';
    },
    
    /**
     * Загрузка последних записей
     */
    loadRecentActivity() {
        const container = document.getElementById('recentActivity');
        if (!container) return;
        
        const records = AttendanceDB.getRecentRecords(5);
        
        if (records.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="padding: 2rem;">
                    <p>Нет записей о посещаемости</p>
                </div>
            `;
            return;
        }
        
        const html = records.map(record => {
            const student = StudentsDB.getById(record.studentId);
            const statusClass = record.status === 'present' || record.status === 'late' ? 'present' : 'absent';
            const statusIcon = statusClass === 'present' 
                ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`
                : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
            
            return `
                <div class="activity-item">
                    <div class="activity-icon ${statusClass}">
                        ${statusIcon}
                    </div>
                    <div class="activity-info">
                        <div class="activity-name">${student ? student.fullName : 'Неизвестный студент'}</div>
                        <div class="activity-details">${record.subject || 'Занятие'} • ${record.date}</div>
                    </div>
                    <div class="activity-time">${Utils.timeAgo(record.createdAt)}</div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = html;
    },
    
    /**
     * Загрузка графика за неделю
     */
    loadWeeklyChart() {
        const container = document.getElementById('weeklyChart');
        if (!container) return;
        
        const stats = AttendanceDB.getWeeklyStats();
        const maxPercent = Math.max(...stats.map(s => s.percent), 1);
        
        const barsHtml = stats.map(day => {
            const height = (day.percent / 100) * 150;
            return `
                <div class="chart-bar">
                    <div class="bar-value">${day.percent}%</div>
                    <div class="bar-fill" style="height: ${height}px;"></div>
                    <div class="bar-label">${day.dayName}</div>
                </div>
            `;
        }).join('');
        
        container.innerHTML = `<div class="chart-bars">${barsHtml}</div>`;
    }
};

// Инициализация при загрузке
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});