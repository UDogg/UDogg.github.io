// Two additions to the page, kept apart from the big script in index.html so
// that neither can break the other:
// 1. The text comes from the same content file as the 3D portfolio, so editing
//    it in the portal (threejs-black.vercel.app/admin) updates both sites. The
//    text already in index.html is shown when that file cannot be loaded.
// 2. A command palette: Ctrl+K, or the button in the navigation.
(() => {
    const CONTENT = 'https://raw.githubusercontent.com/UDogg/threejs/main/src/content/portfolio.json';
    const PORTFOLIO = 'https://threejs-black.vercel.app';
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    // Builds an element. Text is always added as text, never as HTML.
    const make = (tag, attributes = {}, ...children) => {
        const el = document.createElement(tag);
        for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
        el.append(...children.flat().filter(Boolean));
        return el;
    };
    const isWebLink = (url) => /^https?:\/\//.test(url || '');

    /* ---------- 1. Content ---------- */

    const ICONS = {
        DistKV: '🗄️', 'Babel Bazaar': '🛒', SiegeSeal: '🕯️', ForgeKey: '🔑', ThreadFS: '🧵', SecLint: '🛡️',
        MonitoringStack: '📊', MemAnalyzer: '🔍', RayTracer: '🎨', 'JBOD driver in C': '💾', 'Whack-A-Mole': '🎮',
        'Brick Break': '🧱', 'Django CRM': '👔', 'Kubernetes Deployment': '☸️', 'Learning Prisma': '🔷', qApply: '🔌',
        'Ziggy, the fastest Zig calculator in the world': '⚡', 'Employee manager': '☕',
    };
    const STORIES = ['DistKV', 'SiegeSeal', 'MemAnalyzer'];

    const link = (url, icon, label) =>
        make('a', { href: url, target: '_blank', rel: 'noopener', class: 'project-link' }, make('i', { class: icon }), ` ${label}`);

    const project = ({ name, description, tags, source_code_link: url }) => make('div', { class: 'project-card' },
        make('div', { class: 'project-header' },
            make('div', { class: 'project-icon' }, ICONS[name] || '📦'),
            make('h3', { class: 'project-title' }, name)),
        make('p', { class: 'project-desc' }, description),
        make('div', { class: 'project-tech' }, tags.map((tag) => make('span', { class: 'tech-badge' }, tag))),
        (isWebLink(url) || STORIES.includes(name)) && make('div', { class: 'project-links' },
            isWebLink(url) && (url.startsWith('https://github.com/')
                ? link(url, 'fab fa-github', 'View Code')
                : link(url, 'fas fa-external-link-alt', 'Open It')),
            STORIES.includes(name) && link(`${PORTFOLIO}/projects/${name.toLowerCase()}/`, 'fas fa-book-open', 'Read the Story')));

    const job = ({ title, company_name, date, points }) => make('div', { class: 'timeline-item' },
        make('div', { class: 'timeline-dot' }),
        make('div', { class: 'timeline-content' },
            make('div', { class: 'timeline-date' }, date),
            make('h3', { class: 'timeline-title' }, title),
            make('div', { class: 'timeline-company' }, company_name),
            make('div', { class: 'timeline-desc' }, make('ul', {}, points.map((point) => make('li', {}, point))))));

    const testimonial = ({ testimonial, name, designation, company }) => make('div', { class: 'testimonial-card' },
        make('p', { class: 'testimonial-text' }, testimonial),
        make('div', { class: 'testimonial-author' },
            make('div', { class: 'author-info' },
                make('h4', {}, name),
                make('p', {}, designation, make('br'), company))));

    const fact = ({ icon, text }) => make('div', { class: 'fact-card' },
        make('span', { class: 'fact-icon' }, icon || '💡'),
        make('p', { class: 'fact-text' }, text));

    // The first mention of each project and skill in the introduction is highlighted.
    const introduction = ({ about, education, projects, skills }) => {
        const names = [...projects.map((p) => p.name), ...skills.flatMap((s) => s.items)].filter((n) => /^[A-Z]/.test(n) && n.length > 3);
        const words = names.sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        const pattern = new RegExp(`(?<![\\w])(${words.join('|')})(?![\\w])`);
        const seen = new Set();
        const paragraphs = about.text.split(/\n+/).map((text) => make('p', {}, text.split(new RegExp(pattern, 'g')).map((part) => {
            if (!names.includes(part) || seen.has(part)) return part;
            seen.add(part);
            return make('span', { class: 'highlight' }, part);
        })));
        const schools = education.map(({ school, degree, date, note }) => make('p', {},
            make('strong', {}, degree), ` • ${school} (${date})`,
            (note || '').split(/\n+/).filter(Boolean).map((line) => {
                const colon = line.indexOf(':') + 1;
                return [make('br'), make('strong', {}, line.slice(0, colon)), line.slice(colon)];
            }).flat()));
        return [...paragraphs, ...schools];
    };

    // Replaces a section only when its words or links changed, so an up-to-date
    // page does not move under the reader.
    const words = (root) => root.textContent.replace(/\s+/g, '') + $$('a', root).map((a) => a.href).join();
    const fill = (selector, nodes) => {
        const place = $(selector);
        if (nodes.length && words(make('div', {}, nodes)) !== words(place)) place.replaceChildren(...nodes);
    };

    function show(content) {
        // Everything is built first: if the file is not as expected, nothing changes.
        const parts = [
            ['.about-text', introduction(content)],
            ['.projects-grid', content.projects.map(project)],
            ['.timeline', content.experiences.map(job)],
            ['.testimonials-grid', content.testimonials.map(testimonial)],
            ['.facts-grid', content.funFacts.map(fact)],
        ];
        const { email, github, linkedin } = content.contact;
        parts.forEach(([selector, nodes]) => fill(selector, nodes));
        $$('a[href^="mailto:"]').forEach((a) => (a.href = `mailto:${email}`));
        $('.email-link').textContent = email;
        if (isWebLink(github)) $$('.btn, .social-link').filter((a) => $('.fa-github', a)).forEach((a) => (a.href = github));
        if (isWebLink(linkedin)) $$('.btn, .social-link').filter((a) => $('.fa-linkedin, .fa-linkedin-in', a)).forEach((a) => (a.href = linkedin));
        window.ScrollTrigger?.refresh();
    }

    $('#year').textContent = new Date().getFullYear();
    fetch(CONTENT)
        .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
        .then(show)
        .catch((error) => console.warn('Showing the text saved in the page:', error.message));

    /* ---------- 2. Command palette ---------- */

    const palette = $('#palette');
    const search = $('input', palette);
    const list = $('ul', palette);
    let shown = [];
    let current = 0;

    // Read from the page each time, so that it always matches what is on it.
    const everything = () => {
        const go = (url) => () => window.open(url, '_blank', 'noopener');
        const section = (a) => ({
            icon: '#', name: a.textContent, kind: 'Section',
            run: () => $(a.getAttribute('href')).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }),
        });
        const projects = $$('.project-card').flatMap((card) => {
            const name = $('.project-title', card).textContent;
            const icon = $('.project-icon', card).textContent;
            const tags = $$('.tech-badge', card).map((t) => t.textContent).join(' ');
            const links = $$('.project-link', card);
            if (!links.length) return [{ icon, name, tags, kind: 'Project', run: () => card.scrollIntoView({ block: 'center' }) }];
            return links.map((a) => ({ icon, name, tags, kind: a.textContent.trim(), run: go(a.href) }));
        });
        const email = $('.email-link').textContent;
        return [
            ...$$('.nav-links a').map(section),
            ...projects,
            { icon: '🔐', name: 'Two-phase locking, explained', kind: 'Page', tags: 'concurrency database', run: go('conc.html') },
            { icon: '🔑', name: 'ForgeKey password toolkit', kind: 'Page', tags: 'crypto', run: go('password.html') },
            { icon: '📄', name: 'Research paper on botnets', kind: 'PDF', run: go('b.pdf') },
            { icon: '📄', name: 'Resume', kind: 'PDF', tags: 'cv', run: go(`${PORTFOLIO}/resume.pdf`) },
            { icon: '🚀', name: '3D portfolio', kind: 'Site', tags: 'vercel threejs', run: go(PORTFOLIO) },
            ...$$('.social-link').filter((a) => ['GitHub', 'LinkedIn'].includes(a.title)).map((a) => ({ icon: '🔗', name: a.title, kind: 'Profile', run: go(a.href) })),
            { icon: '✉️', name: `Write to ${email}`, kind: 'Email', tags: 'contact mail', run: () => (location.href = `mailto:${email}`) },
        ];
    };

    let items = [];
    const mark = () => {
        [...list.children].forEach((li, i) => li.setAttribute('aria-selected', i === current));
        const active = list.children[current];
        active?.scrollIntoView({ block: 'nearest' });
        if (shown.length) search.setAttribute('aria-activedescendant', active.id);
        else search.removeAttribute('aria-activedescendant');
    };
    const filter = () => {
        const terms = search.value.toLowerCase().split(/\s+/).filter(Boolean);
        const rank = (item) => (item.name.toLowerCase().startsWith(terms[0] || '') ? 0 : item.name.toLowerCase().includes(terms[0]) ? 1 : 2);
        shown = items.filter((item) => {
            const text = `${item.name} ${item.kind} ${item.tags || ''}`.toLowerCase();
            return terms.every((term) => text.includes(term));
        }).sort((a, b) => rank(a) - rank(b));
        current = 0;
        list.replaceChildren(...shown.map((item, i) => make('li', { role: 'option', id: `palette-${i}` },
            make('span', { 'aria-hidden': 'true' }, item.icon), make('b', {}, item.name), make('small', {}, item.kind))));
        $('.palette-empty', palette).textContent = shown.length ? '' : `Nothing here matches "${search.value}".`;
        mark();
    };
    const open = () => {
        if (palette.open) return;
        items = everything();
        search.value = '';
        palette.showModal();
        filter();
        search.focus();
    };
    const choose = (item) => {
        if (!item) return;
        palette.close();
        item.run();
    };

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (palette.open) palette.close();
            else open();
        }
    });
    $('#open-palette').addEventListener('click', open);
    if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#open-palette kbd').textContent = '⌘K';
    search.addEventListener('input', filter);
    search.addEventListener('keydown', (e) => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (step && shown.length) {
            e.preventDefault();
            current = (current + step + shown.length) % shown.length;
            mark();
        }
        if (e.key === 'Enter' && !e.isComposing) {
            e.preventDefault();
            choose(shown[current]);
        }
    });
    list.addEventListener('mousemove', (e) => {
        const i = [...list.children].indexOf(e.target.closest('li'));
        if (i < 0 || i === current) return;
        current = i;
        mark();
    });
    list.addEventListener('click', (e) => choose(shown[[...list.children].indexOf(e.target.closest('li'))]));
    palette.addEventListener('click', (e) => {
        if (e.target === palette) palette.close(); // the dimmed area around it
    });
})();
