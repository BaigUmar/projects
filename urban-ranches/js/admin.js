/**
 * Urban Ranches - Admin Panel JavaScript
 * Handles admin dashboard functionality
 */

// ==================== ADMIN AUTHENTICATION ====================
let currentAdmin = null;
let uploadedImages = [];

// Check if user is authenticated
document.addEventListener('DOMContentLoaded', function() {
  // Initialize auth state listener
  auth.onAuthStateChanged(user => {
    currentAdmin = user;
    
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'login.html') {
      if (user) {
        // Already logged in, redirect to dashboard
        window.location.href = 'dashboard.html';
      }
      initLoginForm();
    } else {
      if (!user) {
        // Not logged in, redirect to login
        window.location.href = 'login.html';
        return;
      }
      
      // Initialize admin pages
      initAdminNavigation();
      
      switch(currentPage) {
        case 'dashboard.html':
          initDashboard();
          break;
        case 'add-property.html':
          initAddPropertyPage();
          break;
        case 'manage.html':
          initManagePropertiesPage();
          break;
      }
    }
  });
});

function initLoginForm() {
  const form = document.getElementById('login-form');
  const errorMessage = document.getElementById('error-message');
  
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = form.querySelector('[name="email"]').value;
    const password = form.querySelector('[name="password"]').value;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    errorMessage.classList.remove('show');
    
    try {
      await auth.signInWithEmailAndPassword(email, password);
      window.location.href = 'dashboard.html';
    } catch (error) {
      console.error('Login error:', error);
      errorMessage.textContent = getAuthErrorMessage(error.code);
      errorMessage.classList.add('show');
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });
}

function getAuthErrorMessage(code) {
  const messages = {
    'auth/invalid-email': 'Invalid email address.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/invalid-credential': 'Invalid email or password.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later.'
  };
  return messages[code] || 'Login failed. Please try again.';
}

function initAdminNavigation() {
  // Mobile menu toggle
  const menuToggle = document.getElementById('menu-toggle');
  const sidebar = document.querySelector('.admin-sidebar');
  
  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }
  
  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try {
        await auth.signOut();
        window.location.href = 'login.html';
      } catch (error) {
        console.error('Logout error:', error);
        showToast('Failed to logout', 'error');
      }
    });
  }
  
  // Display admin email
  const adminEmail = document.getElementById('admin-email');
  if (adminEmail && currentAdmin) {
    adminEmail.textContent = currentAdmin.email;
  }
  
  // Set active nav item
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    if (item.getAttribute('href') === currentPage) {
      item.classList.add('active');
    }
  });
}

// ==================== DASHBOARD ====================
async function initDashboard() {
  await loadDashboardStats();
  await loadRecentEnquiries();
  await loadRecentAppointments();
}

async function loadDashboardStats() {
  try {
    // Total properties
    const propertiesSnapshot = await db.collection('properties').get();
    document.getElementById('stat-properties').textContent = propertiesSnapshot.size;
    
    // Total likes
    let totalLikes = 0;
    propertiesSnapshot.forEach(doc => {
      totalLikes += doc.data().likes || 0;
    });
    document.getElementById('stat-likes').textContent = totalLikes;
    
    // Total enquiries
    const enquiriesSnapshot = await db.collection('enquiries').get();
    document.getElementById('stat-enquiries').textContent = enquiriesSnapshot.size;
    
    // Total appointments
    const appointmentsSnapshot = await db.collection('appointments').get();
    document.getElementById('stat-appointments').textContent = appointmentsSnapshot.size;
    
    // Total subscribers
    const subscribersSnapshot = await db.collection('subscribers').get();
    document.getElementById('stat-subscribers').textContent = subscribersSnapshot.size;
    
  } catch (error) {
    console.error('Error loading stats:', error);
    showToast('Failed to load dashboard stats', 'error');
  }
}

async function loadRecentEnquiries() {
  const container = document.getElementById('recent-enquiries');
  if (!container) return;
  
  try {
    const snapshot = await db.collection('enquiries')
      .orderBy('createdAt', 'desc')
      .limit(5)
      .get();
    
    if (snapshot.empty) {
      container.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--medium-gray);">No enquiries yet.</td></tr>';
      return;
    }
    
    container.innerHTML = snapshot.docs.map(doc => {
      const data = doc.data();
      const date = data.createdAt?.toDate ? 
        data.createdAt.toDate().toLocaleDateString() : 
        'N/A';
      
      return `
        <tr>
          <td>${data.name}</td>
          <td>${data.propertyTitle || 'General Enquiry'}</td>
          <td>${data.message?.substring(0, 50)}${data.message?.length > 50 ? '...' : ''}</td>
          <td>${date}</td>
        </tr>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading enquiries:', error);
    container.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--error);">Failed to load enquiries.</td></tr>';
  }
}

async function loadRecentAppointments() {
  const container = document.getElementById('recent-appointments');
  if (!container) return;
  
  try {
    const snapshot = await db.collection('appointments')
      .orderBy('createdAt', 'desc')
      .limit(5)
      .get();
    
    if (snapshot.empty) {
      container.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--medium-gray);">No appointments yet.</td></tr>';
      return;
    }
    
    container.innerHTML = snapshot.docs.map(doc => {
      const data = doc.data();
      const date = data.createdAt?.toDate ? 
        data.createdAt.toDate().toLocaleDateString() : 
        'N/A';
      
      return `
        <tr>
          <td>${data.name}</td>
          <td>${data.propertyTitle}</td>
          <td>${data.date} at ${data.time}</td>
          <td>${date}</td>
        </tr>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading appointments:', error);
    container.innerHTML = '<tr><td colspan="4" style="text-align: center; color: var(--error);">Failed to load appointments.</td></tr>';
  }
}

// ==================== ADD PROPERTY PAGE ====================
function initAddPropertyPage() {
  initImageUpload();
  initPropertyForm();
}

function initImageUpload() {
  const uploadZone = document.getElementById('image-upload-zone');
  const fileInput = document.getElementById('property-images');
  const previewGrid = document.getElementById('image-preview-grid');
  
  if (!uploadZone || !fileInput) return;
  
  // Click to upload
  uploadZone.addEventListener('click', () => fileInput.click());
  
  // Drag and drop
  uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('dragover');
  });
  
  uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('dragover');
  });
  
  uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
    handleImageFiles(e.dataTransfer.files);
  });
  
  // File input change
  fileInput.addEventListener('change', (e) => {
    handleImageFiles(e.target.files);
  });
  
  function handleImageFiles(files) {
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        uploadedImages.push({
          file: file,
          preview: e.target.result
        });
        renderImagePreviews();
      };
      reader.readAsDataURL(file);
    });
  }
  
  function renderImagePreviews() {
    if (!previewGrid) return;
    
    previewGrid.innerHTML = uploadedImages.map((img, index) => `
      <div class="image-preview-item">
        <img src="${img.preview}" alt="Preview">
        <button type="button" class="remove-image" data-index="${index}">
          <i class="fas fa-times"></i>
        </button>
      </div>
    `).join('');
    
    // Add remove handlers
    previewGrid.querySelectorAll('.remove-image').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index);
        uploadedImages.splice(index, 1);
        renderImagePreviews();
      });
    });
  }
}

function initPropertyForm() {
  const form = document.getElementById('add-property-form');
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    
    try {
      // Upload images first
      const imageUrls = await uploadImagesToStorage();
      
      // Get amenities
      const amenities = Array.from(form.querySelectorAll('input[name="amenities"]:checked'))
        .map(cb => cb.value);
      
      // Create property data
      const propertyData = {
        title: form.querySelector('[name="title"]').value,
        type: form.querySelector('[name="type"]').value,
        location: form.querySelector('[name="location"]').value,
        price: parseFloat(form.querySelector('[name="price"]').value),
        area: parseFloat(form.querySelector('[name="area"]').value),
        areaUnit: form.querySelector('[name="areaUnit"]').value,
        description: form.querySelector('[name="description"]').value,
        amenities: amenities,
        images: imageUrls,
        status: form.querySelector('[name="status"]').checked ? 'published' : 'draft',
        likes: 0,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };
      
      // Save to Firestore
      const docRef = await db.collection('properties').add(propertyData);
      
      showToast('Property added successfully!', 'success');
      
      // Reset form
      form.reset();
      uploadedImages = [];
      document.getElementById('image-preview-grid').innerHTML = '';
      
      // Redirect to manage page after a delay
      setTimeout(() => {
        window.location.href = 'manage.html';
      }, 1500);
      
    } catch (error) {
      console.error('Error adding property:', error);
      showToast('Failed to add property. Please try again.', 'error');
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });
}

async function uploadImagesToStorage() {
  const urls = [];
  
  for (const img of uploadedImages) {
    const fileName = `properties/${Date.now()}_${img.file.name}`;
    const storageRef = storage.ref(fileName);
    
    await storageRef.put(img.file);
    const url = await storageRef.getDownloadURL();
    urls.push(url);
  }
  
  return urls;
}

// ==================== MANAGE PROPERTIES PAGE ====================
async function initManagePropertiesPage() {
  await loadPropertiesTable();
  initDeleteModal();
}

async function loadPropertiesTable() {
  const tbody = document.getElementById('properties-table-body');
  if (!tbody) return;
  
  try {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;"><div class="spinner" style="margin: 20px auto;"></div></td></tr>';
    
    const snapshot = await db.collection('properties')
      .orderBy('createdAt', 'desc')
      .get();
    
    if (snapshot.empty) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--medium-gray);">No properties found.</td></tr>';
      return;
    }
    
    tbody.innerHTML = snapshot.docs.map(doc => {
      const data = doc.data();
      const date = data.createdAt?.toDate ? 
        data.createdAt.toDate().toLocaleDateString() : 
        'N/A';
      
      return `
        <tr data-id="${doc.id}">
          <td>
            <img src="${data.images?.[0] || '../assets/images/placeholder.jpg'}" 
                 alt="${data.title}" 
                 style="width: 60px; height: 45px; object-fit: cover; border-radius: 4px;">
          </td>
          <td>${data.title}</td>
          <td>₹${data.price?.toLocaleString()}</td>
          <td><span class="status-badge ${data.status}">${data.status}</span></td>
          <td>${date}</td>
          <td>
            <div class="table-actions">
              <button class="btn-edit" onclick="editProperty('${doc.id}')" title="Edit">
                <i class="fas fa-edit"></i>
              </button>
              <button class="btn-delete" onclick="confirmDelete('${doc.id}')" title="Delete">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading properties:', error);
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center; color: var(--error);">Failed to load properties.</td></tr>';
  }
}

function initDeleteModal() {
  const modal = document.getElementById('delete-modal');
  const cancelBtn = document.getElementById('cancel-delete');
  const confirmBtn = document.getElementById('confirm-delete');
  
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      modal.classList.remove('active');
      window.propertyToDelete = null;
    });
  }
  
  if (confirmBtn) {
    confirmBtn.addEventListener('click', async () => {
      if (!window.propertyToDelete) return;
      
      try {
        await db.collection('properties').doc(window.propertyToDelete).delete();
        showToast('Property deleted successfully', 'success');
        modal.classList.remove('active');
        window.propertyToDelete = null;
        loadPropertiesTable();
      } catch (error) {
        console.error('Error deleting property:', error);
        showToast('Failed to delete property', 'error');
      }
    });
  }
  
  // Close modal on overlay click
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.classList.remove('active');
      window.propertyToDelete = null;
    }
  });
}

function confirmDelete(propertyId) {
  window.propertyToDelete = propertyId;
  const modal = document.getElementById('delete-modal');
  if (modal) {
    modal.classList.add('active');
  }
}

function editProperty(propertyId) {
  // Redirect to add-property page with edit mode
  window.location.href = `add-property.html?edit=${propertyId}`;
}

// ==================== EMAIL NOTIFICATIONS ====================
async function notifySubscribers(propertyId) {
  try {
    // Get property details
    const propertyDoc = await db.collection('properties').doc(propertyId).get();
    if (!propertyDoc.exists) {
      showToast('Property not found', 'error');
      return;
    }
    
    const property = propertyDoc.data();
    
    // Get all subscribers
    const subscribersSnapshot = await db.collection('subscribers')
      .where('active', '==', true)
      .get();
    
    if (subscribersSnapshot.empty) {
      showToast('No subscribers to notify', 'info');
      return;
    }
    
    const emails = subscribersSnapshot.docs.map(doc => doc.data().email);
    
    // Send email using EmailJS (you need to configure this)
    // This is a placeholder - you'll need to set up EmailJS
    const templateParams = {
      property_title: property.title,
      property_location: property.location,
      property_price: '₹' + property.price?.toLocaleString(),
      property_link: `${window.location.origin}/property-detail.html?id=${propertyId}`,
      subscriber_emails: emails
    };
    
    // Example EmailJS call (configure with your credentials)
    // await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', templateParams);
    
    showToast(`Notification would be sent to ${emails.length} subscribers`, 'success');
    
  } catch (error) {
    console.error('Error notifying subscribers:', error);
    showToast('Failed to send notifications', 'error');
  }
}

// ==================== TOAST NOTIFICATIONS ====================
function showToast(message, type = 'info') {
  let container = document.querySelector('.toast-container');
  
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  
  const icons = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-circle',
    info: 'fa-info-circle'
  };
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <i class="fas ${icons[type]}"></i>
    <span>${message}</span>
  `;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}
