// --- Link Consumer to Customer Functions ---

// Global variables to store selected customer and consumer
let selectedCustomerForLink = null;
let selectedConsumerForLink = null;

// Search customers for linking
function searchCustomersForLinking(query) {
    const resultsDiv = document.getElementById('linkCustomerResults');

    if (!query || query.trim().length < 2) {
        resultsDiv.style.display = 'none';
        return;
    }

    const customers = getCustomers();
    const searchTerm = query.toLowerCase();

    const matches = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm) ||
        c.customerId.toLowerCase().includes(searchTerm) ||
        c.userId.toLowerCase().includes(searchTerm)
    );

    if (matches.length === 0) {
        resultsDiv.innerHTML = '<div class="no-results">No customers found</div>';
        resultsDiv.style.display = 'block';
        return;
    }

    let html = '';
    matches.forEach(customer => {
        html += `
            <div class="search-result-item" onclick="selectCustomerForLink('${customer.customerId}')">
                <strong>${customer.name}</strong>
                <small>Customer ID: ${customer.customerId} | Login ID: ${customer.userId} | ${customer.type}</small>
            </div>
        `;
    });

    resultsDiv.innerHTML = html;
    resultsDiv.style.display = 'block';
}

// Select customer for linking
function selectCustomerForLink(customerId) {
    const customers = getCustomers();
    const customer = customers.find(c => c.customerId === customerId);

    if (!customer) return;

    selectedCustomerForLink = customer;

    // Hide search results
    document.getElementById('linkCustomerResults').style.display = 'none';

    // Show selected customer
    document.getElementById('linkCustName').textContent = customer.name;
    document.getElementById('linkCustId').textContent = customer.customerId;
    document.getElementById('linkCustLoginId').textContent = customer.userId;
    document.getElementById('linkSelectedCustomer').style.display = 'block';

    // Enable link button if both are selected
    checkLinkButtonState();
}

// Search consumers for linking
function searchConsumersForLinking(query) {
    const resultsDiv = document.getElementById('linkConsumerResults');

    if (!query || query.trim().length < 2) {
        resultsDiv.style.display = 'none';
        return;
    }

    const consumers = getConsumers();
    const searchTerm = query.toLowerCase();

    const matches = consumers.filter(c =>
        c.consumerNumber.toLowerCase().includes(searchTerm) ||
        (c.meterNumber && c.meterNumber.toLowerCase().includes(searchTerm)) ||
        (c.address && c.address.toLowerCase().includes(searchTerm))
    );

    if (matches.length === 0) {
        resultsDiv.innerHTML = '<div class="no-results">No consumers found</div>';
        resultsDiv.style.display = 'block';
        return;
    }

    let html = '';
    matches.forEach(consumer => {
        const linkStatus = consumer.linkedCustomerId ?
            `<span style="color: #f39c12;">⚠ Already linked to ${consumer.linkedCustomerId}</span>` :
            '<span style="color: #27ae60;">✓ Available</span>';

        html += `
            <div class="search-result-item" onclick="selectConsumerForLink('${consumer.consumerNumber}')">
                <strong>${consumer.consumerNumber}</strong>
                <small>
                    Type: ${consumer.type} | Meter: ${consumer.meterNumber || 'N/A'} | 
                    Address: ${consumer.address || 'N/A'} | ${linkStatus}
                </small>
            </div>
        `;
    });

    resultsDiv.innerHTML = html;
    resultsDiv.style.display = 'block';
}

// Select consumer for linking
function selectConsumerForLink(consumerNumber) {
    const consumers = getConsumers();
    const consumer = consumers.find(c => c.consumerNumber === consumerNumber);

    if (!consumer) return;

    selectedConsumerForLink = consumer;

    // Hide search results
    document.getElementById('linkConsumerResults').style.display = 'none';

    // Show selected consumer
    document.getElementById('linkConsNumber').textContent = consumer.consumerNumber;
    document.getElementById('linkConsType').textContent = consumer.type;
    document.getElementById('linkConsMeter').textContent = consumer.meterNumber || 'N/A';
    document.getElementById('linkConsAddress').textContent = consumer.address || 'N/A';
    document.getElementById('linkSelectedConsumer').style.display = 'block';

    // Enable link button if both are selected
    checkLinkButtonState();
}

// Check if both customer and consumer are selected
function checkLinkButtonState() {
    const linkBtn = document.getElementById('linkConsumerBtn');
    if (selectedCustomerForLink && selectedConsumerForLink) {
        linkBtn.disabled = false;
    } else {
        linkBtn.disabled = true;
    }
}

// Link consumer to customer
function linkConsumerToCustomer() {
    if (!selectedCustomerForLink || !selectedConsumerForLink) {
        alert('Please select both a customer and a consumer');
        return;
    }

    // Check if consumer is already linked
    if (selectedConsumerForLink.linkedCustomerId &&
        selectedConsumerForLink.linkedCustomerId !== selectedCustomerForLink.customerId) {
        const confirm = window.confirm(
            `This consumer is already linked to customer ${selectedConsumerForLink.linkedCustomerId}. ` +
            `Do you want to unlink it and link to ${selectedCustomerForLink.customerId} instead?`
        );
        if (!confirm) return;
    }

    // Update consumer with link
    const consumers = getConsumers();
    const consumerIndex = consumers.findIndex(c => c.consumerNumber === selectedConsumerForLink.consumerNumber);

    if (consumerIndex !== -1) {
        consumers[consumerIndex].linkedCustomerId = selectedCustomerForLink.customerId;
        consumers[consumerIndex].linkedCustomerName = selectedCustomerForLink.name;
        consumers[consumerIndex].linkedDate = new Date().toISOString();

        localStorage.setItem('consumers', JSON.stringify(consumers));

        // Show success message
        document.getElementById('linkSuccessText').innerHTML = `
            Consumer <strong>${selectedConsumerForLink.consumerNumber}</strong> has been successfully linked to 
            customer <strong>${selectedCustomerForLink.name}</strong> (${selectedCustomerForLink.customerId})
        `;
        document.getElementById('linkSuccessMessage').style.display = 'block';

        // Reset form after 3 seconds
        setTimeout(() => {
            resetLinkingForm();
        }, 3000);
    }
}

// Reset linking form
function resetLinkingForm() {
    selectedCustomerForLink = null;
    selectedConsumerForLink = null;

    document.getElementById('linkSearchCustomer').value = '';
    document.getElementById('linkSearchConsumer').value = '';
    document.getElementById('linkCustomerResults').style.display = 'none';
    document.getElementById('linkConsumerResults').style.display = 'none';
    document.getElementById('linkSelectedCustomer').style.display = 'none';
    document.getElementById('linkSelectedConsumer').style.display = 'none';
    document.getElementById('linkSuccessMessage').style.display = 'none';
    document.getElementById('linkConsumerBtn').disabled = true;
}

// Helper function to get consumers
function getConsumers() {
    return JSON.parse(localStorage.getItem('consumers') || '[]');
}
