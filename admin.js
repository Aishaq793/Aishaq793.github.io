
import { supabase } from './supabase.js';

// ==========================================
// 1. DASHBOARD ELEMENTS
// ==========================================

const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');

const loginForm = document.getElementById('login-form');
const logoutButton = document.getElementById('logout-button');

const projectForm = document.getElementById('project-form');
const certificateForm = document.getElementById('certificate-form');


// ==========================================
// 2. MESSAGE FUNCTION
// ==========================================

function showMessage(id, message) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = message;
    }
}


// ==========================================
// 3. LOGIN AND DASHBOARD DISPLAY
// ==========================================

function showLogin() {
    loginSection.hidden = false;
    dashboardSection.hidden = true;
}

async function showDashboard() {
    loginSection.hidden = true;
    dashboardSection.hidden = false;

    await loadProjects();
    await loadCertificates();
}


// Check existing login session
async function checkSession() {
    try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (data.session) {
            await showDashboard();
        } else {
            showLogin();
        }

    } catch (error) {
        console.error('Session error:', error);
        showLogin();
    }
}


// ==========================================
// 4. ADMIN LOGIN
// ==========================================

loginForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    showMessage('login-message', 'Signing in...');

    try {

        const { data, error } = await supabase.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            console.error('Supabase login error:', error);
            showMessage('login-message', error.message);
            return;
        }

        console.log('Login successful:', data.user.id);

        loginForm.reset();

        showMessage('login-message', '');

        await showDashboard();

    } catch (error) {

        console.error('Login error:', error);

        showMessage(
            'login-message',
            error.message || 'Unable to login. Check your connection.'
        );

    }

});


// ==========================================
// 5. ADMIN LOGOUT
// ==========================================

logoutButton.addEventListener('click', async () => {

    const { error } = await supabase.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    showLogin();

});


// ==========================================
// 6. UPLOAD FILE TO SUPABASE STORAGE
// ==========================================

async function uploadFile(file) {

    if (!file) {
        throw new Error('Please select a file.');
    }

    const { data: userData, error: userError } =
        await supabase.auth.getUser();

    if (userError || !userData.user) {
        throw new Error('Your session has expired. Please log in again.');
    }

    // Create a unique file name
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');

    const filePath =
        userData.user.id + '/' + Date.now() + '-' + safeFileName;

    // Upload file
    const { error } = await supabase.storage
        .from('portfolio-files')
        .upload(filePath, file);

    if (error) {
        throw error;
    }

    // Get public file URL
    const { data } = supabase.storage
        .from('portfolio-files')
        .getPublicUrl(filePath);

    return data.publicUrl;

}


// ==========================================
// 7. ADD NEW PROJECT
// ==========================================

projectForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    try {

        showMessage('project-message', 'Uploading project...');

        const file = document.getElementById('project-image').files[0];

        if (!file) {
            throw new Error('Please select a project image.');
        }

        if (!file.type.startsWith('image/')) {
            throw new Error('Please select a valid image.');
        }

        if (file.size > 10 * 1024 * 1024) {
            throw new Error('Image must be smaller than 10 MB.');
        }

        // Upload image
        const imageUrl = await uploadFile(file);

        // Prepare project information
        const project = {

            title: document.getElementById('project-title').value.trim(),

            description: document.getElementById('project-description').value.trim(),

            technologies: document.getElementById('project-technologies').value.trim(),

            project_url: document.getElementById('project-link').value.trim() || null,

            image_url: imageUrl,

            published: document.getElementById('project-published').checked

        };

        // Insert into database
        const { error } = await supabase
            .from('projects')
            .insert([project]);

        if (error) {
            throw error;
        }

        projectForm.reset();

        showMessage('project-message', 'Project added successfully!');

        await loadProjects();

    } catch (error) {

        console.error('Project upload error:', error);

        showMessage('project-message', error.message);

    }

});


// ==========================================
// 8. ADD NEW CERTIFICATE
// ==========================================

certificateForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    try {

        showMessage('certificate-message', 'Uploading certificate...');

        const file = document.getElementById('certificate-file').files[0];

        if (!file) {
            throw new Error('Please select a certificate file.');
        }

        const allowedTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!allowedTypes.includes(file.type)) {
            throw new Error('Please select a PDF, JPG, PNG or WebP file.');
        }

        if (file.size > 10 * 1024 * 1024) {
            throw new Error('Certificate must be smaller than 10 MB.');
        }

        // Upload certificate file
        const fileUrl = await uploadFile(file);

        // Prepare certificate information
        const certificate = {

            title: document.getElementById('certificate-title').value.trim(),

            issuer: document.getElementById('certificate-issuer').value.trim(),

            issue_date: document.getElementById('certificate-date').value || null,

            file_url: fileUrl,

            published: document.getElementById('certificate-published').checked

        };

        // Insert into database
        const { error } = await supabase
            .from('certificates')
            .insert([certificate]);

        if (error) {
            throw error;
        }

        certificateForm.reset();

        showMessage('certificate-message', 'Certificate added successfully!');

        await loadCertificates();

    } catch (error) {

        console.error('Certificate upload error:', error);

        showMessage('certificate-message', error.message);

    }

});


// ==========================================
// 9. LOAD PROJECTS
// ==========================================

async function loadProjects() {

    const list = document.getElementById('projects-list');

    list.textContent = 'Loading projects...';

    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {

        console.error('Projects loading error:', error);

        list.textContent = error.message;

        return;

    }

    list.replaceChildren();

    if (!data || data.length === 0) {

        list.textContent = 'No projects added yet.';

        return;

    }

    data.forEach(project => {

        const item = document.createElement('div');

        item.className = 'content-item';

        const title = document.createElement('h3');

        title.textContent = project.title;

        const status = document.createElement('p');

        status.textContent = project.published ? 'Published' : 'Draft';

        const deleteButton = document.createElement('button');

        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', async () => {

            if (!confirm('Are you sure you want to delete this project?')) {
                return;
            }

            const { error } = await supabase
                .from('projects')
                .delete()
                .eq('id', project.id);

            if (error) {

                alert(error.message);

            } else {

                await loadProjects();

            }

        });

        item.append(title, status, deleteButton);

        list.appendChild(item);

    });

}


// ==========================================
// 10. LOAD CERTIFICATES
// ==========================================

async function loadCertificates() {

    const list = document.getElementById('certificates-list');

    list.textContent = 'Loading certificates...';

    const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {

        console.error('Certificates loading error:', error);

        list.textContent = error.message;

        return;

    }

    list.replaceChildren();

    if (!data || data.length === 0) {

        list.textContent = 'No certificates added yet.';

        return;

    }

    data.forEach(certificate => {

        const item = document.createElement('div');

        item.className = 'content-item';

        const title = document.createElement('h3');

        title.textContent = certificate.title;

        const issuer = document.createElement('p');

        issuer.textContent = certificate.issuer;

        const status = document.createElement('p');

        status.textContent = certificate.published ? 'Published' : 'Draft';

        const deleteButton = document.createElement('button');

        deleteButton.textContent = 'Delete';

        deleteButton.addEventListener('click', async () => {

            if (!confirm('Are you sure you want to delete this certificate?')) {
                return;
            }

            const { error } = await supabase
                .from('certificates')
                .delete()
                .eq('id', certificate.id);

            if (error) {

                alert(error.message);

            } else {

                await loadCertificates();

            }

        });

        item.append(title, issuer, status, deleteButton);

        list.appendChild(item);

    });

}


// ==========================================
// 11. AUTHENTICATION STATE
// ==========================================

supabase.auth.onAuthStateChange((event, session) => {

    if (event === 'SIGNED_OUT' || !session) {

        showLogin();

    }

});


// ==========================================
// 12. START APPLICATION
// ==========================================

checkSession();
