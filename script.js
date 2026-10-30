const main = document.querySelector('main');
const elements = document.querySelectorAll('.apparition');

// garde une valeur entre 0 et 1
const limiter = (valeur) => Math.min(Math.max(valeur, 0), 1);

function majScroll() {
    const hauteur = window.innerHeight;

    // la première page s'efface pendant qu'on descend d'un écran
    main.style.setProperty('--sortie', limiter(window.scrollY / hauteur));

    // chaque élément apparaît entre le moment où il entre en bas de l'écran
    // et le moment où il arrive aux deux tiers de l'écran
    elements.forEach((el) => {
        // offsetTop donne la position sans le déplacement de l'animation,
        // sinon l'élément qui bouge fausserait son propre calcul
        const haut = el.offsetTop - window.scrollY;
        el.style.setProperty('--p', limiter((hauteur - haut) / (hauteur / 3)));

        // il s'efface avec son bloc (partie sombre, formation...) :
        // dès que le bas du bloc passe la moitié de l'écran, jusqu'à ce qu'il atteigne le haut
        const bloc = el.parentElement;
        const basBloc = bloc.offsetTop + bloc.offsetHeight - window.scrollY;
        el.style.setProperty('--s', limiter((hauteur / 2 - basBloc) / (hauteur / 2)));
    });
}

window.addEventListener('scroll', () => requestAnimationFrame(majScroll));
window.addEventListener('resize', majScroll);
majScroll();


const projets = document.querySelector('.projets');
let enMouvement = false;   // évite les clics pendant que ça défile

// distance d'une carte à la suivante : largeur de la carte + gap
const pas = () => projets.firstElementChild.offsetWidth + parseFloat(getComputedStyle(projets).gap);

// attend la fin du défilement (avec une sécurité si le navigateur ne connaît pas 'scrollend')
const finDuScroll = () => new Promise((resolve) => {
    projets.addEventListener('scrollend', resolve, { once: true });
    setTimeout(resolve, 600);
});

// Pour tourner en boucle, il faut toujours au moins une carte cachée de chaque côté.
// On double donc les cartes (copies invisibles pour les lecteurs d'écran)...
[...projets.children].forEach((carte) => {
    const copie = carte.cloneNode(true);
    copie.setAttribute('aria-hidden', 'true');
    projets.append(copie);
});
// ...et on met la dernière carte au début, cachée à gauche
projets.prepend(projets.lastElementChild);
projets.scrollTo({ left: pas(), behavior: 'instant' });

// À chaque clic : on glisse d'une carte, puis on déplace dans le HTML la carte qui vient de sortir
// de l'autre côté, en recalant le scroll pour que rien ne bouge à l'écran.
// Pendant ce temps on coupe le "scroll-snap", sinon le navigateur se recale tout seul sur une carte.
async function tourner(sens) {   // sens : -1 = gauche, 1 = droite
    if (enMouvement) return;
    enMouvement = true;
    projets.style.scrollSnapType = 'none';

    projets.scrollTo({ left: projets.scrollLeft + sens * pas(), behavior: 'smooth' });
    await finDuScroll();

    if (sens === 1) {
        projets.append(projets.firstElementChild);
    } else {
        projets.prepend(projets.lastElementChild);
    }
    projets.scrollTo({ left: projets.scrollLeft - sens * pas(), behavior: 'instant' });

    projets.style.scrollSnapType = '';
    enMouvement = false;
}

document.querySelector('.fleche-gauche').addEventListener('click', () => tourner(-1));
document.querySelector('.fleche-droite').addEventListener('click', () => tourner(1));
