const currentUser = checkAuth();
let currentLocation = null;
let selectedPhoto = null;

// الحصول على الموقع الجغرافي
function getLocation() {
  const locationText = document.getElementById('locationText');
  
  if (!navigator.geolocation) {
    locationText.textContent = 'المتصفح لا يدعم تحديد الموقع';
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      currentLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };
      
      // محاولة الحصول على اسم المكان (مبسط)
      locationText.textContent = `الموقع: ${currentLocation.lat.toFixed(4)}, ${currentLocation.lng.toFixed(4)}`;
      
      // في الإصدار المتقدم: استخدام Google Maps API لاسم المكان
    },
    (error) => {
      locationText.textContent = 'تعذر الحصول على الموقع. تأكد من تفعيل GPS.';
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

// عرض معاينة الصورة
function previewPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;

  selectedPhoto = file;
  const reader = new FileReader();
  
  reader.onload = (e) => {
    document.getElementById('photoPreview').src = e.target.result;
    document.getElementById('photoPreview').classList.remove('hidden');
    document.getElementById('photoPlaceholder').classList.add('hidden');
  };
  
  reader.readAsDataURL(file);
}

// حفظ الغرض
async function saveItem() {
  const name = document.getElementById('itemName').value.trim();
  const category = document.getElementById('itemCategory').value.trim();
  const description = document.getElementById('itemDesc').value.trim();

  if (!name) {
    return showAlert('الرجاء إدخال اسم الغرض');
  }

  const formData = new FormData();
  formData.append('userId', currentUser.id);
  formData.append('name', name);
  formData.append('category', category);
  formData.append('description', description);
  
  if (selectedPhoto) {
    formData.append('photo', selectedPhoto);
  }
  
  if (currentLocation) {
    formData.append('latitude', currentLocation.lat);
    formData.append('longitude', currentLocation.lng);
    formData.append('locationName', `Lat: ${currentLocation.lat.toFixed(4)}, Lng: ${currentLocation.lng.toFixed(4)}`);
  }

  try {
    const res = await fetch(`${API_URL}/items/add`, {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    
    if (!res.ok) {
      return showAlert(data.error || 'خطأ في الحفظ');
    }

    showAlert('تم حفظ الغرض بنجاح!', 'success');
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1000);

  } catch (err) {
    showAlert('خطأ في الاتصال بالسيرفر');
  }
}

// تهيئة الصفحة
getLocation();