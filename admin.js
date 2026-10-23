/* ============ Configuration & utilitaires ============ */
const K = { news: 'tv_news', activites: 'tv_activites', msgs: 'tv_messages', content: 'tv_content', site: 'tv_site', pass: 'tv_pass' };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = d => new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), 2500) };
const siteFile = () => localStorage.getItem(K.site) || 'index.html';
const getPass = () => localStorage.getItem(K.pass) || 'adminTardc2026'; // ⚠️ mot de passe par défaut, à changer dans le tableau de bord

/* ============ Définition des pages et de leurs champs ============ */
// Chaque champ cible un élément du site via un sélecteur CSS. Mode : text | first (1er texte) | src (image)
const F = (l, s, m = 'text', a = false) => ({ l, s, m, a, k: m + '||' + s });
const intro = p => [F('Sur-titre', `#${p} .intro .eyebrow`), F('Titre', `#${p} .intro h1`), F('Introduction', `#${p} .intro .lead`, 'text', true)];
const cardF = (b, img = true) => [F('Étiquette', b + ' .tag'), F('Titre', b + ' h3'), F('Texte', b + ' p', 'text', true), ...(img ? [F('Image (URL)', b + ' img', 'src')] : [])];
const cards = (base, n, img = true, lab = 'Carte') => Array.from({ length: n }, (_, i) => ({ t: `${lab} ${i + 1}`, f: cardF(`${base} article:nth-of-type(${i + 1})`, img) }));

const PAGES = [
    {
        id: 'accueil', nom: 'Accueil', ic: '🏠', g: [
            { t: 'Bandeau principal', f: [F('Sur-titre', '#accueil .hero .eyebrow'), F('Titre (début)', '#accueil .hero h1', 'first'), F('Titre (mot en italique)', '#accueil .hero h1 span'), F('Texte', '#accueil .hero .lead', 'text', true), F('Photo (URL)', '#accueil .visual img', 'src'), F('Légende de la photo', '#accueil .caption')] },
            { t: 'Chiffres clés', f: [1, 2, 3].flatMap(i => [F(`Chiffre ${i}`, `#accueil .stat:nth-child(${i}) b`), F(`Libellé ${i}`, `#accueil .stat:nth-child(${i}) span`)]) },
            { t: 'Section « Agir sur le terrain »', f: [F('Sur-titre', '#accueil .section-head .eyebrow')] },
            ...cards('#accueil .section .cards', 3),
            { t: 'Citation', f: [F('Sur-titre', '#accueil .quote .eyebrow'), F('Citation', '#accueil .quote blockquote', 'text', true), F('Signature', '#accueil .quote > span:last-child')] }
        ]
    },
    {
        id: 'activites', nom: 'Activités', ic: '🌱', g: [
            { t: 'En-tête', f: intro('activites') },
            ...cards('#activites .content .cards', 3),
            { t: "Appel à l'action", f: [F('Texte', '#activites .quote blockquote')] }
        ]
    },
    { id: 'actualite', nom: 'Actualité', ic: '📰', news: true, g: [{ t: 'En-tête', f: intro('actualite') }] },
    {
        id: 'apropos', nom: 'À propos', ic: '🌍', g: [
            { t: 'En-tête', f: intro('apropos') },
            { t: 'Notre histoire', f: [F('Sur-titre', '#apropos .about-grid .eyebrow'), F('Titre', '#apropos .about-grid h2'), F('Paragraphe 1', '#apropos .about-grid p:nth-of-type(1)', 'text', true), F('Paragraphe 2', '#apropos .about-grid p:nth-of-type(2)', 'text', true), F('Photo (URL)', '#apropos .about-img img', 'src')] },
            ...[1, 2, 3, 4].map(i => ({ t: `Valeur ${i}`, f: [F('Titre', `#apropos .value:nth-child(${i}) b`), F('Texte', `#apropos .value:nth-child(${i}) span`, 'text', true)] }))
        ]
    },
    {
        id: 'contact', nom: 'Contact', ic: '✉️', g: [
            { t: 'En-tête', f: intro('contact') },
            { t: "Texte d'accueil", f: [F('Titre', '#contact .contact-grid h2'), F('Texte', '#contact .contact-grid .lead', 'text', true)] },
            { t: 'Coordonnées', f: [['E-mail', 1], ['Téléphone', 2], ['Adresse', 3]].flatMap(([n, i]) => [F(`${n} — intitulé`, `#contact .contact-details div:nth-child(${i}) b`), F(`${n} — valeur`, `#contact .contact-details div:nth-child(${i}) span`)]) }
        ]
    },
    {
        id: 'dons', nom: 'Faire un don', ic: '💚', g: [
            { t: 'En-tête', f: intro('dons') },
            { t: 'Bloc de don', f: [F('Sur-titre', '#dons .donate-panel .eyebrow'), F('Titre', '#dons .donate-panel h2'), F('Texte', '#dons .donate-panel .lead', 'text', true), F('Mention sous le bouton', '#dons .donate-options small')] },
            { t: 'Section « Impact »', f: [F('Sur-titre', '#dons .impact .eyebrow'), F('Titre', '#dons .impact h2')] },
            ...cards('#dons .impact .cards', 3, false, 'Impact')
        ]
    },
    {
        id: 'general', nom: 'Haut & pied de page', ic: '🧭', g: [
            { t: 'Bandeau du haut', f: [F('Texte', '.top span:first-child')] },
            { t: 'Pied de page', f: [F('Description', 'footer p', 'text', true), F('Copyright', '.footbottom span:first-child'), F('Signature', '.footbottom span:last-child')] }
        ]
    }
];
const FIELDS = Object.fromEntries(PAGES.flatMap(p => p.g.flatMap(g => g.f)).map(f => [f.k, f]));

/* ============ Valeurs d'origine (lues dans la page du site) ============ */
let DOC = null;
async function loadDoc() {
    try { const r = await fetch(encodeURI(siteFile())); if (!r.ok) throw 0; DOC = new DOMParser().parseFromString(await r.text(), 'text/html') } catch { DOC = null }
}
function defaultOf(f) {
    const el = DOC && DOC.querySelector(f.s); if (!el) return '';
    let v = f.m === 'src' ? el.getAttribute('src') : f.m === 'first' ? ([...el.childNodes].find(n => n.nodeType === 3 && n.nodeValue.trim()) || {}).nodeValue : el.textContent;
    return (v || '').replace(/\s+/g, ' ').trim();
}

/* ============ Données : actualités & messages ============ */
const U = 'https://images.unsplash.com/';
const DEFAULT_NEWS = [
    { id: 1, titre: 'Une nouvelle forêt prend racine dans le Haut-Jura', tag: "Vie de l'association", date: '2025-04-18', img: U + 'photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=85', texte: 'Grâce à la mobilisation de 85 bénévoles, 600 jeunes arbres ont rejoint les sols de la vallée. Retour sur une journée qui donne envie de recommencer.' },
    { id: 2, titre: 'Le printemps, saison idéale pour observer', tag: 'Biodiversité', date: '2025-04-02', img: U + 'photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=600&q=80', texte: 'Conseils pour observer la faune et la flore au printemps.' },
    { id: 3, titre: 'La grande journée des rivières', tag: 'Rendez-vous', date: '2025-03-21', img: U + 'photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80', texte: "Un rendez-vous pour prendre soin de nos cours d'eau." }
];
/* ============ Données depuis API PHP + MySQL ============ */

const API = "api/";

const state = {
    news: [],
    msgs: [],
    content: {}
};


async function loadNews() {
    try {
        const res = await fetch(API + "actualites.php");
        const json = await res.json();

        if (json.success) {
            state.news = json.data;
        } else {
            state.news = [];
        }
    } catch (error) {
        console.error("Erreur chargement actualités :", error);
        state.news = [];
    }
}

/* ============ Connexion ============ */
async function enter() {
    $('#login').hidden = true;
    $('#app').hidden = false;

    await loadDoc();
    await loadNews();

    $('#site-link').href = encodeURI(siteFile());

    $('#menu').innerHTML =
        `<button data-v="dash">📊 Tableau de bord</button><hr>` +
        PAGES.slice(0, 6)
            .map(p =>
                `<button data-v="${p.id}">
        ${p.ic} ${p.nom}
        </button>`
            ).join('') +
        `<hr>
    <button data-v="general">
    🧭 Haut & pied de page
    </button>

    <button data-v="msgs">
    📬 Messages <b id="badge"></b>
    </button>`;

    view('dash');
}
if (sessionStorage.getItem('tv_admin') === '1') enter();
$('#login-form').addEventListener('submit', e => {
    e.preventDefault();
    if ($('#pass').value === getPass()) { sessionStorage.setItem('tv_admin', '1'); enter() }
    else $('#login-err').textContent = 'Mot de passe incorrect.';
});
$('#logout').onclick = () => { sessionStorage.removeItem('tv_admin'); location.reload() };
$('#menu').addEventListener('click', e => { const v = e.target.closest('button')?.dataset.v; if (v) view(v) });

/* ============ Vues ============ */
let cur = 'dash';
function view(id) {
    cur = id;
    $$('#menu button').forEach(b => b.classList.toggle('on', b.dataset.v === id));
    const p = PAGES.find(x => x.id === id);
    $('#view').innerHTML = id === 'dash' ? vDash() : id === 'msgs' ? vMsgs() : vPage(p);
    $('#badge').textContent = state.msgs.filter(m => !m.lu).length || '';
    scrollTo(0, 0);
}

function vDash() {
    const m = state.msgs;
    const kp = [[PAGES.length, 'sections gérées'], [Object.keys(state.content).length, 'contenus modifiés'], [state.news.length, 'actualités'], [m.filter(x => !x.lu).length, 'messages non lus']];
    return `<h2>Tableau de bord</h2>
    <div class="kpis">${kp.map(([n, l]) => `<div class="kpi"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
    <div class="panel"><h3>Pages du site</h3><div class="acts">${PAGES.filter(p => p.id !== 'general').map(p => `<a class="btn ghost sm" target="_blank" href="${esc(encodeURI(siteFile()))}#${p.id}">${p.ic} ${p.nom} ↗</a>`).join('')}</div></div>
    <form id="settings-form" class="panel grid"><h3 class="full">Paramètres</h3>
        <label>Nom du fichier du site<input name="site" value="${esc(siteFile())}"></label>
        <label>Nouveau mot de passe<input name="pass" type="password" placeholder="Laisser vide pour ne pas changer"></label>
        <div class="full"><button class="btn">Enregistrer</button></div></form>
    <div class="panel"><h3>Sauvegarde</h3><p class="muted">Les données sont stockées dans ce navigateur : exportez-les pour les conserver.</p>
        <div class="acts"><button class="btn" data-act="export">Exporter (JSON)</button><label class="btn ghost">Importer<input type="file" id="import" accept=".json" hidden></label><button class="btn danger" data-act="reset">Tout réinitialiser</button></div></div>`;
}

function vPage(p) {
    const c = state.content;
    const fld = f => { const v = c[f.k] ?? defaultOf(f); return `<label class="${f.a ? 'full' : ''}">${f.l}${f.a ? `<textarea data-k="${esc(f.k)}">${esc(v)}</textarea>` : `<input data-k="${esc(f.k)}" value="${esc(v)}">`}</label>` };
    return `<div class="head"><h2>${p.ic} ${p.nom}</h2>${p.id === 'general' ? '' : `<a class="btn ghost sm" target="_blank" href="${esc(encodeURI(siteFile()))}#${p.id}">Voir la page ↗</a>`}</div>
    ${DOC ? '' : `<div class="warn">⚠️ Impossible de lire « ${esc(siteFile())} » : les textes d'origine ne s'affichent pas. Vérifiez le nom du fichier (Tableau de bord → Paramètres) et ouvrez l'admin via un serveur (ex. Live Server).</div>`}
    <form id="page-form">${p.g.map(g => `<fieldset class="panel"><legend>${g.t}</legend><div class="grid">${g.f.map(fld).join('')}</div></fieldset>`).join('')}
    <div class="bar"><button class="btn">Enregistrer</button><button type="button" class="btn danger" data-reset="${p.id}">Rétablir les textes d'origine</button></div></form>
    ${p.news ? vNews() : ''}`;
}

function vNews() {
    const list = [...state.news]
        .sort(
            (a, b) =>
                b.date_publication.localeCompare(
                    a.date_publication
                )
        );

    return `
<h2 style="font-size:24px;margin:30px 0 14px">
Articles
</h2>

<form id="news-form" class="panel grid">

<input type="hidden" name="id">

<label>
Titre
<input name="titre" required>
</label>

<label>
Catégorie
<input name="tag" required>
</label>

<label>
Date
<input 
name="date" 
type="date" 
required>
</label>

<label>
Image URL
<input name="img" type="url">
</label>

<label class="full">
Résumé
<textarea name="texte" required></textarea>
</label>

<div class="full acts">

<button class="btn" id="news-save">
Publier
</button>

<button 
type="button" 
class="btn ghost"
data-act="news-cancel"
hidden>
Annuler
</button>

</div>

</form>

<div class="list">

${list.map(n => `

<div class="item">

${n.image ?
            `
<img src="${esc(n.image)}">
`
            :
            ''
        }

<div class="body">

<span class="tag">
${esc(n.tag)}
·
${fmt(n.date_publication)}
</span>

<h3>
${esc(n.titre)}
</h3>

<p>
${esc(n.texte)}
</p>

</div>

<div class="acts">

<button 
class="btn ghost sm"
data-edit="${n.id}">
Modifier
</button>

<button 
class="btn danger sm"
data-del="${n.id}">
Supprimer
</button>

</div>

</div>

`).join('')
        ||
        '<p class="muted">Aucun article.</p>'
        }

</div>
`;
}

function vMsgs() {
    const m = state.msgs;
    return `<div class="head"><h2>📬 Messages reçus</h2></div><div class="list">${m.map(x => `
        <div class="item ${x.lu ? '' : 'unread'}"><div class="body"><span class="tag">${new Date(x.date).toLocaleString('fr-FR')}</span>
            <h3>${esc(x.sujet)}</h3><p><b>${esc(x.nom)}</b> · <a href="mailto:${esc(x.email)}">${esc(x.email)}</a></p><p>${esc(x.message)}</p></div>
        <div class="acts"><button class="btn ghost sm" data-read="${x.id}">${x.lu ? 'Marquer non lu' : 'Marquer lu'}</button><button class="btn danger sm" data-mdel="${x.id}">Supprimer</button></div></div>`).join('') || '<p class="muted">Aucun message pour le moment.</p>'}</div>`;
}

/* ============ Actions ============ */
const V = $('#view');
V.addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'page-form') {
        const c = state.content;
        f.querySelectorAll('[data-k]').forEach(el => { const k = el.dataset.k, v = el.value.trim(); if (!v || v === defaultOf(FIELDS[k])) delete c[k]; else c[k] = v });
        save(K.content, c); toast('Enregistré ✓ — visible sur le site');
    } else if (f.id === 'news-form') {
        const d = Object.fromEntries(
            new FormData(f)
        );

        const method = d.id ? "PUT" : "POST";

        const response = await fetch(
            API + "actualites.php",
            {
                method: method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id: d.id,
                    titre: d.titre,
                    tag: d.tag,
                    date_publication: d.date,
                    image: d.img,
                    texte: d.texte
                })
            }
        );

        const result = await response.json();

        if (result.success) {
            await loadNews();
            view(cur);
            toast("Article enregistré ✓");
        }
    } else if (f.id === 'settings-form') {
        const d = Object.fromEntries(new FormData(f));
        localStorage.setItem(K.site, d.site.trim() || 'index.html'); if (d.pass) localStorage.setItem(K.pass, d.pass);
        await loadDoc(); $('#site-link').href = encodeURI(siteFile()); view('dash'); toast('Paramètres enregistrés ✓');
    }
});

V.addEventListener('click', async e => {
    const d = e.target.dataset;
    if (d.reset) {
        const p = PAGES.find(x => x.id === d.reset);
        if (confirm('Rétablir les textes d\'origine de cette page ?')) { const c = state.content; p.g.flatMap(g => g.f).forEach(f => delete c[f.k]); save(K.content, c); view(cur); toast('Textes rétablis') }
    }
    if (d.edit) {
        const n = state.news.find(x => x.id == d.edit), f = $('#news-form');
        ['id', 'titre', 'tag', 'date', 'img', 'texte'].forEach(k => f[k].value = n[k] ?? '');
        $('#news-save').textContent = 'Mettre à jour'; f.querySelector('[data-act="news-cancel"]').hidden = false; f.scrollIntoView({ behavior: 'smooth' });
    }
    if (d.act === 'news-cancel') view(cur);
    if (d.del && confirm('Supprimer cet article ?')) {
        await fetch(
            API + "actualites.php?id=" + d.del,
            {
                method: "DELETE"
            }
        );

        await loadNews();
        view(cur);
        toast("Article supprimé ✓");
    }
    if (d.read) { save(K.msgs, state.msgs.map(m => m.id == d.read ? { ...m, lu: !m.lu } : m)); view('msgs') }
    if (d.mdel && confirm('Supprimer ce message ?')) { save(K.msgs, state.msgs.filter(m => m.id != d.mdel)); view('msgs') }
    if (d.act === 'export') {
        const data = JSON.stringify({ news: state.news, content: state.content, msgs: state.msgs }, null, 2);
        Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([data], { type: 'application/json' })), download: 'terre-vive-sauvegarde.json' }).click();
    }
    if (d.act === 'reset' && confirm('Effacer toutes les données de l\'admin ?')) { [K.news, K.msgs, K.content].forEach(k => localStorage.removeItem(k)); view('dash'); toast('Données réinitialisées') }
});

V.addEventListener('change', async e => {
    if (e.target.id !== 'import') return;
    try {
        const d = JSON.parse(await e.target.files[0].text());
        if (d.news) save(K.news, d.news); if (d.content) save(K.content, d.content); if (d.msgs) save(K.msgs, d.msgs);
        view('dash'); toast('Import réussi ✓');
    } catch { toast('Fichier invalide') }
});