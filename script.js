
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');

// Mobile navigation
menuToggle.addEventListener('click', () => {

    const isOpen = navMenu.classList.toggle('active');

    menuToggle.setAttribute('aria-expanded', isOpen);

});

// Close navigation after selecting a link
document.querySelectorAll('#nav-menu a').forEach(link => {

    link.addEventListener('click', () => {

        navMenu.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');

    });

});

// Current year
document.getElementById('year').textContent =
    new Date().getFullYear();
