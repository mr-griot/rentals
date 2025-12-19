// admin.js - Complete Working Version
console.log('Admin.js loaded');

// Tab navigation
function showSection(sectionName) {
    console.log('Showing section:', sectionName);
    
    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(section => {
        section.style.display = 'none';
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected section
    const sectionElement = document.getElementById(sectionName + '-section');
    if (sectionElement) {
        sectionElement.style.display = 'block';
        
        // Add active class to clicked tab
        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(tab => {
            if (tab.textContent.toLowerCase().includes(sectionName.toLowerCase())) {
                tab.classList.add('active');
            }
        });
    }
    
    // Load section data
    switch(sectionName) {
        case 'dashboard':
            loadAdminData();
            break;
        case 'houses':
            loadHouses();
            break;
        case 'tenants':
            loadTenants();
            break;
        case 'bills':
            loadHouseSelects();
            break;
        case 'messages':
            loadHouseSelects();
            break;
        case 'requests':
            showPendingRequests();
            break;
        case 'complaints':
            showComplaints();
            break;
    }
}

// House management functions
function showAddHouseForm() {
    document.getElementById('add-house-form').style.display = 'block';
}

function hideAddHouseForm() {
    document.getElementById('add-house-form').style.display = 'none';
}

// Load ALL houses for dropdowns - SIMPLE DIRECT VERSION
async function loadHouseSelects() {
    console.log('Loading house selects...');
    
    try {
        // First try get_all_houses.php
        const response = await fetch('php/get_all_houses.php');
        
        if (!response.ok) {
            throw new Error('Failed to fetch houses');
        }
        
        const result = await response.json();
        console.log('Houses response:', result);
        
        let houses = [];
        
        // Handle different response formats
        if (result.houses && Array.isArray(result.houses)) {
            houses = result.houses;
        } else if (Array.isArray(result)) {
            houses = result;
        } else {
            throw new Error('Invalid response format');
        }
        
        console.log(`Got ${houses.length} houses`);
        
        // Update all dropdowns
        updateDropdown('bill-house-select', houses);
        updateDropdown('payment-house-select', houses);
        updateDropdown('message-house-select', houses);
        
    } catch (error) {
        console.error('Error loading houses:', error);
        
        // Try alternative endpoint
        try {
            console.log('Trying alternative endpoint...');
            const altResponse = await fetch('php/get_houses.php?all=true');
            const altHouses = await altResponse.json();
            
            if (Array.isArray(altHouses)) {
                updateDropdown('bill-house-select', altHouses);
                updateDropdown('payment-house-select', altHouses);
                updateDropdown('message-house-select', altHouses);
            } else {
                showErrorInDropdowns();
            }
        } catch (altError) {
            console.error('Alternative also failed:', altError);
            showErrorInDropdowns();
        }
    }
}

// Update a single dropdown with houses
function updateDropdown(selectId, houses) {
    const select = document.getElementById(selectId);
    if (!select) {
        console.error(`Dropdown ${selectId} not found!`);
        return;
    }
    
    console.log(`Updating ${selectId} with ${houses.length} houses`);
    
    // Clear existing options (keep first option)
    select.innerHTML = '<option value="">Select House</option>';
    
    if (houses && houses.length > 0) {
        houses.forEach(house => {
            const option = document.createElement('option');
            option.value = house.house_number;
            
            // Format the display text
            const status = house.is_available ? 'Available' : 'Occupied';
            const displayText = `${house.house_number} - ${house.title || house.bedrooms || 'House'} (${status})`;
            option.textContent = displayText;
            
            // Add tooltip with more info
            option.title = `Type: ${house.bedrooms}, Rent: $${house.rent}, Floor: ${house.floor}`;
            
            // Style based on availability
            if (!house.is_available) {
                option.style.color = '#666';
                option.style.fontStyle = 'italic';
            }
            
            select.appendChild(option);
        });
    } else {
        const noDataOption = document.createElement('option');
        noDataOption.value = '';
        noDataOption.textContent = 'No houses found';
        noDataOption.disabled = true;
        select.appendChild(noDataOption);
    }
}

// Show error in dropdowns
function showErrorInDropdowns() {
    const dropdowns = ['bill-house-select', 'payment-house-select', 'message-house-select'];
    
    dropdowns.forEach(dropdownId => {
        const select = document.getElementById(dropdownId);
        if (select) {
            select.innerHTML = '<option value="">Error loading houses</option>';
        }
    });
}

// Initialize all form event listeners
document.addEventListener('DOMContentLoaded', function() {
    console.log('Initializing admin dashboard...');
    
    // Add house form
    const houseForm = document.getElementById('houseForm');
    if (houseForm) {
        houseForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Adding...';
            submitBtn.disabled = true;
            
            try {
                const formData = new FormData(this);
                const response = await fetch('php/add_house.php', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                if (result.success) {
                    alert('House added successfully!');
                    this.reset();
                    hideAddHouseForm();
                    loadHouses();
                    loadHouseSelects(); // Refresh dropdowns
                } else {
                    alert('Error adding house: ' + result.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Error adding house. Please try again.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Set bills form
    const billForm = document.getElementById('billForm');
    if (billForm) {
        billForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Setting Bills...';
            submitBtn.disabled = true;
            
            try {
                const formData = new FormData(this);
                const response = await fetch('php/set_bills.php', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                if (result.success) {
                    alert('Bills set successfully!');
                    this.reset();
                } else {
                    alert('Error setting bills: ' + result.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Error setting bills. Please try again.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Record payment form
    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
        paymentForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Recording...';
            submitBtn.disabled = true;
            
            try {
                const formData = new FormData(this);
                const response = await fetch('php/record_payment.php', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                if (result.success) {
                    alert('Payment recorded successfully!');
                    this.reset();
                } else {
                    alert('Error recording payment: ' + result.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Error recording payment. Please try again.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Send message form
    const messageForm = document.getElementById('messageForm');
    if (messageForm) {
        messageForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const submitBtn = this.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;
            
            try {
                const formData = new FormData(this);
                const response = await fetch('php/send_message.php', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                if (result.success) {
                    alert('Message sent successfully!');
                    this.reset();
                } else {
                    alert('Error sending message: ' + result.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Error sending message. Please try again.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // Load initial data
    loadAdminData();
    loadHouseSelects(); // Load houses for dropdowns on page load
    showSection('dashboard');
});

// Load ALL houses for management
async function loadHouses() {
    try {
        const response = await fetch('php/get_all_houses.php');
        const result = await response.json();
        
        const houses = result.houses || result;
        const housesList = document.getElementById('houses-list');
        if (!housesList) return;
        
        housesList.innerHTML = '';
        
        if (!houses || houses.length === 0) {
            housesList.innerHTML = '<p>No houses found in database</p>';
            return;
        }
        
        houses.forEach(house => {
            const houseCard = document.createElement('div');
            houseCard.className = 'house-card';
            
            const statusClass = house.is_available ? 'status-available' : 'status-occupied';
            const statusText = house.is_available ? 'Available' : 'Occupied';
            const buttonText = house.is_available ? 'Mark as Occupied' : 'Mark as Available';
            
            houseCard.innerHTML = `
                <img src="uploads/${house.image_url || 'default-house.jpg'}" alt="${house.title}" class="house-img" onerror="this.src='uploads/default-house.jpg'">
                <div class="house-info">
                    <h3>${house.house_number} - ${house.title}</h3>
                    <p><strong>Type:</strong> ${house.bedrooms}</p>
                    <p><strong>Rent:</strong> $${house.rent}/month</p>
                    <p><strong>Floor:</strong> ${house.floor}</p>
                    <p><strong>Status:</strong> <span class="${statusClass}">${statusText}</span></p>
                    <div class="house-actions">
                        <button class="book-btn" onclick="toggleHouseAvailability('${house.house_number}', ${house.is_available})">
                            ${buttonText}
                        </button>
                        <button class="book-btn" style="background: var(--secondary-color); margin-top: 5px;" 
                                onclick="quickSetBills('${house.house_number}')">
                            Quick Set Bills
                        </button>
                    </div>
                </div>
            `;
            housesList.appendChild(houseCard);
        });
        
    } catch (error) {
        console.error('Error loading houses:', error);
        const housesList = document.getElementById('houses-list');
        if (housesList) {
            housesList.innerHTML = '<p>Error loading houses. Please try again.</p>';
        }
    }
}

// Quick set bills function
function quickSetBills(houseNumber) {
    showSection('bills');
    
    setTimeout(() => {
        const billHouseSelect = document.getElementById('bill-house-select');
        if (billHouseSelect) {
            billHouseSelect.value = houseNumber;
            billHouseSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 500);
}

// Load tenants list
async function loadTenants() {
    try {
        const response = await fetch('php/get_tenants.php');
        const tenants = await response.json();
        
        const tenantsList = document.getElementById('tenants-list');
        if (!tenantsList) return;
        
        tenantsList.innerHTML = '';
        
        if (!tenants || tenants.length === 0) {
            tenantsList.innerHTML = '<p>No tenants found</p>';
            return;
        }
        
        tenants.forEach(tenant => {
            const tenantCard = document.createElement('div');
            tenantCard.className = 'info-card';
            
            let statusClass = 'status-pending';
            if (tenant.rent_status === 'paid') statusClass = 'status-paid';
            if (tenant.rent_status === 'partial') statusClass = 'status-partial';
            
            tenantCard.innerHTML = `
                <h3>${tenant.full_name}</h3>
                <p><strong>House:</strong> ${tenant.house_number || 'Not assigned'}</p>
                <p><strong>Email:</strong> ${tenant.email}</p>
                <p><strong>Rent Status:</strong> <span class="${statusClass}">${tenant.rent_status}</span></p>
                ${tenant.house_number ? `<button class="book-btn" onclick="viewTenantDetails('${tenant.house_number}')">View Details</button>` : ''}
            `;
            tenantsList.appendChild(tenantCard);
        });
    } catch (error) {
        console.error('Error loading tenants:', error);
    }
}

// Toggle house availability
async function toggleHouseAvailability(houseNumber, currentStatus) {
    if (confirm(`Are you sure you want to mark house ${houseNumber} as ${currentStatus ? 'occupied' : 'available'}?`)) {
        try {
            const response = await fetch('php/toggle_house_availability.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    house_number: houseNumber,
                    is_available: !currentStatus
                })
            });
            
            const result = await response.json();
            if (result.success) {
                alert(`House ${houseNumber} marked as ${!currentStatus ? 'available' : 'occupied'} successfully!`);
                loadHouses();
                loadHouseSelects();
            } else {
                alert('Error updating house availability: ' + result.message);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error updating house availability');
        }
    }
}

// View tenant details
function viewTenantDetails(houseNumber) {
    alert(`Viewing details for house ${houseNumber}.\n\nThis would show:\n- Tenant information\n- Payment history\n- Current bill status\n- Contact details`);
}

// Admin dashboard data
async function loadAdminData() {
    try {
        const response = await fetch('php/get_admin_data.php');
        const data = await response.json();
        
        document.getElementById('pending-count').textContent = data.pending_requests;
        document.getElementById('total-houses').textContent = data.total_houses;
        document.getElementById('active-tenants').textContent = data.active_tenants;
        document.getElementById('complaint-count').textContent = data.pending_complaints;
    } catch (error) {
        console.error('Error loading admin data:', error);
    }
}

// Pending requests
async function showPendingRequests() {
    const grid = document.getElementById('pending-requests-grid');
    if (!grid) return;
    
    try {
        const response = await fetch('php/get_pending_requests.php');
        const requests = await response.json();
        
        grid.innerHTML = '';
        
        if (!requests || requests.length === 0) {
            grid.innerHTML = '<p>No pending requests</p>';
        } else {
            requests.forEach(request => {
                const requestCard = document.createElement('div');
                requestCard.className = 'info-card';
                requestCard.innerHTML = `
                    <h3>${request.full_name}</h3>
                    <p><strong>Requested House:</strong> ${request.house_number}</p>
                    <p><strong>Email:</strong> ${request.email}</p>
                    <p><strong>Request Date:</strong> ${new Date(request.created_at).toLocaleDateString()}</p>
                    <div class="request-actions">
                        <button class="btn-approve" onclick="approveRequest(${request.id}, '${request.house_number}', ${request.user_id})">Approve</button>
                        <button class="btn-reject" onclick="rejectRequest(${request.id})">Reject</button>
                    </div>
                `;
                grid.appendChild(requestCard);
            });
        }
    } catch (error) {
        console.error('Error loading pending requests:', error);
    }
}

// Complaints
async function showComplaints() {
    const grid = document.getElementById('complaints-grid');
    if (!grid) return;
    
    try {
        const response = await fetch('php/get_complaints.php');
        const complaints = await response.json();
        
        grid.innerHTML = '';
        
        if (!complaints || complaints.length === 0) {
            grid.innerHTML = '<p>No complaints</p>';
        } else {
            complaints.forEach(complaint => {
                const complaintCard = document.createElement('div');
                complaintCard.className = 'info-card';
                
                let statusClass = 'status-pending';
                if (complaint.status === 'in-progress') statusClass = 'status-in-progress';
                if (complaint.status === 'resolved') statusClass = 'status-resolved';
                
                complaintCard.innerHTML = `
                    <h3>${complaint.title} 
                        <span class="complaint-status ${statusClass}">${complaint.status}</span>
                    </h3>
                    <p><strong>From:</strong> ${complaint.tenant_name || 'Unknown'} (${complaint.house_number})</p>
                    <p><strong>Description:</strong> ${complaint.description}</p>
                    <p><strong>Submitted:</strong> ${new Date(complaint.created_at).toLocaleDateString()}</p>
                    ${complaint.admin_feedback ? `<p><strong>Admin Feedback:</strong> ${complaint.admin_feedback}</p>` : ''}
                    <div class="request-actions">
                        <button class="btn-approve" onclick="showFeedbackForm(${complaint.id})">Send Feedback</button>
                        <button class="btn-approve" onclick="updateComplaintStatus(${complaint.id}, 'in-progress')">In Progress</button>
                        <button class="btn-approve" onclick="updateComplaintStatus(${complaint.id}, 'resolved')">Resolve</button>
                    </div>
                `;
                grid.appendChild(complaintCard);
            });
        }
    } catch (error) {
        console.error('Error loading complaints:', error);
    }
}

// Approve request
async function approveRequest(requestId, houseNumber, userId) {
    if (confirm(`Approve this booking request and assign house ${houseNumber} to the tenant?`)) {
        try {
            const response = await fetch('php/handle_request.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    request_id: requestId,
                    house_number: houseNumber,
                    user_id: userId,
                    action: 'approve'
                })
            });
            
            const result = await response.json();
            if (result.success) {
                alert('Request approved successfully!');
                showPendingRequests();
                loadAdminData();
                loadHouses();
                loadHouseSelects();
            } else {
                alert('Error approving request: ' + result.message);
            }
        } catch (error) {
            console.error('Error approving request:', error);
            alert('Error approving request. Please try again.');
        }
    }
}

// Reject request
async function rejectRequest(requestId) {
    if (confirm('Reject this booking request?')) {
        try {
            const response = await fetch('php/handle_request.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    request_id: requestId,
                    action: 'reject'
                })
            });
            
            const result = await response.json();
            if (result.success) {
                alert('Request rejected successfully!');
                showPendingRequests();
                loadAdminData();
            } else {
                alert('Error rejecting request: ' + result.message);
            }
        } catch (error) {
            console.error('Error rejecting request:', error);
            alert('Error rejecting request. Please try again.');
        }
    }
}

// Update complaint status

// Update complaint status with better error handling
async function updateComplaintStatus(complaintId, status) {
    console.log(`Updating complaint ${complaintId} to status: ${status}`);
    
    try {
        const response = await fetch('php/update_complaint.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                complaint_id: complaintId,
                status: status
            })
        });
        
        const result = await response.json();
        console.log('Update complaint response:', result);
        
        if (result.success) {
            alert(`Complaint marked as ${status} successfully!`);
            showComplaints();
            loadAdminData();
        } else {
            alert('Error updating complaint: ' + result.message);
        }
    } catch (error) {
        console.error('Error updating complaint:', error);
        alert('Error updating complaint. Please check console for details.');
    }
}

// Send feedback with better error handling
async function sendFeedback(complaintId, feedback) {
    console.log(`Sending feedback for complaint ${complaintId}:`, feedback);
    
    try {
        const response = await fetch('php/send_feedback.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                complaint_id: complaintId,
                feedback: feedback
            })
        });
        
        const result = await response.json();
        console.log('Send feedback response:', result);
        
        if (result.success) {
            alert('Feedback sent successfully!');
            showComplaints();
        } else {
            alert('Error sending feedback: ' + result.message);
        }
    } catch (error) {
        console.error('Error sending feedback:', error);
        alert('Error sending feedback. Please check console for details.');
    }
}

// Show complaints with better error handling
async function showComplaints() {
    const grid = document.getElementById('complaints-grid');
    if (!grid) return;
    
    try {
        grid.innerHTML = '<p>Loading complaints...</p>';
        
        const response = await fetch('php/get_complaints.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const complaints = await response.json();
        console.log('Complaints loaded:', complaints);
        
        grid.innerHTML = '';
        
        if (!complaints || complaints.length === 0) {
            grid.innerHTML = '<p>No complaints found</p>';
            return;
        }
        
        complaints.forEach(complaint => {
            const complaintCard = document.createElement('div');
            complaintCard.className = 'info-card';
            
            let statusClass = 'status-pending';
            if (complaint.status === 'in-progress') statusClass = 'status-in-progress';
            if (complaint.status === 'resolved') statusClass = 'status-resolved';
            
            complaintCard.innerHTML = `
                <h3>${complaint.title} 
                    <span class="complaint-status ${statusClass}">${complaint.status}</span>
                </h3>
                <p><strong>From:</strong> ${complaint.tenant_name || 'Unknown'} (${complaint.house_number})</p>
                <p><strong>Description:</strong> ${complaint.description}</p>
                <p><strong>Submitted:</strong> ${new Date(complaint.created_at).toLocaleDateString()}</p>
                ${complaint.admin_feedback ? `<p><strong>Admin Feedback:</strong> ${complaint.admin_feedback}</p>` : ''}
                <div class="request-actions">
                    <button class="btn-approve" onclick="showFeedbackForm(${complaint.id})">Send Feedback</button>
                    <button class="btn-approve" onclick="updateComplaintStatus(${complaint.id}, 'in-progress')">In Progress</button>
                    <button class="btn-approve" onclick="updateComplaintStatus(${complaint.id}, 'resolved')">Resolve</button>
                </div>
            `;
            grid.appendChild(complaintCard);
        });
    } catch (error) {
        console.error('Error loading complaints:', error);
        grid.innerHTML = `
            <div class="error-message" style="grid-column: 1 / -1; text-align: center; padding: 20px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 40px; color: #ff6b4a; margin-bottom: 15px;"></i>
                <h3>Error Loading Complaints</h3>
                <p>${error.message}</p>
                <button onclick="showComplaints()" class="book-btn" style="margin-top: 15px;">
                    <i class="fas fa-redo"></i> Try Again
                </button>
            </div>
        `;
    }
}
// Send feedback
async function sendFeedback(complaintId, feedback) {
    try {
        const response = await fetch('php/send_feedback.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                complaint_id: complaintId,
                feedback: feedback
            })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('Feedback sent successfully!');
            showComplaints();
        } else {
            alert('Error sending feedback: ' + result.message);
        }
    } catch (error) {
        console.error('Error sending feedback:', error);
        alert('Error sending feedback. Please try again.');
    }
}

// EMERGENCY FIX: If still not working, use this function
async function emergencyFixDropdowns() {
    console.log('Running emergency fix...');
    
    // Direct hardcoded houses (replace with your actual house numbers)
    const hardcodedHouses = [
        { house_number: 'A101', title: '2-Bedroom Apartment', is_available: true, bedrooms: '2 Bedrooms', rent: 1200, floor: '1st' },
        { house_number: 'B205', title: 'Luxury Studio', is_available: false, bedrooms: 'Studio', rent: 800, floor: '2nd' },
        { house_number: 'C301', title: 'Family Bedsitter', is_available: true, bedrooms: 'Bedsitter', rent: 600, floor: '3rd' },
        { house_number: 'D102', title: 'Single Room', is_available: false, bedrooms: 'Single Room', rent: 400, floor: '1st' },
        { house_number: 'E404', title: 'Executive 3-Bedroom', is_available: true, bedrooms: '3 Bedrooms', rent: 1500, floor: '4th' }
    ];
    
    // Update all dropdowns with hardcoded data
    updateDropdown('bill-house-select', hardcodedHouses);
    updateDropdown('payment-house-select', hardcodedHouses);
    updateDropdown('message-house-select', hardcodedHouses);
    
    console.log('Emergency fix applied - using hardcoded houses');
    alert('Using hardcoded houses. Check console for details.');
}

// Add CSS for house actions
const adminCSS = `
    .house-actions {
        display: flex;
        flex-direction: column;
        gap: 5px;
        margin-top: 15px;
    }

    .house-actions .book-btn {
        width: 100%;
        margin: 0;
    }

    select option:disabled {
        color: #999;
        font-style: italic;
    }

    .house-status-badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 10px;
        font-size: 10px;
        font-weight: bold;
        margin-left: 5px;
    }

    .status-badge-available {
        background: #e6fff6;
        color: var(--secondary-color);
        border: 1px solid var(--secondary-color);
    }

    .status-badge-occupied {
        background: #ffe6e6;
        color: #ff4444;
        border: 1px solid #ff4444;
    }

    /* Admin Dashboard Styles */
    .admin-tabs {
        display: flex;
        gap: 10px;
        margin-bottom: 30px;
        flex-wrap: wrap;
        border-bottom: 2px solid var(--gray-light);
        padding-bottom: 10px;
    }

    .tab-btn {
        padding: 12px 24px;
        border: none;
        border-radius: 8px 8px 0 0;
        background: var(--gray-light);
        color: var(--text-dark);
        cursor: pointer;
        transition: all 0.3s ease;
        font-weight: 600;
        border-bottom: 3px solid transparent;
    }

    .tab-btn.active {
        background: var(--primary-color);
        color: white;
        border-bottom: 3px solid var(--secondary-color);
    }

    .tab-btn:hover {
        background: var(--primary-light);
        color: white;
    }

    .admin-section {
        margin-top: 20px;
        animation: fadeIn 0.3s ease;
    }

    .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        flex-wrap: wrap;
        gap: 15px;
    }

    .form-card {
        background: var(--white);
        padding: 25px;
        border-radius: 15px;
        box-shadow: var(--shadow);
        margin-bottom: 25px;
        border-left: 4px solid var(--primary-color);
    }

    .form-card h4 {
        margin-bottom: 20px;
        color: var(--primary-color);
        border-bottom: 2px solid var(--gray-light);
        padding-bottom: 10px;
    }

    /* Status Styles */
    .status-available {
        color: var(--secondary-color);
        font-weight: bold;
    }

    .status-occupied {
        color: var(--accent-color);
        font-weight: bold;
    }

    .status-paid {
        color: var(--secondary-color);
        font-weight: bold;
    }

    .status-pending {
        color: var(--accent-color);
        font-weight: bold;
    }

    .status-partial {
        color: #ffa500;
        font-weight: bold;
    }

    .status-in-progress {
        color: #2196F3;
        font-weight: bold;
    }

    .status-resolved {
        color: var(--secondary-color);
        font-weight: bold;
    }

    /* Request Actions */
    .request-actions {
        display: flex;
        gap: 10px;
        margin-top: 15px;
        flex-wrap: wrap;
    }

    .request-actions button {
        flex: 1;
        padding: 8px 16px;
        border: none;
        border-radius: 6px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 600;
        transition: all 0.3s ease;
        min-width: 120px;
    }

    .btn-approve {
        background: var(--secondary-color);
        color: white;
    }

    .btn-approve:hover {
        background: var(--secondary-dark);
        transform: translateY(-2px);
    }

    .btn-reject {
        background: var(--accent-color);
        color: white;
    }

    .btn-reject:hover {
        background: #e55a3c;
        transform: translateY(-2px);
    }

    /* Complaint Status Badges */
    .complaint-status {
        display: inline-block;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: bold;
        text-transform: capitalize;
        margin-left: 10px;
    }

    .complaint-status.status-pending {
        background: #fff3cd;
        color: #856404;
        border: 1px solid #ffeaa7;
    }

    .complaint-status.status-in-progress {
        background: #cce7ff;
        color: #004085;
        border: 1px solid #b3d7ff;
    }

    .complaint-status.status-resolved {
        background: #d4edda;
        color: #155724;
        border: 1px solid #c3e6cb;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
        .admin-tabs {
            flex-direction: column;
        }
        
        .tab-btn {
            width: 100%;
            text-align: center;
            border-radius: 8px;
            margin-bottom: 5px;
        }
        
        .section-header {
            flex-direction: column;
            align-items: flex-start;
        }
        
        .request-actions {
            flex-direction: column;
        }
        
        .request-actions button {
            min-width: auto;
        }
    }

    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(10px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;

// Inject CSS
const style = document.createElement('style');
style.textContent = adminCSS;
document.head.appendChild(style);

console.log('Admin.js fully loaded');