/**
 * Glass morphism navbar scroll effect
 * Active link highlighting based on current page
 * Performance optimized with passive event listeners
 */

(function() {
    'use strict';

    const navbar = document.getElementById('mainNav');

    /**
     * Update glass effect on navbar based on scroll position
     */
    function updateGlassEffect() {
        if (!navbar) return;
        
        const scrollThreshold = 20;
        
        if (window.scrollY > scrollThreshold) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    /**
     * Set active nav link based on current page URL
     */
    function setActiveNavLink() {
        const navLinks = document.querySelectorAll('.nav-link');
        const currentPath = window.location.pathname.split('/').pop() || 'index.html';
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPath) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }

    /**
     * Throttle function to limit scroll event firing rate
     */
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    /**
     * Handle scroll with optimized performance
     */
    const handleScroll = throttle(() => {
        updateGlassEffect();
    }, 16);

    /**
     * Initialize all functionality
     */
    function init() {
        updateGlassEffect();
        setActiveNavLink();
        
        window.addEventListener('scroll', handleScroll, { passive: true });
        
        // Add fade-in animation to main content
        const main = document.querySelector('main');
        if (main) {
            main.classList.add('page-transition');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();




/* ============================================
   CONTACTS PAGE SCRIPT
   ============================================ */

// Only run on contacts page
if (document.getElementById('tableBody')) {
    
    // ========== MOCK DATA GENERATION ==========
    const industriesList = ["Technology", "Finance", "Healthcare", "Retail", "Manufacturing", "Education", "Energy", "Consulting"];
    const segments = ["Enterprise", "SMB", "Startup", "Partner"];
    const companyTypes = ["B2B SaaS", "Agency", "Consulting", "Retail", "Fintech", "EdTech", "Manufacturer"];
    const managersList = ["Tshegofatso Dithebe", "Kitso Matshego" ];
    
    const firstNames = ["Aobakwe"];
    const lastNames = ["Elvis"];
    
    const recentActionsList = ["Meeting Scheduled"];

    function randomItem(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function randomPhone() {
        return `+1 ${Math.floor(100 + Math.random() * 900)} ${Math.floor(100 + Math.random() * 900)} ${Math.floor(1000 + Math.random() * 9000)}`;
    }

    function randomEmail(first, last, companyName) {
        let domain = companyName ? companyName.toLowerCase().replace(/\s/g, '') : "innolead";
        return `${first.toLowerCase()}.${last.toLowerCase()}@${domain}.com`;
    }

    function randomCompany() {
        const companies = ["Nextera", "AlphaSoft", "Brightwave", "Stratix", "Innolead", "CloudForge", "DataPulse", "FinHub", "MedCore", "EduGlobal"];
        return randomItem(companies) + " " + (Math.floor(Math.random() * 100) + 1);
    }

    function randomRecentAction() {
        return randomItem(recentActionsList) + " · " + (Math.floor(Math.random() * 5) + 1) + "d ago";
    }

    // Generate initial contacts
    let contacts = [];

    for (let i = 0; i < 42; i++) {
        const first = randomItem(firstNames);
        const last = randomItem(lastNames);
        const company = randomCompany();
        const jobTitles = ["Director", "Manager", "CEO", "Analyst", "Consultant", "Specialist", "VP Sales", "CTO"];
        
        contacts.push({
            id: i + 1,
            fullName: `${first} ${last}`,
            company: company,
            jobTitle: randomItem(jobTitles),
            mobile: randomPhone(),
            email: randomEmail(first, last, company),
            industry: randomItem(industriesList),
            segment: randomItem(segments),
            companyType: randomItem(companyTypes),
            accountManager: randomItem(managersList),
            recentAction: randomRecentAction()
        });
    }

    // Add specific high-quality contacts
    const extraContacts = [
        { fullName: "Tshegofatso Dithebe", company: "Innolead Academy", jobTitle: "Head of Academy", mobile: "+1 415 789 2345", email: "tdithebe@innolead.com", industry: "Consulting", segment: "Enterprise", companyType: "SaaS", accountManager: "Kitso Matshego", recentAction: "Training booked · 2d ago" },
        ];

    extraContacts.forEach((c, idx) => {
        contacts.push({ id: contacts.length + 1, ...c });
    });

    // ========== STATE VARIABLES ==========
    let filteredContacts = [...contacts];
    let activeLetter = null;
    let searchQuery = "";

    // ========== DOM ELEMENTS ==========
    const tableBody = document.getElementById("tableBody");
    const totalCountSpan = document.getElementById("totalCountSpan");
    const searchInput = document.getElementById("searchInput");
    const clearAlphaBtn = document.getElementById("clearAlphaBtn");
    const exportBtn = document.getElementById("exportBtn");
    const addContactBtn = document.getElementById("addContactBtn");
    const modal = document.getElementById("contactModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const contactForm = document.getElementById("contactForm");

    // ========== HELPER FUNCTIONS ==========
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    function renderTable() {
        let data = [...contacts];
        
        if (searchQuery.trim() !== "") {
            const q = searchQuery.toLowerCase();
            data = data.filter(c => 
                c.fullName.toLowerCase().includes(q) || 
                c.company.toLowerCase().includes(q) || 
                c.email.toLowerCase().includes(q) || 
                c.mobile.includes(q)
            );
        }
        
        if (activeLetter && activeLetter !== "ALL") {
            data = data.filter(c => c.fullName.charAt(0).toUpperCase() === activeLetter);
        }
        
        filteredContacts = data;
        totalCountSpan.innerText = data.length;
        
        if (data.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="8" class="empty-state"><i class="fas fa-inbox"></i><br>No contacts match your filters<br><small>Try clearing filters or adding a new contact</small></td></tr>`;
            return;
        }
        
        tableBody.innerHTML = data.map(contact => `
            <tr>
                <td style="font-weight:500;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="contact-avatar">${escapeHtml(contact.fullName.charAt(0))}</div> 
                        ${escapeHtml(contact.fullName)}
                    </div>
                </td>
                <td>
                    <span class="company-badge">${escapeHtml(contact.company)}</span>
                    <br><small style="color:#64748b;">${escapeHtml(contact.jobTitle || '—')}</small>
                </td>
                <td><i class="fas fa-envelope" style="color:#8b9dc3;"></i> ${escapeHtml(contact.email)}</td>
                <td><i class="fas fa-phone-alt"></i> ${escapeHtml(contact.mobile)}</td>
                <td><span class="company-badge">${escapeHtml(contact.companyType || '—')}</span></td>
                <td><span class="segment-tag">${escapeHtml(contact.segment)}</span></td>
                <td><div class="manager-name"><i class="fas fa-user-circle"></i> ${escapeHtml(contact.accountManager)}</div></td>
                <td><i class="far fa-clock"></i> ${escapeHtml(contact.recentAction)}</td>
            </tr>
        `).join("");
    }

    function buildAlphabet() {
        const container = document.getElementById("alphabetButtons");
        const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
        container.innerHTML = '';
        
        letters.forEach(letter => {
            const btn = document.createElement('div');
            btn.classList.add('alpha-btn');
            btn.innerText = letter;
            btn.dataset.letter = letter;
            btn.addEventListener('click', () => {
                if (activeLetter === letter) {
                    activeLetter = null;
                } else {
                    activeLetter = letter;
                }
                document.querySelectorAll('.alpha-btn').forEach(b => {
                    if (activeLetter && b.dataset.letter === activeLetter) {
                        b.classList.add('alpha-active');
                    } else {
                        b.classList.remove('alpha-active');
                    }
                });
                renderTable();
            });
            container.appendChild(btn);
        });
    }

    function clearFilters() {
        activeLetter = null;
        searchQuery = "";
        searchInput.value = "";
        document.querySelectorAll('.alpha-btn').forEach(btn => btn.classList.remove('alpha-active'));
        renderTable();
    }

    function exportToCSV() {
        const dataToExport = filteredContacts.length ? filteredContacts : contacts;
        const headers = ["CONTACT_ID", "FULL_NAME", "COMPANY", "JOB_TITLE", "MOBILE_NUMBER", "EMAIL", "INDUSTRY", "SEGMENT", "ACCOUNT_MANAGER"];
        
        const rows = dataToExport.map(c => [
            c.id,
            `"${c.fullName.replace(/"/g, '""')}"`,
            `"${c.company.replace(/"/g, '""')}"`,
            `"${(c.jobTitle || '').replace(/"/g, '""')}"`,
            `"${c.mobile}"`,
            `"${c.email}"`,
            `"${c.industry || ''}"`,
            `"${c.segment}"`,
            `"${c.accountManager}"`
        ]);
        
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute('download', 'innolead_contacts.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    function openModal() { modal.style.display = "flex"; }
    function closeModal() { modal.style.display = "none"; contactForm.reset(); }

    function addNewContact(e) {
        e.preventDefault();
        const fullName = document.getElementById("fullName").value.trim();
        if (!fullName) return;
        
        const newContact = {
            id: contacts.length + 1,
            fullName: fullName,
            company: document.getElementById("company").value || "—",
            jobTitle: document.getElementById("jobTitle").value || "Associate",
            mobile: document.getElementById("mobile").value || "+1 000 000 0000",
            email: document.getElementById("email").value || "new@contact.com",
            industry: document.getElementById("industry").value,
            segment: document.getElementById("segmentSelect").value,
            companyType: "Partner",
            accountManager: randomItem(managersList),
            recentAction: "Just added · today"
        };
        
        contacts.unshift(newContact);
        renderTable();
        closeModal();
        
        const notification = document.createElement('div');
        notification.textContent = `✓ ${fullName} added successfully`;
        notification.style.cssText = 'position:fixed;bottom:20px;right:20px;background:#10b981;color:white;padding:12px 20px;border-radius:40px;font-size:0.85rem;z-index:1001;box-shadow:0 4px 12px rgba(0,0,0,0.15);';
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 2000);
    }

    // ========== EVENT LISTENERS ==========
    if (searchInput) searchInput.addEventListener("input", (e) => { searchQuery = e.target.value; renderTable(); });
    if (clearAlphaBtn) clearAlphaBtn.addEventListener("click", clearFilters);
    if (exportBtn) exportBtn.addEventListener("click", exportToCSV);
    if (addContactBtn) addContactBtn.addEventListener("click", openModal);
    if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
    window.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    if (contactForm) contactForm.addEventListener("submit", addNewContact);

    // ========== INITIALIZATION ==========
    buildAlphabet();
    renderTable();
}



/* ============================================
   DASHBOARD PAGE SCRIPT
   Add this to your main script.js or keep as separate dashboard.js
   ============================================ */

(function() {
    'use strict';

    // Only run on dashboard page
    if (!document.querySelector('.dashboard-container')) return;

    // ========== SET CURRENT DATE ==========
    function setCurrentDate() {
        const dateElement = document.getElementById('currentDate');
        if (dateElement) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateElement.textContent = new Date().toLocaleDateString('en-US', options);
        }
    }

    // ========== INITIALIZE REVENUE CHART ==========
    let revenueChart;

    function initRevenueChart() {
        const ctx = document.getElementById('revenueChart').getContext('2d');
        
        revenueChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Revenue ($)',
                    data: [125000, 132000, 148000, 156000, 168000, 172000, 185000, 192000, 178000, 184200, 196000, 210000],
                    borderColor: '#3b4bff',
                    backgroundColor: 'rgba(59, 75, 255, 0.05)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#3b4bff',
                    pointBorderColor: 'white',
                    pointRadius: 4,
                    pointHoverRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: { font: { size: 11 } }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return '$' + context.raw.toLocaleString();
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        ticks: {
                            callback: function(value) {
                                return '$' + (value / 1000) + 'k';
                            }
                        }
                    }
                }
            }
        });
    }

    function updateChartData(months) {
        const monthlyData = {
            6: [125000, 148000, 168000, 185000, 178000, 184200],
            12: [125000, 132000, 148000, 156000, 168000, 172000, 185000, 192000, 178000, 184200, 196000, 210000]
        };
        const labels = {
            6: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            12: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        };
        
        if (revenueChart) {
            revenueChart.data.datasets[0].data = monthlyData[months];
            revenueChart.data.labels = labels[months];
            revenueChart.update();
        }
    }

    // ========== POPULATE CLIENT TABLE ==========
    const recentClients = [
        { name: 'Sarah Chen', company: 'Innolead Academy', status: 'Active', value: '$12,500' },
        { name: 'Marcus Thompson', company: 'Brightwave AI', status: 'Active', value: '$45,000' },
        { name: 'Jessica Ramirez', company: 'FinHub Group', status: 'Pending', value: '$28,000' },
        { name: 'David Kim', company: 'DataPulse', status: 'Active', value: '$8,750' },
        { name: 'Nina Patel', company: 'MedCore', status: 'Lead', value: '$32,000' }
    ];

    function populateClientTable() {
        const tbody = document.getElementById('clientTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = recentClients.map(client => `
            <tr>
                <td><strong>${client.name}</strong></td>
                <td>${client.company}</td>
                <td><span class="status-badge status-${client.status.toLowerCase()}">${client.status}</span></td>
                <td>${client.value}</td>
            </tr>
        `).join('');
    }

    // ========== QUICK ACTIONS WITH TOAST NOTIFICATIONS ==========
    function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add CSS for slideOut animation if not present
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    function setupQuickActions() {
        const addClientBtn = document.getElementById('addClientBtn');
        const generateQuoteBtn = document.getElementById('generateQuoteBtn');
        const scheduleTrainingBtn = document.getElementById('scheduleTrainingBtn');
        const createLeadBtn = document.getElementById('createLeadBtn');
        
        if (addClientBtn) {
            addClientBtn.addEventListener('click', () => {
                showToast('Opening add client form...', 'success');
                // In a real app, you'd open a modal here
            });
        }
        
        if (generateQuoteBtn) {
            generateQuoteBtn.addEventListener('click', () => {
                showToast('Quote generator opened', 'success');
            });
        }
        
        if (scheduleTrainingBtn) {
            scheduleTrainingBtn.addEventListener('click', () => {
                showToast('Training scheduler ready', 'success');
            });
        }
        
        if (createLeadBtn) {
            createLeadBtn.addEventListener('click', () => {
                showToast('New lead form opened', 'success');
            });
        }
    }

    // ========== NAVBAR SCROLL EFFECT ==========
    function initNavbarScroll() {
        const navbar = document.getElementById('mainNav');
        if (!navbar) return;
        
        window.addEventListener('scroll', () => {
            if (window.scrollY > 20) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
    }

    // ========== CHART PERIOD SELECTOR ==========
    function initChartPeriodSelector() {
        const selector = document.getElementById('chartPeriod');
        if (selector) {
            selector.addEventListener('change', (e) => {
                updateChartData(parseInt(e.target.value));
            });
        }
    }

    // ========== UPDATE KPI NUMBERS ANIMATION ==========
    function animateKPIValues() {
        const kpiValues = document.querySelectorAll('.kpi-value');
        const targets = [1284, 347, 184200, 892];
        
        kpiValues.forEach((el, index) => {
            const target = targets[index];
            let current = 0;
            const increment = target / 50;
            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    if (target === 184200) {
                        el.textContent = '$' + (target / 1000).toFixed(1) + 'K';
                    } else {
                        el.textContent = Math.round(target).toLocaleString();
                    }
                    clearInterval(timer);
                } else {
                    if (target === 184200) {
                        el.textContent = '$' + (Math.round(current) / 1000).toFixed(1) + 'K';
                    } else {
                        el.textContent = Math.round(current).toLocaleString();
                    }
                }
            }, 20);
        });
    }

    // ========== INITIALIZE ALL ==========
    function init() {
        setCurrentDate();
        initRevenueChart();
        populateClientTable();
        setupQuickActions();
        initNavbarScroll();
        initChartPeriodSelector();
        animateKPIValues();
    }

    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();






/* ============================================
   PRODUCTS PAGE SCRIPT
   Add this to your main script.js or keep as separate products.js
   ============================================ */

(function() {
    'use strict';

    // Only run on products page
    if (!document.querySelector('.products-container')) return;

    // ========== PRODUCT DATA (Innolead Academy Courses & Certificates) ==========
    let products = [
        { id: 1, name: "Leadership Excellence Program", serial: "INN-CRSE-001", type: "course", cost: 2499, duration: "8 weeks", status: "active", description: "Comprehensive leadership training for emerging executives" },
       
    ];

    // ========== STATE VARIABLES ==========
    let filteredProducts = [...products];
    let currentPage = 1;
    const itemsPerPage = 10;
    let currentSearch = "";
    let currentTypeFilter = "all";
    let currentStatusFilter = "all";
    let deleteId = null;

    // ========== DOM ELEMENTS ==========
    const tableBody = document.getElementById("productsTableBody");
    const searchInput = document.getElementById("searchInput");
    const typeFilter = document.getElementById("typeFilter");
    const statusFilter = document.getElementById("statusFilter");
    const clearFiltersBtn = document.getElementById("clearFiltersBtn");
    const addProductBtn = document.getElementById("addProductBtn");
    const exportBtn = document.getElementById("exportProductsBtn");
    const modal = document.getElementById("productModal");
    const deleteModal = document.getElementById("deleteModal");
    const productForm = document.getElementById("productForm");
    const modalTitle = document.getElementById("modalTitle");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const cancelModalBtn = document.getElementById("cancelModalBtn");
    const closeDeleteBtn = document.getElementById("closeDeleteBtn");
    const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
    const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
    const deleteProductNameSpan = document.getElementById("deleteProductName");

    // ========== HELPER FUNCTIONS ==========
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i> ${message}`;
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add slideOut animation
    const style = document.createElement('style');
    style.textContent = `@keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }`;
    document.head.appendChild(style);

    // Update stats
    function updateStats() {
        const totalCourses = products.filter(p => p.type === 'course').length;
        const totalCertificates = products.filter(p => p.type === 'certificate').length;
        const activeProducts = products.filter(p => p.status === 'active').length;
        const totalValue = products.reduce((sum, p) => sum + p.cost, 0);
        
        document.getElementById('totalCourses').textContent = totalCourses;
        document.getElementById('totalCertificates').textContent = totalCertificates;
        document.getElementById('activeProducts').textContent = activeProducts;
        document.getElementById('totalValue').textContent = '$' + totalValue.toLocaleString();
    }

    // Filter products
    function filterProducts() {
        let filtered = [...products];
        
        if (currentSearch) {
            const search = currentSearch.toLowerCase();
            filtered = filtered.filter(p => 
                p.name.toLowerCase().includes(search) || 
                p.serial.toLowerCase().includes(search) ||
                p.id.toString().includes(search)
            );
        }
        
        if (currentTypeFilter !== 'all') {
            filtered = filtered.filter(p => p.type === currentTypeFilter);
        }
        
        if (currentStatusFilter !== 'all') {
            filtered = filtered.filter(p => p.status === currentStatusFilter);
        }
        
        filteredProducts = filtered;
        currentPage = 1;
        renderTable();
        renderPagination();
    }

    // Render products table
    function renderTable() {
        const start = (currentPage - 1) * itemsPerPage;
        const end = start + itemsPerPage;
        const pageProducts = filteredProducts.slice(start, end);
        
        if (pageProducts.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="8" class="empty-state"><i class="fas fa-box-open"></i><br>No products found<br><small>Try adjusting your filters or add a new product</small></td></tr>`;
            return;
        }
        
        tableBody.innerHTML = pageProducts.map(product => `
            <tr>
                <td><span class="product-id">PRD-${product.id.toString().padStart(4, '0')}</span></td>
                <td><strong>${escapeHtml(product.name)}</strong><br><small style="color:#64748b;">${escapeHtml(product.description.substring(0, 50))}${product.description.length > 50 ? '...' : ''}</small></td>
                <td><code style="background:#f1f5f9; padding:4px 8px; border-radius:8px; font-size:0.7rem;">${escapeHtml(product.serial)}</code></td>
                <td><span class="type-badge type-${product.type}">${product.type.charAt(0).toUpperCase() + product.type.slice(1)}</span></td>
                <td><strong>$${product.cost.toLocaleString()}</strong></td>
                <td>${escapeHtml(product.duration)}</td>
                <td><span class="status-badge status-${product.status}">${product.status.charAt(0).toUpperCase() + product.status.slice(1)}</span></td>
                <td class="action-buttons">
                    <button class="action-btn edit" onclick="window.editProduct(${product.id})"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete" onclick="window.deleteProductPrompt(${product.id})"><i class="fas fa-trash-alt"></i></button>
                </td>
            </tr>
        `).join("");
    }

    // Render pagination
    function renderPagination() {
        const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
        const paginationDiv = document.getElementById('pagination');
        
        if (totalPages <= 1) {
            paginationDiv.innerHTML = '';
            return;
        }
        
        let html = '';
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }
        paginationDiv.innerHTML = html;
        
        document.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentPage = parseInt(btn.dataset.page);
                renderTable();
                renderPagination();
            });
        });
    }

    // Add/Edit Product
    function openModal(productId = null) {
        modal.style.display = 'flex';
        if (productId) {
            const product = products.find(p => p.id === productId);
            if (product) {
                modalTitle.innerHTML = '<i class="fas fa-edit"></i> Edit Product';
                document.getElementById('productId').value = product.id;
                document.getElementById('productName').value = product.name;
                document.getElementById('productType').value = product.type;
                document.getElementById('serialNumber').value = product.serial;
                document.getElementById('unitCost').value = product.cost;
                document.getElementById('duration').value = product.duration;
                document.getElementById('status').value = product.status;
                document.getElementById('description').value = product.description;
            }
        } else {
            modalTitle.innerHTML = '<i class="fas fa-plus-circle"></i> Add New Product';
            productForm.reset();
            document.getElementById('productId').value = '';
            document.getElementById('productType').value = 'course';
            document.getElementById('status').value = 'active';
        }
    }

    function closeModalFunc() {
        modal.style.display = 'none';
        productForm.reset();
    }

    function saveProduct(e) {
        e.preventDefault();
        
        const id = parseInt(document.getElementById('productId').value);
        const name = document.getElementById('productName').value.trim();
        const type = document.getElementById('productType').value;
        const serial = document.getElementById('serialNumber').value.trim();
        const cost = parseFloat(document.getElementById('unitCost').value);
        const duration = document.getElementById('duration').value;
        const status = document.getElementById('status').value;
        const description = document.getElementById('description').value;
        
        if (!name || !serial || isNaN(cost)) {
            showToast('Please fill all required fields', 'error');
            return;
        }
        
        if (id) {
            // Edit existing
            const index = products.findIndex(p => p.id === id);
            if (index !== -1) {
                products[index] = { ...products[index], name, type, serial, cost, duration, status, description };
                showToast(`Product "${name}" updated successfully`, 'success');
            }
        } else {
            // Add new
            const newId = Math.max(...products.map(p => p.id), 0) + 1;
            products.push({
                id: newId, name, type, serial, cost, duration, status, description
            });
            showToast(`Product "${name}" added successfully`, 'success');
        }
        
        closeModalFunc();
        filterProducts();
        updateStats();
    }

    // Delete product
    function deleteProductPrompt(id) {
        const product = products.find(p => p.id === id);
        if (product) {
            deleteId = id;
            deleteProductNameSpan.textContent = product.name;
            deleteModal.style.display = 'flex';
        }
    }

    function confirmDelete() {
        if (deleteId) {
            const product = products.find(p => p.id === deleteId);
            products = products.filter(p => p.id !== deleteId);
            showToast(`Product "${product.name}" deleted`, 'success');
            filterProducts();
            updateStats();
            deleteModal.style.display = 'none';
            deleteId = null;
        }
    }

    function closeDeleteModal() {
        deleteModal.style.display = 'none';
        deleteId = null;
    }

    // Export to CSV
    function exportToCSV() {
        const headers = ["PRODUCT_ID", "PRODUCT_NAME", "SERIAL_NUMBER", "PRODUCT_TYPE", "UNIT_COST", "DURATION", "STATUS", "DESCRIPTION"];
        const dataToExport = filteredProducts.length ? filteredProducts : products;
        
        const rows = dataToExport.map(p => [
            `PRD-${p.id.toString().padStart(4, '0')}`,
            `"${p.name.replace(/"/g, '""')}"`,
            `"${p.serial}"`,
            p.type,
            p.cost,
            `"${p.duration}"`,
            p.status,
            `"${p.description.replace(/"/g, '""')}"`
        ]);
        
        const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute('download', 'innolead_products.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast('Products exported successfully', 'success');
    }

    // Clear filters
    function clearFilters() {
        currentSearch = "";
        currentTypeFilter = "all";
        currentStatusFilter = "all";
        searchInput.value = "";
        typeFilter.value = "all";
        statusFilter.value = "all";
        filterProducts();
    }

    // ========== EVENT LISTENERS ==========
    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        filterProducts();
    });
    
    typeFilter.addEventListener('change', (e) => {
        currentTypeFilter = e.target.value;
        filterProducts();
    });
    
    statusFilter.addEventListener('change', (e) => {
        currentStatusFilter = e.target.value;
        filterProducts();
    });
    
    clearFiltersBtn.addEventListener('click', clearFilters);
    addProductBtn.addEventListener('click', () => openModal());
    exportBtn.addEventListener('click', exportToCSV);
    closeModalBtn.addEventListener('click', closeModalFunc);
    cancelModalBtn.addEventListener('click', closeModalFunc);
    productForm.addEventListener('submit', saveProduct);
    closeDeleteBtn.addEventListener('click', closeDeleteModal);
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    confirmDeleteBtn.addEventListener('click', confirmDelete);
    
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModalFunc();
        if (e.target === deleteModal) closeDeleteModal();
    });

    // Expose functions globally for onclick handlers
    window.editProduct = (id) => openModal(id);
    window.deleteProductPrompt = deleteProductPrompt;

    // ========== INITIALIZATION ==========
    function init() {
        updateStats();
        filterProducts();
    }
    
    init();
})();