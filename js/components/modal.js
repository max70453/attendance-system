/**
 * Компонент модальных окон
 */
const Modal = {
    /**
     * Открыть модальное окно
     */
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            
            // Закрытие по клику на overlay
            const overlay = modal.querySelector('.modal-overlay');
            if (overlay) {
                overlay.addEventListener('click', () => this.close(modalId));
            }
            
            // Закрытие по Escape
            document.addEventListener('keydown', this.handleEscape);
        }
    },
    
    /**
     * Закрыть модальное окно
     */
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            document.removeEventListener('keydown', this.handleEscape);
        }
    },
    
    /**
     * Обработчик клавиши Escape
     */
    handleEscape(e) {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal.active');
            if (activeModal) {
                Modal.close(activeModal.id);
            }
        }
    },
    
    /**
     * Показать модальное окно подтверждения
     */
    confirm(options) {
        return new Promise((resolve) => {
            const { title, message, confirmText = 'Да', cancelText = 'Отмена', danger = false } = options;
            
            // Создаём модальное окно
            let modal = document.getElementById('confirmModal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'confirmModal';
                modal.className = 'modal';
                modal.innerHTML = `
                    <div class="modal-overlay"></div>
                    <div class="modal-content modal-sm">
                        <div class="modal-header">
                            <h2 class="modal-title" id="confirmTitle"></h2>
                            <button class="modal-close" id="confirmClose">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="18" y1="6" x2="6" y2="18"/>
                                    <line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                            </button>
                        </div>
                        <div class="modal-body">
                            <p id="confirmMessage"></p>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" id="confirmCancel"></button>
                            <button type="button" class="btn" id="confirmOk"></button>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);
            }
            
            // Заполняем контент
            document.getElementById('confirmTitle').textContent = title;
            document.getElementById('confirmMessage').textContent = message;
            document.getElementById('confirmCancel').textContent = cancelText;
            
            const okBtn = document.getElementById('confirmOk');
            okBtn.textContent = confirmText;
            okBtn.className = danger ? 'btn btn-danger' : 'btn btn-primary';
            
            // Обработчики
            const handleConfirm = () => {
                this.close('confirmModal');
                cleanup();
                resolve(true);
            };
            
            const handleCancel = () => {
                this.close('confirmModal');
                cleanup();
                resolve(false);
            };
            
            const cleanup = () => {
                okBtn.removeEventListener('click', handleConfirm);
                document.getElementById('confirmCancel').removeEventListener('click', handleCancel);
                document.getElementById('confirmClose').removeEventListener('click', handleCancel);
            };
            
            okBtn.addEventListener('click', handleConfirm);
            document.getElementById('confirmCancel').addEventListener('click', handleCancel);
            document.getElementById('confirmClose').addEventListener('click', handleCancel);
            
            this.open('confirmModal');
        });
    }
};