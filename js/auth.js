/**
 * Модуль авторизации
 */
const Auth = {
    /**
     * Получить текущего пользователя
     */
    getCurrentUser() {
        return Storage.get(CONFIG.STORAGE_KEYS.CURRENT_USER);
    },
    
    /**
     * Проверка авторизации
     */
    isAuthenticated() {
        return this.getCurrentUser() !== null;
    },
    
    /**
     * Вход в систему
     */
    login(username, password, remember = false) {
        const users = Storage.get(CONFIG.STORAGE_KEYS.USERS) || [];
        const user = users.find(u => u.username === username && u.password === password);
        
        if (user) {
            const userData = {
                id: user.id,
                username: user.username,
                name: user.name,
                role: user.role,
                loginAt: new Date().toISOString()
            };
            
            Storage.set(CONFIG.STORAGE_KEYS.CURRENT_USER, userData);
            return { success: true, user: userData };
        }
        
        return { success: false, error: 'Неверный логин или пароль' };
    },
    
    /**
     * Выход из системы
     */
    logout() {
        Storage.remove(CONFIG.STORAGE_KEYS.CURRENT_USER);
        window.location.href = 'index.html';
    },
    
    /**
     * Проверка доступа и редирект
     */
    checkAccess() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const isAuthPage = currentPage === 'index.html';
        const isAuthenticated = this.isAuthenticated();
        
        if (isAuthPage && isAuthenticated) {
            window.location.href = 'dashboard.html';
            return false;
        }
        
        if (!isAuthPage && !isAuthenticated) {
            window.location.href = 'index.html';
            return false;
        }
        
        return true;
    },
    
    /**
     * Инициализация формы входа
     */
    initLoginForm() {
        const form = document.getElementById('loginForm');
        if (!form) return;
        
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value;
            const remember = document.getElementById('remember').checked;
            
            const result = this.login(username, password, remember);
            
            if (result.success) {
                Toast.success('Добро пожаловать!');
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 500);
            } else {
                Toast.error(result.error);
            }
        });
        
        // Переключение видимости пароля
        const toggleBtn = document.getElementById('togglePassword');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const passwordInput = document.getElementById('password');
                const type = passwordInput.type === 'password' ? 'text' : 'password';
                passwordInput.type = type;
            });
        }
    },
    
    /**
     * Инициализация кнопки выхода
     */
    initLogoutButton() {
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }
    },
    
    /**
     * Обновление информации о пользователе в UI
     */
    updateUserInfo() {
        const user = this.getCurrentUser();
        if (!user) return;
        
        const userNameEl = document.getElementById('userName');
        const userRoleEl = document.getElementById('userRole');
        const userAvatarEl = document.getElementById('userAvatar');
        
        if (userNameEl) userNameEl.textContent = user.name;
        if (userRoleEl) userRoleEl.textContent = user.role;
        if (userAvatarEl) userAvatarEl.textContent = user.name.charAt(0).toUpperCase();
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    if (Auth.checkAccess()) {
        Auth.initLoginForm();
        Auth.initLogoutButton();
        Auth.updateUserInfo();
    }
});