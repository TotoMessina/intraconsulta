// -------------------------------------------------------------
// UNLaM Intraconsulta - Premium Web Application Logic
// -------------------------------------------------------------

// Academic History Data (Exactly matching screenshots)
const defaultAcademicHistoryData = [
  { codigo: "00911", materia: "COMPUTACION NIVEL I", origen: "Promoción", acta: "1946/2023", fecha: "17/07/2023", nota: "7" },
  { codigo: "03622", materia: "ANALISIS MATEMATICO I", origen: "Equivalencia", acta: "0293/2023", fecha: "28/09/2023", nota: "-" },
  { codigo: "03623", materia: "PROGRAMACION INICIAL", origen: "Equivalencia", acta: "0293/2023", fecha: "28/09/2023", nota: "8" },
  { codigo: "03629", materia: "PROGRAMACION ESTRUCTURADA BASICA", origen: "Equivalencia", acta: "0293/2023", fecha: "28/09/2023", nota: "8" },
  { codigo: "03632", materia: "INTRODUCCION A LOS PROYECTOS INFORMATICOS", origen: "Equivalencia", acta: "0293/2023", fecha: "28/09/2023", nota: "-" },
  { codigo: "03633", materia: "ANALISIS MATEMATICO II", origen: "Equivalencia", acta: "0293/2023", fecha: "28/09/2023", nota: "-" },
  { codigo: "00901", materia: "INGLES NIVEL I", origen: "Promoción", acta: "1962/2024", fecha: "13/07/2024", nota: "10" },
  { codigo: "03621", materia: "MATEMATICA DISCRETA", origen: "Examen", acta: "1257/2024", fecha: "23/07/2024", nota: "6" },
  { codigo: "03628", materia: "FISICA I", origen: "Promoción", acta: "3914/2024", fecha: "30/11/2024", nota: "7" },
  { codigo: "03639", materia: "ANALISIS MATEMATICO III", origen: "Promoción", acta: "3993/2024", fecha: "30/11/2024", nota: "8" }
];

// Load persistent data or initialize with defaults
const savedAcademicData = localStorage.getItem('unlam_historia_academica');
const academicHistoryData = savedAcademicData ? JSON.parse(savedAcademicData) : [...defaultAcademicHistoryData];

// App State
const appState = {
  isLoggedIn: false,
  currentSubview: 'dashboard', // 'dashboard' or 'historia'
  filters: {
    search: '',
    origen: 'todos',
    estado: 'todos'
  }
};

// DOM Elements
const elements = {
  app: document.getElementById('app'),
  
  // Views
  viewLogin: document.getElementById('view-login'),
  viewPortal: document.getElementById('view-portal'),
  subviewDashboard: document.getElementById('subview-dashboard'),
  subviewHistoria: document.getElementById('subview-historia'),
  
  // Navigation elements
  btnHeaderRegister: document.getElementById('btn-header-register'),
  btnDropdownLogout: document.getElementById('btn-dropdown-logout'),
  btnDownloadApp: document.getElementById('btn-download-app'),
  profileTrigger: document.getElementById('profile-menu-trigger'),
  profileDropdown: document.getElementById('profile-dropdown-content'),
  
  // Sub navigation
  subnavPrincipal: document.getElementById('subnav-principal'),
  subnavMatriculaTrigger: document.getElementById('subnav-matricula-trigger'),
  btnSubmenuHistoria: document.getElementById('btn-submenu-historia'),
  
  // Sidebar navigation
  sideLinkCursadas: document.getElementById('side-link-cursadas'),
  sideLinkFinales: document.getElementById('side-link-finales'),
  sideLinkHistoria: document.getElementById('side-link-historia'),
  sideLinkLogout: document.getElementById('side-link-logout'),
  
  // Guest Nav Links
  navGuestInicio: document.getElementById('nav-guest-inicio'),
  
  // Student Nav Links
  navStudentInicio: document.getElementById('nav-student-inicio'),
  
  // Login Form
  formLogin: document.getElementById('form-login'),
  btnSubmitLogin: document.getElementById('btn-login-submit'),
  btnLoginRegister: document.getElementById('btn-login-register'),
  
  // Accordion
  accordionCarrera: document.getElementById('accordion-carrera'),
  accordionHeader: document.getElementById('accordion-carrera-header'),
  subjectsCounter: document.getElementById('subjects-counter'),
  accordionBody: document.querySelector('#accordion-carrera .accordion-body'),
  
  // History table & filters
  tableBody: document.getElementById('academic-table-body'),
  btnToggleFilters: document.getElementById('btn-toggle-filters'),
  filtersPanel: document.getElementById('filters-panel'),
  filterSearch: document.getElementById('filter-search'),
  filterOrigen: document.getElementById('filter-origen'),
  filterEstado: document.getElementById('filter-estado'),
  btnClearFilters: document.getElementById('btn-clear-filters'),
  btnDescargarPdf: document.getElementById('btn-descargar-pdf'),
  
  // Editor Modal Elements
  sideLinkSimulacion: document.getElementById('side-link-simulacion'),
  modalEditor: document.getElementById('modal-editor'),
  btnCloseEditorModal: document.getElementById('btn-close-editor-modal'),
  editorTableBody: document.getElementById('editor-table-body'),
  btnEditorAddSubject: document.getElementById('btn-editor-add-subject'),
  btnEditorReset: document.getElementById('btn-editor-reset'),
  btnEditorCancel: document.getElementById('btn-editor-cancel'),
  btnEditorSave: document.getElementById('btn-editor-save')
};

// -------------------------------------------------------------
// INITIALIZATION
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  renderAcademicHistory();
  
  // Set print date for official look in PDF
  const today = new Date().toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
  elements.accordionBody.setAttribute('data-date', today);
});

// -------------------------------------------------------------
// EVENT LISTENERS Setup
// -------------------------------------------------------------
function setupEventListeners() {
  // Login Form
  elements.formLogin.addEventListener('submit', handleLogin);
  
  // Profile dropdown toggles
  elements.profileTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    elements.profileTrigger.classList.toggle('open');
    elements.profileDropdown.classList.toggle('show');
  });
  
  // Subnav Matrícula dropdown toggle
  elements.subnavMatriculaTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const dropdown = elements.subnavMatriculaTrigger.nextElementSibling;
    dropdown.classList.toggle('show');
  });
  
  // Document level click listener to close dropdowns when clicking outside
  document.addEventListener('click', () => {
    closeAllDropdowns();
  });
  
  // Logout triggers
  elements.btnDropdownLogout.addEventListener('click', handleLogout);
  elements.sideLinkLogout.addEventListener('click', handleLogout);
  
  // Navigation: Sub-nav links
  elements.subnavPrincipal.addEventListener('click', (e) => {
    e.preventDefault();
    switchSubview('dashboard');
  });
  
  elements.btnSubmenuHistoria.addEventListener('click', (e) => {
    e.preventDefault();
    switchSubview('historia');
    closeAllDropdowns();
  });
  
  // Auxiliary Buttons (Simulation alerts)
  elements.btnHeaderRegister.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Operación Simulada: El portal de pre-registración para ingresantes estará disponible del 1 al 15 del próximo mes.');
  });

  elements.btnLoginRegister.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Operación Simulada: Redirigiendo al formulario de pre-inscripción institucional de la UNLaM...');
  });

  elements.btnDownloadApp.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Operación Simulada: Descargando "UNLaM Móvil" para dispositivos móviles (APK / App Store)...');
  });
  
  // Navigation: Sidebar links
  elements.sideLinkHistoria.addEventListener('click', (e) => {
    e.preventDefault();
    switchSubview('historia');
  });
  
  elements.sideLinkCursadas.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Operación Simulada: Las inscripciones a cursadas se habilitarán en el próximo ciclo lectivo.');
  });
  
  elements.sideLinkFinales.addEventListener('click', (e) => {
    e.preventDefault();
    alert('Operación Simulada: Las inscripciones a exámenes finales se habilitarán en el período de llamado oficial.');
  });
  
  // Navigation: Top Nav links
  elements.navStudentInicio.addEventListener('click', (e) => {
    e.preventDefault();
    switchSubview('dashboard');
  });
  
  // Accordion Header Toggle
  elements.accordionHeader.addEventListener('click', () => {
    elements.accordionCarrera.classList.toggle('open');
  });
  
  // Filter panel toggle
  elements.btnToggleFilters.addEventListener('click', () => {
    elements.filtersPanel.classList.toggle('show');
    const isVisible = elements.filtersPanel.classList.contains('show');
    elements.btnToggleFilters.classList.toggle('active', isVisible);
    elements.btnToggleFilters.querySelector('span').textContent = isVisible ? 'Ocultar filtros' : 'Mostrar filtros';
  });
  
  // Filter Inputs
  elements.filterSearch.addEventListener('input', (e) => {
    appState.filters.search = e.target.value;
    renderAcademicHistory();
  });
  
  elements.filterOrigen.addEventListener('change', (e) => {
    appState.filters.origen = e.target.value;
    renderAcademicHistory();
  });
  
  elements.filterEstado.addEventListener('change', (e) => {
    appState.filters.estado = e.target.value;
    renderAcademicHistory();
  });
  
  elements.btnClearFilters.addEventListener('click', () => {
    elements.filterSearch.value = '';
    elements.filterOrigen.value = 'todos';
    elements.filterEstado.value = 'todos';
    appState.filters = { search: '', origen: 'todos', estado: 'todos' };
    renderAcademicHistory();
  });
  
  // PDF download
  elements.btnDescargarPdf.addEventListener('click', () => {
    // Make sure accordion is expanded before printing
    elements.accordionCarrera.classList.add('open');
    setTimeout(() => {
      window.print();
    }, 100);
  });

  // Open editor modal (the simulated Change/Simulate Career button)
  elements.sideLinkSimulacion.addEventListener('click', (e) => {
    e.preventDefault();
    openEditorModal();
  });
  
  // Close buttons
  elements.btnCloseEditorModal.addEventListener('click', closeEditorModal);
  elements.btnEditorCancel.addEventListener('click', closeEditorModal);
  
  // Modal save/reset/add subject
  elements.btnEditorAddSubject.addEventListener('click', addNewEditorRow);
  elements.btnEditorReset.addEventListener('click', handleResetDefaultData);
  elements.btnEditorSave.addEventListener('click', handleSaveEditorChanges);
}

// -------------------------------------------------------------
// EVENT HANDLERS
// -------------------------------------------------------------

function closeAllDropdowns() {
  elements.profileTrigger.classList.remove('open');
  elements.profileDropdown.classList.remove('show');
  
  const subnavDropdowns = document.querySelectorAll('.sub-dropdown-menu');
  subnavDropdowns.forEach(dropdown => dropdown.classList.remove('show'));
}

function handleLogin(e) {
  e.preventDefault();
  
  // Premium micro-animation: Change button text to loading state
  elements.btnSubmitLogin.disabled = true;
  elements.btnSubmitLogin.innerHTML = `
    <svg class="spinner" viewBox="0 0 50 50" width="20" height="20" style="animation: rotate 1.5s linear infinite; margin-right: 8px;">
      <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="80, 200" stroke-dashoffset="0" style="stroke-linecap: round; color: white;" />
    </svg>
    Ingresando...
  `;
  
  // Style for spinner rotation
  const styleSheet = document.createElement("style");
  styleSheet.type = "text/css";
  styleSheet.innerText = `
    @keyframes rotate { 100% { transform: rotate(360deg); } }
  `;
  document.head.appendChild(styleSheet);
  
  // Simulate network check delay for satisfying premium feel
  setTimeout(() => {
    appState.isLoggedIn = true;
    
    // Toggle login screen to portal dashboard
    elements.app.classList.remove('guest-mode');
    elements.app.classList.add('student-mode');
    
    elements.viewLogin.classList.remove('active');
    elements.viewPortal.classList.add('active');
    
    // Set view to Dashboard
    switchSubview('dashboard');
    
    // Reset button
    elements.btnSubmitLogin.disabled = false;
    elements.btnSubmitLogin.textContent = 'Ingresar';
  }, 600);
}

function handleLogout(e) {
  e.preventDefault();
  
  if (confirm('¿Está seguro de que desea salir del sistema?')) {
    appState.isLoggedIn = false;
    
    // Transition back to guest mode
    elements.app.classList.remove('student-mode');
    elements.app.classList.add('guest-mode');
    
    elements.viewPortal.classList.remove('active');
    elements.viewLogin.classList.add('active');
    
    // Reset sub-view states
    closeAllDropdowns();
  }
}

function switchSubview(subviewName) {
  appState.currentSubview = subviewName;
  
  // Remove active state from subviews
  elements.subviewDashboard.classList.remove('active');
  elements.subviewHistoria.classList.remove('active');
  
  // Remove active classes from sidebar links
  document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
  
  // Remove active from subnav items
  elements.subnavPrincipal.classList.remove('active');
  elements.subnavMatriculaTrigger.classList.remove('active');
  
  if (subviewName === 'dashboard') {
    elements.subviewDashboard.classList.add('active');
    elements.subnavPrincipal.classList.add('active');
  } else if (subviewName === 'historia') {
    elements.subviewHistoria.classList.add('active');
    elements.sideLinkHistoria.classList.add('active');
    elements.subnavMatriculaTrigger.classList.add('active');
  }
}

// -------------------------------------------------------------
// DATA RENDERING
// -------------------------------------------------------------
function renderAcademicHistory() {
  const tbody = elements.tableBody;
  tbody.innerHTML = '';
  
  // Apply search and select filters
  const filteredData = academicHistoryData.filter(materia => {
    // 1. Search Query Filter (Matches name or code)
    const matchesSearch = materia.materia.toLowerCase().includes(appState.filters.search.toLowerCase()) ||
                          materia.codigo.includes(appState.filters.search);
    
    // 2. Origin Filter
    let matchesOrigen = false;
    if (appState.filters.origen === 'todos') {
      matchesOrigen = true;
    } else if (appState.filters.origen === 'promocion' && materia.origen === 'Promoción') {
      matchesOrigen = true;
    } else if (appState.filters.origen === 'equivalencia' && materia.origen === 'Equivalencia') {
      matchesOrigen = true;
    } else if (appState.filters.origen === 'examen' && materia.origen === 'Examen') {
      matchesOrigen = true;
    }
    
    // 3. Grade/Status Filter
    let matchesEstado = false;
    if (appState.filters.estado === 'todos') {
      matchesEstado = true;
    } else if (appState.filters.estado === 'aprobadas') {
      // Notes with numeric values 4 to 10
      const notaNum = parseInt(materia.nota, 10);
      matchesEstado = !isNaN(notaNum) && notaNum >= 4;
    } else if (appState.filters.estado === 'equivalencia-sin-nota') {
      // Notes marked as "-"
      matchesEstado = materia.nota === '-';
    }
    
    return matchesSearch && matchesOrigen && matchesEstado;
  });
  
  // Update subjects counter
  const totalCount = filteredData.length;
  elements.subjectsCounter.textContent = `${totalCount} materia${totalCount !== 1 ? 's' : ''}`;
  
  if (filteredData.length === 0) {
    // Render "No results" row
    const tr = document.createElement('tr');
    tr.className = 'no-results-row';
    tr.innerHTML = `
      <td colspan="6">
        <div class="no-results-container">
          <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.5" style="color: var(--text-light)">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="8" y1="11" x2="14" y2="11" />
          </svg>
          <span class="no-results-text">No se encontraron materias que coincidan con los filtros</span>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
    return;
  }
  
  // Render Rows
  filteredData.forEach(row => {
    const tr = document.createElement('tr');
    
    // Origin tag CSS helper
    let originClass = 'origin-tag';
    if (row.origen === 'Promoción') originClass += ' origin-promocion';
    else if (row.origen === 'Equivalencia') originClass += ' origin-equivalencia';
    else if (row.origen === 'Examen') originClass += ' origin-examen';
    
    // Grade tag helper (with golden star for 10)
    let gradeClass = 'grade-badge';
    let gradeContent = row.nota;
    
    if (row.nota === '10') {
      gradeClass += ' grade-perfect';
      gradeContent = `10`;
    } else if (row.nota === '-') {
      gradeClass += ' grade-none';
    } else {
      gradeClass += ' grade-pass';
    }
    
    tr.innerHTML = `
      <td>${row.codigo}</td>
      <td>${row.materia}</td>
      <td>
        <span class="${originClass}">${row.origen}</span>
      </td>
      <td>${row.acta}</td>
      <td>${row.fecha}</td>
      <td>
        <span class="${gradeClass}">${gradeContent}</span>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// -------------------------------------------------------------
// MODAL EDITOR FUNCTIONS
// -------------------------------------------------------------
let editorTempData = [];

function openEditorModal() {
  editorTempData = JSON.parse(JSON.stringify(academicHistoryData));
  renderEditorTable();
  elements.modalEditor.classList.add('show');
}

function closeEditorModal() {
  elements.modalEditor.classList.remove('show');
  editorTempData = [];
}

function renderEditorTable() {
  const tbody = elements.editorTableBody;
  tbody.innerHTML = '';
  
  if (editorTempData.length === 0) {
    tbody.innerHTML = `
      <tr class="no-results-row">
        <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 20px;">
          No hay materias cargadas. Presiona "Agregar Materia".
        </td>
      </tr>
    `;
    return;
  }
  
  editorTempData.forEach((item, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <input type="text" class="edit-codigo" value="${item.codigo}" placeholder="00000" maxlength="8">
      </td>
      <td>
        <input type="text" class="edit-materia" value="${item.materia}" placeholder="Nombre de materia">
      </td>
      <td>
        <select class="edit-origen">
          <option value="Promoción" ${item.origen === 'Promoción' ? 'selected' : ''}>Promoción</option>
          <option value="Equivalencia" ${item.origen === 'Equivalencia' ? 'selected' : ''}>Equivalencia</option>
          <option value="Examen" ${item.origen === 'Examen' ? 'selected' : ''}>Examen</option>
        </select>
      </td>
      <td>
        <input type="text" class="edit-acta" value="${item.acta}" placeholder="1234/202X">
      </td>
      <td>
        <input type="text" class="edit-fecha" value="${item.fecha}" placeholder="DD/MM/AAAA">
      </td>
      <td>
        <select class="edit-nota">
          <option value="-" ${item.nota === '-' ? 'selected' : ''}>-</option>
          <option value="1" ${item.nota === '1' ? 'selected' : ''}>1</option>
          <option value="2" ${item.nota === '2' ? 'selected' : ''}>2</option>
          <option value="3" ${item.nota === '3' ? 'selected' : ''}>3</option>
          <option value="4" ${item.nota === '4' ? 'selected' : ''}>4</option>
          <option value="5" ${item.nota === '5' ? 'selected' : ''}>5</option>
          <option value="6" ${item.nota === '6' ? 'selected' : ''}>6</option>
          <option value="7" ${item.nota === '7' ? 'selected' : ''}>7</option>
          <option value="8" ${item.nota === '8' ? 'selected' : ''}>8</option>
          <option value="9" ${item.nota === '9' ? 'selected' : ''}>9</option>
          <option value="10" ${item.nota === '10' ? 'selected' : ''}>10</option>
        </select>
      </td>
      <td style="text-align: center;">
        <button class="btn-delete-row" data-index="${index}" title="Eliminar materia">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
          </svg>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  
  tbody.querySelectorAll('.btn-delete-row').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.currentTarget.getAttribute('data-index'), 10);
      syncInputsToTempData();
      editorTempData.splice(index, 1);
      renderEditorTable();
    });
  });
}

function syncInputsToTempData() {
  const rows = elements.editorTableBody.querySelectorAll('tr');
  if (rows.length === 1 && rows[0].classList.contains('no-results-row')) return;
  
  rows.forEach((row, index) => {
    if (!editorTempData[index]) return;
    editorTempData[index].codigo = row.querySelector('.edit-codigo').value;
    editorTempData[index].materia = row.querySelector('.edit-materia').value.toUpperCase();
    editorTempData[index].origen = row.querySelector('.edit-origen').value;
    editorTempData[index].acta = row.querySelector('.edit-acta').value;
    editorTempData[index].fecha = row.querySelector('.edit-fecha').value;
    editorTempData[index].nota = row.querySelector('.edit-nota').value;
  });
}

function addNewEditorRow() {
  syncInputsToTempData();
  editorTempData.push({
    codigo: '',
    materia: '',
    origen: 'Promoción',
    acta: '',
    fecha: new Date().toLocaleDateString('es-AR'),
    nota: '-'
  });
  renderEditorTable();
}

function handleSaveEditorChanges() {
  syncInputsToTempData();
  
  let hasError = false;
  editorTempData.forEach(item => {
    if (!item.codigo.trim() || !item.materia.trim()) {
      hasError = true;
    }
  });
  
  if (hasError) {
    alert('Por favor complete el Código y el Nombre de la Materia para todas las materias antes de guardar.');
    return;
  }
  
  academicHistoryData.length = 0;
  academicHistoryData.push(...editorTempData);
  
  // Save to localStorage for persistence
  localStorage.setItem('unlam_historia_academica', JSON.stringify(academicHistoryData));
  
  renderAcademicHistory();
  switchSubview('historia');
  closeEditorModal();
}

function handleResetDefaultData() {
  if (confirm('¿Está seguro de que desea restaurar los datos originales de Lucas Tadeo Messina? Esto borrará cualquier edición actual.')) {
    academicHistoryData.length = 0;
    academicHistoryData.push(...defaultAcademicHistoryData);
    
    // Save default state back to localStorage
    localStorage.setItem('unlam_historia_academica', JSON.stringify(academicHistoryData));
    
    renderAcademicHistory();
    
    if (elements.modalEditor.classList.contains('show')) {
      editorTempData = JSON.parse(JSON.stringify(defaultAcademicHistoryData));
      renderEditorTable();
    }
  }
}
