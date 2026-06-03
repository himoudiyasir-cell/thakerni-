const user = checkAuth();
if (user) {
  document.getElementById('usernameDisplay').textContent = user.username;
}

// جلب الأغراض
async function loadItems() {
  try {
    const res = await fetch(`${API_URL}/items/user/${user.id}`);
    const items = await res.json();

    const itemsList = document.getElementById('itemsList');
    const emptyState = document.getElementById('emptyState');

    if (items.length === 0) {
      itemsList.innerHTML = '';
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    
    itemsList.innerHTML = items.map(item => `
      <div class="item-card" onclick="viewItem(${item.id})">
        ${item.photo_path ? `<img src="http://localhost:3000${item.photo_path}" class="item-image" alt="${item.name}">` : ''}
        <div class="item-content">
          ${item.category ? `<span class="category-badge">${item.category}</span>` : ''}
          <h3 class="item-name">${item.name}</h3>
          ${item.description ? `<p>${item.description}</p>` : ''}
          <div class="item-meta">
            <span>📅 ${new Date(item.created_at).toLocaleDateString('ar-SA')}</span>
          </div>
          ${item.location_name ? `
            <div class="item-location">
              <span>📍</span>
              <span>${item.location_name}</span>
            </div>
          ` : ''}
        </div>
      </div>
    `).join('');

  } catch (err) {
    console.error('خطأ في جلب الأغراض:', err);
  }
}

function viewItem(id) {
  // في المرحلة القادمة: صفحة تفاصيل الغرض
  alert('عرض تفاصيل الغرض رقم: ' + id);
}

// تحميل الأغراض عند فتح الصفحة
loadItems();