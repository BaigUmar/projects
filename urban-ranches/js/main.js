/**
 * Urban Ranches - Main JavaScript
 * Handles user-facing website functionality
 */

// ==================== GLOBAL VARIABLES ====================
let currentUser = null;
let bookmarks = JSON.parse(localStorage.getItem('urbanRanches_bookmarks')) || [];
let properties = [];
let currentProperty = null;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
  // Initialize navigation
  initNavigation();
  
  // Initialize bookmarks count
  updateBookmarksCount();
  
  // Page-specific initializations
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  switch(currentPage) {
    case 'index.html':
    case '':
      initHomePage();
      break;
    case 'properties.html':
      initPropertiesPage();
      break;
    case 'property-detail.html':
      initPropertyDetailPage();
      break;
    case 'bookmarks.html':
      initBookmarksPage();
      break;
    case 'contact.html':
      initContactPage();
      break;
  }
  
  // Initialize subscription form if present
  initSubscriptionForm();
});

// ==================== NAVIGATION ====================
function initNavigation() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');
  
  // Navbar scroll effect
  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }
  
  // Mobile menu toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('active');
    });
    
    // Close menu when clicking a link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('active');
      });
    });
  }
  
  // Set active nav link
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    if (link.getAttribute('href') === currentPage) {
      link.classList.add('active');
    }
  });
}

// ==================== HOME PAGE ====================
function initHomePage() {
  loadFeaturedProperties();
  loadTestimonials();
}

async function loadFeaturedProperties() {
  const container = document.getElementById('featured-properties');
  if (!container) return;
  
  try {
    // Show loading
    container.innerHTML = '<div class="spinner" style="margin: 40px auto;"></div>';
    
    // Fetch properties from Firebase
    const snapshot = await db.collection('properties')
      .where('status', '==', 'published')
      .orderBy('createdAt', 'desc')
      .limit(6)
      .get();
    
    properties = [];
    snapshot.forEach(doc => {
      properties.push({ id: doc.id, ...doc.data() });
    });
    
    if (properties.length === 0) {
      container.innerHTML = '<p class="text-center" style="grid-column: 1/-1; text-align: center; color: var(--medium-gray);">No properties available yet.</p>';
      return;
    }
    
    // Render property cards
    container.innerHTML = properties.map(property => createPropertyCard(property)).join('');
    
    // Initialize card actions
    initPropertyCardActions();
    
  } catch (error) {
    console.error('Error loading featured properties:', error);
    container.innerHTML = '<p class="text-center" style="grid-column: 1/-1; text-align: center; color: var(--error);">Failed to load properties. Please try again later.</p>';
  }
}

async function loadTestimonials() {
  const container = document.getElementById('testimonials-container');
  if (!container) return;
  
  try {
    const snapshot = await db.collection('reviews')
      .orderBy('createdAt', 'desc')
      .limit(6)
      .get();
    
    const reviews = [];
    snapshot.forEach(doc => {
      reviews.push({ id: doc.id, ...doc.data() });
    });
    
    if (reviews.length === 0) {
      container.innerHTML = '<p style="text-align: center; color: var(--medium-gray); grid-column: 1/-1;">No reviews yet.</p>';
      return;
    }
    
    container.innerHTML = reviews.map(review => createTestimonialCard(review)).join('');
    
  } catch (error) {
    console.error('Error loading testimonials:', error);
    container.innerHTML = '<p style="text-align: center; color: var(--medium-gray); grid-column: 1/-1;">Failed to load reviews.</p>';
  }
}

// ==================== PROPERTIES PAGE ====================
function initPropertiesPage() {
  loadAllProperties();
  initFilters();
}

async function loadAllProperties(filters = {}) {
  const container = document.getElementById('properties-grid');
  if (!container) return;
  
  try {
    container.innerHTML = '<div class="spinner" style="margin: 40px auto; grid-column: 1/-1;"></div>';
    
    let query = db.collection('properties').where('status', '==', 'published');
    
    // Apply filters
    if (filters.type && filters.type !== 'all') {
      query = query.where('type', '==', filters.type);
    }
    
    if (filters.location && filters.location !== 'all') {
      query = query.where('location', '==', filters.location);
    }
    
    query = query.orderBy('createdAt', 'desc');
    
    const snapshot = await query.get();
    
    properties = [];
    snapshot.forEach(doc => {
      const property = { id: doc.id, ...doc.data() };
      // Apply price filter client-side
      if (filters.minPrice && property.price < parseInt(filters.minPrice)) return;
      if (filters.maxPrice && property.price > parseInt(filters.maxPrice)) return;
      properties.push(property);
    });
    
    if (properties.length === 0) {
      container.innerHTML = '<p class="empty-state" style="grid-column: 1/-1;">No properties found matching your criteria.</p>';
      return;
    }
    
    container.innerHTML = properties.map(property => createPropertyCard(property)).join('');
    initPropertyCardActions();
    
  } catch (error) {
    console.error('Error loading properties:', error);
    container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--error);">Failed to load properties.</p>';
  }
}

function initFilters() {
  const filterForm = document.getElementById('filter-form');
  if (!filterForm) return;
  
  filterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const filters = {
      type: document.getElementById('filter-type')?.value || 'all',
      location: document.getElementById('filter-location')?.value || 'all',
      minPrice: document.getElementById('filter-min-price')?.value || '',
      maxPrice: document.getElementById('filter-max-price')?.value || ''
    };
    
    loadAllProperties(filters);
  });
  
  // Real-time search
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', debounce((e) => {
      const searchTerm = e.target.value.toLowerCase();
      const cards = document.querySelectorAll('.property-card');
      
      cards.forEach(card => {
        const title = card.querySelector('.property-title')?.textContent.toLowerCase() || '';
        const location = card.querySelector('.property-location')?.textContent.toLowerCase() || '';
        
        if (title.includes(searchTerm) || location.includes(searchTerm)) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    }, 300));
  }
}

// ==================== PROPERTY DETAIL PAGE ====================
function initPropertyDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const propertyId = urlParams.get('id');
  
  if (!propertyId) {
    showToast('Property not found', 'error');
    return;
  }
  
  loadPropertyDetail(propertyId);
  initEnquiryForm(propertyId);
  initAppointmentForm(propertyId);
  initReviewForm(propertyId);
}

async function loadPropertyDetail(propertyId) {
  try {
    const doc = await db.collection('properties').doc(propertyId).get();
    
    if (!doc.exists) {
      showToast('Property not found', 'error');
      return;
    }
    
    currentProperty = { id: doc.id, ...doc.data() };
    
    // Update page content
    document.getElementById('property-title').textContent = currentProperty.title;
    document.getElementById('property-type').textContent = currentProperty.type;
    document.getElementById('property-location').textContent = currentProperty.location;
    document.getElementById('property-price').textContent = formatPrice(currentProperty.price);
    document.getElementById('property-area').textContent = `${currentProperty.area} ${currentProperty.areaUnit || 'sq ft'}`;
    document.getElementById('property-description').textContent = currentProperty.description;
    
    // Update like count
    document.getElementById('like-count').textContent = currentProperty.likes || 0;
    
    // Render gallery
    renderGallery(currentProperty.images || []);
    
    // Render amenities
    renderAmenities(currentProperty.amenities || []);
    
    // Update bookmark button state
    updateBookmarkButtonState();
    
    // Update WhatsApp link
    const whatsappBtn = document.getElementById('whatsapp-btn');
    if (whatsappBtn) {
      const message = `Hi, I'm interested in ${currentProperty.title} at ${currentProperty.location}`;
      whatsappBtn.href = `https://wa.me/919876543210?text=${encodeURIComponent(message)}`;
    }
    
    // Load similar properties
    loadSimilarProperties(currentProperty.type, currentProperty.id);
    
    // Load reviews
    loadPropertyReviews(propertyId);
    
  } catch (error) {
    console.error('Error loading property:', error);
    showToast('Failed to load property details', 'error');
  }
}

function renderGallery(images) {
  const mainImage = document.getElementById('gallery-main-image');
  const thumbsContainer = document.getElementById('gallery-thumbs');
  
  if (!images || images.length === 0) {
    if (mainImage) mainImage.src = 'assets/images/placeholder.jpg';
    return;
  }
  
  if (mainImage) mainImage.src = images[0];
  
  if (thumbsContainer) {
    thumbsContainer.innerHTML = images.map((img, index) => `
      <div class="gallery-thumb ${index === 0 ? 'active' : ''}" data-index="${index}">
        <img src="${img}" alt="Property image ${index + 1}">
      </div>
    `).join('');
    
    // Add click handlers
    thumbsContainer.querySelectorAll('.gallery-thumb').forEach(thumb => {
      thumb.addEventListener('click', () => {
        const index = thumb.dataset.index;
        mainImage.src = images[index];
        thumbsContainer.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });
  }
  
  // Gallery navigation
  let currentIndex = 0;
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + images.length) % images.length;
      mainImage.src = images[currentIndex];
      updateActiveThumb(currentIndex);
    });
  }
  
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % images.length;
      mainImage.src = images[currentIndex];
      updateActiveThumb(currentIndex);
    });
  }
  
  function updateActiveThumb(index) {
    thumbsContainer?.querySelectorAll('.gallery-thumb').forEach((t, i) => {
      t.classList.toggle('active', i === index);
    });
  }
}

function renderAmenities(amenities) {
  const container = document.getElementById('amenities-grid');
  if (!container) return;
  
  if (!amenities || amenities.length === 0) {
    container.innerHTML = '<p style="grid-column: 1/-1; color: var(--medium-gray);">No amenities listed.</p>';
    return;
  }
  
  const amenityIcons = {
    'Garden': 'fa-tree',
    'Pool': 'fa-swimming-pool',
    'Parking': 'fa-car',
    'Security': 'fa-shield-alt',
    'Water Supply': 'fa-tint',
    'Power Backup': 'fa-bolt',
    'Gym': 'fa-dumbbell',
    'Club House': 'fa-users',
    'Play Area': 'fa-child',
    'Lift': 'fa-elevator'
  };
  
  container.innerHTML = amenities.map(amenity => `
    <div class="amenity-item">
      <i class="fas ${amenityIcons[amenity] || 'fa-check'}"></i>
      <span>${amenity}</span>
    </div>
  `).join('');
}

async function loadSimilarProperties(type, excludeId) {
  const container = document.getElementById('similar-properties');
  if (!container) return;
  
  try {
    const snapshot = await db.collection('properties')
      .where('status', '==', 'published')
      .where('type', '==', type)
      .limit(4)
      .get();
    
    const similar = [];
    snapshot.forEach(doc => {
      if (doc.id !== excludeId) {
        similar.push({ id: doc.id, ...doc.data() });
      }
    });
    
    if (similar.length === 0) {
      container.innerHTML = '';
      return;
    }
    
    container.innerHTML = `
      <h2>Similar Properties</h2>
      <div class="properties-grid">
        ${similar.slice(0, 3).map(p => createPropertyCard(p)).join('')}
      </div>
    `;
    
    initPropertyCardActions();
    
  } catch (error) {
    console.error('Error loading similar properties:', error);
  }
}

async function loadPropertyReviews(propertyId) {
  const container = document.getElementById('reviews-container');
  if (!container) return;
  
  try {
    const snapshot = await db.collection('reviews')
      .where('propertyId', '==', propertyId)
      .orderBy('createdAt', 'desc')
      .limit(5)
      .get();
    
    const reviews = [];
    snapshot.forEach(doc => reviews.push({ id: doc.id, ...doc.data() }));
    
    if (reviews.length === 0) {
      container.innerHTML = '<p style="color: var(--medium-gray);">No reviews yet. Be the first to review!</p>';
      return;
    }
    
    container.innerHTML = reviews.map(r => createReviewItem(r)).join('');
    
  } catch (error) {
    console.error('Error loading reviews:', error);
  }
}

function initEnquiryForm(propertyId) {
  const form = document.getElementById('enquiry-form');
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    
    const enquiryData = {
      propertyId: propertyId,
      propertyTitle: currentProperty?.title || '',
      name: form.querySelector('[name="name"]').value,
      phone: form.querySelector('[name="phone"]').value,
      message: form.querySelector('[name="message"]').value,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      status: 'new'
    };
    
    try {
      await db.collection('enquiries').add(enquiryData);
      showToast('Enquiry sent successfully!', 'success');
      form.reset();
    } catch (error) {
      console.error('Error sending enquiry:', error);
      showToast('Failed to send enquiry. Please try again.', 'error');
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });
}

function initAppointmentForm(propertyId) {
  const form = document.getElementById('appointment-form');
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    
    const appointmentData = {
      propertyId: propertyId,
      propertyTitle: currentProperty?.title || '',
      name: form.querySelector('[name="name"]').value,
      phone: form.querySelector('[name="phone"]').value,
      date: form.querySelector('[name="date"]').value,
      time: form.querySelector('[name="time"]').value,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      status: 'pending'
    };
    
    try {
      await db.collection('appointments').add(appointmentData);
      showToast('Appointment booked successfully!', 'success');
      form.reset();
    } catch (error) {
      console.error('Error booking appointment:', error);
      showToast('Failed to book appointment. Please try again.', 'error');
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });
}

function initReviewForm(propertyId) {
  const form = document.getElementById('review-form');
  if (!form) return;
  
  // Star rating
  const stars = form.querySelectorAll('.rating-input i');
  let selectedRating = 0;
  
  stars.forEach((star, index) => {
    star.addEventListener('click', () => {
      selectedRating = index + 1;
      stars.forEach((s, i) => {
        s.classList.toggle('active', i < selectedRating);
      });
    });
  });
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    if (selectedRating === 0) {
      showToast('Please select a rating', 'error');
      return;
    }
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    
    const reviewData = {
      propertyId: propertyId,
      propertyTitle: currentProperty?.title || '',
      name: form.querySelector('[name="name"]').value,
      rating: selectedRating,
      comment: form.querySelector('[name="comment"]').value,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    try {
      await db.collection('reviews').add(reviewData);
      showToast('Review submitted successfully!', 'success');
      form.reset();
      stars.forEach(s => s.classList.remove('active'));
      selectedRating = 0;
      loadPropertyReviews(propertyId);
    } catch (error) {
      console.error('Error submitting review:', error);
      showToast('Failed to submit review. Please try again.', 'error');
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });
}

// ==================== BOOKMARKS PAGE ====================
function initBookmarksPage() {
  const container = document.getElementById('bookmarks-grid');
  if (!container) return;
  
  if (bookmarks.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <i class="far fa-bookmark"></i>
        <h3>No Bookmarks Yet</h3>
        <p>Save properties you're interested in by clicking the bookmark icon.</p>
        <a href="properties.html" class="btn btn-primary">Browse Properties</a>
      </div>
    `;
    return;
  }
  
  // Load bookmarked properties
  loadBookmarkedProperties();
}

async function loadBookmarkedProperties() {
  const container = document.getElementById('bookmarks-grid');
  if (!container) return;
  
  container.innerHTML = '<div class="spinner" style="margin: 40px auto; grid-column: 1/-1;"></div>';
  
  const bookmarkedProperties = [];
  
  for (const propertyId of bookmarks) {
    try {
      const doc = await db.collection('properties').doc(propertyId).get();
      if (doc.exists) {
        bookmarkedProperties.push({ id: doc.id, ...doc.data() });
      }
    } catch (error) {
      console.error('Error loading bookmarked property:', error);
    }
  }
  
  if (bookmarkedProperties.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <i class="far fa-bookmark"></i>
        <h3>No Bookmarks Found</h3>
        <p>The bookmarked properties may have been removed.</p>
        <a href="properties.html" class="btn btn-primary">Browse Properties</a>
      </div>
    `;
    return;
  }
  
  container.innerHTML = bookmarkedProperties.map(property => createPropertyCard(property, true)).join('');
  initPropertyCardActions();
}

// ==================== CONTACT PAGE ====================
function initContactPage() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    
    const enquiryData = {
      name: form.querySelector('[name="name"]').value,
      email: form.querySelector('[name="email"]').value,
      phone: form.querySelector('[name="phone"]').value,
      message: form.querySelector('[name="message"]').value,
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      status: 'new',
      type: 'general'
    };
    
    try {
      await db.collection('enquiries').add(enquiryData);
      showToast('Message sent successfully!', 'success');
      form.reset();
    } catch (error) {
      console.error('Error sending message:', error);
      showToast('Failed to send message. Please try again.', 'error');
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });
}

// ==================== SUBSCRIPTION ====================
function initSubscriptionForm() {
  const form = document.getElementById('subscription-form');
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = form.querySelector('[name="email"]').value;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    submitBtn.classList.add('btn-loading');
    submitBtn.disabled = true;
    
    try {
      // Check if email already exists
      const existing = await db.collection('subscribers')
        .where('email', '==', email)
        .get();
      
      if (!existing.empty) {
        showToast('You are already subscribed!', 'info');
        return;
      }
      
      await db.collection('subscribers').add({
        email: email,
        subscribedAt: firebase.firestore.FieldValue.serverTimestamp(),
        active: true
      });
      
      showToast('Subscribed successfully!', 'success');
      form.reset();
      
      // Redirect to confirmation page if exists
      if (document.querySelector('.subscription-section')) {
        window.location.href = 'subscribe.html';
      }
      
    } catch (error) {
      console.error('Error subscribing:', error);
      showToast('Failed to subscribe. Please try again.', 'error');
    } finally {
      submitBtn.classList.remove('btn-loading');
      submitBtn.disabled = false;
    }
  });
}

// ==================== PROPERTY CARD ACTIONS ====================
function initPropertyCardActions() {
  // Like buttons
  document.querySelectorAll('.like-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const propertyId = btn.dataset.id;
      const countEl = btn.querySelector('.like-count');
      
      try {
        // Toggle like in Firebase
        const propertyRef = db.collection('properties').doc(propertyId);
        const doc = await propertyRef.get();
        
        if (doc.exists) {
          const currentLikes = doc.data().likes || 0;
          const isLiked = btn.classList.contains('active');
          
          await propertyRef.update({
            likes: isLiked ? currentLikes - 1 : currentLikes + 1
          });
          
          btn.classList.toggle('active');
          if (countEl) {
            countEl.textContent = isLiked ? currentLikes - 1 : currentLikes + 1;
          }
        }
      } catch (error) {
        console.error('Error updating like:', error);
      }
    });
  });
  
  // Bookmark buttons
  document.querySelectorAll('.bookmark-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const propertyId = btn.dataset.id;
      const index = bookmarks.indexOf(propertyId);
      
      if (index > -1) {
        bookmarks.splice(index, 1);
        btn.classList.remove('active');
        btn.innerHTML = '<i class="far fa-bookmark"></i>';
        showToast('Removed from bookmarks', 'info');
      } else {
        bookmarks.push(propertyId);
        btn.classList.add('active');
        btn.innerHTML = '<i class="fas fa-bookmark"></i>';
        showToast('Added to bookmarks', 'success');
      }
      
      localStorage.setItem('urbanRanches_bookmarks', JSON.stringify(bookmarks));
      updateBookmarksCount();
    });
    
    // Set initial state
    const propertyId = btn.dataset.id;
    if (bookmarks.includes(propertyId)) {
      btn.classList.add('active');
      btn.innerHTML = '<i class="fas fa-bookmark"></i>';
    }
  });
}

function updateBookmarksCount() {
  const countEl = document.querySelector('.bookmarks-count .count');
  if (countEl) {
    countEl.textContent = bookmarks.length;
    countEl.style.display = bookmarks.length > 0 ? 'flex' : 'none';
  }
}

function updateBookmarkButtonState() {
  const btn = document.getElementById('bookmark-btn');
  if (!btn || !currentProperty) return;
  
  const isBookmarked = bookmarks.includes(currentProperty.id);
  btn.classList.toggle('active', isBookmarked);
  btn.innerHTML = isBookmarked ? 
    '<i class="fas fa-bookmark"></i> Bookmarked' : 
    '<i class="far fa-bookmark"></i> Bookmark';
}

// ==================== HELPER FUNCTIONS ====================
function createPropertyCard(property, isBookmarkPage = false) {
  const isBookmarked = bookmarks.includes(property.id);
  const isLiked = property.isLiked || false;
  
  return `
    <div class="property-card" data-id="${property.id}">
      <div class="property-image">
        <img src="${property.images?.[0] || 'assets/images/placeholder.jpg'}" alt="${property.title}">
        <span class="property-badge">${property.type}</span>
        <div class="property-actions">
          <button class="action-btn like-btn ${isLiked ? 'active' : ''}" data-id="${property.id}">
            <i class="${isLiked ? 'fas' : 'far'} fa-heart"></i>
            <span class="like-count">${property.likes || 0}</span>
          </button>
          <button class="action-btn bookmark-btn ${isBookmarked ? 'active' : ''}" data-id="${property.id}">
            <i class="${isBookmarked ? 'fas' : 'far'} fa-bookmark"></i>
          </button>
        </div>
      </div>
      <div class="property-info">
        <span class="property-type">${property.type}</span>
        <h3 class="property-title">${property.title}</h3>
        <div class="property-location">
          <i class="fas fa-map-marker-alt"></i>
          <span>${property.location}</span>
        </div>
        <div class="property-footer">
          <div class="property-price">${formatPrice(property.price)}</div>
          <a href="property-detail.html?id=${property.id}" class="btn btn-primary btn-small">View Details</a>
        </div>
      </div>
    </div>
  `;
}

function createTestimonialCard(review) {
  const stars = Array(5).fill(0).map((_, i) => 
    `<i class="${i < review.rating ? 'fas' : 'far'} fa-star"></i>`
  ).join('');
  
  const initials = review.name.split(' ').map(n => n[0]).join('').toUpperCase();
  
  return `
    <div class="testimonial-card">
      <div class="testimonial-rating">${stars}</div>
      <p class="testimonial-text">"${review.comment}"</p>
      <div class="testimonial-author">
        <div class="author-avatar">${initials}</div>
        <div class="author-info">
          <h4>${review.name}</h4>
          <p>Verified Buyer</p>
        </div>
      </div>
    </div>
  `;
}

function createReviewItem(review) {
  const stars = Array(5).fill(0).map((_, i) => 
    `<i class="${i < review.rating ? 'fas' : 'far'} fa-star"></i>`
  ).join('');
  
  const date = review.createdAt?.toDate ? 
    review.createdAt.toDate().toLocaleDateString() : 
    new Date().toLocaleDateString();
  
  return `
    <div class="review-item" style="padding: 20px 0; border-bottom: 1px solid var(--ivory-dark);">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
        <strong>${review.name}</strong>
        <span style="color: var(--medium-gray); font-size: 0.85rem;">${date}</span>
      </div>
      <div class="testimonial-rating" style="margin-bottom: 8px;">${stars}</div>
      <p style="color: var(--dark-gray);">${review.comment}</p>
    </div>
  `;
}

function formatPrice(price) {
  if (price >= 10000000) {
    return '₹' + (price / 10000000).toFixed(2) + ' Cr';
  } else if (price >= 100000) {
    return '₹' + (price / 100000).toFixed(2) + ' Lakh';
  } else if (price >= 1000) {
    return '₹' + (price / 1000).toFixed(0) + ' K';
  }
  return '₹' + price;
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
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
