// MediChain AI Healthcare Platform - Updated to fetch data from a backend

class MediChainApp {
    constructor() {
        this.currentPage = 'landing';
        this.currentTab = 'beds';
        this.currentDashboard = 'analytics';
        this.theme = 'light';
        this.aiChatOpen = false;
        this.data = {}; // Data will be fetched from the backend
        this.backendUrl = 'http://localhost:5000/api';
        this.userRole = localStorage.getItem('userRole'); // Check for user role
        
        this.init();
    }

    async init() {
        this.loadTheme();
        this.setupAIResponses();
        this.updateNavForRole(); // Update nav based on role
        
        // Fetch data from the backend
        await this.fetchData();

        // Setup event listeners after data is fetched and DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupEventListeners());
        } else {
            this.setupEventListeners();
        }
        
        // Populate content after a short delay
        setTimeout(() => {
            this.populateContent();
            this.startRealTimeUpdates();
        }, 100);
    }
    
    updateNavForRole() {
        const nav = document.querySelector('.nav');
        if (this.userRole === 'admin' && nav) {
            const adminLink = document.createElement('a');
            adminLink.href = 'admin.html';
            adminLink.textContent = 'Admin Portal';
            adminLink.style.fontWeight = 'bold';
            adminLink.style.color = 'var(--color-primary)';
            nav.appendChild(adminLink);

            // Hide login button if admin is logged in
            const loginLink = Array.from(nav.getElementsByTagName('a')).find(a => a.textContent === 'Login');
            if (loginLink) loginLink.style.display = 'none';
        }
    }

    // --- NEW: Fetch all data from the backend server ---
    async fetchData() {
        console.log('Fetching data from backend...');
        try {
            const dataEndpoints = [
                'hospitals', 'doctors', 'pharmacies', 'suppliers',
                'emergency_contacts', 'inventory', 'organ_donors'
            ];

            const requests = dataEndpoints.map(endpoint =>
                fetch(`${this.backendUrl}/${endpoint}`).then(res => {
                    if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
                    return res.json();
                })
            );

            const results = await Promise.all(requests);
            
            // Assign fetched data to our data object
            dataEndpoints.forEach((endpoint, index) => {
                this.data[endpoint] = results[index];
            });

            console.log('Data fetched successfully:', this.data);
        } catch (error) {
            console.error('Failed to fetch data from backend:', error);
            this.showNotification('Could not connect to the backend server. Please make sure it is running.', 'error');
        }
    }


    setupEventListeners() {
        // (This function remains largely the same as the original)
        console.log('Setting up event listeners...');
        
        document.addEventListener('click', (e) => {
            const target = e.target;
            const clickedElement = target.closest('[id], [data-action], [data-dashboard], [data-tab]');
            if (!clickedElement) return;

            const id = clickedElement.id;
            const action = clickedElement.getAttribute('data-action');
            const dashboard = clickedElement.getAttribute('data-dashboard');
            const tab = clickedElement.getAttribute('data-tab');

            if (id === 'patientPortalBtn' || action === 'patient-portal') {
                e.preventDefault();
                this.showPage('patient');
            }
            if (id === 'hospitalPortalBtn' || action === 'hospital-portal') {
                e.preventDefault();
                this.showPage('hospital');
            }
            if (id === 'backToLanding' || id === 'backToLandingHospital') {
                e.preventDefault();
                this.showPage('landing');
            }
            if (id === 'themeToggle') {
                e.preventDefault();
                this.toggleTheme();
            }
            if (id === 'sosButton') {
                e.preventDefault();
                this.showEmergencyModal();
            }
            if (id === 'aiChatButton' || id === 'aiChatClose') {
                e.preventDefault();
                this.toggleAIChat();
            }
            if (id === 'aiChatSend') {
                e.preventDefault();
                this.sendAIMessage();
            }
            if (dashboard) {
                e.preventDefault();
                this.switchDashboard(dashboard);
            }
            if (id === 'findHospitalBtn') {
                e.preventDefault();
                this.scrollToSection('hospitals-section');
            }
            if (id === 'bookAmbulanceBtn') {
                e.preventDefault();
                this.bookAmbulance();
            }
            if (id === 'findPharmacyBtn') {
                e.preventDefault();
                this.findPharmacy();
            }
            if (id === 'emergencyContactsBtn') {
                e.preventDefault();
                this.showEmergencyModal();
            }
            if (id === 'bookAppointmentBtn') {
                e.preventDefault();
                this.showAppointmentModal();
            }
            if (tab) {
                e.preventDefault();
                this.switchTab(tab);
            }
            if (id === 'closeEmergencyModal' || id === 'closeAppointmentModal' || id === 'cancelAppointment') {
                e.preventDefault();
                this.hideModal(id.replace('close', '').replace('Modal', '').toLowerCase() + 'Modal');
            }
        });

        document.addEventListener('input', (e) => {
            if (e.target.id === 'heroSearch') this.handleSearch(e.target.value);
        });
        document.addEventListener('change', (e) => {
            if (e.target.id === 'hospitalFilter') this.filterHospitals(e.target.value);
        });
        document.addEventListener('keypress', (e) => {
            if (e.target.id === 'aiChatInput' && e.key === 'Enter') {
                e.preventDefault();
                this.sendAIMessage();
            }
        });
        document.addEventListener('submit', (e) => {
            if (e.target.classList.contains('appointment-form')) {
                e.preventDefault();
                this.handleAppointmentSubmit(e);
            }
        });
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) this.hideModal(e.target.id);
        });
    }

    populateContent() {
        if (!this.data.hospitals) {
            console.log("Data not ready for populating content. Retrying...");
            setTimeout(() => this.populateContent(), 200);
            return;
        }
        this.populateHospitals();
        this.populateDoctors();
        this.populateInventory();
        this.populateSuppliers();
        this.populateOrgans();
        this.populateEmergencyContacts();
        if (this.currentPage === 'hospital') {
            this.updateDashboardStats();
        }
    }
    
    // All other methods (showPage, switchDashboard, toggleTheme, populateHospitals, etc.)
    // remain the same as your original file, as they correctly use `this.data`.
    // I have omitted them here for brevity but they are still part of the class.

    showPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
        const targetPage = document.getElementById(`${page}Page`);
        if (targetPage) targetPage.classList.remove('hidden');
        this.currentPage = page;
        if (page === 'patient' || page === 'hospital') this.populateContent();
    }

    switchDashboard(dashboardName) {
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.dashboard-content').forEach(content => content.classList.remove('active'));
        const navBtn = document.querySelector(`[data-dashboard="${dashboardName}"]`);
        if (navBtn) navBtn.classList.add('active');
        const dashboardContent = document.getElementById(`${dashboardName}Dashboard`);
        if (dashboardContent) dashboardContent.classList.add('active');
        this.currentDashboard = dashboardName;
    }

    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-color-scheme', this.theme);
        const icon = document.querySelector('#themeToggle i');
        if (icon) icon.className = this.theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    loadTheme() {
        this.theme = 'light';
        document.documentElement.setAttribute('data-color-scheme', this.theme);
    }

    toggleAIChat() {
        this.aiChatOpen = !this.aiChatOpen;
        document.getElementById('aiChatPanel')?.classList.toggle('hidden', !this.aiChatOpen);
    }

    sendAIMessage() {
        const input = document.getElementById('aiChatInput');
        if (!input || !input.value.trim()) return;
        this.addAIChatMessage(input.value.trim(), 'user');
        const response = this.getAIResponse(input.value);
        input.value = '';
        setTimeout(() => this.addAIChatMessage(response, 'ai'), 1000);
    }

    addAIChatMessage(message, sender) {
        const messagesContainer = document.getElementById('aiChatMessages');
        if (!messagesContainer) return;
        const messageDiv = document.createElement('div');
        messageDiv.className = sender === 'ai' ? 'ai-message' : 'user-message';
        messageDiv.innerHTML = sender === 'ai' ? `
            <div class="message-avatar"><i class="fas fa-robot"></i></div>
            <div class="message-content"><p>${message}</p></div>` : `
            <div class="message-content"><p>${message}</p></div>
            <div class="message-avatar"><i class="fas fa-user"></i></div>`;
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    setupAIResponses() {
         this.aiResponses = {
            'hospital': 'I found 3 hospitals near you. City General Hospital has 45 available beds and is 2.3km away.',
            'emergency': 'For emergencies, call 108 for ambulance or 102 for medical emergency. I can also help you find the nearest hospital.',
            'ambulance': 'I can help you book an ambulance. Please provide your location and I\'ll connect you to the nearest service.',
            'pharmacy': 'HealthPlus Pharmacy is 0.8km away and open 24/7. They have most common medicines in stock.',
            'appointment': 'I can help you book an appointment. Dr. Rajesh Sharma (Cardiology) has availability at 2:30 PM today.',
            'bed': 'Current bed availability: City General (45 beds), Apollo Medical (28 beds), Fortis Healthcare (62 beds).',
            'inventory': 'Current inventory status: 2 items are low on stock. Ventilators need immediate restocking.',
            'supplier': 'I found 3 suppliers. MedTech Instruments has the fastest delivery time of 2-4 hours.',
            'organ': 'There are 2 organ matches available. One critical heart match requires immediate attention.',
            'analytics': 'Analytics dashboard shows 92% delivery timeliness and 95% order accuracy. Cost per unit is $52.',
            'delivery': 'Delivery status: 3 shipments in transit, 5 delivered, 1 delayed. ETA for next delivery is today 2:00 PM.',
            'default': 'I\'m here to help with healthcare services. Ask me about hospitals, appointments, emergencies, or inventory management.'
        };
    }

    getAIResponse(message) {
        const lowerMessage = message.toLowerCase();
        for (const [key, response] of Object.entries(this.aiResponses)) {
            if (lowerMessage.includes(key)) return response;
        }
        return this.aiResponses.default;
    }

    showEmergencyModal() { this.showModal('emergencyModal'); }
    showAppointmentModal() { this.populateDoctorSelect(); this.showModal('appointmentModal'); }
    showModal(modalId) { document.getElementById(modalId)?.classList.remove('hidden'); }
    hideModal(modalId) { document.getElementById(modalId)?.classList.add('hidden'); }

    switchTab(tabName) {
        document.querySelectorAll('.tab-btn, .tab-content').forEach(el => el.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');
        document.getElementById(`${tabName}Tab`)?.classList.add('active');
        this.currentTab = tabName;
    }

    handleSearch(query) {
        if (query.length > 2) this.showNotification(`AI searching for: ${query}`, 'info');
    }

    populateHospitals() {
        const grid = document.getElementById('hospitalsGrid');
        if (!grid || !this.data.hospitals) return;
        grid.innerHTML = this.data.hospitals.map(h => `
            <div class="hospital-card">
                <div class="hospital-header">
                    <div class="hospital-info"><h4>${h.name}</h4><p>${h.address}</p></div>
                    <div class="rating"><i class="fas fa-star"></i><span>${h.rating}</span></div>
                </div>
                <div class="hospital-stats">
                    <div class="stat-item"><span class="value">${h.beds_available}</span><span class="label">Beds</span></div>
                    <div class="stat-item"><span class="value">${h.icu_beds}</span><span class="label">ICU</span></div>
                    <div class="stat-item"><span class="value">${h.wait_time}</span><span class="label">Wait Time</span></div>
                </div>
                <div class="specialties">${h.specialists.map(s => `<span class="specialty-tag">${s}</span>`).join('')}</div>
                <div class="card-actions">
                    <button class="btn btn--primary btn--sm"><i class="fas fa-phone"></i> Call</button>
                    <button class="btn btn--secondary btn--sm"><i class="fas fa-map-marker-alt"></i> ${h.distance}</button>
                </div>
            </div>`).join('');
    }

    populateDoctors() {
        const grid = document.getElementById('doctorsGrid');
        if (!grid || !this.data.doctors) return;
        grid.innerHTML = this.data.doctors.map(d => `
            <div class="doctor-card">
                <div class="doctor-header">
                    <div class="doctor-info"><h4>${d.name}</h4><p>${d.specialty}</p><p>${d.hospital}</p></div>
                    <div class="rating"><i class="fas fa-star"></i><span>${d.rating}</span></div>
                </div>
                <div class="doctor-stats">
                    <div class="stat-item"><span class="value">${d.experience}</span><span class="label">Experience</span></div>
                    <div class="stat-item"><span class="value">${d.available ? 'Available' : 'Busy'}</span><span class="label">Status</span></div>
                    <div class="stat-item"><span class="value">${d.next_slot}</span><span class="label">Next Slot</span></div>
                </div>
                <div class="card-actions">
                    <button class="btn ${d.available ? 'btn--primary' : 'btn--secondary'} btn--sm"><i class="fas fa-calendar-check"></i> Book</button>
                </div>
            </div>`).join('');
    }

    populateInventory() {
        const tbody = document.getElementById('inventoryTableBody');
        if (!tbody || !this.data.inventory) return;
        tbody.innerHTML = this.data.inventory.map(i => `
            <tr>
                <td>${i.item}</td><td>${i.category}</td><td>${i.current_stock}</td><td>${i.min_threshold}</td><td>${i.supplier}</td>
                <td><span class="inventory-status ${i.status.toLowerCase().replace(' ', '-')}">${i.status}</span></td>
                <td><button class="btn btn--sm btn--outline">Reorder</button></td>
            </tr>`).join('');
    }
    
    populateSuppliers() {
        const grid = document.getElementById('suppliersGrid');
        if (!grid || !this.data.suppliers) return;
        grid.innerHTML = this.data.suppliers.map(s => `
            <div class="supplier-card">
                 <div class="supplier-header">
                    <div class="supplier-info"><h4>${s.name}</h4><p>${s.category}</p></div>
                    <div class="rating"><i class="fas fa-star"></i><span>${s.rating}</span></div>
                </div>
                <div class="supplier-contact"><p>Contact: <a href="tel:${s.contact}">${s.contact}</a></p></div>
                <div class="supplier-products"><h5>Products:</h5><div class="product-tags">${s.products.map(p => `<span class="product-tag">${p}</span>`).join('')}</div></div>
                <div class="supplier-status">
                    <span class="delivery-time">Delivery: ${s.delivery_time}</span>
                    <span class="availability-status ${s.availability.toLowerCase().replace(' ', '-')}">${s.availability}</span>
                </div>
            </div>`).join('');
    }

    populateOrgans() {
        const grid = document.getElementById('organsGrid');
        if (!grid || !this.data.organ_donors) return;
        grid.innerHTML = this.data.organ_donors.map(o => `
            <div class="organ-card">
                <div class="urgency-indicator ${o.match_urgency.toLowerCase()}"></div>
                <div class="organ-info"><h4><div class="organ-icon"><i class="fas fa-heart"></i></div>${o.organ} Donor</h4></div>
                <div class="organ-details">
                    <div class="organ-detail"><span class="label">Blood</span><span class="value">${o.blood_type}</span></div>
                    <div class="organ-detail"><span class="label">Location</span><span class="value">${o.location}</span></div>
                    <div class="organ-detail"><span class="label">Hospital</span><span class="value">${o.hospital}</span></div>
                    <div class="organ-detail"><span class="label">Status</span><span class="value">${o.status}</span></div>
                </div>
                <div class="match-urgency ${o.match_urgency.toLowerCase()}">${o.match_urgency} Priority</div>
            </div>`).join('');
    }

    populateEmergencyContacts() {
        const grid = document.getElementById('emergencyContactsGrid');
        if (!grid || !this.data.emergency_contacts) return;
        grid.innerHTML = this.data.emergency_contacts.map(c => `
            <div class="emergency-contact" onclick="window.open('tel:${c.number}')">
                <div class="emergency-icon"><i class="fas fa-phone-alt"></i></div>
                <div class="contact-info"><h4>${c.service}</h4><p>${c.description}</p></div>
                <div class="contact-number">${c.number}</div>
            </div>`).join('');
    }

    populateDoctorSelect() {
        const select = document.getElementById('doctorSelect');
        if (!select || !this.data.doctors) return;
        select.innerHTML = '<option>Select a doctor</option>' + 
            this.data.doctors.map(d => `<option value="${d.id}">${d.name} - ${d.specialty}</option>`).join('');
    }

    updateDashboardStats() { console.log('Dashboard stats updated'); }
    scrollToSection(sectionId) { document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' }); }
    bookAmbulance() { this.showNotification('Ambulance booking initiated...', 'info'); setTimeout(() => this.showNotification('Ambulance booked! ETA: 8 minutes', 'success'), 2000); }
    findPharmacy() { this.showNotification('Finding nearest pharmacies...', 'info'); }
    handleAppointmentSubmit(e) { e.preventDefault(); this.showNotification('Appointment booked!', 'success'); this.hideModal('appointmentModal'); }
    filterHospitals(filterType) { console.log(`Filtering by: ${filterType}`); this.populateHospitals(); }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.textContent = message;
        notification.style.cssText = `position: fixed; top: 20px; right: 20px; padding: 12px 20px; background: var(--color-${type === 'success' ? 'success' : type === 'error' ? 'error' : 'primary'}); color: white; border-radius: 8px; z-index: 10000; box-shadow: 0 4px 12px rgba(0,0,0,0.1); opacity: 0; transform: translateX(100%); transition: all 0.3s ease;`;
        document.body.appendChild(notification);
        requestAnimationFrame(() => { notification.style.opacity = '1'; notification.style.transform = 'translateX(0)'; });
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    startRealTimeUpdates() {
        setInterval(() => {
            if (this.currentPage === 'hospital') {
                 console.log('Real-time update check');
                 // In a real app, you might re-fetch data here
                 // this.fetchData().then(() => this.populateContent());
            }
        }, 30000);
    }
}

// Initialize the application
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { window.mediChainApp = new MediChainApp(); });
} else {
    window.mediChainApp = new MediChainApp();
}
