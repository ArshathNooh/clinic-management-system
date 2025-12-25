/**
 * Clinic Management System - Main Application Logic
 * Handles UI, routing, and service integration
 */

// ============================================
// Logger Utility
// ============================================
const Logger = {
  log: (message, data) => {
    console.log(`[LOG] ${new Date().toISOString()} - ${message}`, data || '');
  },
  info: (message, data) => {
    console.info(`[INFO] ${new Date().toISOString()} - ${message}`, data || '');
  },
  error: (message, error) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error || '');
  },
  warn: (message, data) => {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, data || '');
  }
};

window.Logger = Logger;

// ============================================
// Application State
// ============================================
const App = {
  currentPage: 'dashboard',
  currentUser: null,
  userRole: null,
  patients: [],
  tokens: [],
  prescriptions: [],
  bills: [],
  doctors: []
};

// ============================================
// DOM Elements
// ============================================
const elements = {
  loginScreen: document.getElementById('loginScreen'),
  dashboardScreen: document.getElementById('dashboardScreen'),
  loginForm: document.getElementById('loginForm'),
  registerForm: document.getElementById('registerForm'),
  showRegister: document.getElementById('showRegister'),
  showLogin: document.getElementById('showLogin'),
  loginError: document.getElementById('loginError'),
  registerError: document.getElementById('registerError'),
  registerRole: document.getElementById('registerRole'),
  specializationGroup: document.getElementById('specializationGroup'),
  sidebar: document.getElementById('sidebar'),
  sidebarToggle: document.getElementById('sidebarToggle'),
  mobileMenuToggle: document.getElementById('mobileMenuToggle'),
  navItems: document.querySelectorAll('.nav-item'),
  pageTitle: document.getElementById('pageTitle'),
  userName: document.getElementById('userName'),
  userRole: document.getElementById('userRole'),
  userProfileBtn: document.getElementById('userProfileBtn'),
  userDropdown: document.getElementById('userDropdown'),
  logoutBtn: document.getElementById('logoutBtn'),
  clinicName: document.getElementById('clinicName'),
  pages: {
    dashboard: document.getElementById('pageDashboard'),
    patients: document.getElementById('pagePatients'),
    tokens: document.getElementById('pageTokens'),
    appointments: document.getElementById('pageAppointments'),
    prescriptions: document.getElementById('pagePrescriptions'),
    billing: document.getElementById('pageBilling'),
    reports: document.getElementById('pageReports'),
    settings: document.getElementById('pageSettings')
  },
  totalPatients: document.getElementById('totalPatients'),
  todayTokens: document.getElementById('todayTokens'),
  todayRevenue: document.getElementById('todayRevenue'),
  pendingTokens: document.getElementById('pendingTokens'),
  todayTokensList: document.getElementById('todayTokensList'),
  patientsTableBody: document.getElementById('patientsTableBody'),
  patientSearch: document.getElementById('patientSearch'),
  addPatientBtn: document.getElementById('addPatientBtn'),
  tokensGrid: document.getElementById('tokensGrid'),
  generateTokenBtn: document.getElementById('generateTokenBtn'),
  refreshTokensBtn: document.getElementById('refreshTokensBtn'),
  prescriptionsTableBody: document.getElementById('prescriptionsTableBody'),
  prescriptionSearch: document.getElementById('prescriptionSearch'),
  addPrescriptionBtn: document.getElementById('addPrescriptionBtn'),
  billingTableBody: document.getElementById('billingTableBody'),
  billingSearch: document.getElementById('billingSearch'),
  createBillBtn: document.getElementById('createBillBtn')
};

// ============================================
// Initialize Application
// ============================================
function init() {
  Logger.info('Initializing Clinic Management System');
  authService.init();
  setupEventListeners();
  authService.onAuthStateChange((user, role) => {
    handleAuthStateChange(user, role);
  });
  
  // Load clinic name from localStorage
  const savedClinicName = localStorage.getItem('clinicName');
  if (savedClinicName) {
    elements.clinicName.textContent = savedClinicName;
  }
  
  Logger.info('Application initialized');
}

// ============================================
// Event Listeners Setup
// ============================================
function setupEventListeners() {
  // Login/Register
  elements.loginForm?.addEventListener('submit', handleLogin);
  elements.registerForm?.addEventListener('submit', handleRegister);
  elements.showRegister?.addEventListener('click', (e) => {
    e.preventDefault();
    elements.loginForm.classList.add('hidden');
    elements.registerForm.classList.remove('hidden');
  });
  elements.showLogin?.addEventListener('click', (e) => {
    e.preventDefault();
    elements.registerForm.classList.add('hidden');
    elements.loginForm.classList.remove('hidden');
  });
  
  // Role change handler
  elements.registerRole?.addEventListener('change', (e) => {
    if (e.target.value === 'doctor') {
      elements.specializationGroup.style.display = 'block';
    } else {
      elements.specializationGroup.style.display = 'none';
    }
  });
  
  // Navigation
  elements.navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigateToPage(item.dataset.page);
    });
  });
  
  // Sidebar toggle
  elements.sidebarToggle?.addEventListener('click', () => {
    elements.sidebar.classList.toggle('active');
  });
  elements.mobileMenuToggle?.addEventListener('click', () => {
    elements.sidebar.classList.toggle('active');
  });
  
  // User menu
  elements.userProfileBtn?.addEventListener('click', () => {
    elements.userDropdown.classList.toggle('active');
  });
  elements.logoutBtn?.addEventListener('click', handleLogout);
  
  document.addEventListener('click', (e) => {
    if (!elements.userProfileBtn?.contains(e.target) && !elements.userDropdown?.contains(e.target)) {
      elements.userDropdown?.classList.remove('active');
    }
  });
  
  // Patients
  elements.addPatientBtn?.addEventListener('click', () => openPatientModal());
  elements.patientSearch?.addEventListener('input', debounce(handlePatientSearch, 300));
  
  // Tokens
  elements.generateTokenBtn?.addEventListener('click', () => openTokenModal());
  elements.refreshTokensBtn?.addEventListener('click', () => loadTokens());
  
  // Prescriptions
  elements.addPrescriptionBtn?.addEventListener('click', () => openPrescriptionModal());
  elements.prescriptionSearch?.addEventListener('input', debounce(handlePrescriptionSearch, 300));
  
  // Billing
  elements.createBillBtn?.addEventListener('click', () => openBillingModal());
  elements.billingSearch?.addEventListener('input', debounce(handleBillingSearch, 300));
  
  // Settings
  document.getElementById('saveClinicNameBtn')?.addEventListener('click', () => {
    const name = document.getElementById('clinicNameInput').value;
    if (name) {
      localStorage.setItem('clinicName', name);
      elements.clinicName.textContent = name;
      alert('Clinic name saved!');
    }
  });
  
  // Modal listeners
  setupModalListeners();
}

// ============================================
// Authentication Handlers
// ============================================
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  
  Logger.info('Login attempt:', email);
  elements.loginError.textContent = '';
  
  const result = await authService.login(email, password);
  if (result.success) {
    Logger.info('Login successful');
  } else {
    elements.loginError.textContent = result.error;
    Logger.error('Login failed:', result.error);
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;
  const role = document.getElementById('registerRole').value;
  const name = document.getElementById('registerName').value;
  const specialization = document.getElementById('registerSpecialization').value;
  const phone = document.getElementById('registerPhone').value;
  
  Logger.info('Registration attempt:', email);
  elements.registerError.textContent = '';
  
  const result = await authService.register(email, password, role, {
    name,
    specialization,
    phone
  });
  
  if (result.success) {
    Logger.info('Registration successful');
    elements.registerForm.classList.add('hidden');
    elements.loginForm.classList.remove('hidden');
  } else {
    elements.registerError.textContent = result.error;
    Logger.error('Registration failed:', result.error);
  }
}

async function handleLogout() {
  Logger.info('Logout initiated');
  const result = await authService.logout();
  if (result.success) {
    Logger.info('Logout successful');
  }
}

function handleAuthStateChange(user, role) {
  App.currentUser = user;
  App.userRole = role;
  
  if (user) {
    elements.loginScreen.classList.remove('active');
    elements.dashboardScreen.classList.add('active');
    
    // Get user data
    firebase.firestore().collection('users').doc(user.uid).get().then(doc => {
      if (doc.exists) {
        const userData = doc.data();
        elements.userName.textContent = userData.name || user.email;
        elements.userRole.textContent = role || 'receptionist';
        
        // Update settings
        document.getElementById('settingsName').value = userData.name || '';
        document.getElementById('settingsEmail').value = user.email;
        document.getElementById('settingsRole').value = role || 'receptionist';
        if (role === 'doctor' && userData.specialization) {
          document.getElementById('settingsSpecializationGroup').style.display = 'block';
          document.getElementById('settingsSpecialization').value = userData.specialization;
        }
      }
    });
    
    updateUIForRole(role);
    loadInitialData();
  } else {
    elements.loginScreen.classList.add('active');
    elements.dashboardScreen.classList.remove('active');
    App.patients = [];
    App.tokens = [];
    App.prescriptions = [];
    App.bills = [];
  }
}

function updateUIForRole(role) {
  const isDoctor = role === 'doctor';
  const isReceptionist = role === 'receptionist';
  
  // Show/hide buttons based on role
  if (elements.addPrescriptionBtn) {
    elements.addPrescriptionBtn.style.display = isDoctor ? 'inline-flex' : 'none';
  }
}

// ============================================
// Navigation
// ============================================
function navigateToPage(page) {
  Logger.info(`Navigating to page: ${page}`);
  
  elements.navItems.forEach(item => {
    item.classList.remove('active');
    if (item.dataset.page === page) {
      item.classList.add('active');
    }
  });
  
  Object.values(elements.pages).forEach(pageEl => {
    if (pageEl) pageEl.classList.remove('active');
  });
  
  if (elements.pages[page]) {
    elements.pages[page].classList.add('active');
    const pageTitles = {
      dashboard: 'Dashboard',
      patients: 'Patients',
      tokens: 'Tokens',
      appointments: 'Appointments',
      prescriptions: 'Prescriptions',
      billing: 'Billing',
      reports: 'Reports',
      settings: 'Settings'
    };
    elements.pageTitle.textContent = pageTitles[page] || page;
    App.currentPage = page;
    loadPageData(page);
  }
  
  if (window.innerWidth <= 768) {
    elements.sidebar.classList.remove('active');
  }
}

// ============================================
// Data Loading
// ============================================
async function loadInitialData() {
  Logger.info('Loading initial data');
  await Promise.all([
    loadPatients(),
    loadTokens(),
    loadPrescriptions(),
    loadBills(),
    loadDoctors()
  ]);
  updateDashboard();
}

async function loadPageData(page) {
  switch (page) {
    case 'dashboard':
      updateDashboard();
      break;
    case 'patients':
      await loadPatients();
      renderPatients();
      break;
    case 'tokens':
      await loadTokens();
      renderTokens();
      break;
    case 'prescriptions':
      await loadPrescriptions();
      renderPrescriptions();
      break;
    case 'billing':
      await loadBills();
      renderBills();
      break;
    case 'reports':
      renderReports();
      break;
  }
}

async function loadPatients() {
  const result = await patientsService.getAllPatients();
  if (result.success) {
    App.patients = result.data;
    Logger.info(`Loaded ${App.patients.length} patients`);
  }
}

async function loadTokens() {
  const result = await tokensService.getTodayTokens();
  if (result.success) {
    App.tokens = result.data;
    Logger.info(`Loaded ${App.tokens.length} tokens`);
  }
}

async function loadPrescriptions() {
  const result = await prescriptionsService.getAllPrescriptions();
  if (result.success) {
    App.prescriptions = result.data;
    Logger.info(`Loaded ${App.prescriptions.length} prescriptions`);
  }
}

async function loadBills() {
  const result = await billingService.getAllBills();
  if (result.success) {
    App.bills = result.data;
    Logger.info(`Loaded ${App.bills.length} bills`);
  }
}

async function loadDoctors() {
  try {
    const snapshot = await firebase.firestore().collection('users')
      .where('role', '==', 'doctor')
      .get();
    App.doctors = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    Logger.info(`Loaded ${App.doctors.length} doctors`);
  } catch (error) {
    Logger.error('Error loading doctors:', error);
  }
}

// ============================================
// Dashboard
// ============================================
async function updateDashboard() {
  elements.totalPatients.textContent = App.patients.length;
  
  const tokenStats = await tokensService.getTokenStats();
  if (tokenStats.success) {
    elements.todayTokens.textContent = tokenStats.data.total;
    elements.pendingTokens.textContent = tokenStats.data.pending;
  }
  
  const billingStats = await billingService.getBillingStats();
  if (billingStats.success) {
    elements.todayRevenue.textContent = `$${billingStats.data.totalRevenue.toFixed(2)}`;
  }
  
  // Show today's tokens
  const todayTokens = App.tokens.slice(0, 10);
  if (todayTokens.length > 0) {
    let html = '<table class="data-table"><thead><tr><th>Token #</th><th>Patient</th><th>Status</th><th>Time</th></tr></thead><tbody>';
    todayTokens.forEach(token => {
      const patient = App.patients.find(p => p.id === token.patientId);
      const time = token.createdAt ? new Date(token.createdAt.toDate()).toLocaleTimeString() : '-';
      html += `<tr>
        <td>#${token.tokenNumber}</td>
        <td>${patient ? escapeHtml(patient.name) : 'N/A'}</td>
        <td><span class="badge-${getStatusBadgeClass(token.status)}">${token.status}</span></td>
        <td>${time}</td>
      </tr>`;
    });
    html += '</tbody></table>';
    elements.todayTokensList.innerHTML = html;
  } else {
    elements.todayTokensList.innerHTML = '<p class="text-center">No tokens for today</p>';
  }
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'completed': return 'success';
    case 'in-progress': return 'info';
    case 'pending': return 'warning';
    case 'cancelled': return 'danger';
    default: return 'info';
  }
}

// ============================================
// Patients Management
// ============================================
function renderPatients() {
  if (!elements.patientsTableBody) return;
  
  if (App.patients.length === 0) {
    elements.patientsTableBody.innerHTML = '<tr><td colspan="6" class="text-center">No patients found</td></tr>';
    return;
  }
  
  let html = '';
  App.patients.forEach(patient => {
    html += `<tr>
      <td>${escapeHtml(patient.name)}</td>
      <td>${escapeHtml(patient.phone || '-')}</td>
      <td>${patient.age || '-'}</td>
      <td>${escapeHtml(patient.gender || '-')}</td>
      <td>${escapeHtml(patient.bloodGroup || '-')}</td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="viewPatientHistory('${patient.id}')">History</button>
        <button class="btn btn-sm btn-primary" onclick="editPatient('${patient.id}')">Edit</button>
      </td>
    </tr>`;
  });
  
  elements.patientsTableBody.innerHTML = html;
}

async function handlePatientSearch() {
  const query = elements.patientSearch?.value.trim();
  if (!query) {
    await loadPatients();
    renderPatients();
    return;
  }
  
  const result = await patientsService.searchPatients(query);
  if (result.success) {
    App.patients = result.data;
    renderPatients();
  }
}

function openPatientModal(patientId = null) {
  const modal = document.getElementById('patientModal');
  const form = document.getElementById('patientForm');
  const title = document.getElementById('patientModalTitle');
  
  if (patientId) {
    const patient = App.patients.find(p => p.id === patientId);
    if (patient) {
      title.textContent = 'Edit Patient';
      document.getElementById('patientId').value = patient.id;
      document.getElementById('patientName').value = patient.name || '';
      document.getElementById('patientPhone').value = patient.phone || '';
      document.getElementById('patientEmail').value = patient.email || '';
      document.getElementById('patientAge').value = patient.age || '';
      document.getElementById('patientGender').value = patient.gender || '';
      document.getElementById('patientBloodGroup').value = patient.bloodGroup || '';
      document.getElementById('patientAddress').value = patient.address || '';
      document.getElementById('patientEmergencyContact').value = patient.emergencyContact || '';
      document.getElementById('patientAllergies').value = Array.isArray(patient.allergies) ? patient.allergies.join(', ') : '';
    }
  } else {
    title.textContent = 'Register Patient';
    form.reset();
    document.getElementById('patientId').value = '';
  }
  
  modal.classList.add('active');
}

async function handlePatientSubmit(e) {
  e.preventDefault();
  const patientId = document.getElementById('patientId').value;
  const allergies = document.getElementById('patientAllergies').value.split(',').map(a => a.trim()).filter(Boolean);
  
  const patientData = {
    name: document.getElementById('patientName').value,
    phone: document.getElementById('patientPhone').value,
    email: document.getElementById('patientEmail').value,
    age: document.getElementById('patientAge').value,
    gender: document.getElementById('patientGender').value,
    bloodGroup: document.getElementById('patientBloodGroup').value,
    address: document.getElementById('patientAddress').value,
    emergencyContact: document.getElementById('patientEmergencyContact').value,
    allergies: allergies
  };
  
  let result;
  if (patientId) {
    Logger.info(`Updating patient: ${patientId}`);
    result = await patientsService.updatePatient(patientId, patientData);
  } else {
    Logger.info('Registering new patient');
    result = await patientsService.registerPatient(patientData);
  }
  
  if (result.success) {
    document.getElementById('patientModal').classList.remove('active');
    await loadPatients();
    renderPatients();
    updateDashboard();
  } else {
    alert(result.error);
  }
}

async function viewPatientHistory(patientId) {
  const result = await patientsService.getPatientHistory(patientId);
  if (result.success) {
    const patient = App.patients.find(p => p.id === patientId);
    const modal = document.getElementById('historyModal');
    const title = document.getElementById('historyModalTitle');
    const content = document.getElementById('historyContent');
    
    title.textContent = `History - ${patient ? patient.name : 'Patient'}`;
    
    let html = '';
    
    // Tokens
    html += '<div class="history-section"><h4>Tokens</h4>';
    if (result.data.tokens.length > 0) {
      result.data.tokens.forEach(token => {
        html += `<div class="history-item">
          <div class="history-item-date">${token.createdAt ? new Date(token.createdAt.toDate()).toLocaleString() : ''}</div>
          <div>Token #${token.tokenNumber} - Status: ${token.status}</div>
        </div>`;
      });
    } else {
      html += '<p>No tokens found</p>';
    }
    html += '</div>';
    
    // Prescriptions
    html += '<div class="history-section"><h4>Prescriptions</h4>';
    if (result.data.prescriptions.length > 0) {
      result.data.prescriptions.forEach(pres => {
        html += `<div class="history-item">
          <div class="history-item-date">${pres.createdAt ? new Date(pres.createdAt.toDate()).toLocaleString() : ''}</div>
          <div><strong>Diagnosis:</strong> ${escapeHtml(pres.diagnosis)}</div>
          ${pres.medicines && pres.medicines.length > 0 ? `<div><strong>Medicines:</strong> ${escapeHtml(JSON.stringify(pres.medicines))}</div>` : ''}
        </div>`;
      });
    } else {
      html += '<p>No prescriptions found</p>';
    }
    html += '</div>';
    
    // Bills
    html += '<div class="history-section"><h4>Bills</h4>';
    if (result.data.bills.length > 0) {
      result.data.bills.forEach(bill => {
        html += `<div class="history-item">
          <div class="history-item-date">${bill.createdAt ? new Date(bill.createdAt.toDate()).toLocaleString() : ''}</div>
          <div><strong>Total:</strong> $${parseFloat(bill.total || 0).toFixed(2)} - Status: ${bill.paymentStatus}</div>
        </div>`;
      });
    } else {
      html += '<p>No bills found</p>';
    }
    html += '</div>';
    
    content.innerHTML = html;
    modal.classList.add('active');
  }
}

function editPatient(patientId) {
  openPatientModal(patientId);
}

// ============================================
// Tokens Management
// ============================================
function renderTokens() {
  if (!elements.tokensGrid) return;
  
  if (App.tokens.length === 0) {
    elements.tokensGrid.innerHTML = '<p class="text-center">No tokens for today</p>';
    return;
  }
  
  let html = '';
  App.tokens.forEach(token => {
    const patient = App.patients.find(p => p.id === token.patientId);
    html += `<div class="token-card ${token.status}">
      <div class="token-number">#${token.tokenNumber}</div>
      <div class="token-patient">${patient ? escapeHtml(patient.name) : 'N/A'}</div>
      <div class="token-status">${token.status}</div>
    </div>`;
  });
  
  elements.tokensGrid.innerHTML = html;
}

function openTokenModal() {
  const modal = document.getElementById('tokenModal');
  const form = document.getElementById('tokenForm');
  const patientSelect = document.getElementById('tokenPatient');
  const doctorSelect = document.getElementById('tokenDoctor');
  const doctorGroup = document.getElementById('tokenDoctorGroup');
  
  // Populate patient select
  let html = '<option value="">Select Patient</option>';
  App.patients.forEach(patient => {
    html += `<option value="${patient.id}">${escapeHtml(patient.name)} - ${escapeHtml(patient.phone)}</option>`;
  });
  patientSelect.innerHTML = html;
  
  // Populate doctor select if user is receptionist
  if (App.userRole === 'receptionist' && App.doctors.length > 0) {
    doctorGroup.style.display = 'block';
    let doctorHtml = '<option value="">Select Doctor (Optional)</option>';
    App.doctors.forEach(doctor => {
      doctorHtml += `<option value="${doctor.id}">${escapeHtml(doctor.name || doctor.email)}${doctor.specialization ? ' - ' + escapeHtml(doctor.specialization) : ''}</option>`;
    });
    doctorSelect.innerHTML = doctorHtml;
  } else if (App.userRole === 'doctor') {
    doctorGroup.style.display = 'none';
    // Auto-assign to current doctor
    doctorSelect.value = App.currentUser.uid;
  } else {
    doctorGroup.style.display = 'none';
  }
  
  modal.classList.add('active');
}

async function handleTokenSubmit(e) {
  e.preventDefault();
  const patientId = document.getElementById('tokenPatient').value;
  const doctorId = document.getElementById('tokenDoctor')?.value || null;
  
  if (!patientId) {
    alert('Please select a patient');
    return;
  }
  
  Logger.info('Generating token for patient:', patientId);
  const result = await tokensService.generateToken(patientId, doctorId || App.currentUser?.uid);
  
  if (result.success) {
    document.getElementById('tokenModal').classList.remove('active');
    document.getElementById('tokenForm').reset();
    await loadTokens();
    renderTokens();
    updateDashboard();
    alert(`Token #${result.tokenNumber} generated successfully!`);
  } else {
    alert(result.error);
  }
}

// ============================================
// Prescriptions Management
// ============================================
function renderPrescriptions() {
  if (!elements.prescriptionsTableBody) return;
  
  if (App.prescriptions.length === 0) {
    elements.prescriptionsTableBody.innerHTML = '<tr><td colspan="5" class="text-center">No prescriptions found</td></tr>';
    return;
  }
  
  let html = '';
  App.prescriptions.forEach(pres => {
    const patient = App.patients.find(p => p.id === pres.patientId);
    const doctor = App.doctors.find(d => d.id === pres.doctorId);
    const date = pres.createdAt ? new Date(pres.createdAt.toDate()).toLocaleDateString() : '-';
    
    html += `<tr>
      <td>${date}</td>
      <td>${patient ? escapeHtml(patient.name) : 'N/A'}</td>
      <td>${doctor ? escapeHtml(doctor.name || doctor.email) : 'N/A'}</td>
      <td>${escapeHtml(pres.diagnosis || '-')}</td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="viewPrescription('${pres.id}')">View</button>
        ${App.userRole === 'doctor' ? `<button class="btn btn-sm btn-primary" onclick="editPrescription('${pres.id}')">Edit</button>` : ''}
      </td>
    </tr>`;
  });
  
  elements.prescriptionsTableBody.innerHTML = html;
}

async function handlePrescriptionSearch() {
  const query = elements.prescriptionSearch?.value.trim();
  if (!query) {
    await loadPrescriptions();
    renderPrescriptions();
    return;
  }
  
  // Simple client-side search
  const filtered = App.prescriptions.filter(pres => {
    const patient = App.patients.find(p => p.id === pres.patientId);
    return pres.diagnosis?.toLowerCase().includes(query.toLowerCase()) ||
           patient?.name?.toLowerCase().includes(query.toLowerCase());
  });
  
  App.prescriptions = filtered;
  renderPrescriptions();
}

function openPrescriptionModal(prescriptionId = null, tokenId = null) {
  const modal = document.getElementById('prescriptionModal');
  const form = document.getElementById('prescriptionForm');
  const title = document.getElementById('prescriptionModalTitle');
  const patientSelect = document.getElementById('prescriptionPatient');
  const tokenInput = document.getElementById('prescriptionToken');
  
  // Populate patient select
  let html = '<option value="">Select Patient</option>';
  App.patients.forEach(patient => {
    html += `<option value="${patient.id}">${escapeHtml(patient.name)} - ${escapeHtml(patient.phone)}</option>`;
  });
  patientSelect.innerHTML = html;
  
  if (prescriptionId) {
    const pres = App.prescriptions.find(p => p.id === prescriptionId);
    if (pres) {
      title.textContent = 'Edit Prescription';
      document.getElementById('prescriptionId').value = pres.id;
      document.getElementById('prescriptionPatient').value = pres.patientId;
      document.getElementById('prescriptionTokenId').value = pres.tokenId || '';
      document.getElementById('prescriptionToken').value = pres.tokenId ? 'Token #' + (App.tokens.find(t => t.id === pres.tokenId)?.tokenNumber || '') : '';
      document.getElementById('prescriptionSymptoms').value = pres.symptoms || '';
      document.getElementById('prescriptionDiagnosis').value = pres.diagnosis || '';
      document.getElementById('prescriptionMedicines').value = Array.isArray(pres.medicines) ? pres.medicines.map(m => typeof m === 'string' ? m : `${m.name || ''} - ${m.dosage || ''} - ${m.duration || ''}`).join('\n') : '';
      document.getElementById('prescriptionTests').value = Array.isArray(pres.tests) ? pres.tests.join(', ') : '';
      document.getElementById('prescriptionNotes').value = pres.notes || '';
      document.getElementById('prescriptionFollowUp').value = pres.followUpDate ? formatDateInput(pres.followUpDate.toDate()) : '';
    }
  } else {
    title.textContent = 'Add Prescription';
    form.reset();
    document.getElementById('prescriptionId').value = '';
    document.getElementById('prescriptionTokenId').value = tokenId || '';
    
    if (tokenId) {
      const token = App.tokens.find(t => t.id === tokenId);
      if (token) {
        document.getElementById('prescriptionPatient').value = token.patientId;
        document.getElementById('prescriptionToken').value = 'Token #' + token.tokenNumber;
        patientSelect.disabled = true;
      }
    }
  }
  
  modal.classList.add('active');
}

async function handlePrescriptionSubmit(e) {
  e.preventDefault();
  const prescriptionId = document.getElementById('prescriptionId').value;
  const medicinesText = document.getElementById('prescriptionMedicines').value;
  const testsText = document.getElementById('prescriptionTests').value;
  
  // Parse medicines (format: Name - Dosage - Duration)
  const medicines = medicinesText.split('\n').filter(line => line.trim()).map(line => {
    const parts = line.split(' - ');
    return {
      name: parts[0]?.trim() || '',
      dosage: parts[1]?.trim() || '',
      duration: parts[2]?.trim() || ''
    };
  });
  
  const tests = testsText.split(',').map(t => t.trim()).filter(Boolean);
  
  const prescriptionData = {
    patientId: document.getElementById('prescriptionPatient').value,
    doctorId: App.currentUser.uid,
    tokenId: document.getElementById('prescriptionTokenId').value || null,
    symptoms: document.getElementById('prescriptionSymptoms').value,
    diagnosis: document.getElementById('prescriptionDiagnosis').value,
    medicines: medicines,
    tests: tests,
    notes: document.getElementById('prescriptionNotes').value,
    followUpDate: document.getElementById('prescriptionFollowUp').value || null
  };
  
  let result;
  if (prescriptionId) {
    Logger.info(`Updating prescription: ${prescriptionId}`);
    result = await prescriptionsService.updatePrescription(prescriptionId, prescriptionData);
  } else {
    Logger.info('Creating new prescription');
    result = await prescriptionsService.createPrescription(prescriptionData);
    
    // Update token status to completed
    if (prescriptionData.tokenId) {
      await tokensService.updateTokenStatus(prescriptionData.tokenId, 'completed');
    }
  }
  
  if (result.success) {
    document.getElementById('prescriptionModal').classList.remove('active');
    document.getElementById('prescriptionForm').reset();
    await loadPrescriptions();
    await loadTokens();
    renderPrescriptions();
    renderTokens();
  } else {
    alert(result.error);
  }
}

function viewPrescription(prescriptionId) {
  const pres = App.prescriptions.find(p => p.id === prescriptionId);
  if (pres) {
    const patient = App.patients.find(p => p.id === pres.patientId);
    const medicines = Array.isArray(pres.medicines) ? pres.medicines.map(m => 
      typeof m === 'string' ? m : `${m.name || ''} - ${m.dosage || ''} - ${m.duration || ''}`
    ).join('\n') : 'None';
    
    alert(`Prescription Details:\n\nPatient: ${patient ? patient.name : 'N/A'}\nDiagnosis: ${pres.diagnosis}\nSymptoms: ${pres.symptoms || 'N/A'}\nMedicines:\n${medicines}\nTests: ${Array.isArray(pres.tests) ? pres.tests.join(', ') : 'None'}\nNotes: ${pres.notes || 'None'}`);
  }
}

function editPrescription(prescriptionId) {
  openPrescriptionModal(prescriptionId);
}

// ============================================
// Billing Management
// ============================================
function renderBills() {
  if (!elements.billingTableBody) return;
  
  if (App.bills.length === 0) {
    elements.billingTableBody.innerHTML = '<tr><td colspan="6" class="text-center">No bills found</td></tr>';
    return;
  }
  
  let html = '';
  App.bills.forEach((bill, index) => {
    const patient = App.patients.find(p => p.id === bill.patientId);
    const date = bill.createdAt ? new Date(bill.createdAt.toDate()).toLocaleDateString() : '-';
    const statusClass = bill.paymentStatus === 'paid' ? 'success' : bill.paymentStatus === 'pending' ? 'warning' : 'info';
    
    html += `<tr>
      <td>#${index + 1}</td>
      <td>${patient ? escapeHtml(patient.name) : 'N/A'}</td>
      <td>${date}</td>
      <td>$${parseFloat(bill.total || 0).toFixed(2)}</td>
      <td><span class="badge-${statusClass}">${bill.paymentStatus}</span></td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="viewBill('${bill.id}')">View</button>
        <button class="btn btn-sm btn-primary" onclick="updateBillStatus('${bill.id}')">Update Status</button>
      </td>
    </tr>`;
  });
  
  elements.billingTableBody.innerHTML = html;
}

async function handleBillingSearch() {
  const query = elements.billingSearch?.value.trim();
  if (!query) {
    await loadBills();
    renderBills();
    return;
  }
  
  // Simple client-side search
  const filtered = App.bills.filter(bill => {
    const patient = App.patients.find(p => p.id === bill.patientId);
    return patient?.name?.toLowerCase().includes(query.toLowerCase());
  });
  
  App.bills = filtered;
  renderBills();
}

function openBillingModal(billId = null, tokenId = null) {
  const modal = document.getElementById('billingModal');
  const form = document.getElementById('billingForm');
  const title = document.getElementById('billingModalTitle');
  const patientSelect = document.getElementById('billPatient');
  const tokenInput = document.getElementById('billToken');
  
  // Populate patient select
  let html = '<option value="">Select Patient</option>';
  App.patients.forEach(patient => {
    html += `<option value="${patient.id}">${escapeHtml(patient.name)} - ${escapeHtml(patient.phone)}</option>`;
  });
  patientSelect.innerHTML = html;
  
  if (billId) {
    const bill = App.bills.find(b => b.id === billId);
    if (bill) {
      title.textContent = 'Edit Bill';
      // Populate form with bill data
      // Implementation for editing bills
    }
  } else {
    title.textContent = 'Create Bill';
    form.reset();
    document.getElementById('billId').value = '';
    document.getElementById('billTax').value = '0';
    document.getElementById('billDiscount').value = '0';
    
    if (tokenId) {
      const token = App.tokens.find(t => t.id === tokenId);
      if (token) {
        document.getElementById('billPatient').value = token.patientId;
        tokenInput.value = 'Token #' + token.tokenNumber;
        patientSelect.disabled = true;
      }
    }
  }
  
  modal.classList.add('active');
}

function addBillItem() {
  const container = document.getElementById('billItemsContainer');
  const item = document.createElement('div');
  item.className = 'bill-item';
  item.innerHTML = `
    <input type="text" class="bill-item-name" placeholder="Item name" required>
    <input type="text" class="bill-item-desc" placeholder="Description">
    <input type="number" class="bill-item-price" placeholder="Price" step="0.01" required>
    <input type="number" class="bill-item-qty" placeholder="Qty" value="1" min="1" required>
    <button type="button" class="btn btn-danger btn-sm remove-item">Remove</button>
  `;
  container.appendChild(item);
  
  item.querySelector('.remove-item').addEventListener('click', () => item.remove());
  item.querySelectorAll('input').forEach(input => {
    input.addEventListener('input', calculateBillTotal);
  });
}

function calculateBillTotal() {
  const items = document.querySelectorAll('.bill-item');
  let subtotal = 0;
  
  items.forEach(item => {
    const price = parseFloat(item.querySelector('.bill-item-price').value) || 0;
    const qty = parseInt(item.querySelector('.bill-item-qty').value) || 1;
    subtotal += price * qty;
  });
  
  const tax = parseFloat(document.getElementById('billTax').value) || 0;
  const discount = parseFloat(document.getElementById('billDiscount').value) || 0;
  const total = subtotal + tax - discount;
  
  document.getElementById('billTotal').value = total.toFixed(2);
}

async function handleBillingSubmit(e) {
  e.preventDefault();
  const billId = document.getElementById('billId').value;
  const items = [];
  
  document.querySelectorAll('.bill-item').forEach(item => {
    items.push({
      name: item.querySelector('.bill-item-name').value,
      description: item.querySelector('.bill-item-desc').value,
      price: item.querySelector('.bill-item-price').value,
      quantity: item.querySelector('.bill-item-qty').value
    });
  });
  
  if (items.length === 0) {
    alert('Please add at least one item');
    return;
  }
  
  const billData = {
    patientId: document.getElementById('billPatient').value,
    items: items,
    tax: document.getElementById('billTax').value,
    discount: document.getElementById('billDiscount').value,
    paymentStatus: document.getElementById('billPaymentStatus').value,
    paymentMethod: document.getElementById('billPaymentMethod').value,
    notes: document.getElementById('billNotes').value
  };
  
  Logger.info('Creating bill');
  const result = await billingService.createBill(billData);
  
  if (result.success) {
    document.getElementById('billingModal').classList.remove('active');
    document.getElementById('billingForm').reset();
    await loadBills();
    renderBills();
    updateDashboard();
  } else {
    alert(result.error);
  }
}

function viewBill(billId) {
  const bill = App.bills.find(b => b.id === billId);
  if (bill) {
    const patient = App.patients.find(p => p.id === bill.patientId);
    let itemsText = bill.items.map(item => 
      `${item.name} x${item.quantity} - $${parseFloat(item.price).toFixed(2)}`
    ).join('\n');
    
    alert(`Bill Details:\n\nPatient: ${patient ? patient.name : 'N/A'}\n\nItems:\n${itemsText}\n\nSubtotal: $${parseFloat(bill.subtotal || 0).toFixed(2)}\nTax: $${parseFloat(bill.tax || 0).toFixed(2)}\nDiscount: $${parseFloat(bill.discount || 0).toFixed(2)}\nTotal: $${parseFloat(bill.total || 0).toFixed(2)}\n\nStatus: ${bill.paymentStatus}`);
  }
}

async function updateBillStatus(billId) {
  const bill = App.bills.find(b => b.id === billId);
  if (!bill) return;
  
  const status = prompt('Enter payment status (pending/paid/partial):', bill.paymentStatus);
  if (!status) return;
  
  const method = prompt('Enter payment method (Cash/Card/Online):', bill.paymentMethod || '');
  
  const result = await billingService.updatePaymentStatus(billId, status, method);
  if (result.success) {
    await loadBills();
    renderBills();
    updateDashboard();
  } else {
    alert(result.error);
  }
}

// ============================================
// Reports
// ============================================
function renderReports() {
  // Patient statistics
  const patientStats = document.getElementById('patientStatsChart');
  if (patientStats) {
    const maleCount = App.patients.filter(p => p.gender === 'Male').length;
    const femaleCount = App.patients.filter(p => p.gender === 'Female').length;
    patientStats.innerHTML = `
      <p>Total Patients: ${App.patients.length}</p>
      <p>Male: ${maleCount}</p>
      <p>Female: ${femaleCount}</p>
    `;
  }
  
  // Revenue report
  const revenueReport = document.getElementById('revenueReportChart');
  if (revenueReport) {
    const totalRevenue = App.bills.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + (b.total || 0), 0);
    const pendingAmount = App.bills.filter(b => b.paymentStatus === 'pending').reduce((sum, b) => sum + (b.total || 0), 0);
    revenueReport.innerHTML = `
      <p>Total Revenue: $${totalRevenue.toFixed(2)}</p>
      <p>Pending Amount: $${pendingAmount.toFixed(2)}</p>
      <p>Total Bills: ${App.bills.length}</p>
    `;
  }
  
  // Token statistics
  const tokenStats = document.getElementById('tokenStatsChart');
  if (tokenStats) {
    const pending = App.tokens.filter(t => t.status === 'pending').length;
    const inProgress = App.tokens.filter(t => t.status === 'in-progress').length;
    const completed = App.tokens.filter(t => t.status === 'completed').length;
    tokenStats.innerHTML = `
      <p>Today's Tokens: ${App.tokens.length}</p>
      <p>Pending: ${pending}</p>
      <p>In Progress: ${inProgress}</p>
      <p>Completed: ${completed}</p>
    `;
  }
}

// ============================================
// Modal Setup
// ============================================
function setupModalListeners() {
  // Patient modal
  document.getElementById('patientForm')?.addEventListener('submit', handlePatientSubmit);
  document.getElementById('closePatientModal')?.addEventListener('click', () => {
    document.getElementById('patientModal').classList.remove('active');
  });
  document.getElementById('cancelPatientBtn')?.addEventListener('click', () => {
    document.getElementById('patientModal').classList.remove('active');
  });
  
  // Token modal
  document.getElementById('tokenForm')?.addEventListener('submit', handleTokenSubmit);
  document.getElementById('closeTokenModal')?.addEventListener('click', () => {
    document.getElementById('tokenModal').classList.remove('active');
  });
  document.getElementById('cancelTokenBtn')?.addEventListener('click', () => {
    document.getElementById('tokenModal').classList.remove('active');
  });
  
  // Prescription modal
  document.getElementById('prescriptionForm')?.addEventListener('submit', handlePrescriptionSubmit);
  document.getElementById('closePrescriptionModal')?.addEventListener('click', () => {
    document.getElementById('prescriptionModal').classList.remove('active');
  });
  document.getElementById('cancelPrescriptionBtn')?.addEventListener('click', () => {
    document.getElementById('prescriptionModal').classList.remove('active');
  });
  
  // Billing modal
  document.getElementById('billingForm')?.addEventListener('submit', handleBillingSubmit);
  document.getElementById('closeBillingModal')?.addEventListener('click', () => {
    document.getElementById('billingModal').classList.remove('active');
  });
  document.getElementById('cancelBillingBtn')?.addEventListener('click', () => {
    document.getElementById('billingModal').classList.remove('active');
  });
  document.getElementById('addBillItemBtn')?.addEventListener('click', addBillItem);
  document.getElementById('billTax')?.addEventListener('input', calculateBillTotal);
  document.getElementById('billDiscount')?.addEventListener('input', calculateBillTotal);
  
  // History modal
  document.getElementById('closeHistoryModal')?.addEventListener('click', () => {
    document.getElementById('historyModal').classList.remove('active');
  });
  
  // Initialize first bill item
  if (document.getElementById('billItemsContainer')) {
    addBillItem();
  }
}

// ============================================
// Utility Functions
// ============================================
function escapeHtml(text) {
  if (text == null) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

function formatDateInput(date) {
  if (!date) return '';
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Make functions available globally
window.viewPatientHistory = viewPatientHistory;
window.editPatient = editPatient;
window.viewPrescription = viewPrescription;
window.editPrescription = editPrescription;
window.viewBill = viewBill;
window.updateBillStatus = updateBillStatus;

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

