// ============= TRANSLATIONS =============
const translations = {
  fr: {
    appName: 'CFA Solde',
    welcome: 'Bienvenue',
    login: 'Connexion',
    register: 'Inscription',
    logout: 'Déconnexion',
    email: 'Email',
    password: 'Mot de passe',
    name: 'Nom',
    language: 'Langue',
    french: 'Français',
    english: 'English',
    
    // Dashboard
    dashboard: 'Tableau de bord',
    myDebts: 'Mes Dettes',
    addDebt: 'Ajouter une Dette',
    statistics: 'Statistiques',
    
    // Stats
    totalOwedToMe: 'Total dû (par moi)',
    totalOwedByMe: 'Total dû (à moi)',
    netBalance: 'Solde Net',
    activeDebts: 'Dettes Actives',
    paidDebts: 'Dettes Payées',
    
    // Debt types
    owedToMe: 'On me doit',
    owedByMe: 'Je dois',
    
    // Debt form
    debtorName: 'Nom du débiteur',
    debtorEmail: 'Email (optionnel)',
    debtorPhone: 'Téléphone (optionnel)',
    amount: 'Montant (F CFA)',
    description: 'Description',
    dueDate: 'Date d\'échéance',
    debtType: 'Type de dette',
    save: 'Enregistrer',
    cancel: 'Annuler',
    
    // Debt details
    totalAmount: 'Montant Total',
    paidAmount: 'Montant Payé',
    remainingAmount: 'Reste à Payer',
    status: 'Statut',
    active: 'Active',
    paid: 'Payée',
    overdue: 'En retard',
    payments: 'Paiements',
    addPayment: 'Ajouter un Paiement',
    paymentAmount: 'Montant du paiement',
    paymentNotes: 'Notes',
    paymentDate: 'Date',
    edit: 'Modifier',
    delete: 'Supprimer',
    back: 'Retour',
    
    // Messages
    loginSuccess: 'Connexion réussie',
    loginError: 'Erreur de connexion',
    registerSuccess: 'Inscription réussie',
    registerError: 'Erreur d\'inscription',
    debtAdded: 'Dette ajoutée avec succès',
    debtUpdated: 'Dette mise à jour',
    debtDeleted: 'Dette supprimée',
    paymentAdded: 'Paiement ajouté',
    errorOccurred: 'Une erreur s\'est produite',
    confirmDelete: 'Êtes-vous sûr de vouloir supprimer cette dette ?',
    
    // Empty states
    noDebts: 'Aucune dette enregistrée',
    noPayments: 'Aucun paiement enregistré',
    startByAdding: 'Commencez par ajouter votre première dette',
  },
  en: {
    appName: 'CFA Solde',
    welcome: 'Welcome',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    language: 'Language',
    french: 'Français',
    english: 'English',
    
    // Dashboard
    dashboard: 'Dashboard',
    myDebts: 'My Debts',
    addDebt: 'Add Debt',
    statistics: 'Statistics',
    
    // Stats
    totalOwedToMe: 'Total Owed to Me',
    totalOwedByMe: 'Total I Owe',
    netBalance: 'Net Balance',
    activeDebts: 'Active Debts',
    paidDebts: 'Paid Debts',
    
    // Debt types
    owedToMe: 'Owed to Me',
    owedByMe: 'I Owe',
    
    // Debt form
    debtorName: 'Debtor Name',
    debtorEmail: 'Email (optional)',
    debtorPhone: 'Phone (optional)',
    amount: 'Amount (CFA)',
    description: 'Description',
    dueDate: 'Due Date',
    debtType: 'Debt Type',
    save: 'Save',
    cancel: 'Cancel',
    
    // Debt details
    totalAmount: 'Total Amount',
    paidAmount: 'Paid Amount',
    remainingAmount: 'Remaining Amount',
    status: 'Status',
    active: 'Active',
    paid: 'Paid',
    overdue: 'Overdue',
    payments: 'Payments',
    addPayment: 'Add Payment',
    paymentAmount: 'Payment Amount',
    paymentNotes: 'Notes',
    paymentDate: 'Date',
    edit: 'Edit',
    delete: 'Delete',
    back: 'Back',
    
    // Messages
    loginSuccess: 'Login successful',
    loginError: 'Login error',
    registerSuccess: 'Registration successful',
    registerError: 'Registration error',
    debtAdded: 'Debt added successfully',
    debtUpdated: 'Debt updated',
    debtDeleted: 'Debt deleted',
    paymentAdded: 'Payment added',
    errorOccurred: 'An error occurred',
    confirmDelete: 'Are you sure you want to delete this debt?',
    
    // Empty states
    noDebts: 'No debts recorded',
    noPayments: 'No payments recorded',
    startByAdding: 'Start by adding your first debt',
  }
};

// ============= STATE MANAGEMENT =============
class AppState {
  constructor() {
    this.user = null;
    this.sessionId = localStorage.getItem('sessionId');
    this.language = localStorage.getItem('language') || 'fr';
    this.debts = [];
    this.stats = null;
    this.currentView = 'dashboard';
    this.currentDebt = null;
    this.editingDebt = null;
  }

  t(key) {
    return translations[this.language][key] || key;
  }

  setLanguage(lang) {
    this.language = lang;
    localStorage.setItem('language', lang);
    this.render();
  }

  async init() {
    if (this.sessionId) {
      await this.verifySession();
    } else {
      this.render();
    }
  }

  async verifySession() {
    try {
      const response = await axios.get(`/api/auth/verify/${this.sessionId}`);
      if (response.data.success) {
        this.user = response.data.data.user;
        this.language = this.user.preferred_language || 'fr';
        await this.loadDebts();
        await this.loadStats();
      } else {
        this.logout();
      }
    } catch (error) {
      this.logout();
    }
    this.render();
  }

  async login(email, password) {
    try {
      const response = await axios.post('/api/auth/login', { email, password });
      if (response.data.success) {
        this.user = response.data.data.user;
        this.sessionId = response.data.data.sessionId;
        localStorage.setItem('sessionId', this.sessionId);
        this.language = this.user.preferred_language || 'fr';
        localStorage.setItem('language', this.language);
        await this.loadDebts();
        await this.loadStats();
        this.showMessage(this.t('loginSuccess'), 'success');
        this.render();
      } else {
        this.showMessage(this.t('loginError'), 'error');
      }
    } catch (error) {
      this.showMessage(this.t('loginError'), 'error');
    }
  }

  async register(email, password, name) {
    try {
      const response = await axios.post('/api/auth/register', { 
        email, 
        password, 
        name, 
        language: this.language 
      });
      if (response.data.success) {
        this.user = response.data.data.user;
        this.sessionId = response.data.data.sessionId;
        localStorage.setItem('sessionId', this.sessionId);
        await this.loadDebts();
        await this.loadStats();
        this.showMessage(this.t('registerSuccess'), 'success');
        this.render();
      } else {
        this.showMessage(this.t('registerError'), 'error');
      }
    } catch (error) {
      this.showMessage(this.t('registerError'), 'error');
    }
  }

  async logout() {
    if (this.sessionId) {
      try {
        await axios.post(`/api/auth/logout/${this.sessionId}`);
      } catch (error) {}
    }
    this.user = null;
    this.sessionId = null;
    this.debts = [];
    this.stats = null;
    localStorage.removeItem('sessionId');
    this.currentView = 'dashboard';
    this.render();
  }

  async loadDebts() {
    try {
      const response = await axios.get(`/api/debts/${this.sessionId}`);
      if (response.data.success) {
        this.debts = response.data.data;
      }
    } catch (error) {
      console.error('Failed to load debts', error);
    }
  }

  async loadStats() {
    try {
      const response = await axios.get(`/api/stats/${this.sessionId}`);
      if (response.data.success) {
        this.stats = response.data.data;
      }
    } catch (error) {
      console.error('Failed to load stats', error);
    }
  }

  async addDebt(debtData) {
    try {
      const response = await axios.post(`/api/debts/${this.sessionId}`, debtData);
      if (response.data.success) {
        await this.loadDebts();
        await this.loadStats();
        this.currentView = 'dashboard';
        this.showMessage(this.t('debtAdded'), 'success');
        this.render();
      }
    } catch (error) {
      this.showMessage(this.t('errorOccurred'), 'error');
    }
  }

  async updateDebt(debtId, debtData) {
    try {
      const response = await axios.put(`/api/debts/${this.sessionId}/${debtId}`, debtData);
      if (response.data.success) {
        await this.loadDebts();
        await this.loadStats();
        this.editingDebt = null;
        this.currentView = 'debtDetail';
        this.showMessage(this.t('debtUpdated'), 'success');
        this.render();
      }
    } catch (error) {
      this.showMessage(this.t('errorOccurred'), 'error');
    }
  }

  async deleteDebt(debtId) {
    if (!confirm(this.t('confirmDelete'))) return;
    
    try {
      const response = await axios.delete(`/api/debts/${this.sessionId}/${debtId}`);
      if (response.data.success) {
        await this.loadDebts();
        await this.loadStats();
        this.currentView = 'dashboard';
        this.showMessage(this.t('debtDeleted'), 'success');
        this.render();
      }
    } catch (error) {
      this.showMessage(this.t('errorOccurred'), 'error');
    }
  }

  async addPayment(debtId, paymentData) {
    try {
      const response = await axios.post(`/api/payments/${this.sessionId}/${debtId}`, paymentData);
      if (response.data.success) {
        await this.loadDebts();
        await this.loadStats();
        const debtResponse = await axios.get(`/api/debts/${this.sessionId}/${debtId}`);
        this.currentDebt = debtResponse.data.data;
        this.showMessage(this.t('paymentAdded'), 'success');
        this.render();
      }
    } catch (error) {
      this.showMessage(this.t('errorOccurred'), 'error');
    }
  }

  async viewDebt(debtId) {
    try {
      const response = await axios.get(`/api/debts/${this.sessionId}/${debtId}`);
      if (response.data.success) {
        this.currentDebt = response.data.data;
        this.currentView = 'debtDetail';
        this.render();
      }
    } catch (error) {
      this.showMessage(this.t('errorOccurred'), 'error');
    }
  }

  showMessage(message, type = 'info') {
    const colors = {
      success: 'bg-green-500',
      error: 'bg-red-500',
      info: 'bg-blue-500'
    };
    
    const messageEl = document.createElement('div');
    messageEl.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 transition-opacity`;
    messageEl.textContent = message;
    document.body.appendChild(messageEl);
    
    setTimeout(() => {
      messageEl.style.opacity = '0';
      setTimeout(() => messageEl.remove(), 300);
    }, 3000);
  }

  formatCurrency(amount) {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount) + ' F CFA';
  }

  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat(this.language, {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  }

  render() {
    const app = document.getElementById('app');
    
    if (!this.user) {
      app.innerHTML = this.renderAuth();
      this.attachAuthEvents();
    } else {
      app.innerHTML = this.renderApp();
      this.attachAppEvents();
    }
  }

  renderAuth() {
    return `
      <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-white">
        <div class="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
          <div class="text-center mb-8">
            <h1 class="text-4xl font-bold text-red-600 mb-2">
              <i class="fas fa-wallet mr-2"></i>${this.t('appName')}
            </h1>
            <p class="text-gray-600">${this.t('welcome')}</p>
          </div>

          <div class="flex mb-6 bg-gray-100 rounded-lg p-1">
            <button id="showLogin" class="flex-1 py-2 px-4 rounded-md font-semibold transition auth-tab active">
              ${this.t('login')}
            </button>
            <button id="showRegister" class="flex-1 py-2 px-4 rounded-md font-semibold transition auth-tab">
              ${this.t('register')}
            </button>
          </div>

          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('language')}</label>
            <select id="languageSelect" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent">
              <option value="fr" ${this.language === 'fr' ? 'selected' : ''}>${this.t('french')}</option>
              <option value="en" ${this.language === 'en' ? 'selected' : ''}>${this.t('english')}</option>
            </select>
          </div>

          <div id="loginForm" class="auth-form">
            <form id="loginFormElement">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('email')}</label>
                <input type="email" id="loginEmail" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
              </div>
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('password')}</label>
                <input type="password" id="loginPassword" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
              </div>
              <button type="submit" class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                ${this.t('login')}
              </button>
            </form>
          </div>

          <div id="registerForm" class="auth-form hidden">
            <form id="registerFormElement">
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('name')}</label>
                <input type="text" id="registerName" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
              </div>
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('email')}</label>
                <input type="email" id="registerEmail" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
              </div>
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('password')}</label>
                <input type="password" id="registerPassword" required minlength="6" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
              </div>
              <button type="submit" class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                ${this.t('register')}
              </button>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  attachAuthEvents() {
    document.getElementById('languageSelect').addEventListener('change', (e) => {
      this.setLanguage(e.target.value);
    });

    document.getElementById('showLogin').addEventListener('click', () => {
      document.getElementById('loginForm').classList.remove('hidden');
      document.getElementById('registerForm').classList.add('hidden');
      document.querySelectorAll('.auth-tab').forEach(tab => tab.classList.remove('active'));
      document.getElementById('showLogin').classList.add('active');
    });

    document.getElementById('showRegister').addEventListener('click', () => {
      document.getElementById('registerForm').classList.remove('hidden');
      document.getElementById('loginForm').classList.add('hidden');
      document.querySelectorAll('.auth-tab').forEach(tab => tab.classList.remove('active'));
      document.getElementById('showRegister').classList.add('active');
    });

    document.getElementById('loginFormElement').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      this.login(email, password);
    });

    document.getElementById('registerFormElement').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('registerName').value;
      const email = document.getElementById('registerEmail').value;
      const password = document.getElementById('registerPassword').value;
      this.register(email, password, name);
    });
  }

  renderApp() {
    return `
      <div class="min-h-screen bg-gray-50">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
          <div class="container mx-auto px-4 py-4">
            <div class="flex justify-between items-center">
              <div class="flex items-center space-x-3">
                <i class="fas fa-wallet text-red-600 text-3xl"></i>
                <h1 class="text-2xl font-bold text-gray-800">${this.t('appName')}</h1>
              </div>
              <div class="flex items-center space-x-4">
                <select id="languageSelect" class="px-3 py-1 border border-gray-300 rounded-lg text-sm">
                  <option value="fr" ${this.language === 'fr' ? 'selected' : ''}>${this.t('french')}</option>
                  <option value="en" ${this.language === 'en' ? 'selected' : ''}>${this.t('english')}</option>
                </select>
                <span class="text-gray-600">
                  <i class="fas fa-user mr-2"></i>${this.user.name}
                </span>
                <button id="logoutBtn" class="text-red-600 hover:text-red-700 font-semibold">
                  <i class="fas fa-sign-out-alt mr-1"></i>${this.t('logout')}
                </button>
              </div>
            </div>
          </div>
        </header>

        <!-- Main Content -->
        <main class="container mx-auto px-4 py-8">
          ${this.currentView === 'dashboard' ? this.renderDashboard() : ''}
          ${this.currentView === 'addDebt' ? this.renderDebtForm() : ''}
          ${this.currentView === 'editDebt' ? this.renderDebtForm(true) : ''}
          ${this.currentView === 'debtDetail' ? this.renderDebtDetail() : ''}
        </main>
      </div>
    `;
  }

  renderDashboard() {
    const owedToMeDebts = this.debts.filter(d => d.type === 'owed_to_me' && d.status === 'active');
    const owedByMeDebts = this.debts.filter(d => d.type === 'owed_by_me' && d.status === 'active');
    
    return `
      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div class="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-600 text-sm mb-1">${this.t('totalOwedToMe')}</p>
              <p class="text-2xl font-bold text-gray-800">${this.formatCurrency(this.stats?.totalOwedToMe || 0)}</p>
            </div>
            <i class="fas fa-hand-holding-usd text-green-500 text-2xl"></i>
          </div>
        </div>
        
        <div class="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-600 text-sm mb-1">${this.t('totalOwedByMe')}</p>
              <p class="text-2xl font-bold text-gray-800">${this.formatCurrency(this.stats?.totalOwedByMe || 0)}</p>
            </div>
            <i class="fas fa-money-bill-wave text-red-500 text-2xl"></i>
          </div>
        </div>
        
        <div class="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-600 text-sm mb-1">${this.t('netBalance')}</p>
              <p class="text-2xl font-bold ${(this.stats?.netBalance || 0) >= 0 ? 'text-green-600' : 'text-red-600'}">
                ${this.formatCurrency(this.stats?.netBalance || 0)}
              </p>
            </div>
            <i class="fas fa-balance-scale text-blue-500 text-2xl"></i>
          </div>
        </div>
        
        <div class="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-600 text-sm mb-1">${this.t('activeDebts')}</p>
              <p class="text-2xl font-bold text-gray-800">${this.stats?.activeDebts || 0}</p>
            </div>
            <i class="fas fa-list text-purple-500 text-2xl"></i>
          </div>
        </div>
      </div>

      <!-- Add Debt Button -->
      <div class="mb-6">
        <button id="addDebtBtn" class="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors inline-flex items-center">
          <i class="fas fa-plus mr-2"></i>${this.t('addDebt')}
        </button>
      </div>

      <!-- Debts Tabs -->
      <div class="bg-white rounded-xl shadow-md overflow-hidden">
        <div class="flex border-b border-gray-200">
          <button class="debt-tab flex-1 py-4 px-6 font-semibold transition-colors hover:bg-gray-50 border-b-2 border-red-600 text-red-600" data-type="owed_to_me">
            <i class="fas fa-arrow-down mr-2"></i>${this.t('owedToMe')} (${owedToMeDebts.length})
          </button>
          <button class="debt-tab flex-1 py-4 px-6 font-semibold transition-colors hover:bg-gray-50 text-gray-600" data-type="owed_by_me">
            <i class="fas fa-arrow-up mr-2"></i>${this.t('owedByMe')} (${owedByMeDebts.length})
          </button>
        </div>
        
        <div id="debtsContainer" class="p-6">
          ${this.renderDebtsList(owedToMeDebts)}
        </div>
      </div>
    `;
  }

  renderDebtsList(debts) {
    if (debts.length === 0) {
      return `
        <div class="text-center py-12 text-gray-500">
          <i class="fas fa-inbox text-5xl mb-4 text-gray-300"></i>
          <p class="text-lg mb-2">${this.t('noDebts')}</p>
          <p class="text-sm">${this.t('startByAdding')}</p>
        </div>
      `;
    }

    return `
      <div class="space-y-4">
        ${debts.map(debt => `
          <div class="debt-card border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer" data-debt-id="${debt.id}">
            <div class="flex justify-between items-start">
              <div class="flex-1">
                <h3 class="text-lg font-semibold text-gray-800 mb-1">${debt.debtor_name}</h3>
                <p class="text-sm text-gray-600 mb-2">${debt.description || ''}</p>
                <div class="flex flex-wrap gap-4 text-sm">
                  <span class="text-gray-600">
                    <i class="fas fa-coins mr-1 text-yellow-500"></i>
                    ${this.formatCurrency(debt.total_amount)}
                  </span>
                  <span class="text-green-600 font-semibold">
                    <i class="fas fa-check-circle mr-1"></i>
                    ${this.formatCurrency(debt.paid_amount)}
                  </span>
                  <span class="text-red-600 font-semibold">
                    <i class="fas fa-clock mr-1"></i>
                    ${this.formatCurrency(debt.remaining_amount)}
                  </span>
                </div>
              </div>
              <div class="text-right">
                <span class="inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                  debt.status === 'paid' ? 'bg-green-100 text-green-800' :
                  debt.status === 'overdue' ? 'bg-red-100 text-red-800' :
                  'bg-blue-100 text-blue-800'
                }">
                  ${this.t(debt.status)}
                </span>
                ${debt.due_date ? `<p class="text-xs text-gray-500 mt-2">${this.formatDate(debt.due_date)}</p>` : ''}
              </div>
            </div>
            
            <!-- Progress Bar -->
            <div class="mt-3 bg-gray-200 rounded-full h-2">
              <div class="bg-red-600 h-2 rounded-full transition-all" style="width: ${(debt.paid_amount / debt.total_amount * 100).toFixed(1)}%"></div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderDebtForm(editing = false) {
    const debt = editing ? this.editingDebt : null;
    
    return `
      <div class="max-w-2xl mx-auto">
        <div class="bg-white rounded-xl shadow-md p-6">
          <h2 class="text-2xl font-bold text-gray-800 mb-6">
            <i class="fas fa-${editing ? 'edit' : 'plus-circle'} text-red-600 mr-2"></i>
            ${editing ? this.t('edit') : this.t('addDebt')}
          </h2>
          
          <form id="debtForm">
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('debtType')}</label>
              <select id="debtType" ${editing ? 'disabled' : ''} class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent">
                <option value="owed_to_me" ${debt?.type === 'owed_to_me' ? 'selected' : ''}>${this.t('owedToMe')}</option>
                <option value="owed_by_me" ${debt?.type === 'owed_by_me' ? 'selected' : ''}>${this.t('owedByMe')}</option>
              </select>
            </div>

            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('debtorName')}</label>
              <input type="text" id="debtorName" value="${debt?.debtor_name || ''}" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('debtorEmail')}</label>
                <input type="email" id="debtorEmail" value="${debt?.debtor_email || ''}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('debtorPhone')}</label>
                <input type="tel" id="debtorPhone" value="${debt?.debtor_phone || ''}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
              </div>
            </div>

            ${!editing ? `
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('amount')}</label>
              <input type="number" id="debtAmount" min="0" step="1" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
            </div>
            ` : ''}

            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('description')}</label>
              <textarea id="debtDescription" rows="3" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent">${debt?.description || ''}</textarea>
            </div>

            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">${this.t('dueDate')}</label>
              <input type="date" id="debtDueDate" value="${debt?.due_date ? debt.due_date.split('T')[0] : ''}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
            </div>

            <div class="flex space-x-4">
              <button type="submit" class="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                <i class="fas fa-save mr-2"></i>${this.t('save')}
              </button>
              <button type="button" id="cancelBtn" class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors">
                <i class="fas fa-times mr-2"></i>${this.t('cancel')}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;
  }

  renderDebtDetail() {
    const debt = this.currentDebt;
    if (!debt) return '';

    return `
      <div class="max-w-4xl mx-auto">
        <button id="backBtn" class="mb-4 text-gray-600 hover:text-gray-800 font-semibold">
          <i class="fas fa-arrow-left mr-2"></i>${this.t('back')}
        </button>

        <div class="bg-white rounded-xl shadow-md p-6 mb-6">
          <div class="flex justify-between items-start mb-4">
            <div>
              <h2 class="text-2xl font-bold text-gray-800">${debt.debtor_name}</h2>
              <p class="text-gray-600">${debt.description || ''}</p>
            </div>
            <div class="flex space-x-2">
              <button id="editDebtBtn" class="text-blue-600 hover:text-blue-700 font-semibold px-4 py-2">
                <i class="fas fa-edit mr-1"></i>${this.t('edit')}
              </button>
              <button id="deleteDebtBtn" class="text-red-600 hover:text-red-700 font-semibold px-4 py-2">
                <i class="fas fa-trash mr-1"></i>${this.t('delete')}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div class="bg-gray-50 rounded-lg p-4">
              <p class="text-sm text-gray-600 mb-1">${this.t('totalAmount')}</p>
              <p class="text-xl font-bold text-gray-800">${this.formatCurrency(debt.total_amount)}</p>
            </div>
            <div class="bg-green-50 rounded-lg p-4">
              <p class="text-sm text-gray-600 mb-1">${this.t('paidAmount')}</p>
              <p class="text-xl font-bold text-green-600">${this.formatCurrency(debt.paid_amount)}</p>
            </div>
            <div class="bg-red-50 rounded-lg p-4">
              <p class="text-sm text-gray-600 mb-1">${this.t('remainingAmount')}</p>
              <p class="text-xl font-bold text-red-600">${this.formatCurrency(debt.remaining_amount)}</p>
            </div>
          </div>

          <div class="bg-gray-200 rounded-full h-3 mb-4">
            <div class="bg-red-600 h-3 rounded-full transition-all" style="width: ${(debt.paid_amount / debt.total_amount * 100).toFixed(1)}%"></div>
          </div>

          <div class="flex justify-between text-sm text-gray-600">
            <span><i class="fas fa-calendar mr-1"></i>${this.t('dueDate')}: ${debt.due_date ? this.formatDate(debt.due_date) : 'N/A'}</span>
            <span><i class="fas fa-info-circle mr-1"></i>${this.t('status')}: ${this.t(debt.status)}</span>
            <span><i class="fas fa-tag mr-1"></i>${debt.type === 'owed_to_me' ? this.t('owedToMe') : this.t('owedByMe')}</span>
          </div>
        </div>

        ${debt.remaining_amount > 0 ? `
        <div class="bg-white rounded-xl shadow-md p-6 mb-6">
          <h3 class="text-xl font-bold text-gray-800 mb-4">
            <i class="fas fa-plus-circle text-red-600 mr-2"></i>${this.t('addPayment')}
          </h3>
          <form id="paymentForm" class="flex flex-col md:flex-row gap-4">
            <div class="flex-1">
              <input type="number" id="paymentAmount" min="1" max="${debt.remaining_amount}" step="1" placeholder="${this.t('paymentAmount')}" required class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
            </div>
            <div class="flex-1">
              <input type="text" id="paymentNotes" placeholder="${this.t('paymentNotes')}" class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent" />
            </div>
            <button type="submit" class="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors">
              <i class="fas fa-check mr-2"></i>${this.t('save')}
            </button>
          </form>
        </div>
        ` : ''}

        <div class="bg-white rounded-xl shadow-md p-6">
          <h3 class="text-xl font-bold text-gray-800 mb-4">
            <i class="fas fa-history text-red-600 mr-2"></i>${this.t('payments')} (${debt.payments?.length || 0})
          </h3>
          
          ${debt.payments && debt.payments.length > 0 ? `
            <div class="space-y-3">
              ${debt.payments.map(payment => `
                <div class="border-l-4 border-red-600 bg-gray-50 rounded-r-lg p-4">
                  <div class="flex justify-between items-center">
                    <div>
                      <p class="font-semibold text-gray-800">${this.formatCurrency(payment.amount)}</p>
                      <p class="text-sm text-gray-600">${payment.notes || ''}</p>
                    </div>
                    <div class="text-right">
                      <p class="text-sm text-gray-600">${this.formatDate(payment.payment_date)}</p>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="text-center py-8 text-gray-500">
              <i class="fas fa-receipt text-3xl mb-2 text-gray-300"></i>
              <p>${this.t('noPayments')}</p>
            </div>
          `}
        </div>
      </div>
    `;
  }

  attachAppEvents() {
    // Language selector
    document.getElementById('languageSelect').addEventListener('change', (e) => {
      this.setLanguage(e.target.value);
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
      this.logout();
    });

    // View-specific events
    if (this.currentView === 'dashboard') {
      this.attachDashboardEvents();
    } else if (this.currentView === 'addDebt') {
      this.attachDebtFormEvents();
    } else if (this.currentView === 'editDebt') {
      this.attachDebtFormEvents(true);
    } else if (this.currentView === 'debtDetail') {
      this.attachDebtDetailEvents();
    }
  }

  attachDashboardEvents() {
    document.getElementById('addDebtBtn').addEventListener('click', () => {
      this.currentView = 'addDebt';
      this.render();
    });

    // Debt tabs
    document.querySelectorAll('.debt-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        const type = e.currentTarget.dataset.type;
        const debts = this.debts.filter(d => d.type === type && d.status === 'active');
        
        document.querySelectorAll('.debt-tab').forEach(t => {
          t.classList.remove('border-red-600', 'text-red-600');
          t.classList.add('text-gray-600');
        });
        e.currentTarget.classList.add('border-red-600', 'text-red-600');
        e.currentTarget.classList.remove('text-gray-600');
        
        document.getElementById('debtsContainer').innerHTML = this.renderDebtsList(debts);
        this.attachDebtCardEvents();
      });
    });

    this.attachDebtCardEvents();
  }

  attachDebtCardEvents() {
    document.querySelectorAll('.debt-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const debtId = e.currentTarget.dataset.debtId;
        this.viewDebt(debtId);
      });
    });
  }

  attachDebtFormEvents(editing = false) {
    document.getElementById('debtForm').addEventListener('submit', (e) => {
      e.preventDefault();
      
      const debtData = {
        debtor_name: document.getElementById('debtorName').value,
        debtor_email: document.getElementById('debtorEmail').value,
        debtor_phone: document.getElementById('debtorPhone').value,
        description: document.getElementById('debtDescription').value,
        due_date: document.getElementById('debtDueDate').value || null
      };

      if (!editing) {
        debtData.type = document.getElementById('debtType').value;
        debtData.total_amount = parseFloat(document.getElementById('debtAmount').value);
        this.addDebt(debtData);
      } else {
        this.updateDebt(this.editingDebt.id, debtData);
      }
    });

    document.getElementById('cancelBtn').addEventListener('click', () => {
      if (editing) {
        this.editingDebt = null;
        this.currentView = 'debtDetail';
      } else {
        this.currentView = 'dashboard';
      }
      this.render();
    });
  }

  attachDebtDetailEvents() {
    document.getElementById('backBtn').addEventListener('click', () => {
      this.currentView = 'dashboard';
      this.currentDebt = null;
      this.render();
    });

    document.getElementById('editDebtBtn').addEventListener('click', () => {
      this.editingDebt = this.currentDebt;
      this.currentView = 'editDebt';
      this.render();
    });

    document.getElementById('deleteDebtBtn').addEventListener('click', () => {
      this.deleteDebt(this.currentDebt.id);
    });

    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
      paymentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const amount = parseFloat(document.getElementById('paymentAmount').value);
        const notes = document.getElementById('paymentNotes').value;
        this.addPayment(this.currentDebt.id, { amount, notes });
      });
    }
  }
}

// ============= INITIALIZE APP =============
const app = new AppState();
app.init();

// Add CSS styles
const style = document.createElement('style');
style.textContent = `
  .auth-tab.active {
    background-color: #DC2626;
    color: white;
  }
`;
document.head.appendChild(style);
