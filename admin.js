// Admin portal logic for MediChain AI
class AdminPortal {
    constructor() {
        this.backendUrl = 'http://localhost:5000/api';
        this.token = localStorage.getItem('authToken');
        this.userRole = localStorage.getItem('userRole');
        
        this.init();
    }

    init() {
        // Protect the page
        if (!this.token || this.userRole !== 'admin') {
            this.showNotification('Access Denied. Admins only.', 'error');
            setTimeout(() => window.location.href = 'login.html', 2000);
            return;
        }

        document.addEventListener('DOMContentLoaded', () => {
            this.setupEventListeners();
            this.loadInitialData();
        });
    }

    setupEventListeners() {
        document.getElementById('logoutBtn')?.addEventListener('click', this.logout.bind(this));
        document.getElementById('update-beds-form')?.addEventListener('submit', this.handleUpdateBeds.bind(this));
        document.getElementById('add-inventory-form')?.addEventListener('submit', this.handleAddInventory.bind(this));
        document.getElementById('inventory-table-body')?.addEventListener('click', this.handleInventoryActions.bind(this));
    }

    async loadInitialData() {
        await this.loadBedData();
        await this.loadInventoryData();
    }

    // --- Data Loading ---
    async loadBedData() {
        const hospitals = await this.fetchData('/hospitals');
        if (!hospitals) return;

        const container = document.getElementById('beds-management-grid');
        const select = document.getElementById('hospital-select-beds');
        if (!container || !select) return;

        container.innerHTML = hospitals.map(h => `
            <div class="bed-status-card" data-hospital-id="${h.id}">
                <h4>${h.name}</h4>
                <div class="bed-stats">
                    <div class="bed-stat">
                        <span class="stat-label">Available</span>
                        <span class="stat-value">${h.beds_available}</span>
                    </div>
                    <div class="bed-stat">
                        <span class="stat-label">Total</span>
                        <span class="stat-value">${h.beds_total}</span>
                    </div>
                </div>
                <div class="bed-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${ (h.beds_available / h.beds_total) * 100}%"></div>
                    </div>
                </div>
            </div>
        `).join('');

        select.innerHTML = hospitals.map(h => `<option value="${h.id}">${h.name}</option>`).join('');
    }

    async loadInventoryData() {
        const inventory = await this.fetchData('/inventory');
        if (!inventory) return;

        const tbody = document.getElementById('inventory-table-body');
        if (!tbody) return;

        tbody.innerHTML = inventory.map(item => `
            <tr data-item-id="${item.id}">
                <td>${item.item}</td>
                <td>${item.category}</td>
                <td>${item.current_stock}</td>
                <td>${item.min_threshold}</td>
                <td>${item.supplier}</td>
                <td><span class="inventory-status ${item.status.toLowerCase().replace(' ', '-')}">${item.status}</span></td>
                <td>
                    <button class="btn btn--sm btn--outline" data-action="delete-inventory">Remove</button>
                </td>
            </tr>
        `).join('');
    }

    // --- Form Handlers ---
    async handleUpdateBeds(e) {
        e.preventDefault();
        const hospitalId = document.getElementById('hospital-select-beds').value;
        const availableBeds = document.getElementById('bed-count-input').value;

        if (!hospitalId || availableBeds === '') {
            this.showNotification('Please fill all fields', 'error');
            return;
        }

        const response = await this.postData('/beds/update', { hospitalId, availableBeds });
        if (response) {
            this.showNotification('Bed count updated successfully!', 'success');
            await this.loadBedData(); // Refresh data
            e.target.reset();
        } else {
             this.showNotification('Failed to update bed count.', 'error');
        }
    }

    async handleAddInventory(e) {
        e.preventDefault();
        const newItem = {
            item: document.getElementById('item-name').value,
            category: document.getElementById('item-category').value,
            current_stock: parseInt(document.getElementById('item-stock').value),
            min_threshold: parseInt(document.getElementById('item-threshold').value),
            supplier: document.getElementById('item-supplier').value,
        };

        if(Object.values(newItem).some(val => val === '' || isNaN(val) && typeof val === 'number')) {
            this.showNotification('Please fill all fields correctly.', 'error');
            return;
        }

        const response = await this.postData('/inventory/add', newItem);
        if (response) {
            this.showNotification('Inventory item added!', 'success');
            await this.loadInventoryData();
            e.target.reset();
        } else {
            this.showNotification('Failed to add item.', 'error');
        }
    }

    async handleInventoryActions(e) {
        const target = e.target.closest('button');
        if (!target) return;
        
        const action = target.getAttribute('data-action');
        const itemId = target.closest('tr').getAttribute('data-item-id');

        if (action === 'delete-inventory') {
            const response = await this.postData(`/inventory/delete`, { id: itemId });
            if (response) {
                this.showNotification('Item removed from inventory.', 'success');
                await this.loadInventoryData();
            } else {
                 this.showNotification('Failed to remove item.', 'error');
            }
        }
    }

    // --- Auth & API ---
    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        this.showNotification('Logging out...', 'info');
        setTimeout(() => window.location.href = 'login.html', 1000);
    }

    async fetchData(endpoint) {
        try {
            const response = await fetch(`${this.backendUrl}${endpoint}`, {
                headers: { 'Authorization': `Bearer ${this.token}` }
            });
            if (!response.ok) throw new Error('Network response was not ok.');
            return await response.json();
        } catch (error) {
            console.error(`Failed to fetch ${endpoint}:`, error);
            this.showNotification(`Error loading data from ${endpoint}.`, 'error');
            return null;
        }
    }

    async postData(endpoint, data) {
        try {
            const response = await fetch(`${this.backendUrl}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                 const errorData = await response.json();
                 throw new Error(errorData.message || 'Server error');
            }
            return await response.json();
        } catch (error) {
            console.error(`Failed to post to ${endpoint}:`, error);
            this.showNotification(`Operation failed: ${error.message}`, 'error');
            return null;
        }
    }

    showNotification(message, type = 'info') {
        const messageBox = document.getElementById('message-box');
        if (!messageBox) return;

        messageBox.textContent = message;
        messageBox.style.display = 'block';
        
        const colors = {
            info: 'rgba(59, 130, 246, 0.5)',
            success: 'rgba(34, 197, 94, 0.5)',
            error: 'rgba(239, 68, 68, 0.5)',
        };
        messageBox.style.backgroundColor = colors[type];

        setTimeout(() => {
            messageBox.style.display = 'none';
        }, 3000);
    }
}

new AdminPortal();
