import { getUserProfile, logout } from './api.js';

const navUser = document.getElementById('nav-user');
const logoutBtn = document.getElementById('logout');

const profile = getUserProfile();
if (navUser && profile) {
  navUser.textContent = profile.name;
}

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => logout());
}

const current = window.location.pathname;
const links = document.querySelectorAll('.nav-links a');
links.forEach((link) => {
  if (link.getAttribute('href') === current) {
    link.classList.add('active');
  }
});
