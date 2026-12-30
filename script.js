const accueil = document.querySelector('.accueil');
const objets = document.querySelectorAll('.objet');
const animationsReduites = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// chaque planche d'objet 3D contient 24 vues, rangées sur 4 colonnes
const NB_VUES = 24;
const NB_COLONNES = 4;

// garde une valeur entre 0 et 1
const entre0et1 = (valeur) => Math.min(Math.max(valeur, 0), 1);

function majScroll() {
    const hauteur = window.innerHeight;

    // le texte de l'accueil s'efface pendant qu'on descend d'un écran
    accueil.style.setProperty('--sortie', entre0et1(window.scrollY / hauteur));

    // sans animations, les objets restent sur la vue choisie dans le CSS
    if (animationsReduites) return;

    objets.forEach((objet) => {
        const cadre = objet.getBoundingClientRect();

        // 0 = l'objet entre en bas de l'écran, 1 = il sort en haut
        const avancee = entre0et1((hauteur - cadre.top) / (hauteur + cadre.height));

        // on transforme cette avancée en numéro de vue (0 à 23), puis en colonne et ligne
        const vue = Math.round(avancee * (NB_VUES - 1));
        objet.style.setProperty('--colonne', vue % NB_COLONNES);
        objet.style.setProperty('--ligne', Math.floor(vue / NB_COLONNES));
    });
}

// on ne recalcule qu'une fois par image affichée, même si le scroll envoie plein d'événements
let enAttente = false;
window.addEventListener('scroll', () => {
    if (enAttente) return;
    enAttente = true;
    requestAnimationFrame(() => {
        majScroll();
        enAttente = false;
    });
}, { passive: true });

window.addEventListener('resize', majScroll);
majScroll();
