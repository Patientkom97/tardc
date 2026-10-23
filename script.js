/* ---- Contenu géré depuis admin.html ---- */
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) }

function applyAdminContent() {
    try {
        // Textes et images de toutes les pages (clé = "mode||sélecteur CSS")
        const content = JSON.parse(localStorage.getItem('tv_content') || '{}');
        for (const [key, v] of Object.entries(content)) {
            const [mode, sel] = key.split('||'), el = document.querySelector(sel);
            if (!el || !v) continue;
            if (mode === 'src') el.src = v;
            else if (mode === 'first') { const n = [...el.childNodes].find(x => x.nodeType === 3 && x.nodeValue.trim()); if (n) n.nodeValue = v + ' '; }
            else el.textContent = v;
        }
        // Articles de la page Actualité
        const news = JSON.parse(localStorage.getItem('tv_news') || 'null');
        const grid = document.querySelector('.news-grid');
        if (!news || !news.length || !grid) return;
        news.sort((a, b) => b.date.localeCompare(a.date));
        const fmt = d => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
        const [f, ...rest] = news;
        grid.innerHTML = `
            <article class="card featured">${f.img ? `<img src="${esc(f.img)}" alt="${esc(f.titre)}">` : ''}
                <div class="card-body"><span class="tag">${esc(f.tag)}</span><div class="date">${fmt(f.date)}</div>
                <h3>${esc(f.titre)}</h3><p>${esc(f.texte)}</p>
                <a class="link" href="#contact" data-page="contact">Nous contacter →</a></div></article>
            <div class="news-stack">${rest.map(n => `
                <article class="card mini">${n.img ? `<img src="${esc(n.img)}" alt="${esc(n.titre)}">` : ''}
                    <div class="card-body"><span class="tag">${esc(n.tag)}</span><div class="date">${fmt(n.date)}</div>
                    <h3>${esc(n.titre)}</h3><a class="link" href="#contact" data-page="contact">En savoir plus →</a></div></article>`).join('')}</div>`;
    } catch (err) { }
}
applyAdminContent();

const pages = [...document.querySelectorAll('.page')],
    menu = document.querySelector('nav'),
    toggle = document.querySelector('.toggle'),
    notice = document.querySelector('.notice');

function showPage(id) {
    const page = document.getElementById(id);
    if (!page) return;
    pages.forEach(p => p.classList.toggle('active', p === page));
    document.querySelectorAll('nav [data-page]').forEach(a => a.classList.toggle('active', a.dataset.page === id));
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-page]').forEach(a =>
    a.addEventListener('click', e => {
        e.preventDefault();
        const id = a.dataset.page;
        history.pushState({ page: id }, '', `#${id}`);
        showPage(id);
    })
);

window.addEventListener('popstate', () => showPage(location.hash.slice(1) || 'accueil'));

toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
});

document.querySelectorAll('.amount').forEach(b =>
    b.addEventListener('click', () => {
        document.querySelectorAll('.amount').forEach(x => x.classList.remove('selected'));
        b.classList.add('selected');
        document.getElementById('donate-button').textContent = `Je donne ${b.dataset.amount} € →`;
    })
);

function toast(text) {
    notice.textContent = text;
    notice.classList.add('show');
    setTimeout(() => notice.classList.remove('show'), 3500);
}

document.getElementById('contact-form').addEventListener('submit', e => {
    e.preventDefault();
    try {
        const msgs = JSON.parse(localStorage.getItem('tv_messages') || '[]');
        msgs.unshift({ id: Date.now(), date: new Date().toISOString(), lu: false, ...Object.fromEntries(new FormData(e.target)) });
        localStorage.setItem('tv_messages', JSON.stringify(msgs));
    } catch (err) { }
    toast('Merci pour votre message ! Nous vous répondrons bientôt.');
    e.target.reset();
});

document.getElementById('donate-button').addEventListener('click', () =>
    toast('Merci pour votre générosité ! Le paiement en ligne sera bientôt disponible.')
);

showPage(location.hash.slice(1) || 'accueil');
