// Toast Notification System
class Toast {
    static show(message, type = 'success', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }
    
    static success(message) {
        this.show(message, 'success');
    }
    
    static error(message) {
        this.show(message, 'error');
    }
    
    static warning(message) {
        this.show(message, 'warning');
    }
}

// Tilt Effect for Cards
function initTiltEffect() {
    const cards = document.querySelectorAll('.tilt-container, .card, .feature-card, .portfolio-item');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
        });
    });
}

// API Helper Functions
const API_BASE = 'http://localhost:3000/api';

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const config = {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    };
    
    try {
        const response = await fetch(`${API_BASE}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        Toast.error(error.message);
        throw error;
    }
}

// Auth Functions
async function signup(name, email, password, role = 'student') {
    try {
        const data = await apiRequest('/signup', {
            method: 'POST',
            body: JSON.stringify({ name, email, password, role }),
        });
        
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        Toast.success('Account created successfully!');
        window.location.href = '/dashboard';
        return data;
    } catch (error) {
        throw error;
    }
}

async function login(email, password) {
    try {
        const data = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        
        Toast.success('Login successful!');
        window.location.href = '/dashboard';
        return data;
    } catch (error) {
        throw error;
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    Toast.success('Logged out successfully');
    window.location.href = '/login';
}

function isAuthenticated() {
    return !!localStorage.getItem('token');
}

function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Student Management Functions
async function getStudents() {
    try {
        const students = await apiRequest('/students');
        return students;
    } catch (error) {
        throw error;
    }
}

async function addStudent(studentData) {
    try {
        const student = await apiRequest('/students', {
            method: 'POST',
            body: JSON.stringify(studentData),
        });
        
        Toast.success('Student added successfully!');
        return student;
    } catch (error) {
        throw error;
    }
}

async function deleteStudent(id) {
    try {
        await apiRequest(`/students/${id}`, {
            method: 'DELETE',
        });
        
        Toast.success('Student deleted successfully!');
        return true;
    } catch (error) {
        throw error;
    }
}

// Form Validation
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePassword(password) {
    return password.length >= 6;
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initTiltEffect();
    
    // Add fade-in animation to all cards on scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
            }
        });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.card, .feature-card, .portfolio-item').forEach(el => {
        observer.observe(el);
    });
});

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Export for use in other files
window.Toast = Toast;
window.initTiltEffect = initTiltEffect;
window.apiRequest = apiRequest;
window.signup = signup;
window.login = login;
window.logout = logout;
window.isAuthenticated = isAuthenticated;
window.getCurrentUser = getCurrentUser;
window.getStudents = getStudents;
window.addStudent = addStudent;
window.deleteStudent = deleteStudent;
window.validateEmail = validateEmail;
window.validatePassword = validatePassword;
window.openModal = openModal;
window.closeModal = closeModal;
