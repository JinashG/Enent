// ===== CREATE CONSUMER FUNCTIONS =====

// Generate unique consumer number
function generateConsumerNumber() {
    return 'CON' + Date.now().toString().slice(-10);
}

// Initialize consumer form
document.addEventListener('DOMContentLoaded', function () {
    const consumerNumberField = document.getElementById('newConsumerNumber');
    if (consumerNumberField) {
        consumerNumberField.value = generateConsumerNumber();
    }
});

// Toggle linking options
function toggleLinkingOptions() {
    const option = document.getElementById('linkingOption').value;
    document.getElementById('existingUserSection').style.display = option === 'existing' ? 'block' : 'none';
    document.getElementById('newUserSection').style.display = option === 'new' ? 'block' : 'none';

    // Clear selections
    document.getElementById('selectedUserId').value = '';
    document.getElementById('userSearchResults').innerHTML = '';
}

// Search existing users
function searchUsers() {
    const query = document.getElementById('searchUserId').value.trim().toLowerCase();
    const resultsDiv = document.getElementById('userSearchResults');

    if (query.length < 2) {
        resultsDiv.innerHTML = '';
        return;
    }

    const customers = getCustomers();
    const matches = customers.filter(c =>
        c.userId.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.name.toLowerCase().includes(query)
    );

    if (matches.length === 0) {
        resultsDiv.innerHTML = '<div style="padding: 10px; color: #666;">No users found</div>';
        return;
    }

    let html = '<div style="border: 1px solid #ddd; border-radius: 4px; max-height: 200px; overflow-y: auto;">';
    matches.forEach(user => {
        const consumerCount = user.consumers ? user.consumers.length : 0;
        html += `
            <div style="padding: 10px; border-bottom: 1px solid #eee; cursor: pointer;" 
                 onmouseover="this.style.background='#f5f5f5'" 
                 onmouseout="this.style.background='white'"
                 onclick="selectUser('${user.userId}', '${user.name.replace(/'/g, "\\'")}', '${user.email}')">
                <strong>${user.name}</strong> (${user.userId})<br>
                <small style="color: #666;">${user.email} | ${consumerCount} consumer(s)</small>
            </div>
        `;
    });
    html += '</div>';
    resultsDiv.innerHTML = html;
}

// Select user from search results
function selectUser(userId, name, email) {
    document.getElementById('selectedUserId').value = userId;
    document.getElementById('searchUserId').value = `${name} (${userId})`;
    document.getElementById('userSearchResults').innerHTML = '';
}

// Get consumers from localStorage
function getConsumers() {
    return JSON.parse(localStorage.getItem('consumers') || '[]');
}

// Save consumer to localStorage
function saveConsumer(consumer) {
    const consumers = getConsumers();
    consumers.push(consumer);
    localStorage.setItem('consumers', JSON.stringify(consumers));
}

// Update customer's consumer list
function linkConsumerToCustomer(userId, consumerNumber) {
    const customers = getCustomers();
    const customerIndex = customers.findIndex(c => c.userId === userId);

    if (customerIndex !== -1) {
        if (!customers[customerIndex].consumers) {
            customers[customerIndex].consumers = [];
        }
        if (!customers[customerIndex].consumers.includes(consumerNumber)) {
            customers[customerIndex].consumers.push(consumerNumber);
            localStorage.setItem('customers', JSON.stringify(customers));
            return true;
        }
    }
    return false;
}

// Reset consumer form
function resetConsumerForm() {
    document.getElementById('createConsumerForm').reset();
    document.getElementById('newConsumerNumber').value = generateConsumerNumber();
    document.getElementById('editingConsumerNumber').value = '';
    document.getElementById('linkingOption').value = 'skip';
    toggleLinkingOptions();

    // Show/Hide sections as appropriately
    document.getElementById('consumerSuccessMsg').style.display = 'none';
    document.getElementById('createConsumerForm').style.display = 'block';

    // Reset Title
    const title = document.querySelector('#create-consumer .section-title');
    if (title) title.textContent = 'Create New Consumer';

    // Reset button text
    const submitBtn = document.querySelector('#createConsumerForm .btn-primary');
    if (submitBtn) submitBtn.textContent = 'Create Consumer';

    // Reset linking option visibility
    document.getElementById('linkingOption').parentElement.parentElement.style.display = 'block';

    // Clear all error messages
    document.querySelectorAll('.error-message').forEach(e => e.style.display = 'none');
}

// Handle consumer form submission
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('createConsumerForm');
    if (form) {
        form.addEventListener('submit', async function (e) {
            e.preventDefault();

            // Clear previous errors
            document.querySelectorAll('.error-message').forEach(e => e.style.display = 'none');

            // Get consumer details
            const consumerNumber = document.getElementById('newConsumerNumber').value;
            const type = document.getElementById('newConsumerType').value;
            const address = document.getElementById('newConsumerAddress').value.trim();
            const section = document.getElementById('newConsumerSection').value;
            const meter = document.getElementById('newConsumerMeter').value.trim();
            const load = document.getElementById('newConsumerLoad').value.trim();
            const linkingOption = document.getElementById('linkingOption').value;

            let isValid = true;

            // Validate consumer details
            if (!type) {
                document.querySelector('#newConsumerType + .error-message').style.display = 'block';
                isValid = false;
            }
            if (!address) {
                document.querySelector('#newConsumerAddress + .error-message').style.display = 'block';
                isValid = false;
            }
            if (!section) {
                document.querySelector('#newConsumerSection + .error-message').style.display = 'block';
                isValid = false;
            }
            if (!meter) {
                document.querySelector('#newConsumerMeter + .error-message').style.display = 'block';
                isValid = false;
            }
            if (!load) {
                document.querySelector('#newConsumerLoad + .error-message').style.display = 'block';
                isValid = false;
            }

            let linkedUserId = null;
            let linkedUserName = '';

            // Handle user linking based on option
            if (linkingOption === 'existing') {
                linkedUserId = document.getElementById('selectedUserId').value;
                if (!linkedUserId) {
                    alert('Please select a user to link');
                    isValid = false;
                }
            } else if (linkingOption === 'new') {
                // Validate new user fields
                const userName = document.getElementById('newUserName').value.trim();
                const userEmail = document.getElementById('newUserEmail').value.trim();
                const userMobile = document.getElementById('newUserMobile').value.trim();
                const userUserId = document.getElementById('newUserUserId').value.trim();
                const userPassword = document.getElementById('newUserPassword').value;
                const userConfirmPassword = document.getElementById('newUserConfirmPassword').value;

                if (!userName) {
                    document.querySelector('#newUserName + .error-message').style.display = 'block';
                    isValid = false;
                }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userEmail)) {
                    document.querySelector('#newUserEmail + .error-message').style.display = 'block';
                    isValid = false;
                }
                if (!/^\d{10}$/.test(userMobile)) {
                    document.querySelector('#newUserMobile + .error-message').style.display = 'block';
                    isValid = false;
                }
                if (userUserId.length < 5 || userUserId.length > 20) {
                    document.querySelector('#newUserUserId + .error-message').style.display = 'block';
                    isValid = false;
                }
                if (userPassword.length < 8) {
                    document.querySelector('#newUserPassword + .error-message').style.display = 'block';
                    isValid = false;
                }
                if (userPassword !== userConfirmPassword) {
                    document.querySelector('#newUserConfirmPassword + .error-message').style.display = 'block';
                    isValid = false;
                }

                // Check uniqueness
                const customers = getCustomers();
                if (customers.some(c => c.userId === userUserId)) {
                    alert('User ID already exists');
                    isValid = false;
                }
                if (customers.some(c => c.email === userEmail)) {
                    alert('Email already exists');
                    isValid = false;
                }

                if (isValid) {
                    // Create new user
                    const newCustomer = {
                        customerId: 'CUS' + Math.floor(100000000 + Math.random() * 900000000),
                        userId: userUserId,
                        name: userName,
                        email: userEmail,
                        mobile: userMobile,
                        password: btoa(userPassword), // Mock encryption
                        type: type,
                        address: address,
                        consumers: [consumerNumber],
                        createdAt: new Date().toISOString(),
                        status: 'Active'
                    };

                    saveCustomer(newCustomer);
                    linkedUserId = userUserId;
                    linkedUserName = userName;
                }
            }

            if (!isValid) return;

            // Create consumer object
            const consumerData = {
                consumerNumber: consumerNumber,
                type: type,
                address: address,
                electricalSection: section,
                meterNumber: meter,
                sanctionedLoad: load,
                linkedUserId: linkedUserId,
                updatedAt: new Date().toISOString(),
                status: 'Active'
            };

            const editingNo = document.getElementById('editingConsumerNumber').value;
            const consumers = getConsumers();

            if (editingNo) {
                // UPDATE MODE
                const index = consumers.findIndex(c => c.consumerNumber === editingNo || c.consumerNo === editingNo);
                if (index !== -1) {
                    // Preserving createdAt if it exists
                    consumerData.createdAt = consumers[index].createdAt || consumerData.updatedAt;
                    // Preserve status
                    consumerData.status = consumers[index].status || 'Active';
                    consumers[index] = consumerData;
                    localStorage.setItem('consumers', JSON.stringify(consumers));

                    document.querySelector('#consumerSuccessMsg h4').textContent = '✓ Consumer Updated Successfully!';
                }
            } else {
                // CREATE MODE
                consumerData.createdAt = new Date().toISOString();
                consumers.push(consumerData);
                localStorage.setItem('consumers', JSON.stringify(consumers));

                document.querySelector('#consumerSuccessMsg h4').textContent = '✓ Consumer Created Successfully!';

                // Link to existing user if selected
                if (linkingOption === 'existing' && linkedUserId) {
                    linkConsumerToCustomer(linkedUserId, consumerNumber);
                    const customers = getCustomers();
                    const user = customers.find(c => c.userId === linkedUserId);
                    linkedUserName = user ? user.name : linkedUserId;
                }
            }

            // Show success message
            document.getElementById('createdConsumerNumber').textContent = consumerNumber;
            if (linkedUserId) {
                document.getElementById('linkedUserInfo').innerHTML = `Linked to User: <strong>${linkedUserName}</strong> (${linkedUserId})`;
            } else if (!editingNo) {
                document.getElementById('linkedUserInfo').innerHTML = '<em style="color: #856404;">Not linked to any user. You can link later from Consumer Management.</em>';
            } else {
                document.getElementById('linkedUserInfo').innerHTML = ''; // Hide for edits if not linked
            }

            document.getElementById('createConsumerForm').style.display = 'none';
            document.getElementById('consumerSuccessMsg').style.display = 'block';

            // Refresh consumer list if on that page
            if (typeof loadConsumers === 'function') {
                loadConsumers();
            }
        });
    }
});
