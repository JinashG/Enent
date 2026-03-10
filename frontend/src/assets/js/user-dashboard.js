// --- Constants & State ---
const CURRENT_USER_KEY = 'username';
const SELECTED_CONSUMER_KEY = 'selectedConsumerNo';

// --- Auth Check ---
function checkAuth() {
    const username = localStorage.getItem(CURRENT_USER_KEY);
    if (!username) {
        window.location.href = 'login.html';
        return null;
    }
    return username;
}

// --- Data Retrieval ---
function getInfo() {
    // Seed demo data if nothing exists
    if (!localStorage.getItem('customers')) seedDemoData();

    const customers = JSON.parse(localStorage.getItem('customers') || '[]');
    const consumers = JSON.parse(localStorage.getItem('consumers') || '[]');
    const bills = JSON.parse(localStorage.getItem('bills') || '[]');
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
    return { customers, consumers, bills, complaints };
}

function getCurrentUser() {
    const username = checkAuth();
    if (!username) return null;

    const { customers } = getInfo();
    return customers.find(c => c.userId === username || c.email === username);
}

function getUserConsumers(customerId) {
    const { consumers } = getInfo();
    return consumers.filter(c => c.linkedCustomerId === customerId);
}

// --- Selection Logic ---
function getSelectedConsumer(userConsumers) {
    if (!userConsumers || userConsumers.length === 0) return null;

    const stored = localStorage.getItem(SELECTED_CONSUMER_KEY);
    const valid = userConsumers.find(c => c.consumerNo === stored);

    if (valid) return valid;

    localStorage.setItem(SELECTED_CONSUMER_KEY, userConsumers[0].consumerNo);
    return userConsumers[0];
}

function setSelectedConsumer(consumerNo) {
    localStorage.setItem(SELECTED_CONSUMER_KEY, consumerNo);
    window.location.reload();
}

// --- UI Rendering ---

// --- Global Header & Footer ---

function renderGlobalHeader(user, userConsumers, activeConsumer) {
    const placeholder = document.getElementById('navbar-placeholder');
    if (!placeholder) return;

    const currentPage = window.location.pathname.split('/').pop() || 'home.html';
    const hasConsumers = userConsumers.length > 0;

    let selectorHtml = '';
    if (hasConsumers) {
        selectorHtml = `
            <div class="header-selector">
                <label>Connection:</label>
                <select onchange="setSelectedConsumer(this.value)">
                    ${userConsumers.map(c => `
                        <option value="${c.consumerNo}" ${c.consumerNo === activeConsumer.consumerNo ? 'selected' : ''}>
                            ${c.consumerNo} (${c.type})
                        </option>
                    `).join('')}
                </select>
            </div>
        `;
    } else {
        selectorHtml = '<div class="header-selector no-consumers">No Consumer Linked</div>';
    }

    placeholder.innerHTML = `
        <nav class="navbar global-nav">
            <div class="navbar-content">
                <div class="navbar-brand">
                    <div class="brand-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                        </svg>
                    </div>
                    <span>Enent Portal</span>
                </div>
                
                <div class="navbar-menu">
                    <a href="home.html" class="${currentPage === 'home.html' ? 'active' : ''}">Home</a>
                    ${hasConsumers ? `
                        <a href="pay-bill.html" class="${currentPage === 'pay-bill.html' ? 'active' : ''}">Pay Bill</a>
                        <a href="bill-history.html" class="${currentPage === 'bill-history.html' ? 'active' : ''}">History</a>
                        <a href="register-complaint.html" class="${currentPage === 'register-complaint.html' ? 'active' : ''}">Complaint</a>
                        <a href="complaint-status.html" class="${currentPage === 'complaint-status.html' ? 'active' : ''}">Status</a>
                    ` : ''}
                    <a href="profile.html" class="${currentPage === 'profile.html' ? 'active' : ''}">Profile</a>
                </div>

                <div class="navbar-right">
                    ${selectorHtml}
                    <div class="navbar-user">
                        <span>${user.name}</span>
                        <button onclick="logout()" class="logout-link">Logout</button>
                    </div>
                </div>
            </div>
        </nav>
    `;
}

function renderGlobalFooter() {
    const placeholder = document.getElementById('footer-placeholder');
    if (!placeholder) return;

    placeholder.innerHTML = `
        <footer class="footer global-footer">
            <div class="footer-content">
                <div class="footer-brand">
                    <div class="brand-logo">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="white">
                            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                        </svg>
                        <span>Enent</span>
                    </div>
                    <p>Empowering consumers with smart utility solutions. Efficient, Transparent, and Reliable.</p>
                </div>
                <div class="footer-links">
                    <h4>Quick Links</h4>
                    <a href="home.html">Dashboard</a>
                    <a href="pay-bill.html">Pay Bill</a>
                    <a href="register-complaint.html">Register Complaint</a>
                </div>
                <div class="footer-links">
                    <h4>Support</h4>
                    <a href="#">Help Center</a>
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms of Use</a>
                </div>
            </div>
            <div class="footer-bottom">
                <p>&copy; 2026 Enent Utility Services. All rights reserved.</p>
            </div>
        </footer>
    `;
}

function initDashboard() {
    const user = getCurrentUser();
    if (!user) return;

    if (localStorage.getItem(CURRENT_USER_KEY) === 'admin') {
        window.location.href = 'admin-dashboard.html';
        return;
    }

    const consumers = getUserConsumers(user.customerId);
    const activeConsumer = getSelectedConsumer(consumers);

    renderGlobalHeader(user, consumers, activeConsumer);
    renderGlobalFooter();

    const path = window.location.pathname;

    if (path.includes('home.html') || path.endsWith('/')) {
        updateHomeDashboard(user, activeConsumer);
    } else if (path.includes('profile.html')) {
        renderProfile(user, consumers);
    } else if (!activeConsumer && !path.includes('profile.html')) {
        window.location.href = 'home.html';
    }
}

// --- Data Seeding ---

function seedDemoData() {
    const customers = [
        { customerId: 'CUS1001', name: 'Nasim Ahmed', email: 'nasim@enent.com', mobile: '9876543210', type: 'Residential', address: 'B-12, Sector 5, Kolkata', userId: 'nasim', password: 'password123' },
        { customerId: 'CUS1002', name: 'Demo User', email: 'demo@enent.com', mobile: '9000000000', type: 'Commercial', address: 'A-1, Techno Park, Mumbai', userId: 'demo', password: 'password123' }
    ];

    const consumers = [
        { consumerNo: '752001', linkedCustomerId: 'CUS1001', type: 'Residential', address: 'B-12, Sector 5, Kolkata', status: 'Active' },
        { consumerNo: '752002', linkedCustomerId: 'CUS1001', type: 'Residential', address: 'Plot 45, Kolkata East', status: 'Active' },
        { consumerNo: '955008', linkedCustomerId: 'CUS1001', type: 'Industrial', address: 'Factory Block C, Howrah', status: 'Active' },
        { consumerNo: '800501', linkedCustomerId: 'CUS1002', type: 'Commercial', address: 'A-1, Techno Park, Mumbai', status: 'Active' }
    ];

    const bills = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const years = [2024, 2025, 2026];

    consumers.forEach(conn => {
        let billCount = conn.type === 'Industrial' ? 12 : 24; // Vary history length
        let currentMonth = new Date().getMonth();
        let currentYear = new Date().getFullYear();

        for (let i = 0; i < billCount; i++) {
            let mIdx = (currentMonth - i) % 12;
            let yOffset = Math.floor((currentMonth - i) / 12);
            if (mIdx < 0) {
                mIdx += 12;
            }
            let year = currentYear - Math.abs(yOffset);

            // Multiple unpaid bills for testing (i=0 and i=1)
            const isUnpaid = (i === 0 || i === 1);
            const status = isUnpaid ? 'Unpaid' : 'Paid';
            const baseAmount = conn.type === 'Industrial' ? 15000 : (conn.type === 'Commercial' ? 5000 : 800);
            const randomVar = Math.random() * (baseAmount * 0.3);
            const total = baseAmount + randomVar;

            bills.push({
                billId: `B-${year}-${(mIdx + 1).toString().padStart(2, '0')}-${conn.consumerNo.slice(-3)}`,
                consumerNo: conn.consumerNo,
                period: `${months[mIdx]} ${year}`,
                totalAmount: parseFloat(total.toFixed(2)),
                dueDate: `${year}-${(mIdx + 1).toString().padStart(2, '0')}-15`,
                billDate: `${year}-${(mIdx + 1).toString().padStart(2, '0')}-01`,
                status: status,
                paymentDate: status === 'Paid' ? `${year}-${(mIdx + 1).toString().padStart(2, '0')}-10` : null,
                paymentMode: status === 'Paid' ? ['UPI', 'Card', 'Net Banking', 'Wallet'][Math.floor(Math.random() * 4)] : null
            });
        }
    });

    const complaints = [
        { complaintId: 'CMP1001', consumerNo: '752001', type: 'Billing', category: 'High Bill Amount', description: 'My last bill seems very high compared to previous months.', status: 'Pending', createdAt: '2026-02-01' },
        { complaintId: 'CMP1002', consumerNo: '752001', type: 'Service', category: 'Voltage Fluctuation', description: 'Lights are dimming frequently in the evening.', status: 'Resolved', createdAt: '2026-01-15' },
        { complaintId: 'CMP1003', consumerNo: '955008', type: 'Meter', category: 'Meter Fast', description: 'Industrial meter jumping too fast.', status: 'In Progress', createdAt: '2026-02-05' }
    ];

    localStorage.setItem('customers', JSON.stringify(customers));
    localStorage.setItem('consumers', JSON.stringify(consumers));
    localStorage.setItem('bills', JSON.stringify(bills));
    localStorage.setItem('complaints', JSON.stringify(complaints));
}

function updateHomeDashboard(user, activeConsumer) {
    if (!activeConsumer) return;

    const { bills } = getInfo();
    const myUnpaid = bills.filter(b => b.consumerNo === activeConsumer.consumerNo && b.status === 'Unpaid');

    // Update Info Section
    document.getElementById('accountNumber').textContent = activeConsumer.consumerNo;
    document.getElementById('customerName').textContent = user.name;
    document.getElementById('billingAddress').textContent = activeConsumer.address;

    // Update Latest Bill Summary
    const periodEl = document.getElementById('billingPeriod');
    const dueEl = document.getElementById('dueDate');
    const amountEl = document.getElementById('amountDue');

    if (myUnpaid.length > 0) {
        const latest = myUnpaid[0];
        periodEl.textContent = latest.period;
        dueEl.textContent = latest.dueDate;
        amountEl.textContent = '₹' + latest.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 });
    } else {
        periodEl.textContent = 'No Dues';
        dueEl.textContent = '-';
        amountEl.textContent = '₹0.00';
        amountEl.style.color = '#10b981'; // Green for no dues
    }
}

function renderProfile(user, consumers) {
    const container = document.getElementById('profileContainer');
    if (!container) return;

    const { bills, complaints } = getInfo();
    const myComplaints = complaints.filter(c => consumers.some(con => con.consumerNo === c.consumerNo));
    const activeComplaints = myComplaints.filter(c => c.status !== 'Resolved').length;
    const totalSpent = bills.filter(b => b.status === 'Paid' && consumers.some(con => con.consumerNo === b.consumerNo))
        .reduce((sum, b) => sum + b.totalAmount, 0);

    container.innerHTML = `
        <div class="profile-layout">
            <div class="profile-card hero">
                <div class="profile-avatar">${user.name.charAt(0)}</div>
                <h2 style="margin-bottom: 5px;">${user.name}</h2>
                <span class="user-type-badge">${user.type || 'Standard User'}</span>
                
                <div class="profile-meta">
                    <span><strong>Email:</strong> ${user.email}</span>
                    <span><strong>Phone:</strong> ${user.mobile || '+91-XXXXXXXXXX'}</span>
                    <span><strong>Customer ID:</strong> ${user.customerId}</span>
                </div>
            </div>

            <div class="profile-details">
                <!-- User Stats -->
                <div class="metrics-grid" style="margin-bottom: 0;">
                    <div class="metric-card blue">
                        <span class="metric-label">Properties</span>
                        <span class="metric-value">${consumers.length}</span>
                    </div>
                    <div class="metric-card purple">
                        <span class="metric-label">Lifetime Paid</span>
                        <span class="metric-value">₹${Math.floor(totalSpent / 1000)}K+</span>
                    </div>
                    <div class="metric-card orange">
                        <span class="metric-label">Active Issues</span>
                        <span class="metric-value">${activeComplaints}</span>
                    </div>
                </div>

                <div class="detail-section">
                    <h3>Linked Properties</h3>
                    <div class="consumer-list-simple">
                        ${consumers.map(c => `
                            <div class="consumer-pill">
                                <span class="c-no">${c.consumerNo}</span>
                                <span class="c-type">${c.type}</span>
                                <span style="font-size: 11px; color: #64748b;">${c.address.split(',')[0]}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <div class="detail-section">
                    <h3>Account Security</h3>
                    <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">Protect your account by regularly updating your credentials.</p>
                    <button class="btn btn-outline" onclick="alert('Password reset link sent to registered email.')">Change Password</button>
                </div>
            </div>
        </div>
    `;
}

function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    localStorage.removeItem(SELECTED_CONSUMER_KEY);
    window.location.href = 'login.html';
}

// --- Auto-Initialization ---
document.addEventListener('DOMContentLoaded', initDashboard);
