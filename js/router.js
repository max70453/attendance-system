/**
 * Модуль навигации
 */
const Router = {
    /**
     * Инициализация навигации
     */
    init() {
        this.highlightCurrentPage();
        this.initSidebar();
        this.updateCurrentDate();
    },
    
    /**
     * Подсветка текущей страницы в меню
     */
    highlightCurrentPage() {
        const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
        const navLinks = document.querySelectorAll('.nav-link');
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            const navItem = link.parentElement;
            
            if (href === currentPage) {
                navItem.classList.add('active');
            } else {
                navItem.classList.remove('active');
            }
        });
    },
    
    /**
     * Инициализация sidebar
     */
    initSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mobileToggle = document.getElementById('mobileMenuToggle');
        const sidebarToggle = document.getElementById('sidebarToggle');
        
        if (mobileToggle && sidebar) {
            mobileToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }
        
        // Закрытие sidebar при клике вне его (мобильные)
        document.addEventListener('click', (e) => {
            if (sidebar && sidebar.classList.contains('open')) {
                if (!sidebar.contains(e.target) && !mobileToggle.contains(e.target)) {
                    sidebar.classList.remove('open');
                }
            }
        });
    },
    
    /**
     * Обновление текущей даты
     */
    updateCurrentDate() {
        const dateEl = document.getElementById('currentDate');
        if (dateEl) {
            dateEl.textContent = Utils.formatDate(new Date(), 'DD MMM YYYY');
        }
    },
    
    /**
     * Переход на страницу
     */
    navigate(page, params = {}) {
        let url = page;
        if (Object.keys(params).length > 0) {
            const queryString = new URLSearchParams(params).toString();
            url += '?' + queryString;
        }
        window.location.href = url;
    }
};