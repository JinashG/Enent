// Drag-Drop Consumer Linking Functionality

let selectedCustomerId = null;
let linkedConsumers = [];
let availableConsumers = [];
let allAvailableConsumers = []; // For search filtering

// Initialize on page load
document.addEventListener('DOMContentLoaded', function () {
    loadCustomersDropdown();
});

// Load customers into dropdown
function loadCustomersDropdown() {
    const customers = getCustomers();
    const selector = document.getElementById('customerSelector');

    if (!selector) return;

    selector.innerHTML = '<option value="">-- Select a Customer --</option>';

    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.customerId;
        option.textContent = `${customer.name} (${customer.customerId})`;
        selector.appendChild(option);
    });
}

// Load consumers when customer is selected
function loadConsumersForCustomer(customerId) {
    if (!customerId) {
        document.getElementById('dragDropContainer').style.display = 'none';
        document.getElementById('emptyState').style.display = 'block';
        return;
    }

    selectedCustomerId = customerId;

    // Show drag-drop interface
    document.getElementById('dragDropContainer').style.display = 'block';
    document.getElementById('emptyState').style.display = 'none';

    // Load linked and available consumers
    loadLinkedConsumers();
    loadAvailableConsumers();
}

// Load consumers linked to selected customer
function loadLinkedConsumers() {
    const allConsumers = getConsumers();
    linkedConsumers = allConsumers.filter(c =>
        c.linkedCustomerId === selectedCustomerId
    );

    renderLinkedConsumers();
}

// Load available (unlinked) consumers
function loadAvailableConsumers() {
    const allConsumers = getConsumers();
    availableConsumers = allConsumers.filter(c =>
        !c.linkedCustomerId || c.linkedCustomerId === ''
    );
    allAvailableConsumers = [...availableConsumers];

    renderAvailableConsumers();
}

// Render linked consumers
function renderLinkedConsumers() {
    const container = document.getElementById('linkedConsumersList');

    if (linkedConsumers.length === 0) {
        container.innerHTML = '<p style="color: #999; text-align: center; padding: 40px 20px;">No consumers linked yet.<br>Drag from available to link.</p>';
        return;
    }

    container.innerHTML = '';
    linkedConsumers.forEach(consumer => {
        const card = createConsumerCard(consumer, 'linked');
        container.appendChild(card);
    });
}

// Render available consumers
function renderAvailableConsumers() {
    const container = document.getElementById('availableConsumersList');

    if (availableConsumers.length === 0) {
        container.innerHTML = '<p style="color: #999; text-align: center; padding: 40px 20px;">No available consumers.<br>All consumers are linked.</p>';
        return;
    }

    container.innerHTML = '';
    availableConsumers.forEach(consumer => {
        const card = createConsumerCard(consumer, 'available');
        container.appendChild(card);
    });
}

// Create draggable consumer card
function createConsumerCard(consumer, zone) {
    const card = document.createElement('div');
    card.draggable = true;
    card.dataset.consumerNumber = consumer.consumerNumber;
    card.dataset.zone = zone;

    card.style.cssText = `
        background: white;
        border: 2px solid ${zone === 'linked' ? '#4caf50' : '#ff9800'};
        border-radius: 6px;
        padding: 12px;
        margin-bottom: 10px;
        cursor: move;
        transition: all 0.2s;
    `;

    card.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: start;">
            <div style="flex: 1;">
                <strong style="display: block; color: #333; margin-bottom: 5px;">${consumer.consumerNumber}</strong>
                <div style="font-size: 13px; color: #666;">
                    <div>Type: ${consumer.type || 'N/A'}</div>
                    <div>Meter: ${consumer.meterNumber || 'N/A'}</div>
                    <div>Address: ${consumer.address || 'N/A'}</div>
                </div>
            </div>
            <div style="font-size: 24px; color: #999; cursor: grab;">⋮⋮</div>
        </div>
    `;

    // Drag events
    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    // Hover effects
    card.addEventListener('mouseenter', function () {
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
    });

    card.addEventListener('mouseleave', function () {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = 'none';
    });

    return card;
}

// Drag start handler
function handleDragStart(e) {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('consumerNumber', e.target.dataset.consumerNumber);
    e.dataTransfer.setData('sourceZone', e.target.dataset.zone);

    e.target.style.opacity = '0.4';
}

// Drag end handler
function handleDragEnd(e) {
    e.target.style.opacity = '1';
}

// Allow drop
function allowDrop(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
}

// Handle drop
function handleDrop(e, targetZone) {
    e.preventDefault();

    const consumerNumber = e.dataTransfer.getData('consumerNumber');
    const sourceZone = e.dataTransfer.getData('sourceZone');

    if (sourceZone === targetZone) {
        return; // No change
    }

    // Find consumer
    const allConsumers = getConsumers();
    const consumerIndex = allConsumers.findIndex(c => c.consumerNumber === consumerNumber);

    if (consumerIndex === -1) return;

    // Update consumer link status
    if (targetZone === 'linked') {
        // Link consumer to customer
        allConsumers[consumerIndex].linkedCustomerId = selectedCustomerId;
        allConsumers[consumerIndex].linkedDate = new Date().toISOString();

        showToast(`✓ Linked ${consumerNumber} to customer`, 'success');
    } else {
        // Unlink consumer
        allConsumers[consumerIndex].linkedCustomerId = '';
        allConsumers[consumerIndex].linkedDate = null;

        showToast(`✓ Unlinked ${consumerNumber}`, 'success');
    }

    // Save to localStorage
    localStorage.setItem('consumers', JSON.stringify(allConsumers));

    // Reload both panels
    loadLinkedConsumers();
    loadAvailableConsumers();
}

// Filter available consumers by search
function filterAvailableConsumers(query) {
    if (!query || query.trim() === '') {
        availableConsumers = [...allAvailableConsumers];
    } else {
        const searchTerm = query.toLowerCase();
        availableConsumers = allAvailableConsumers.filter(c =>
            c.consumerNumber.toLowerCase().includes(searchTerm) ||
            (c.meterNumber && c.meterNumber.toLowerCase().includes(searchTerm)) ||
            (c.address && c.address.toLowerCase().includes(searchTerm)) ||
            (c.type && c.type.toLowerCase().includes(searchTerm))
        );
    }

    renderAvailableConsumers();
}

// Show toast notification
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#4caf50' : '#2196f3'};
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        font-weight: 500;
        animation: slideIn 0.3s ease-out;
    `;
    toast.textContent = message;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease-in';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Helper functions
function getCustomers() {
    return JSON.parse(localStorage.getItem('customers') || '[]');
}

function getConsumers() {
    return JSON.parse(localStorage.getItem('consumers') || '[]');
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
