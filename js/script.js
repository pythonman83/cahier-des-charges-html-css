// Fonction anonyme auto-exécutée (IIFE) qui s'exécute immédiatement pour éviter de polluer l'espace global des variables
    (function(){

        /* FADE-IN OBSERVER — Système d'apparition progressive des éléments au défilement */

        // Sélectionne tous les éléments HTML possédant la classe CSS "fade-in" et les stocke dans la variable fadeEls
        let fadeEls = document.querySelectorAll('.fade-in');

        // Vérifie si le navigateur supporte l'API IntersectionObserver (compatibilité navigateur)
        if('IntersectionObserver' in window){

            // Crée un nouvel observateur qui surveille quand les éléments entrent dans la zone visible de l'écran
            let obs = new IntersectionObserver(function(entries){

                // Parcourt chaque élément observé qui a changé de visibilité
                entries.forEach(function(e){

                    // Si l'élément est visible dans le viewport (au moins 12%), on lui ajoute la classe "visible" pour déclencher l'animation CSS, puis on arrête de l'observer pour ne pas rejouer l'animation
                    if(e.isIntersecting){ e.target.classList.add('visible'); obs.unobserve(e.target); }

                });

            // Options de l'observateur : threshold 0.12 = l'élément doit être visible à 12%, rootMargin '-40px' en bas = déclenche 40px avant l'entrée complète dans le viewport
            },{ threshold:0.12, rootMargin:'0px 0px -40px 0px' });

            // Lance l'observation sur chaque élément possédant la classe "fade-in"
            fadeEls.forEach(function(el){ obs.observe(el); });

        // Si le navigateur ne supporte pas IntersectionObserver (anciens navigateurs), on affiche directement tous les éléments sans animation
        }else{ fadeEls.forEach(function(el){ el.classList.add('visible'); }); }

        /* AUDIO — WEB AUDIO API : Système de génération de sons synthétiques directement dans le navigateur, sans fichier audio externe */

        // Déclare une variable globale pour stocker le contexte audio, initialisée à null (sera créée au premier usage)
        let audioCtx = null;

        // Fonction qui crée le contexte audio une seule fois (pattern Singleton) — AudioContext pour Chrome/Firefox, webkitAudioContext pour Safari ancien — puis le retourne
        function getCtx(){ if(!audioCtx) audioCtx = new(window.AudioContext || window.webkitAudioContext)(); return audioCtx; }

        // Fonction qui génère le son de départ (swoosh ascendant) joué au clic sur le bouton retour haut de page
        function playSoundDepart(){

            // Le bloc try-catch protège le code : si l'audio n'est pas supporté ou bloqué par le navigateur, l'erreur est silencieusement ignorée sans bloquer la page
            try{

                // Récupère (ou crée) le contexte audio nécessaire pour générer des sons
                let c = getCtx();

                // Crée un oscillateur (générateur de fréquence sonore) et un nœud de gain (contrôle du volume) pour la première couche sonore
                let o = c.createOscillator(), g = c.createGain();

                // Définit le type d'onde à "sine" (sinusoïdale = son pur et doux), puis programme la fréquence de départ à 280 Hz (note grave) au temps actuel, et la fait monter progressivement jusqu'à 1200 Hz (note aiguë) en 0.35 seconde — c'est ce qui crée l'effet "swoosh" ascendant
                o.type = 'sine'; o.frequency.setValueAtTime(280, c.currentTime); o.frequency.exponentialRampToValueAtTime(1200, c.currentTime + 0.35);

                // Programme le volume à 0.35 (35% du max) au départ, puis le fait descendre progressivement vers 0.01 (quasi silence) en 0.45 seconde — c'est le fondu sortant (fade-out) pour que le son s'éteigne naturellement
                g.gain.setValueAtTime(0.35, c.currentTime); g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.45);

                // Connecte l'oscillateur au contrôle de volume, puis le volume aux haut-parleurs (destination), démarre le son immédiatement, et programme son arrêt après 0.5 seconde
                o.connect(g); g.connect(c.destination); o.start(c.currentTime); o.stop(c.currentTime + 0.5);

                // Crée un deuxième oscillateur et un deuxième nœud de gain pour ajouter une couche harmonique qui enrichit le son principal
                let o2 = c.createOscillator(), g2 = c.createGain();

                // Définit le type d'onde à "triangle" (son plus riche et légèrement métallique), avec une fréquence de départ à 560 Hz (une octave au-dessus du premier) qui monte jusqu'à 2000 Hz en 0.3 seconde — crée une harmonique aiguë qui complète le swoosh principal
                o2.type = 'triangle'; o2.frequency.setValueAtTime(560, c.currentTime); o2.frequency.exponentialRampToValueAtTime(2000, c.currentTime + 0.3);

                // Programme le volume de cette couche à 0.15 (15% = plus discret que le son principal pour rester en arrière-plan), avec un fondu sortant vers le silence en 0.4 seconde
                g2.gain.setValueAtTime(0.15, c.currentTime); g2.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.4);

                // Connecte le deuxième oscillateur au deuxième gain, puis aux haut-parleurs, le démarre immédiatement et l'arrête après 0.45 seconde
                o2.connect(g2); g2.connect(c.destination); o2.start(c.currentTime); o2.stop(c.currentTime + 0.45);

            // Si une erreur survient (navigateur incompatible, autoplay bloqué, etc.), on ne fait rien — le bouton fonctionne quand même, juste sans son
            }catch(e){}
        }
        // Fonction qui génère le son d'arrivée (ding cristallin mélodique) joué uniquement lorsque la page atteint le tout haut après un clic sur le bouton retour
        function playSoundArrivee(){

            // Le bloc try-catch protège le code : si l'audio n'est pas supporté ou bloqué par le navigateur, l'erreur est silencieusement ignorée sans bloquer la page
            try{

                // Récupère (ou crée) le contexte audio partagé avec playSoundDepart via le pattern Singleton
                let c = getCtx();

                // ──── PREMIÈRE NOTE : Do5 (C5) à 1047 Hz — note fondamentale du ding ────

                // Crée le premier oscillateur (générateur de fréquence) et son nœud de gain (contrôle du volume)
                let o = c.createOscillator(), g = c.createGain();

                // Définit l'onde sinusoïdale (son pur, cristallin) à 1047 Hz, qui correspond à la note Do de la 5ème octave (C5) — c'est la note principale du ding
                o.type = 'sine'; o.frequency.setValueAtTime(1047, c.currentTime);

                // Programme le volume à 0.4 (40% du max) immédiatement, le maintient à 0.4 pendant 0.08 seconde (attaque franche du ding), puis le fait décroître progressivement vers le silence en 0.8 seconde — c'est la résonance naturelle qui s'éteint doucement comme une clochette
                g.gain.setValueAtTime(0.4, c.currentTime); g.gain.setValueAtTime(0.4, c.currentTime + 0.08); g.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.8);

                // Connecte l'oscillateur au gain, puis le gain aux haut-parleurs, démarre le son immédiatement et l'arrête après 0.85 seconde
                o.connect(g); g.connect(c.destination); o.start(c.currentTime); o.stop(c.currentTime + 0.85);

                // ──── DEUXIÈME NOTE : Sol5 (G5) à 1568 Hz — quinte harmonique, décalée de 0.08s ────

                // Crée le deuxième oscillateur et son nœud de gain pour la note harmonique qui enrichit l'accord
                let o2 = c.createOscillator(), g2 = c.createGain();

                // Onde sinusoïdale à 1568 Hz, correspondant à la note Sol de la 5ème octave (G5) — c'est la quinte parfaite du Do, l'intervalle le plus harmonieux en musique
                o2.type = 'sine'; o2.frequency.setValueAtTime(1568, c.currentTime);

                // Programme le volume à 0.2 (20% = plus discret que la note principale) avec un départ décalé de 0.08 seconde pour créer un effet d'arpège rapide, puis fondu sortant vers le silence en 0.7 seconde
                g2.gain.setValueAtTime(0.2, c.currentTime + 0.08); g2.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.7);

                // Connecte aux haut-parleurs, démarre avec 0.08 seconde de retard (après la première note) et s'arrête après 0.75 seconde
                o2.connect(g2); g2.connect(c.destination); o2.start(c.currentTime + 0.08); o2.stop(c.currentTime + 0.75);

                // ──── TROISIÈME NOTE : Do6 (C6) à 2093 Hz — octave supérieure, décalée de 0.15s ────

                // Crée le troisième oscillateur et son nœud de gain pour la note la plus aiguë qui apporte la brillance cristalline
                let o3 = c.createOscillator(), g3 = c.createGain();

                // Onde sinusoïdale à 2093 Hz, correspondant au Do de la 6ème octave (C6) — une octave au-dessus de la première note, ce qui renforce la résonance et donne l'éclat final
                o3.type = 'sine'; o3.frequency.setValueAtTime(2093, c.currentTime);

                // Programme le volume à 0.12 (12% = le plus discret des trois, en arrière-plan) avec un départ décalé de 0.15 seconde pour compléter l'arpège Do-Sol-Do, puis fondu sortant en 0.6 seconde
                g3.gain.setValueAtTime(0.12, c.currentTime + 0.15); g3.gain.exponentialRampToValueAtTime(0.01, c.currentTime + 0.6);

                // Connecte aux haut-parleurs, démarre avec 0.15 seconde de retard (après les deux premières notes) et s'arrête après 0.65 seconde
                o3.connect(g3); g3.connect(c.destination); o3.start(c.currentTime + 0.15); o3.stop(c.currentTime + 0.65);

            // Si une erreur survient (navigateur incompatible, autoplay bloqué, etc.), on ne fait rien — le retour en haut fonctionne quand même, juste sans son
            }catch(e){}
        }

        /* BOUTON RETOUR HAUT — Gestion de l'affichage, du clic, du défilement fluide et des deux sons (départ + arrivée) */

        // Récupère le bouton HTML par son identifiant "btnTop", puis déclare 3 variables de contrôle : isUp (true si on remonte vers le haut), played (true si le son d'arrivée a déjà été joué), tick (verrou anti-surcharge pour le scroll)
        let btn = document.getElementById('btnTop'), isUp = false, played = false, tick = false;

        // Écoute l'événement de défilement (scroll) sur la fenêtre entière du navigateur
        window.addEventListener('scroll', function(){

            // Vérifie que le verrou "tick" est libre — si un traitement est déjà en cours, on ignore ce nouveau scroll pour ne pas surcharger le CPU avec des calculs répétitifs
            if(!tick){ 

                // requestAnimationFrame demande au navigateur d'exécuter le code au prochain rafraîchissement d'écran (~60 fois/seconde) — c'est la méthode la plus performante et fluide pour traiter les événements de scroll
                window.requestAnimationFrame(function(){

                    // Récupère la position verticale actuelle du scroll en pixels — scrollY pour les navigateurs modernes, pageYOffset pour les anciens (fallback de compatibilité)
                    let y = window.scrollY || window.pageYOffset;

                    // Si l'utilisateur a scrollé de plus de 400 pixels vers le bas, on affiche le bouton en lui ajoutant la classe "visible" (qui déclenche l'animation CSS d'apparition), sinon on le cache en retirant cette classe
                    if(y > 400) btn.classList.add('visible'); else btn.classList.remove('visible');

                    // Si l'utilisateur est en train de remonter vers le haut (isUp=true) ET que la position de scroll est inférieure à 5 pixels (quasi tout en haut de la page)
                    if(isUp && y < 5){

                        // Si le son d'arrivée n'a pas encore été joué pendant cette remontée, on le marque comme joué et on lance le son cristallin "ding" — cela garantit que le son ne se joue qu'une seule fois par remontée et UNIQUEMENT quand on atteint vraiment le haut
                        if(!played){ played = true; playSoundArrivee(); }

                        // Réinitialise le drapeau de remontée à false car on est arrivé en haut — le cycle est terminé
                        isUp = false;
                    }

                    // Libère le verrou "tick" pour permettre au prochain événement scroll d'être traité
                    tick = false;

                // Fermeture du callback requestAnimationFrame
                });

                // Verrouille immédiatement "tick" à true pour bloquer tout autre traitement de scroll tant que le requestAnimationFrame en cours n'est pas terminé — c'est le mécanisme anti-surcharge (throttling)
                tick = true;
            }

        // L'option {passive: true} indique au navigateur que cet écouteur ne bloquera jamais le scroll (pas d'appel à preventDefault), ce qui améliore les performances de défilement sur mobile et desktop
        },{ passive: true });

        // Écoute le clic sur le bouton retour en haut de page
        btn.addEventListener('click', function(){

            // Joue immédiatement le son de départ (swoosh ascendant) au moment du clic
            playSoundDepart();

            // Ajoute la classe CSS "scrolling-up" au bouton pour déclencher l'animation de rebond (bounce) sur la flèche SVG
            btn.classList.add('scrolling-up');

            // Après 700 millisecondes (durée de l'animation), retire la classe "scrolling-up" pour que l'animation puisse être rejouée lors du prochain clic
            setTimeout(function(){ btn.classList.remove('scrolling-up'); }, 700);

            // Active le drapeau "isUp" (remontée en cours) et réinitialise "played" à false pour autoriser le son d'arrivée quand on atteindra le haut
            isUp = true; played = false;

            // Déclenche le défilement fluide et rapide vers le haut de la page (position 0) — "smooth" active l'animation native du navigateur type ascenseur au lieu d'un saut instantané
            window.scrollTo({ top: 0, behavior: 'smooth' });

        // Fermeture de l'écouteur de clic
        });

        // Fermeture de la fonction anonyme auto-exécutée (IIFE) ouverte au début du script — les parenthèses () à la fin provoquent son exécution immédiate
        })();