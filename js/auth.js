/**
 * ملف المصادقة المحسّن
 * يتعامل مع تسجيل الدخول والتسجيل والتحقق من الجلسة
 */

const API_URL = 'http://192.168.1.6:3000/api';

/**
 * التحقق من تسجيل دخول المستخدم
 * إذا كان مسجلاً دخول، سيعود المستخدم
 * إذا لم يكن مسجلاً، سيتم إعادة التوجيه إلى صفحة التسجيل
 */
function checkAuth() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  if (!token || !user) {
    // إذا كنا على صفحة محمية، أعد التوجيه
    if (window.location.pathname.includes('dashboard') || 
        window.location.pathname.includes('add-item')) {
      window.location.href = 'index.html';
    }
    return null;
  }
  
  try {
    return JSON.parse(user);
  } catch (e) {
    // البيانات تالفة، امسحها
    logout();
    return null;
  }
}

/**
 * تسجيل الخروج
 * مسح جميع البيانات المحفوظة
 */
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'index.html';
}

/**
 * الحصول على رأس طلب معتمد
 * يتضمن التوكن في الرأس
 */
function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
}

/**
 * معالج الطلبات المعتمدة (مساعد)
 */
async function authenticatedFetch(url, options = {}) {
  const headers = getAuthHeaders();
  const response = await fetch(url, {
    ...options,
    headers: {
      ...headers,
      ...options.headers
    }
  });
  
  // إذا كان التوكن منتهي الصلاحية
  if (response.status === 401 || response.status === 403) {
    logout();
  }
  
  return response;
}

/**
 * حفظ بيانات تسجيل الدخول
 */
function saveAuthData(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

/**
 * التحقق من صحة البريد الإلكتروني
 */
function isValidEmail(email) {
  if (!email) return true; // اختياري
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * التحقق من قوة كلمة المرور
 */
function getPasswordStrength(password) {
  let strength = 0;
  
  if (password.length >= 8) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^a-zA-Z0-9]/.test(password)) strength++;
  
  return strength; // 0-5
}

/**
 * حساب نصف عمر التوكن وتحذير المستخدم
 */
function setupTokenRefresh() {
  // سيتم تنفيذها إذا تم استخدام refresh tokens
  // حالياً لا ننفذها
}

// التحقق التلقائي عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
  // تشغيل التحقق من المصادقة
  if (typeof checkAuth === 'function') {
    checkAuth();
  }
});
