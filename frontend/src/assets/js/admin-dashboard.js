// --- Navigation ---
function showSection(sectionId) {
    // 1. Hide all sections
    document.querySelectorAll('.dashboard-section').forEach(el => el.classList.remove('active'));
    // 2. Deactivate all menu items
    document.querySelectorAll('.menu-item').forEach(el => el.classList.remove('active'));

    // 3. Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    } else {
        console.error("Section not found:", sectionId);
        return;
    }

    // 4. Activate menu item based on sectionId
    let menuIndex = 0;
    if (sectionId === 'add-customer') menuIndex = 1;
    if (sectionId === 'create-consumer') menuIndex = 2;
    if (sectionId === 'link-consumer') menuIndex = 3;
    if (sectionId === 'customer-management') menuIndex = 4;
    if (sectionId === 'consumer-management') menuIndex = 5;
    if (sectionId === 'bill-management') menuIndex = 6;
    if (sectionId === 'complaint-management') menuIndex = 7;
    if (sectionId === 'system-settings') menuIndex = 8;

    const menuItems = document.querySelectorAll('.menu-item');
    if (menuItems[menuIndex]) {
        menuItems[menuIndex].classList.add('active');
    }

    // 5. Update Title
    const titles = {
        'dashboard-overview': 'Dashboard Overview',
        'add-customer': 'Add New Customer',
        'create-consumer': 'Create New Consumer',
        'link-consumer': 'Link Consumer to Customer',
        'customer-management': 'Customer Management',
        'consumer-management': 'Consumer Management',
        'bill-management': 'Bill Management',
        'complaint-management': 'Complaint Management',
        'system-settings': 'System Settings'
    };
    const titleEl = document.getElementById('pageTitle');
    if (titleEl && titles[sectionId]) {
        titleEl.textContent = titles[sectionId];
    }

    // 6. Refresh lists if needed
    if (sectionId === 'dashboard-overview') renderAdminHome();
    if (sectionId === 'customer-management') renderCustomerTable();
    if (sectionId === 'consumer-management') showConsumerList();
}

function logout() {
    localStorage.removeItem('username');
    window.location.href = 'login.html';
}

function goToAddConsumer() {
    // Pre-fill search with the new customer ID if possible
    const newId = document.getElementById('newCustId').textContent;
    showSection('consumer-management');
    // We could pre-fill the search box here if needed
    document.getElementById('linkSearchInput').value = newId;
    searchCustomerForLink();
}

// --- Data Persistence Helpers ---
function getCustomers() { return JSON.parse(localStorage.getItem('customers') || '[]'); }
function saveCustomer(c) {
    const list = getCustomers();
    list.push(c);
    localStorage.setItem('customers', JSON.stringify(list));
}

// --- Add Customer Logic ---
function submitNewCustomer() {
    // 1. Validation
    const name = document.getElementById('custName').value.trim();
    const email = document.getElementById('custEmail').value.trim();
    const mobile = document.getElementById('custMobile').value.trim();
    const type = document.getElementById('custType').value;
    const address = document.getElementById('custAddress').value.trim();
    const userId = document.getElementById('custUserId').value.trim();

    let isValid = true;

    // Reset errors
    document.querySelectorAll('.error-message').forEach(e => e.style.display = 'none');

    function showInlineError(fieldId) {
        const field = document.getElementById(fieldId);
        if (field && field.nextElementSibling) field.nextElementSibling.style.display = 'block';
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    if (!name) { isValid = false; showInlineError('custName'); }
    if (!validateEmail(email)) { isValid = false; showInlineError('custEmail'); }
    if (!/^\d{10}$/.test(mobile)) { isValid = false; showInlineError('custMobile'); }
    if (!type) { isValid = false; showInlineError('custType'); }
    if (!address) { isValid = false; showInlineError('custAddress'); }
    if (userId.length < 5 || userId.length > 20) { isValid = false; showInlineError('custUserId'); }

    // Uniqueness Check (Mock)
    const customers = getCustomers();
    if (customers.some(c => c.email === email)) {
        document.getElementById('emailError').textContent = "Email already exists";
        document.getElementById('emailError').style.display = 'block';
        isValid = false;
    }
    if (customers.some(c => c.userId === userId)) {
        document.getElementById('userIdError').textContent = "User ID already exists";
        document.getElementById('userIdError').style.display = 'block';
        isValid = false;
    }

    if (!isValid) return;

    // 2. Encryption (Mock)
    const hashedPassword = btoa("Welcome@123"); // Simple Base64 for mock

    // 3. Generate ID
    const customerId = 'CUS' + Math.floor(Math.random() * 90000000);

    // 4. Save
    const newCustomer = {
        customerId, name, email, mobile, type, address, userId,
        password: hashedPassword, // In real app, never store plain/weak hash
        isFirstLogin: true,
        createdAt: new Date().toISOString()
    };

    saveCustomer(newCustomer);

    // 5. Success UI
    document.getElementById('newCustId').textContent = customerId;
    document.getElementById('addCustomerForm').style.display = 'none';
    document.getElementById('customerSuccess').style.display = 'block';
}

function resetCustomerForm() {
    document.getElementById('addCustomerForm').reset();
    document.getElementById('customerSuccess').style.display = 'none';
    document.getElementById('addCustomerForm').style.display = 'block';
    document.querySelectorAll('.error-message').forEach(e => e.style.display = 'none');
}

// --- SEED MOCK DATA ---
function seedMockData(force = false) {
    if (force) {
        localStorage.removeItem('customers');
        localStorage.removeItem('consumers');
        localStorage.removeItem('complaints');
        localStorage.removeItem('bills');
    }

    if (!localStorage.getItem('customers')) {
        const mockCustomers = [
            { customerId: 'CUS10000001', name: 'John Doe', email: 'john@example.com', mobile: '9876543210', type: 'Residential', address: '123 Main St, City', userId: 'john_d', password: 'dummypassword', isFirstLogin: false, createdAt: new Date().toISOString() },
            { customerId: 'CUS10000002', name: 'Jane Smith', email: 'jane@example.com', mobile: '9123456780', type: 'Commercial', address: '456 Business Park, City', userId: 'jane_s', password: 'dummypassword', isFirstLogin: false, createdAt: new Date().toISOString() },
            { customerId: 'CUS10000003', name: 'Robert Johnson', email: 'robert@example.com', mobile: '9988776655', type: 'Residential', address: '789 Oak Ave, Town', userId: 'robert_j', password: 'dummypassword', isFirstLogin: false, createdAt: new Date().toISOString() },
            { customerId: 'CUS10000004', name: 'Emily Davis', email: 'emily@example.com', mobile: '8877665544', type: 'Residential', address: '321 Pine Rd, Village', userId: 'emily_d', password: 'dummypassword', isFirstLogin: false, createdAt: new Date().toISOString() },
            { customerId: 'CUS10000005', name: 'Michael Wilson', email: 'michael@example.com', mobile: '7766554433', type: 'Commercial', address: '555 Industrial Way, Metro', userId: 'michael_w', password: 'dummypassword', isFirstLogin: false, createdAt: new Date().toISOString() }
        ];
        localStorage.setItem('customers', JSON.stringify(mockCustomers));
        console.log('Mock Customers seeded');
    }

    if (!localStorage.getItem('consumers')) {
        const mockConsumers = [
            // Linked Consumers
            { consumerNo: '1000000000001', consumerNumber: '1000000000001', linkedCustomerId: 'CUS10000001', section: 'Office', type: 'Residential', status: 'Active', address: '123 Main St, City', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '1000000000002', consumerNumber: '1000000000002', linkedCustomerId: 'CUS10000001', section: 'Shop', type: 'Commercial', status: 'Active', address: '99 Market St, City', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '2000000000002', consumerNumber: '2000000000002', linkedCustomerId: 'CUS10000002', section: 'Region', type: 'Commercial', status: 'Active', address: '456 Business Park, City', createdAt: new Date().toLocaleDateString() },

            // Available (Unlinked) Consumers
            { consumerNo: '3000000000001', consumerNumber: '3000000000001', linkedCustomerId: '', section: 'Office', type: 'Residential', status: 'Active', address: '101 Apple St, North', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000002', consumerNumber: '3000000000002', linkedCustomerId: '', section: 'Region', type: 'Residential', status: 'Active', address: '202 Berry Ln, South', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000003', consumerNumber: '3000000000003', linkedCustomerId: '', section: 'Office', type: 'Commercial', status: 'Active', address: '303 Cherry Dr, East', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000004', consumerNumber: '3000000000004', linkedCustomerId: '', section: 'Region', type: 'Commercial', status: 'Active', address: '404 Date Pl, West', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000005', consumerNumber: '3000000000005', linkedCustomerId: '', section: 'Office', type: 'Residential', status: 'Active', address: '505 Elder Ct, Central', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000006', consumerNumber: '3000000000006', linkedCustomerId: '', section: 'Region', type: 'Residential', status: 'Active', address: '606 Fig Way, Uptown', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000007', consumerNumber: '3000000000007', linkedCustomerId: '', section: 'Office', type: 'Commercial', status: 'Active', address: '707 Grape St, Downtown', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000008', consumerNumber: '3000000000008', linkedCustomerId: '', section: 'Region', type: 'Commercial', status: 'Active', address: '808 Hazel Ave, Suburbs', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000009', consumerNumber: '3000000000009', linkedCustomerId: '', section: 'Office', type: 'Residential', status: 'Active', address: '909 Iris Ln, Rural', createdAt: new Date().toLocaleDateString() },
            { consumerNo: '3000000000010', consumerNumber: '3000000000010', linkedCustomerId: '', section: 'Region', type: 'Residential', status: 'Active', address: '100 Juniper St, Coast', createdAt: new Date().toLocaleDateString() }
        ];
        localStorage.setItem('consumers', JSON.stringify(mockConsumers));
        console.log('Mock Consumers seeded');
    }

    if (force) {
        seedMockComplaints();
        // Redirect or refresh to update UI
        location.reload();
    }
}

function resetToDemoData() {
    if (confirm('This will CLEAR all current data and reset to demo values. Are you sure?')) {
        seedMockData(true);
    }
}

// Initialize on Load
window.addEventListener('DOMContentLoaded', () => {
    seedMockData();
    seedMockComplaints();
    showSection('dashboard-overview');
});

function renderAdminHome() {
    const customers = getCustomers();
    const consumers = getConsumers();
    const bills = getBills();
    const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');

    // 1. Calculate Metrics
    const totalCustomers = customers.length;
    const totalConsumers = consumers.length;

    let totalReceived = 0;
    let totalPending = 0;
    bills.forEach(b => {
        if (b.status === 'Paid') totalReceived += (b.amount + (b.lateFee || 0));
        else totalPending += (b.amount + (b.lateFee || 0));
    });

    const unresolvedCount = complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').length;

    // 2. Update Financial Hero Stat Values
    const valRealized = document.getElementById('valRealized');
    const valOutstanding = document.getElementById('valOutstanding');
    if (valRealized) valRealized.textContent = `₹${totalReceived.toLocaleString('en-IN')}`;
    if (valOutstanding) valOutstanding.textContent = `₹${totalPending.toLocaleString('en-IN')}`;

    // 3. Render Metrics Grid (Operational Vitality)
    const metricsGrid = document.getElementById('adminMetricsGrid');
    if (metricsGrid) {
        metricsGrid.innerHTML = `
            <div class="metric-card blue glass-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span class="metric-label">Registered Customers</span>
                    <span style="font-size: 20px;">👥</span>
                </div>
                <span class="metric-value">${totalCustomers}</span>
                <div class="metric-trend trend-up"><span>↑</span> 12% vs last month</div>
            </div>
            <div class="metric-card green glass-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span class="metric-label">Active Connections</span>
                    <span style="font-size: 20px;">⚡</span>
                </div>
                <span class="metric-value">${totalConsumers}</span>
                <div class="metric-trend trend-up"><span>↑</span> 4 new this week</div>
            </div>
            <div class="metric-card purple glass-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span class="metric-label">Collection Rate</span>
                    <span style="font-size: 20px;">📈</span>
                </div>
                <span class="metric-value">${((totalReceived / (totalReceived + totalPending || 1)) * 100).toFixed(1)}%</span>
                <div class="metric-trend trend-up"><span>↑</span> 2.4% improved</div>
            </div>
            <div class="metric-card red glass-card">
                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <span class="metric-label">Unresolved Issues</span>
                    <span style="font-size: 20px;">⚠️</span>
                </div>
                <span class="metric-value">${unresolvedCount}</span>
                <div class="metric-trend ${unresolvedCount > 5 ? 'trend-down' : 'trend-up'}">
                    <span>${unresolvedCount > 5 ? '↓' : '↑'}</span> ${unresolvedCount > 10 ? 'Action Required' : 'Under Control'}
                </div>
            </div>
        `;
    }

    // 4. Render Financial Bar Chart
    const chartContainer = document.getElementById('revenueChartContainer');
    if (chartContainer) {
        const max = Math.max(totalReceived, totalPending, 1000);
        const receivedHeight = (totalReceived / max) * 100;
        const pendingHeight = (totalPending / max) * 100;

        chartContainer.innerHTML = `
            <div class="chart-bar-group">
                <div class="chart-bar-wrapper">
                    <div class="chart-bar received" style="height: ${receivedHeight}%;">
                        <div class="chart-tooltip">₹${(totalReceived / 1000).toFixed(1)}K Received</div>
                    </div>
                </div>
                <span class="chart-label">Received</span>
            </div>
            <div class="chart-bar-group">
                <div class="chart-bar-wrapper">
                    <div class="chart-bar pending" style="height: ${pendingHeight}%;">
                        <div class="chart-tooltip">₹${(totalPending / 1000).toFixed(1)}K Pending</div>
                    </div>
                </div>
                <span class="chart-label">Pending</span>
            </div>
        `;
    }

    // 5. Render Unresolved Complaints Table (Priority Queue)
    const compTableBody = document.getElementById('unresolvedComplaintsBody');
    if (compTableBody) {
        const highPriority = complaints.filter(c => c.status !== 'Resolved' && c.status !== 'Closed').slice(0, 5);
        if (highPriority.length === 0) {
            compTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 40px; color: #94a3b8;">🎉 High priority queue is empty!</td></tr>';
        } else {
            compTableBody.innerHTML = highPriority.map(c => {
                const agingHours = Math.floor(Math.random() * 48) + 2;
                const urgencyColor = agingHours > 24 ? '#ef4444' : agingHours > 12 ? '#f59e0b' : '#10b981';
                return `
                <tr>
                    <td><span style="font-weight:700; color:#1e293b;">#${c.complaintId}</span></td>
                    <td>
                        <div style="font-weight:600; font-size:13px;">${c.category}</div>
                        <div style="font-size:11px; color:#64748b;">Cons: ${c.consumerNo}</div>
                    </td>
                    <td><span class="badge" style="background:#f1f5f9; color:#475569;">${c.status}</span></td>
                    <td><span style="color:${urgencyColor}; font-weight:700;">${agingHours}h</span></td>
                    <td>
                        <button class="action-btn btn-primary" onclick="showSection('complaint-management')" style="border-radius:20px; padding: 5px 15px; font-size: 11px;">Handle</button>
                    </td>
                </tr>
            `
            }).join('');
        }
    }

    // Update Sync Time
    const timeEl = document.getElementById('lastUpdateTime');
    if (timeEl) {
        const now = new Date();
        timeEl.textContent = `Last sync: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
}

// --- CUSTOMER MANAGEMENT LOGIC ---

function renderCustomerTable() {
    const customers = getCustomers();
    const tbody = document.getElementById('customerTableBody');
    if (!tbody) return;

    const searchTerm = document.getElementById('customerFilterSearch').value.toLowerCase();
    const typeFilter = document.getElementById('customerFilterType').value;

    const filtered = customers.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(searchTerm) || c.customerId.toLowerCase().includes(searchTerm) || c.email.toLowerCase().includes(searchTerm);
        const matchesType = typeFilter === '' || c.type === typeFilter;
        return matchesSearch && matchesType;
    });

    tbody.innerHTML = '';
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 20px;">No customers found</td></tr>';
        return;
    }

    filtered.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.customerId}</td>
            <td>${c.name}</td>
            <td>${c.email}</td>
            <td>${c.mobile}</td>
            <td>${c.type}</td>
            <td>
                <button class="action-btn btn-edit" onclick="editCustomer('${c.customerId}')">Edit</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function editCustomer(custId) {
    const customers = getCustomers();
    const c = customers.find(x => x.customerId === custId);
    if (!c) return;

    // Switch to Add/Edit Customer section
    showSection('add-customer');
    document.getElementById('pageTitle').textContent = 'Update Customer Details';

    // Fill form
    document.getElementById('custName').value = c.name;
    document.getElementById('custEmail').value = c.email;
    document.getElementById('custMobile').value = c.mobile;
    document.getElementById('custType').value = c.type;
    document.getElementById('custAddress').value = c.address;
    document.getElementById('custUserId').value = c.userId;
    document.getElementById('custUserId').readOnly = true; // Don't allow changing user ID during edit for now

    // Change button text and behavior
    const btn = document.querySelector('#addCustomerForm .btn-primary');
    btn.textContent = 'Save Changes';
    btn.onclick = function () { saveCustomerInfo(custId); };
}

function saveCustomerInfo(custId) {
    // Basic reuse of validation logic could be better refactored, but sticking to simple fix
    const name = document.getElementById('custName').value.trim();
    const email = document.getElementById('custEmail').value.trim();
    const mobile = document.getElementById('custMobile').value.trim();
    const type = document.getElementById('custType').value;
    const address = document.getElementById('custAddress').value.trim();

    if (!name || !email || !mobile || !type || !address) {
        alert('Please fill all required fields correctly.');
        return;
    }

    const customers = getCustomers();
    const index = customers.findIndex(c => c.customerId === custId);
    if (index !== -1) {
        customers[index] = { ...customers[index], name, email, mobile, type, address };
        localStorage.setItem('customers', JSON.stringify(customers));
        alert('Customer details updated successfully!');
        showSection('customer-management');
        resetCustomerFormBehavior();
    }
}

function resetCustomerFormBehavior() {
    const btn = document.querySelector('#addCustomerForm .btn-primary');
    btn.textContent = 'Add Customer';
    btn.onclick = function () { submitNewCustomer(); };
    document.getElementById('custUserId').readOnly = false;
    document.getElementById('addCustomerForm').reset();
    document.getElementById('pageTitle').textContent = 'Add New Customer';
}

// --- CONSUMER MANAGEMENT LOGIC ---

let currentPage = 1;
const itemsPerPage = 5;

// Data Helper
function getConsumers() { return JSON.parse(localStorage.getItem('consumers') || '[]'); }
function saveConsumers(list) { localStorage.setItem('consumers', JSON.stringify(list)); }

function showConsumerList() {
    document.getElementById('consumerFormArea').style.display = 'none';
    document.getElementById('consumerListArea').style.display = 'block';
    currentPage = 1;
    filterConsumers();
}

function showAddConsumerForm() {
    document.getElementById('consumerListArea').style.display = 'none';
    document.getElementById('consumerFormArea').style.display = 'block';

    document.getElementById('addConsumerForm').reset();
    document.getElementById('linkSearchInput').value = '';
    document.getElementById('linkSearchResult').innerHTML = '';
    document.getElementById('addConsumerForm').style.display = 'none';
    document.getElementById('linkCustomerSearch').style.display = 'block';
    document.getElementById('conNumber').readOnly = false;
    document.getElementById('editingConsumerNo').value = '';
    document.getElementById('consumerFormTitle').textContent = 'Link New Consumer Number';

    // Hide list initially
    const recentArea = document.getElementById('recentlyAddedArea');
    if (recentArea) recentArea.style.display = 'none';
}

function searchCustomerForLink() {
    const term = document.getElementById('linkSearchInput').value.trim().toLowerCase();
    if (!term) return;

    const customers = getCustomers();
    const found = customers.find(c => c.customerId.toLowerCase() === term || c.name.toLowerCase().includes(term));

    const resultDiv = document.getElementById('linkSearchResult');
    const errorDiv = document.getElementById('linkSearchError');

    if (found) {
        resultDiv.innerHTML = `Found: <strong>${found.name}</strong> (${found.customerId})`;
        errorDiv.style.display = 'none';
        document.getElementById('addConsumerForm').style.display = 'block';
        document.getElementById('linkedCustomerId').value = found.customerId;

        // Defaults from customer
        document.getElementById('conAddress').value = found.address;
        document.getElementById('conType').value = found.type;

        // SHOW EXISTING CONSUMERS
        renderCustomerConsumers(found.customerId);

    } else {
        resultDiv.innerHTML = '';
        errorDiv.style.display = 'block';
        document.getElementById('addConsumerForm').style.display = 'none';
        const recentArea = document.getElementById('recentlyAddedArea');
        if (recentArea) recentArea.style.display = 'none';
    }
}

function renderCustomerConsumers(custId) {
    const consumers = getConsumers();
    const linked = consumers.filter(c => c.customerId === custId);

    // Create area if not exists (it was dynamically added in previous step but might be missing if reverted)
    let area = document.getElementById('recentlyAddedArea');
    if (!area) {
        area = document.createElement('div');
        area.id = 'recentlyAddedArea';
        area.style.marginTop = '30px';
        area.style.borderTop = '1px solid #eee';
        area.style.paddingTop = '20px';
        area.innerHTML = `<h4>Existing Consumers for this Customer</h4>
                    <table class="data-table" style="font-size: 14px;">
                        <thead>
                            <tr><th>Consumer No</th><th>Section</th><th>Type</th><th>Status</th></tr>
                        </thead>
                        <tbody id="recentlyAddedBody"></tbody>
                    </table>`;
        document.getElementById('consumerFormArea').appendChild(area);
    }

    const tbody = document.getElementById('recentlyAddedBody');
    const title = area.querySelector('h4');

    if (linked.length > 0) {
        area.style.display = 'block';
        title.textContent = `Existing Consumers for this Customer (${linked.length})`;
        tbody.innerHTML = '';
        linked.forEach(c => {
            tbody.innerHTML += `<tr><td>${c.consumerNo}</td><td>${c.section}</td><td>${c.type}</td><td>${c.status}</td></tr>`;
        });
    } else {
        area.style.display = 'none';
    }
}

function saveConsumer() {
    const consumers = getConsumers();

    const conNumber = document.getElementById('conNumber').value.trim();
    const section = document.getElementById('conSection').value;
    const type = document.getElementById('conType').value;
    const address = document.getElementById('conAddress').value.trim();
    const customerId = document.getElementById('linkedCustomerId').value;
    const editingNo = document.getElementById('editingConsumerNo').value;

    let isValid = true;
    document.querySelectorAll('#consumerFormArea .error-message').forEach(e => e.style.display = 'none');
    const showErr = (id) => document.getElementById(id).nextElementSibling.style.display = 'block';

    if (!/^\d{13}$/.test(conNumber)) { isValid = false; showErr('conNumber'); }
    if (!section) { isValid = false; showErr('conSection'); }
    if (!type) { isValid = false; showErr('conType'); }
    if (!address) { isValid = false; showErr('conAddress'); }

    if (!editingNo && consumers.some(c => c.consumerNo === conNumber)) {
        alert('Consumer Number already exists!');
        isValid = false;
    }

    if (!isValid) return;

    if (editingNo) {
        const index = consumers.findIndex(c => c.consumerNo === editingNo);
        if (index !== -1) {
            consumers[index] = { ...consumers[index], section, type, address };
            alert('Consumer Details Updated!');
            saveConsumers(consumers);
            showConsumerList();
            return;
        }
    } else {
        // Add New
        const newCon = {
            consumerNo: conNumber,
            customerId,
            section,
            type,
            address,
            status: 'Active',
            createdAt: new Date().toLocaleDateString()
        };
        consumers.push(newCon);
        saveConsumers(consumers);

        // Refresh list below form
        renderCustomerConsumers(customerId);

        // Reset form for next entry
        document.getElementById('conNumber').value = '';
        alert('Consumer Linked! You can add another one for this customer below.');
    }
}

function filterConsumers() {
    const consumers = getConsumers();
    const customers = getCustomers(); // to lookup names

    // Elements might not exist if HTML structure was different, ensure safety
    const filterSearchEl = document.getElementById('filterSearch');
    const filterSectionEl = document.getElementById('filterSection');
    const filterTypeEl = document.getElementById('filterType');

    const searchTerm = filterSearchEl ? filterSearchEl.value.toLowerCase() : '';
    const secFilter = filterSectionEl ? filterSectionEl.value : '';
    const typeFilter = filterTypeEl ? filterTypeEl.value : '';

    const filtered = consumers.filter(c => {
        const customer = customers.find(cust => cust.customerId === c.customerId);
        const custName = customer ? customer.name.toLowerCase() : '';

        const matchesSearch = c.consumerNo.includes(searchTerm) || custName.includes(searchTerm);
        const matchesSec = secFilter === '' || c.section === secFilter;
        const matchesType = typeFilter === '' || c.type === typeFilter;
        return matchesSearch && matchesSec && matchesType;
    });

    // Pagination Logic
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    if (currentPage > totalPages) currentPage = Math.max(1, totalPages);

    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const pageItems = filtered.slice(start, end);

    const tbody = document.getElementById('consumerTableBody');
    if (tbody) {
        tbody.innerHTML = '';

        if (pageItems.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No consumers found</td></tr>';
        } else {
            pageItems.forEach(c => {
                const customer = customers.find(cust => cust.customerId === c.customerId);
                const custName = customer ? customer.name : 'Unknown';

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${c.consumerNo}</td>
                    <td>${custName}</td>
                    <td>${c.type}</td>
                    <td>${c.section}</td>
                    <td><span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; background: ${c.status === 'Active' ? '#e8f5e9' : '#ffebee'}; color: ${c.status === 'Active' ? '#2e7d32' : '#c62828'};">${c.status}</span></td>
                    <td>
                        <button class="action-btn btn-edit" onclick="editConsumer('${c.consumerNo}')">Edit</button>
                        <button class="action-btn btn-delete" style="background:${c.status === 'Active' ? '#ff6b6b' : '#20c997'}" onclick="toggleStatus('${c.consumerNo}')">
                            ${c.status === 'Active' ? 'Disconnect' : 'Reconnect'}
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    }
    // Update Controls could go here if ids exist
    const showingCount = document.getElementById('showingCount');
    if (showingCount) showingCount.textContent = `Showing ${pageItems.length} of ${filtered.length}`;
}

function editConsumer(conNo) {
    const consumers = getConsumers();
    const c = consumers.find(x => x.consumerNo === conNo || x.consumerNumber === conNo);
    if (!c) return;

    // Navigate to Create Consumer section
    showSection('create-consumer');

    // Update Title
    const title = document.querySelector('#create-consumer .section-title');
    if (title) title.textContent = 'Edit Consumer Details';

    // Populate Form
    document.getElementById('newConsumerNumber').value = c.consumerNumber || c.consumerNo;
    document.getElementById('newConsumerType').value = c.type;
    document.getElementById('newConsumerAddress').value = c.address;
    document.getElementById('newConsumerSection').value = c.electricalSection || c.section;
    document.getElementById('newConsumerMeter').value = c.meterNumber || '';
    document.getElementById('newConsumerLoad').value = c.sanctionedLoad || '';

    // Set editing flag
    document.getElementById('editingConsumerNumber').value = c.consumerNumber || c.consumerNo;

    // Change button text
    const submitBtn = document.querySelector('#createConsumerForm .btn-primary');
    if (submitBtn) submitBtn.textContent = 'Update Consumer';

    // Hide linking options for now during edit (to keep it simple)
    document.getElementById('linkingOption').parentElement.parentElement.style.display = 'none';
}

function toggleStatus(conNo) {
    const consumers = getConsumers();
    const index = consumers.findIndex(c => c.consumerNo === conNo);
    if (index === -1) return;

    const current = consumers[index].status;
    const newStatus = current === 'Active' ? 'Inactive' : 'Active';
    const action = current === 'Active' ? 'Disconnect' : 'Reconnect';

    const msg = `Are you sure you want to ${action} Consumer No: ${conNo}?\n\nThis will mark the status as ${newStatus}.`;

    if (confirm(msg)) {
        consumers[index].status = newStatus;
        saveConsumers(consumers);
        filterConsumers();
        alert(`Consumer ${conNo} is now ${newStatus}.`);
    }
}

// --- BILL MANAGEMENT LOGIC ---

function showBillSubSection(sub) {
    const addArea = document.getElementById('addBillArea');
    const histArea = document.getElementById('billHistoryArea');
    const btnAdd = document.getElementById('btnShowAddBill');
    const btnHist = document.getElementById('btnShowBillHistory');

    if (sub === 'add') {
        addArea.style.display = 'block';
        histArea.style.display = 'none';
        btnAdd.className = 'btn btn-primary';
        btnHist.className = 'btn btn-secondary';
    } else {
        addArea.style.display = 'none';
        histArea.style.display = 'block';
        btnAdd.className = 'btn btn-secondary';
        btnHist.className = 'btn btn-primary';
    }
}

function verifyConsumerForBill() {
    const conNo = document.getElementById('billConsumerNo').value.trim();
    const consumers = getConsumers();
    const nameSpan = document.getElementById('billConName');
    const errDiv = document.getElementById('billConError');

    const consumer = consumers.find(c => c.consumerNo === conNo);
    const customers = getCustomers();

    if (consumer) {
        const customer = customers.find(c => c.customerId === consumer.customerId);
        const name = customer ? customer.name : 'Unknown';
        nameSpan.textContent = `✓ ${name} (${consumer.type})`;
        nameSpan.style.display = 'block';
        errDiv.style.display = 'none';
        return true;
    } else {
        nameSpan.style.display = 'none';
        errDiv.style.display = 'block';
        return false;
    }
}

function getBills() { return JSON.parse(localStorage.getItem('bills') || '[]'); }
function saveBills(list) { localStorage.setItem('bills', JSON.stringify(list)); }

function saveBill() {
    // 1. Validate Consumer
    if (!verifyConsumerForBill()) return; // Re-run to be safe

    // 2. Get Values
    const conNo = document.getElementById('billConsumerNo').value.trim();
    const period = document.getElementById('billPeriod').value; // YYYY-MM
    const billDate = document.getElementById('billDate').value;
    const dueDate = document.getElementById('billDueDate').value;
    const disDate = document.getElementById('billDisconnectDate').value;
    const amount = parseFloat(document.getElementById('billAmount').value);
    const lateFee = parseFloat(document.getElementById('billLateFee').value || 0);
    const status = document.getElementById('billStatus').value;

    // 3. Validation
    let isValid = true;
    document.querySelectorAll('#addBillArea .error-message').forEach(e => e.style.display = 'none');
    const showErr = (el) => el.nextElementSibling.style.display = 'block';

    if (!period) { isValid = false; showErr(document.getElementById('billPeriod')); }
    if (!billDate) { isValid = false; showErr(document.getElementById('billDate')); }
    if (!dueDate || new Date(dueDate) <= new Date(billDate)) { isValid = false; showErr(document.getElementById('billDueDate')); }
    if (!disDate || new Date(disDate) <= new Date(dueDate)) { isValid = false; showErr(document.getElementById('billDisconnectDate')); }
    if (isNaN(amount) || amount <= 0) { isValid = false; showErr(document.getElementById('billAmount')); }

    // Duplicate Check
    const bills = getBills();
    if (bills.some(b => b.consumerNo === conNo && b.period === period)) {
        alert(`A bill for Consumer ${conNo} in period ${period} already exists!`);
        isValid = false;
    }

    if (!isValid) return;

    // 4. Save
    const newBill = {
        billId: 'BILL' + Math.floor(Math.random() * 9000000),
        consumerNo: conNo,
        period, // YYYY-MM
        billDate,
        dueDate,
        disconnectionDate: disDate,
        amount,
        lateFee,
        totalAmount: amount + lateFee,
        status,
        paymentDate: status === 'Paid' ? new Date().toISOString().split('T')[0] : null
    };

    bills.push(newBill);
    saveBills(bills);

    // 5. Success
    alert(`Bill Saved Successfully!\nBill ID: ${newBill.billId}`);
    resetBillForm();
}

function resetBillForm() {
    document.getElementById('addBillForm').reset();
    document.getElementById('billConName').style.display = 'none';
    document.querySelectorAll('#addBillArea .error-message').forEach(e => e.style.display = 'none');
}

// --- Bill History Logic ---
let currentBillSearch = [];

function searchBillHistory() {
    const term = document.getElementById('billSearchInput').value.trim().toLowerCase();
    if (!term) {
        alert('Please enter a Customer ID or Consumer Number');
        return;
    }

    const bills = getBills();
    const consumers = getConsumers();
    const customers = getCustomers();

    let targetConsumerNos = [];

    // Case 1: Search by Customer ID/Name
    const foundCust = customers.find(c => c.customerId.toLowerCase() === term || c.name.toLowerCase().includes(term));
    if (foundCust) {
        const linked = consumers.filter(c => c.customerId === foundCust.customerId);
        targetConsumerNos = linked.map(c => c.consumerNo);
    }
    // Case 2: Search by Consumer No directly
    else {
        const matchedCons = consumers.filter(c => c.consumerNo.includes(term));
        targetConsumerNos = matchedCons.map(c => c.consumerNo);
    }

    if (targetConsumerNos.length === 0) {
        document.getElementById('billTableBody').innerHTML = '<tr><td colspan="7" style="text-align: center;">No Customer or Consumer found.</td></tr>';
        return;
    }

    // Filter Bills
    currentBillSearch = bills.filter(b => targetConsumerNos.includes(b.consumerNo));

    // Sort by Period (Desc)
    currentBillSearch.sort((a, b) => b.period.localeCompare(a.period));

    filterBills();
}

function filterBills() {
    const periodFilter = document.getElementById('filterBillPeriod').value;
    const statusFilter = document.getElementById('filterBillStatus').value;

    let displayBills = currentBillSearch;

    // Period Filter
    if (periodFilter) {
        if (periodFilter === '6months') {
            const today = new Date();
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(today.getMonth() - 6);

            const minPeriod = sixMonthsAgo.toISOString().slice(0, 7);
            displayBills = displayBills.filter(b => b.period >= minPeriod);
        } else {
            displayBills = displayBills.filter(b => b.period.startsWith(periodFilter));
        }
    }

    if (statusFilter) {
        displayBills = displayBills.filter(b => b.status === statusFilter);
    }

    const tbody = document.getElementById('billTableBody');
    tbody.innerHTML = '';

    if (displayBills.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center;">No bills found matching filters.</td></tr>';
        return;
    }

    displayBills.forEach(b => {
        const payDate = b.paymentDate || '-';
        const statusColor = b.status === 'Paid' ? 'green' : (new Date(b.dueDate) < new Date() ? 'red' : 'orange');

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${b.billId}</td>
            <td>${b.period}</td>
            <td>${b.billDate}</td>
            <td>${b.dueDate}</td>
            <td>₹${(b.amount).toFixed(2)}</td>
            <td>₹${(b.lateFee || 0).toFixed(2)}</td>
            <td><span style="font-weight: 600; color: ${statusColor}">${b.status}</span></td>
            <td>${payDate}</td>
            <td>
                <button class="action-btn btn-primary" onclick="viewBillDetails('${b.billId}')">View</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function viewBillDetails(billId) {
    const bill = getBills().find(b => b.billId === billId);
    if (!bill) return;

    const content = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div><strong>Bill ID:</strong> ${bill.billId}</div>
            <div><strong>Consumer No:</strong> ${bill.consumerNo}</div>
            <div><strong>Billing Period:</strong> ${bill.period}</div>
            <div><strong>Bill Date:</strong> ${bill.billDate}</div>
            <div><strong>Due Date:</strong> ${bill.dueDate}</div>
            <div><strong>Disconnection Date:</strong> ${bill.disconnectionDate}</div>
            <div><strong>Status:</strong> <span style="font-weight:bold">${bill.status}</span></div>
            <div><strong>Payment Date:</strong> ${bill.paymentDate || 'N/A'}</div>
        </div>
        <hr style="border: 0; border-top: 1px dashed #ccc; margin: 15px 0;">
        <div style="display: flex; justify-content: space-between;">
            <span>Bill Amount:</span>
            <span>₹${bill.amount.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
            <span>Late Fee:</span>
            <span>₹${(bill.lateFee || 0).toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 1.1em; font-weight: bold; margin-top: 10px; border-top: 2px solid #eee; padding-top: 10px;">
            <span>Total Payable:</span>
            <span>₹${(bill.amount + (bill.lateFee || 0)).toFixed(2)}</span>
        </div>
    `;

    document.getElementById('billModalContent').innerHTML = content;
    document.getElementById('billDetailsModal').style.display = 'flex';
}

function closeBillModal() {
    document.getElementById('billDetailsModal').style.display = 'none';
}

function exportBillDataCSV() {
    if (currentBillSearch.length === 0) {
        alert('No data to export.');
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Bill ID,Consumer No,Period,Bill Date,Due Date,Amount,Late Fee,Total,Status,Payment Date\n";

    // Re-apply filters to export what is SEEN
    const periodFilter = document.getElementById('filterBillPeriod').value;
    const statusFilter = document.getElementById('filterBillStatus').value;

    let exportData = currentBillSearch;
    if (periodFilter === '6months') {
        const minPeriod = new Date(new Date().setMonth(new Date().getMonth() - 6)).toISOString().slice(0, 7);
        exportData = exportData.filter(b => b.period >= minPeriod);
    } else if (periodFilter) {
        exportData = exportData.filter(b => b.period.startsWith(periodFilter));
    }
    if (statusFilter) {
        exportData = exportData.filter(b => b.status === statusFilter);
    }

    exportData.forEach(b => {
        const row = [
            b.billId,
            `'${b.consumerNo}`,
            b.period,
            b.billDate,
            b.dueDate,
            b.amount.toFixed(2),
            b.lateFee.toFixed(2),
            (b.amount + (b.lateFee || 0)).toFixed(2),
            b.status,
            b.paymentDate || ''
        ].join(",");
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "bill_history_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// --- COMPLAINT MANAGEMENT LOGIC ---

function getComplaints() { return JSON.parse(localStorage.getItem('complaints') || '[]'); }
function saveComplaints(list) { localStorage.setItem('complaints', JSON.stringify(list)); }

function seedMockComplaints() {
    if (!localStorage.getItem('complaints')) {
        const mockComplaints = [
            {
                complaintId: 'CMP9001',
                consumerNo: '1000000000001',
                type: 'Billing Issue',
                description: 'Bill amount is unusually high for this month.',
                status: 'Open',
                dateSubmitted: '2025-01-15',
                lastUpdated: '2025-01-15',
                notes: ''
            },
            {
                complaintId: 'CMP9002',
                consumerNo: '2000000000002',
                type: 'Service Interruption',
                description: 'Frequent power cuts in afternoon.',
                status: 'In Progress',
                dateSubmitted: '2025-01-10',
                lastUpdated: '2025-01-12',
                notes: 'Technician dispatched to check local transformer.'
            },
            {
                complaintId: 'CMP9003',
                consumerNo: '1000000000001',
                type: 'Voltage Fluctuation',
                description: 'Voltage drops causing appliance issues.',
                status: 'Resolved',
                dateSubmitted: '2024-12-20',
                lastUpdated: '2024-12-25',
                notes: 'Fixed loose connection at pole.'
            }
        ];
        localStorage.setItem('complaints', JSON.stringify(mockComplaints));
    }
}

let currentComplaintSearch = [];

function searchComplaints() {
    const term = document.getElementById('compSearchInput').value.trim().toLowerCase();
    const type = document.getElementById('compSearchType').value;
    const dateFrom = document.getElementById('compSearchDateFrom').value;
    const dateTo = document.getElementById('compSearchDateTo').value;

    const complaints = getComplaints();
    const consumers = getConsumers();
    const customers = getCustomers();

    let results = complaints;

    if (term) {
        const foundCust = customers.find(c => c.customerId.toLowerCase() === term || c.name.toLowerCase().includes(term));
        let linkedConsumerNos = [];
        if (foundCust) {
            linkedConsumerNos = consumers.filter(c => c.customerId === foundCust.customerId).map(c => c.consumerNo);
        }

        results = results.filter(c =>
            c.complaintId.toLowerCase().includes(term) ||
            c.consumerNo.includes(term) ||
            linkedConsumerNos.includes(c.consumerNo)
        );
    }

    if (results.length === 0 && term) {
        document.getElementById('complaintTableBody').innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">No complaints found.</td></tr>';
        return;
    }

    if (type) {
        results = results.filter(c => c.type === type);
    }

    if (dateFrom) {
        results = results.filter(c => c.dateSubmitted >= dateFrom);
    }
    if (dateTo) {
        results = results.filter(c => c.dateSubmitted <= dateTo);
    }

    currentComplaintSearch = results;
    renderComplaintTable(results);
}

function resetComplaintSearch() {
    document.getElementById('compSearchInput').value = '';
    document.getElementById('compSearchType').value = '';
    document.getElementById('compSearchDateFrom').value = '';
    document.getElementById('compSearchDateTo').value = '';
    document.getElementById('complaintTableBody').innerHTML = '<tr><td colspan="7" style="text-align: center;">Enter search criteria to view complaints</td></tr>';
    currentComplaintSearch = [];
}

function renderComplaintTable(data) {
    const tbody = document.getElementById('complaintTableBody');
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No matching complaints found.</td></tr>';
        return;
    }

    data.sort((a, b) => new Date(b.dateSubmitted) - new Date(a.dateSubmitted));

    data.forEach(c => {
        const tr = document.createElement('tr');

        let statusColor = '#666';
        if (c.status === 'Open') statusColor = '#d32f2f';
        else if (c.status === 'In Progress') statusColor = '#f57c00';
        else if (c.status === 'Resolved') statusColor = '#388e3c';

        tr.innerHTML = `
            <td>${c.complaintId}</td>
            <td>${c.consumerNo}</td>
            <td>${c.type}</td>
            <td>${c.dateSubmitted}</td>
            <td><span style="font-weight: 600; color: ${statusColor}">${c.status}</span></td>
            <td>${c.lastUpdated}</td>
            <td>
                    <button class="action-btn btn-edit" onclick="openComplaintModal('${c.complaintId}')">Update</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openComplaintModal(compId) {
    const complaint = getComplaints().find(c => c.complaintId === compId);
    if (!complaint) return;

    document.getElementById('editComplaintId').value = compId;
    document.getElementById('editCompStatus').value = complaint.status;
    document.getElementById('editCompNotes').value = complaint.notes || '';

    document.getElementById('complaintModalInfo').innerHTML = `
        <strong>ID:</strong> ${complaint.complaintId} <br>
        <strong>Issue:</strong> ${complaint.type} <br>
        <strong>Description:</strong> ${complaint.description}
    `;

    document.getElementById('complaintModal').style.display = 'flex';
}

function closeComplaintModal() {
    document.getElementById('complaintModal').style.display = 'none';
}

function saveComplaintUpdate() {
    const compId = document.getElementById('editComplaintId').value;
    const newStatus = document.getElementById('editCompStatus').value;
    const newNotes = document.getElementById('editCompNotes').value.trim();

    const complaints = getComplaints();
    const idx = complaints.findIndex(c => c.complaintId === compId);

    if (idx !== -1) {
        complaints[idx].status = newStatus;
        complaints[idx].notes = newNotes;
        complaints[idx].lastUpdated = new Date().toISOString().split('T')[0];

        saveComplaints(complaints);
        alert(`Complaint ${compId} Updated Successfully!`);
        closeComplaintModal();
        searchComplaints();
    }
}

function exportComplaintData() {
    if (currentComplaintSearch.length === 0) {
        alert('No data to export.');
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Complaint ID,Consumer No,Type,Description,Status,Date Submitted,Last Updated,Notes\n";

    currentComplaintSearch.forEach(c => {
        const row = [
            c.complaintId,
            `'${c.consumerNo}`,
            c.type,
            `"${c.description.replace(/"/g, '""')}"`,
            c.status,
            c.dateSubmitted,
            c.lastUpdated,
            `"${(c.notes || '').replace(/"/g, '""')}"`
        ].join(",");
        csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "complaints_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
// --- SYSTEM MANAGEMENT LOGIC ---

function runSeedDemoData() {
    if (confirm('This will overwrite current data with a fresh set of demo records. Continue?')) {
        seedMockData(true);
        alert('System seeded with demo data successfully!');
    }
}

function runSystemReset() {
    const confirmation = prompt('WARNING: This will delete ALL local data. Type "RESET" to confirm:');
    if (confirmation === 'RESET') {
        localStorage.clear();
        alert('System reset complete. All local data has been cleared.');
        location.reload();
    } else if (confirmation !== null) {
        alert('Reset cancelled. Confirmation text did not match.');
    }
}

function runDatabaseInitialization() {
    alert('Initializing Database structure...\n\n(Simulating backend trigger for DatabaseInitializer.java)\n\nTables created and initial admin record verified.');
    // In a real scenario, this could be an AJAX call to a servlet that runs DatabaseInitializer.main()
    console.log('Database initialization triggered');
}
