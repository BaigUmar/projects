/**
 * Urban Ranches - Property-specific JavaScript
 * Additional property functionality
 */

// ==================== PROPERTY UTILITIES ====================

/**
 * Format property price with appropriate suffix
 */
function formatPropertyPrice(price) {
  if (typeof price !== 'number') return 'Price on request';
  
  if (price >= 10000000) {
    return '₹' + (price / 10000000).toFixed(2) + ' Crore';
  } else if (price >= 100000) {
    return '₹' + (price / 100000).toFixed(2) + ' Lakh';
  } else if (price >= 1000) {
    return '₹' + (price / 1000).toFixed(0) + ' Thousand';
  }
  return '₹' + price.toLocaleString();
}

/**
 * Format area with unit
 */
function formatArea(area, unit = 'sq ft') {
  if (typeof area !== 'number') return 'Area N/A';
  
  if (area >= 43560 && unit === 'sq ft') {
    // Convert to acres
    return (area / 43560).toFixed(2) + ' acres';
  }
  
  return area.toLocaleString() + ' ' + unit;
}

/**
 * Get property type display name
 */
function getPropertyTypeDisplay(type) {
  const types = {
    'villa': 'Luxury Villa',
    'ranch': 'Ranch Estate',
    'farmhouse': 'Farmhouse',
    'plot': 'Land Plot',
    'apartment': 'Apartment'
  };
  return types[type?.toLowerCase()] || type;
}

/**
 * Get amenity icon class
 */
function getAmenityIcon(amenity) {
  const icons = {
    'Garden': 'fa-tree',
    'Pool': 'fa-swimming-pool',
    'Swimming Pool': 'fa-swimming-pool',
    'Parking': 'fa-car',
    'Car Parking': 'fa-car',
    'Security': 'fa-shield-alt',
    '24/7 Security': 'fa-shield-alt',
    'Water Supply': 'fa-tint',
    'Power Backup': 'fa-bolt',
    'Gym': 'fa-dumbbell',
    'Club House': 'fa-users',
    'Play Area': 'fa-child',
    'Lift': 'fa-elevator',
    'Elevator': 'fa-elevator',
    'Air Conditioning': 'fa-snowflake',
    'AC': 'fa-snowflake',
    'WiFi': 'fa-wifi',
    'Internet': 'fa-wifi',
    'Furnished': 'fa-couch',
    'Semi-Furnished': 'fa-couch',
    'Unfurnished': 'fa-couch',
    'Balcony': 'fa-archway',
    'Terrace': 'fa-archway',
    'Modular Kitchen': 'fa-utensils',
    'Kitchen': 'fa-utensils'
  };
  return icons[amenity] || 'fa-check';
}

/**
 * Generate property share link
 */
function generateShareLink(propertyId) {
  return `${window.location.origin}/property-detail.html?id=${propertyId}`;
}

/**
 * Share property on WhatsApp
 */
function shareOnWhatsApp(property) {
  const message = `Check out this property on Urban Ranches:\n\n` +
    `*${property.title}*\n` +
    `📍 ${property.location}\n` +
    `💰 ${formatPropertyPrice(property.price)}\n\n` +
    `${generateShareLink(property.id)}`;
  
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
}

/**
 * Share property via email
 */
function shareViaEmail(property) {
  const subject = `Check out this property: ${property.title}`;
  const body = `I found this interesting property on Urban Ranches:\n\n` +
    `Property: ${property.title}\n` +
    `Location: ${property.location}\n` +
    `Price: ${formatPropertyPrice(property.price)}\n\n` +
    `View details: ${generateShareLink(property.id)}`;
  
  window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Copy property link to clipboard
 */
async function copyPropertyLink(propertyId) {
  const link = generateShareLink(propertyId);
  
  try {
    await navigator.clipboard.writeText(link);
    showToast('Link copied to clipboard!', 'success');
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = link;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    showToast('Link copied to clipboard!', 'success');
  }
}

/**
 * Calculate EMI for property
 */
function calculateEMI(principal, years, rate = 8.5) {
  const monthlyRate = rate / 12 / 100;
  const months = years * 12;
  
  if (rate === 0) {
    return principal / months;
  }
  
  const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / 
              (Math.pow(1 + monthlyRate, months) - 1);
  
  return Math.round(emi);
}

/**
 * Format EMI display
 */
function formatEMI(emi) {
  return '₹' + emi.toLocaleString() + '/month';
}

/**
 * Get property status color
 */
function getStatusColor(status) {
  const colors = {
    'available': '#28A745',
    'sold': '#DC3545',
    'under-review': '#FFC107',
    'published': '#28A745',
    'draft': '#6C757D'
  };
  return colors[status?.toLowerCase()] || '#6C757D';
}

/**
 * Validate property form
 */
function validatePropertyForm(formData) {
  const errors = [];
  
  if (!formData.title || formData.title.trim().length < 5) {
    errors.push('Title must be at least 5 characters');
  }
  
  if (!formData.location || formData.location.trim().length < 3) {
    errors.push('Location is required');
  }
  
  if (!formData.price || formData.price <= 0) {
    errors.push('Valid price is required');
  }
  
  if (!formData.area || formData.area <= 0) {
    errors.push('Valid area is required');
  }
  
  if (!formData.description || formData.description.trim().length < 50) {
    errors.push('Description must be at least 50 characters');
  }
  
  return errors;
}

/**
 * Debounce function for search inputs
 */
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

/**
 * Throttle function for scroll events
 */
function throttle(func, limit) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Lazy load images
 */
function lazyLoadImages() {
  const images = document.querySelectorAll('img[data-src]');
  
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });
  
  images.forEach(img => imageObserver.observe(img));
}

/**
 * Animate elements on scroll
 */
function initScrollAnimations() {
  const animatedElements = document.querySelectorAll('[data-animate]');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  animatedElements.forEach(el => observer.observe(el));
}

/**
 * Initialize image zoom
 */
function initImageZoom(container) {
  const img = container.querySelector('img');
  if (!img) return;
  
  container.addEventListener('mousemove', (e) => {
    const { left, top, width, height } = container.getBoundingClientRect();
    const x = (e.clientX - left) / width * 100;
    const y = (e.clientY - top) / height * 100;
    
    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = 'scale(1.5)';
  });
  
  container.addEventListener('mouseleave', () => {
    img.style.transform = 'scale(1)';
  });
}

/**
 * Initialize touch swipe for galleries
 */
function initTouchSwipe(element, onSwipeLeft, onSwipeRight) {
  let touchStartX = 0;
  let touchEndX = 0;
  
  element.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, false);
  
  element.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, false);
  
  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        onSwipeLeft?.();
      } else {
        onSwipeRight?.();
      }
    }
  }
}

/**
 * Print property details
 */
function printPropertyDetails(property) {
  const printWindow = window.open('', '_blank');
  
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${property.title} - Urban Ranches</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
        h1 { color: #2D5A3D; }
        .meta { color: #666; margin: 20px 0; }
        .price { font-size: 24px; color: #C65D3B; font-weight: bold; }
        img { max-width: 100%; height: auto; margin: 20px 0; }
        .section { margin: 30px 0; }
        .amenities { display: flex; flex-wrap: wrap; gap: 10px; }
        .amenity { background: #f0f0f0; padding: 5px 15px; border-radius: 20px; }
        .contact { background: #2D5A3D; color: white; padding: 20px; margin-top: 30px; }
      </style>
    </head>
    <body>
      <h1>${property.title}</h1>
      <div class="meta">${property.location} | ${getPropertyTypeDisplay(property.type)}</div>
      <div class="price">${formatPropertyPrice(property.price)}</div>
      ${property.images?.[0] ? `<img src="${property.images[0]}" alt="${property.title}">` : ''}
      <div class="section">
        <h2>Description</h2>
        <p>${property.description}</p>
      </div>
      <div class="section">
        <h2>Details</h2>
        <p><strong>Area:</strong> ${formatArea(property.area, property.areaUnit)}</p>
        <p><strong>Type:</strong> ${getPropertyTypeDisplay(property.type)}</p>
      </div>
      ${property.amenities?.length ? `
        <div class="section">
          <h2>Amenities</h2>
          <div class="amenities">
            ${property.amenities.map(a => `<span class="amenity">${a}</span>`).join('')}
          </div>
        </div>
      ` : ''}
      <div class="contact">
        <h2>Contact Urban Ranches</h2>
        <p>📞 +91 98765 43210</p>
        <p>🌐 www.urbanranches.com</p>
      </div>
    </body>
    </html>
  `);
  
  printWindow.document.close();
  printWindow.print();
}

/**
 * Export property to PDF (using print as fallback)
 */
function exportPropertyToPDF(property) {
  printPropertyDetails(property);
}

/**
 * Get search suggestions
 */
async function getSearchSuggestions(query) {
  if (!query || query.length < 2) return [];
  
  try {
    const snapshot = await db.collection('properties')
      .where('status', '==', 'published')
      .orderBy('title')
      .startAt(query)
      .endAt(query + '\uf8ff')
      .limit(5)
      .get();
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      title: doc.data().title,
      location: doc.data().location
    }));
  } catch (error) {
    console.error('Error getting suggestions:', error);
    return [];
  }
}

/**
 * Track property view
 */
async function trackPropertyView(propertyId) {
  try {
    const propertyRef = db.collection('properties').doc(propertyId);
    await propertyRef.update({
      views: firebase.firestore.FieldValue.increment(1)
    });
  } catch (error) {
    console.error('Error tracking view:', error);
  }
}

/**
 * Get popular properties
 */
async function getPopularProperties(limit = 4) {
  try {
    const snapshot = await db.collection('properties')
      .where('status', '==', 'published')
      .orderBy('views', 'desc')
      .limit(limit)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Error getting popular properties:', error);
    return [];
  }
}

/**
 * Compare multiple properties
 */
function compareProperties(properties) {
  if (!properties || properties.length < 2) {
    showToast('Select at least 2 properties to compare', 'error');
    return;
  }
  
  const modal = document.createElement('div');
  modal.className = 'modal-overlay active';
  modal.innerHTML = `
    <div class="modal" style="max-width: 900px; width: 95%;">
      <h3>Compare Properties</h3>
      <div style="overflow-x: auto;">
        <table style="width: 100%; margin-top: 20px;">
          <thead>
            <tr>
              <th style="text-align: left; padding: 12px;">Feature</th>
              ${properties.map(p => `<th style="padding: 12px;">${p.title}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="padding: 12px; font-weight: 600;">Price</td>
              ${properties.map(p => `<td style="padding: 12px;">${formatPropertyPrice(p.price)}</td>`).join('')}
            </tr>
            <tr>
              <td style="padding: 12px; font-weight: 600;">Location</td>
              ${properties.map(p => `<td style="padding: 12px;">${p.location}</td>`).join('')}
            </tr>
            <tr>
              <td style="padding: 12px; font-weight: 600;">Area</td>
              ${properties.map(p => `<td style="padding: 12px;">${formatArea(p.area, p.areaUnit)}</td>`).join('')}
            </tr>
            <tr>
              <td style="padding: 12px; font-weight: 600;">Type</td>
              ${properties.map(p => `<td style="padding: 12px;">${getPropertyTypeDisplay(p.type)}</td>`).join('')}
            </tr>
            <tr>
              <td style="padding: 12px; font-weight: 600;">Amenities</td>
              ${properties.map(p => `<td style="padding: 12px;">${p.amenities?.length || 0}</td>`).join('')}
            </tr>
          </tbody>
        </table>
      </div>
      <div class="modal-actions" style="margin-top: 24px;">
        <button class="btn btn-primary" onclick="this.closest('.modal-overlay').remove()">Close</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
}

// Export functions for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    formatPropertyPrice,
    formatArea,
    getPropertyTypeDisplay,
    getAmenityIcon,
    generateShareLink,
    shareOnWhatsApp,
    shareViaEmail,
    copyPropertyLink,
    calculateEMI,
    formatEMI,
    validatePropertyForm,
    debounce,
    throttle,
    lazyLoadImages,
    initScrollAnimations,
    trackPropertyView,
    getPopularProperties,
    compareProperties
  };
}
