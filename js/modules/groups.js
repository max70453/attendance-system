/**
 * Модуль управления группами
 */
const GroupsModule = {
    /**
     * Инициализация модуля
     */
    init() {
        this.loadGroups();
        this.initEventListeners();
        this.checkUrlParams();
    },
    
    /**
     * Загрузка списка групп
     */
    loadGroups(filter = {}) {
        let groups = GroupsDB.getAll();
        
        // Применяем фильтры
        if (filter.search) {
            groups = GroupsDB.search(filter.search);
        }
        if (filter.course) {
            groups = groups.filter(g => g.course == filter.course);
        }
        
        this.renderGroups(groups);
    },
    
    /**
     * Рендер списка групп
     */
    renderGroups(groups) {
        const container = document.getElementById('groupsGrid');
        const emptyState = document.getElementById('emptyState');
        
        if (!container) return;
        
        if (groups.length === 0) {
            container.innerHTML = '';
            if (emptyState) emptyState.style.display = 'flex';
            return;
        }
        
        if (emptyState) emptyState.style.display = 'none';
        
        container.innerHTML = groups.map(group => {
            const studentsCount = StudentsDB.countByGroupId(group.id);
            
            return `
                <div class="group-card" data-id="${group.id}">
                    <div class="group-card-header">
                        <span class="group-name">${Utils.escapeHtml(group.name)}</span>
                        <span class="group-course">${group.course} курс</span>
                    </div>
                    <div class="group-card-body">
                        <div class="group-info">
                            <div class="group-info-item">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                                    <circle cx="12" cy="7" r="4"/>
                                </svg>
                                <span>${studentsCount} ${Utils.pluralize(studentsCount, ['студент', 'студента', 'студентов'])}</span>
                            </div>
                            ${group.specialty ? `
                                <div class="group-info-item">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/>
                                        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
                                    </svg>
                                    <span>${Utils.escapeHtml(group.specialty)}</span>
                                </div>
                            ` : ''}
                            ${group.curator ? `
                                <div class="group-info-item">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                                        <circle cx="8.5" cy="7" r="4"/>
                                        <polyline points="17 11 19 13 23 9"/>
                                    </svg>
                                    <span>${Utils.escapeHtml(group.curator)}</span>
                                </div>
                            ` : ''}
                        </div>
                        <div class="group-card-footer">
                            <button class="btn btn-sm btn-outline" onclick="GroupsModule.viewGroup('${group.id}')">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                    <circle cx="12" cy="12" r="3"/>
                                </svg>
                            </button>
                            <button class="btn btn-sm btn-outline" onclick="GroupsModule.editGroup('${group.id}')">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                                </svg>
                            </button>
                            <button class="btn btn-sm btn-outline text-danger" onclick="GroupsModule.deleteGroup('${group.id}')">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="3 6 5 6 21 6"/>
                                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    /**
     * Инициализация обработчиков событий
     */
    initEventListeners() {
        // Кнопка добавления группы
        const addBtn = document.getElementById('addGroupBtn');
        const emptyAddBtn = document.getElementById('emptyAddBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => this.openModal());
        }
        if (emptyAddBtn) {
            emptyAddBtn.addEventListener('click', () => this.openModal());
        }
        
        // Форма
        const form = document.getElementById('groupForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveGroup();
            });
        }
        
        // Закрытие модального окна
        const modalClose = document.getElementById('modalClose');
        const modalCancel = document.getElementById('modalCancel');
        
        if (modalClose) {
            modalClose.addEventListener('click', () => Modal.close('groupModal'));
        }
        if (modalCancel) {
            modalCancel.addEventListener('click', () => Modal.close('groupModal'));
        }
        
        // Поиск
        const searchInput = document.getElementById('searchGroups');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.loadGroups({ search: e.target.value });
            }, 300));
        }
        
        // Фильтр по курсу
        const filterCourse = document.getElementById('filterCourse');
        if (filterCourse) {
            filterCourse.addEventListener('change', (e) => {
                this.loadGroups({ course: e.target.value });
            });
        }
    },
    
    /**
     * Проверка параметров URL
     */
    checkUrlParams() {
        const params = Utils.getUrlParams();
        if (params.action === 'add') {
            this.openModal();
        }
    },
    
        /**
     * Открытие модального окна
     */
        openModal(groupId = null) {
            const modal = document.getElementById('groupModal');
            const form = document.getElementById('groupForm');
            const title = document.getElementById('modalTitle');
            
            if (!modal || !form) return;
            
            // Сброс формы
            form.reset();
            document.getElementById('groupId').value = '';
            
            if (groupId) {
                // Режим редактирования
                const group = GroupsDB.getById(groupId);
                if (group) {
                    title.textContent = 'Редактировать группу';
                    document.getElementById('groupId').value = group.id;
                    document.getElementById('groupName').value = group.name;
                    document.getElementById('groupCourse').value = group.course;
                    document.getElementById('groupSpecialty').value = group.specialty || '';
                    document.getElementById('groupCurator').value = group.curator || '';
                    document.getElementById('groupDescription').value = group.description || '';
                }
            } else {
                title.textContent = 'Новая группа';
            }
            
            Modal.open('groupModal');
        },
        
        /**
         * Сохранение группы
         */
        saveGroup() {
            const id = document.getElementById('groupId').value;
            const data = {
                name: document.getElementById('groupName').value.trim(),
                course: document.getElementById('groupCourse').value,
                specialty: document.getElementById('groupSpecialty').value.trim(),
                curator: document.getElementById('groupCurator').value.trim(),
                description: document.getElementById('groupDescription').value.trim()
            };
            
            // Валидация
            if (!data.name) {
                Toast.error('Введите название группы');
                return;
            }
            
            try {
                if (id) {
                    // Обновление
                    GroupsDB.update(id, data);
                    Toast.success('Группа успешно обновлена');
                } else {
                    // Создание
                    GroupsDB.create(data);
                    Toast.success('Группа успешно создана');
                }
                
                Modal.close('groupModal');
                this.loadGroups();
            } catch (error) {
                Toast.error('Произошла ошибка при сохранении');
                console.error(error);
            }
        },
        
        /**
         * Редактирование группы
         */
        editGroup(id) {
            this.openModal(id);
        },
        
        /**
         * Просмотр группы (переход на страницу студентов)
         */
        viewGroup(id) {
            Router.navigate('students.html', { group: id });
        },
        
        /**
         * Удаление группы
         */
        async deleteGroup(id) {
            const group = GroupsDB.getById(id);
            if (!group) return;
            
            const confirmed = await Modal.confirm({
                title: 'Удаление группы',
                message: `Вы уверены, что хотите удалить группу "${group.name}"? Это действие также удалит всех студентов и записи о посещаемости.`,
                confirmText: 'Удалить',
                cancelText: 'Отмена',
                danger: true
            });
            
            if (confirmed) {
                try {
                    GroupsDB.delete(id);
                    Toast.success('Группа успешно удалена');
                    this.loadGroups();
                } catch (error) {
                    Toast.error('Ошибка при удалении группы');
                    console.error(error);
                }
            }
        }
    };
    
    // Инициализация при загрузке страницы
    document.addEventListener('DOMContentLoaded', () => {
        if (window.location.pathname.includes('groups.html')) {
            GroupsModule.init();
        }
    });