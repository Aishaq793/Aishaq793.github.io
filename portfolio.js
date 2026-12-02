
import { supabase } from './supabase.js';

// ======================================
// LOAD PUBLIC PROJECTS
// ======================================

async function loadPublicProjects() {

    const container = document.getElementById('projects-container');

    try {

        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('published', true)
            .order('created_at', { ascending: false });

        if (error) throw error;

        container.replaceChildren();

        if (!data || data.length === 0) {
            container.textContent = 'Projects coming soon.';
            return;
        }

        data.forEach(project => {

            const card = document.createElement('article');
            card.className = 'project-card';

            const image = document.createElement('img');
            image.src = project.image_url;
            image.alt = project.title;
            image.loading = 'lazy';

            const title = document.createElement('h3');
            title.textContent = project.title;

            const description = document.createElement('p');
            description.textContent = project.description;

            const technologies = document.createElement('p');
            technologies.textContent = project.technologies || '';

            card.append(image, title, description, technologies);

            if (project.project_url) {

                const link = document.createElement('a');

                link.href = project.project_url;
                link.textContent = 'View Project';
                link.target = '_blank';
                link.rel = 'noopener noreferrer';

                card.appendChild(link);

            }

            container.appendChild(card);

        });

    } catch (error) {

        console.error('Projects loading error:', error);

        container.textContent = 'Unable to load projects.';

    }

}


// ======================================
// LOAD PUBLIC CERTIFICATES
// ======================================

async function loadPublicCertificates() {

    const container = document.getElementById('certificates-container');

    try {

        const { data, error } = await supabase
            .from('certificates')
            .select('*')
            .eq('published', true)
            .order('created_at', { ascending: false });

        if (error) throw error;

        container.replaceChildren();

        if (!data || data.length === 0) {
            container.textContent = 'Certificates coming soon.';
            return;
        }

        data.forEach(certificate => {

            const card = document.createElement('article');
            card.className = 'certificate-card';

            const title = document.createElement('h3');
            title.textContent = certificate.title;

            const issuer = document.createElement('p');
            issuer.textContent = certificate.issuer;

            const date = document.createElement('p');
            date.textContent = certificate.issue_date || '';

            const link = document.createElement('a');

            link.href = certificate.file_url;
            link.textContent = 'View Certificate';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';

            card.append(title, issuer, date, link);

            container.appendChild(card);

        });

    } catch (error) {

        console.error('Certificates loading error:', error);

        container.textContent = 'Unable to load certificates.';

    }

}


// ======================================
// START WEBSITE
// ======================================

loadPublicProjects();
loadPublicCertificates();
