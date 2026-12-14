import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { markSeoShellHead } from "./seo-shell-head.mjs";
import { competenceContent } from "../src/data/competenceContent.js";
import { getAllGeoPages } from "../src/data/geoData.js";
import { TAG_META } from "../src/data/tagMeta.js";

const ROOT = process.cwd();
const DIST = join(ROOT, "dist");
const DOMAIN = "https://www.cliniquedentairedabia.com";
const POSTS_META_PATH = join(ROOT, "src", "data", "posts.meta.json");
const POSTS_SOURCE_PATH = join(ROOT, "src", "data", "posts.js");
const COMPETENCES_PATH = join(ROOT, "src", "data", "competences.js");
const TECHNOLOGIES_PATH = join(ROOT, "src", "data", "technologies.js");
const MANIFEST_PATH = join(DIST, ".vite", "manifest.json");

const PRIORITY_TAG_SLUGS = [
  "dentiste-dakar",
  "urgence-dentaire",
  "implant-dentaire",
  "orthodontie",
  "blanchiment-des-dents",
  "prix",
  "tarif-dentiste-dakar",
  "prevention",
  "douleur-dentaire",
  "detartrage",
  "gingivite",
  "mauvaise-haleine",
  "invisalign-dakar",
  "caries",
  "dentiste-pediatrique-dakar",
];

const STATIC_PATHS = [
  "/",
  "/blog",
  "/rendez-vous",
  "/dentiste-dakar",
  "/cabinet-dentaire-dakar",
  "/clinique-dentaire-dakar",
  "/urgence-dentaire-dakar",
  "/apropos",
  "/personnel",
  "/all-competences",
  "/infos/assurances",
  "/infos/post-visite",
  "/infos/enfants",
  "/infos/technologie",
  "/rejoindre",
  "/cabinet-dentaire-liberte-6",
  "/clinique-dentaire-parcelles-assainies",
  "/cabinet-dentaire-almadies",
  "/cabinet-dentaire-mermoz",
  "/cabinet-dentaire-point-e",
  "/cabinet-dentaire-sacre-coeur",
  "/cabinet-dentaire-yoff",
  "/cabinet-dentaire-hlm-grand-yoff",
  "/cabinet-dentaire-scat-urbam",
  "/cabinet-dentaire-ngor",
  "/cabinet-dentaire-ouakam",
  "/cabinet-dentaire-patte-d-oie",
  "/cabinet-dentaire-fann",
  "/cabinet-dentaire-plateau",
  "/cabinet-dentaire-vdn",
  "/cabinet-dentaire-sicap-foire",
  "/cabinet-dentaire-medina",
  "/cabinet-dentaire-petersen",
  "/cabinet-dentaire-ouest-foire",
  "/cabinet-dentaire-dieuppeul",
  "/cabinet-dentaire-keur-massar",
  "/cabinet-dentaire-pikine",
  "/cabinet-dentaire-guediawaye",
  "/cabinet-dentaire-mbao",
  "/cabinet-dentaire-yeumbeul",
  "/cabinet-dentaire-thiaroye",
  "/cabinet-dentaire-rufisque",
  "/en/dental-clinic-dakar",
  "/tourisme-dentaire-dakar",
  "/galerie",
];

const STATIC_OVERRIDES = {
  // --- Réécritures GSC (sept. 2026) : ces routes servaient un shell générique
  //     (« All Competences | Clinique Dentaire DABIA ») → 0,6-2 % de CTR.
  "/all-competences": {
    title: "Clinique Dentaire DABIA à Dakar : tous nos soins dentaires",
    description:
      "Tous les soins dentaires de la Clinique DABIA à Dakar : consultation, détartrage, soins des caries, implants, orthodontie, facettes, blanchiment et urgences. Devis clair.",
    h1: "Tous nos soins dentaires à Dakar",
    intro:
      "Prévention, soins courants, esthétique, implantologie et orthodontie : retrouvez les compétences de la Clinique Dentaire DABIA, à Liberté 6 (Sicap Foire), avec un devis expliqué avant chaque soin.",
  },
  "/cabinet-dentaire-liberte-6": {
    title: "Dentiste et cabinet dentaire à Liberté 6, Dakar | DABIA",
    description:
      "Cabinet dentaire à Liberté 6 (Sicap Foire, 2 voies) : consultation, urgences, détartrage, implants, orthodontie, esthétique. Devis clair, RDV rapide chez DABIA.",
    h1: "Cabinet dentaire à Liberté 6 (Dakar)",
    intro:
      "La Clinique Dentaire DABIA est installée à Sicap Foire, sur les 2 voies de Liberté 6 : consultations, urgences, détartrage, implants, orthodontie et esthétique du sourire, avec un devis détaillé et expliqué.",
  },
  "/cabinet-dentaire-ouakam": {
    title: "Dentiste à Ouakam, Dakar : cabinet proche et RDV rapide | DABIA",
    description:
      "Dentiste proche d'Ouakam, des Almadies et de Ngor : consultation, urgences, détartrage, implants, orthodontie, esthétique. Devis clair, RDV rapide à la Clinique DABIA.",
    h1: "Votre dentiste près d'Ouakam",
    intro:
      "Vous cherchez un dentiste à Ouakam ? La Clinique Dentaire DABIA vous reçoit à Sicap Foire (Liberté 6), à quelques minutes en voiture, pour la prévention, les urgences, les implants, l'orthodontie et l'esthétique du sourire.",
  },
  "/cabinet-dentaire-sacre-coeur": {
    title: "Dentiste à Sacré-Cœur, Dakar : clinique dentaire proche | DABIA",
    description:
      "Dentiste proche de Sacré-Cœur, de la VDN et de Mermoz : consultation, urgences, détartrage, implants, orthodontie, esthétique. Devis clair, RDV rapide chez DABIA.",
    h1: "Votre dentiste près de Sacré-Cœur",
    intro:
      "Les patients de Sacré-Cœur et du secteur de la VDN sont reçus à la Clinique Dentaire DABIA (Sicap Foire, Liberté 6) : soins courants, urgences dentaires, implants, prothèses, orthodontie et esthétique.",
  },
  "/cabinet-dentaire-hlm-grand-yoff": {
    title: "Dentiste à Grand Yoff et HLM, Dakar : RDV rapide | DABIA",
    description:
      "Cabinet dentaire proche de HLM Grand Yoff et des Parcelles Assainies : consultation, urgences, détartrage, implants, orthodontie, esthétique. Devis clair, RDV en ligne.",
    h1: "Votre dentiste près de HLM Grand Yoff",
    intro:
      "La Clinique Dentaire DABIA accueille les habitants de HLM Grand Yoff, de Grand Yoff et des Parcelles Assainies dans un cabinet moderne à Sicap Foire (Liberté 6) : prévention, soins, urgences, implants et orthodontie.",
  },
  "/cabinet-dentaire-yoff": {
    title: "Dentiste à Yoff, Dakar : soins et urgences dentaires | DABIA",
    description:
      "Dentiste proche de Yoff (Sicap Foire, Liberté 6) : urgences, détartrage, implants, orthodontie, facettes. Accès facile par la VDN, RDV en ligne ou par WhatsApp.",
    h1: "Votre dentiste près de Yoff",
    intro:
      "Depuis Yoff, rejoignez la Clinique Dentaire DABIA à Sicap Foire (Liberté 6) en quelques minutes par la VDN : consultation, urgences dentaires, détartrage, implants, orthodontie et esthétique du sourire.",
  },
  "/cabinet-dentaire-ngor": {
    title: "Dentiste à Ngor, Dakar : clinique dentaire proche | DABIA",
    description:
      "Soins dentaires proches de Ngor, des Almadies et d'Ouakam : consultation, urgences, détartrage, implants, orthodontie, esthétique. RDV rapide à la Clinique DABIA.",
    h1: "Votre dentiste près de Ngor",
    intro:
      "La Clinique Dentaire DABIA reçoit les habitants de Ngor, des Almadies et d'Ouakam dans un cabinet équipé d'un plateau technique moderne : soins courants, urgences, implants, prothèses, orthodontie et esthétique.",
  },
  "/cabinet-dentaire-point-e": {
    title: "Dentiste à Point E, Dakar : cabinet proche et RDV | DABIA",
    description:
      "Dentiste proche de Point E, Fann et du Plateau (Sicap Foire, Liberté 6) : consultation, urgences, implants, orthodontie, facettes. Devis clair, rendez-vous rapide.",
    h1: "Votre dentiste près de Point E",
    intro:
      "La Clinique Dentaire DABIA reçoit les patients de Point E, de Fann et du Plateau à Sicap Foire (Liberté 6) : consultations, urgences dentaires, soins des caries, implants, orthodontie et esthétique.",
  },
  "/cabinet-dentaire-scat-urbam": {
    title: "Dentiste à Scat Urbam, Dakar : cabinet et RDV rapide | DABIA",
    description:
      "Cabinet dentaire proche de Scat Urbam, Grand Yoff et Liberté 6 : consultation, urgences, détartrage, implants, orthodontie. Devis clair, RDV en ligne.",
    h1: "Votre dentiste près de Scat Urbam",
    intro:
      "Les habitants de Scat Urbam, de Grand Yoff et de Liberté 6 sont accueillis à la Clinique Dentaire DABIA (Sicap Foire) pour l'ensemble des soins dentaires, des urgences à l'esthétique du sourire.",
  },
  "/cabinet-dentaire-patte-d-oie": {
    title: "Dentiste à la Patte d'Oie, Dakar : RDV et urgences | DABIA",
    description:
      "Cabinet dentaire proche de la Patte d'Oie et de Grand Yoff : consultation, urgences, détartrage, implants, orthodontie. Devis clair, rendez-vous rapide.",
    h1: "Votre dentiste près de la Patte d'Oie",
    intro:
      "Depuis la Patte d'Oie ou Grand Yoff, rejoignez la Clinique Dentaire DABIA à Sicap Foire (Liberté 6) : soins dentaires pour toute la famille, urgences, implants, orthodontie et esthétique.",
  },
  "/clinique-dentaire-parcelles-assainies": {
    title: "Dentiste près des Parcelles Assainies, Dakar : RDV rapide | DABIA",
    description:
      "Dentiste près des Parcelles Assainies : la Clinique DABIA (Sicap Foire, Liberté 6) reçoit urgences, détartrage, caries, implants, orthodontie. Devis clair.",
    h1: "Dentiste proche des Parcelles Assainies (Dakar)",
    intro:
      "La Clinique Dentaire DABIA, à Sicap Foire (Liberté 6), accueille les patients des Parcelles Assainies : bilan, détartrage, soins des caries, extractions, implants, prothèses et orthodontie, avec un devis expliqué.",
  },
  "/infos/technologie": {
    title: "Technologies dentaires à Dakar : CBCT, scanner 3D, laser | DABIA",
    description:
      "Le plateau technique de la Clinique Dentaire DABIA à Dakar : CBCT 3D, radiographie numérique, scanner intra-oral, AirFlow, laser et stérilisation classe B.",
    h1: "Nos technologies dentaires à Dakar",
    intro:
      "Diagnostic 3D, empreintes numériques et stérilisation renforcée : découvrez les équipements qui servent vos soins à la Clinique Dentaire DABIA (Sicap Foire, Liberté 6).",
  },
  "/infos/enfants": {
    title: "Dentiste pour enfants à Dakar : conseils et soins | DABIA",
    description:
      "Soins dentaires pour enfants à Dakar : première visite, prévention, scellement des sillons, caries du biberon. Conseils de la Clinique Dentaire DABIA.",
    h1: "Dentiste pour enfants à Dakar",
    intro:
      "Première visite, prévention et soins des dents de lait : la Clinique Dentaire DABIA accompagne les enfants et conseille les parents à Dakar.",
  },
  "/personnel": {
    title: "L'équipe de la Clinique Dentaire DABIA à Dakar",
    description:
      "Rencontrez l'équipe de la Clinique Dentaire DABIA à Dakar (Sicap Foire, Liberté 6) : chirurgiens-dentistes, assistantes et personnel d'accueil.",
    h1: "L'équipe de la Clinique Dentaire DABIA",
    intro:
      "Des praticiens expérimentés et une équipe d'accueil attentionnée, au service de vos soins dentaires à Dakar.",
  },
  "/galerie": {
    title: "Galerie photos : Clinique Dentaire DABIA à Dakar",
    description:
      "Découvrez en images la Clinique Dentaire DABIA à Dakar (Sicap Foire, Liberté 6) : salle de soins, plateau technique et équipe.",
    h1: "Galerie de la Clinique Dentaire DABIA",
    intro:
      "Un aperçu du cadre dans lequel vous serez reçu à la Clinique Dentaire DABIA (Dakar).",
  },
  "/rejoindre": {
    title: "Rejoindre la Clinique Dentaire DABIA à Dakar",
    description:
      "Candidatures et recrutement : rejoignez l'équipe de la Clinique Dentaire DABIA à Dakar (Sicap Foire, Liberté 6).",
    h1: "Rejoindre la Clinique Dentaire DABIA",
    intro:
      "Vous souhaitez rejoindre notre équipe à Dakar ? Envoyez-nous votre candidature : la Clinique Dentaire DABIA étudie chaque profil.",
  },
  "/tourisme-dentaire-dakar": {
    title:
      "Tourisme dentaire à Dakar : prix des soins au Sénégal et séjour | DABIA",
    description:
      "Tourisme dentaire à Dakar : tarifs des implants, couronnes et prothèses au Sénégal, durée du séjour, organisation du voyage et suivi après le retour. Devis écrit avant le départ — Clinique DABIA.",
    h1: "Tourisme dentaire à Dakar : se soigner au Sénégal pendant un séjour",
    intro:
      "Implants, couronnes, prothèses, orthodontie ou esthétique du sourire : la Clinique Dentaire DABIA, à Sicap Foire (Liberté 6), reçoit des patients venus de France, de Belgique, de Suisse, du Canada, des États-Unis et de toute l'Afrique de l'Ouest. Vous arrivez avec un devis écrit et un planning de soins ; vous repartez avec un contrôle effectué et un suivi à distance organisé.",
    quickAnswer:
      "Un séjour de soins dentaires à Dakar se prépare en trois temps : un devis écrit et un planning établis à distance (avant de réserver les billets), 3 à 10 jours de soins regroupés sur place selon le traitement, puis un contrôle avant le départ et un suivi à distance après le retour. Les tarifs sont annoncés en FCFA et confirmés par devis après l'examen clinique.",
    pointsForts: [
      "Consultation (examen + devis) : 10 000 à 20 000 FCFA (15 à 30 €).",
      "Détartrage et polissage : 25 000 à 40 000 FCFA (38 à 61 €).",
      "Dévitalisation (traitement de canal) : 40 000 à 90 000 FCFA (61 à 137 €).",
      "Couronne céramo-métal ou zircone : 150 000 à 350 000 FCFA (229 à 534 €).",
      "Implant complet (implant + pilier + couronne) : 400 000 à 800 000 FCFA (610 à 1 220 €).",
      "Orthodontie complète : 600 000 à 1 200 000 FCFA (915 à 1 830 €) ; aligneurs invisibles à partir de 1 500 000 FCFA.",
      "Conversion au taux fixe du franc CFA : 1 € = 655,957 FCFA.",
    ],
    deroule: [
      "Devis à distance : envoyez vos radios (panoramique ou CBCT) par WhatsApp et recevez un devis écrit en FCFA avec un planning de soins calé sur votre séjour.",
      "Réservation du voyage en fonction du nombre de rendez-vous confirmés (un second séjour court peut être nécessaire pour la couronne définitive d'un implant).",
      "Arrivée et bilan sur place (J1) : examen clinique, radiographie ou CBCT 3D si nécessaire, confirmation du plan de traitement.",
      "Soins regroupés sur le séjour : détartrage, soins des caries, extractions, empreintes, poses d'implants ou de facettes selon le plan.",
      "Contrôle avant le départ et compte-rendu écrit remis pour votre dentiste ou votre mutuelle.",
      "Suivi à distance après le retour : téléphone, WhatsApp, coordination avec un praticien local si besoin.",
    ],
    faq: [
      {
        q: "Combien de jours faut-il prévoir à Dakar pour des soins dentaires ?",
        a: "Comptez 3 à 5 jours pour un bilan, un détartrage, des soins de caries ou des extractions. Pour un implant, prévoyez 7 à 10 jours lors du premier séjour (la couronne définitive est posée après 3 à 6 mois d'intégration, lors d'un second séjour). Pour des facettes ou une réhabilitation complète, comptez 8 à 12 jours.",
      },
      {
        q: "Peut-on obtenir un devis avant de partir ?",
        a: "Oui. Décrivez vos besoins et envoyez vos radios par téléphone ou WhatsApp : la clinique transmet un devis écrit en FCFA et un planning de soins avant votre départ, pour que vous sachiez exactement combien de temps rester sur place.",
      },
      {
        q: "Quels moyens de paiement sont acceptés ?",
        a: "Espèces en FCFA, carte bancaire, virement international et mobile money (Orange Money, Wave, MTN MoMo). Le devis est établi en FCFA ; le taux de conversion est fixe (1 € = 655,957 FCFA).",
      },
      {
        q: "Où loger pendant un séjour de soins à Dakar ?",
        a: "La clinique est située à Sicap Foire, 2 voies Liberté 6 (à 150 m du Uno), un quartier central proche des Almadies, du Plateau et de l'aéroport. L'équipe peut vous orienter vers des hébergements à proximité pour limiter les trajets entre les rendez-vous.",
      },
      {
        q: "Ma mutuelle ou mon assurance rembourse-t-elle des soins faits à Dakar ?",
        a: "Cela dépend de votre contrat. Demandez à votre organisme les conditions de prise en charge à l'étranger et faites-vous remettre un devis détaillé puis une facture acquittée : ce sont les documents demandés. Au Sénégal, l'IPM couvre une partie des soins pour les salariés.",
      },
      {
        q: "Faut-il un visa pour venir se faire soigner au Sénégal ?",
        a: "Les ressortissants de la CEDEAO, de l'Union européenne, des États-Unis, du Canada et du Royaume-Uni n'ont pas besoin de visa pour un séjour touristique court. Vérifiez les conditions à jour auprès du consulat du Sénégal de votre pays avant de réserver.",
      },
    ],
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "MedicalProcedure",
        name: "Tourisme dentaire à Dakar — séjour de soins dentaires au Sénégal",
        procedureType: "https://schema.org/NoninvasiveProcedure",
        bodyLocation: "Cavité buccale",
        howPerformed:
          "Bilan et devis à distance, séjour de soins organisé à Dakar (détartrage, soins des caries, extractions, couronnes, implants, orthodontie, esthétique), contrôle avant le départ et suivi à distance.",
        provider: {
          "@type": "Dentist",
          name: "Clinique Dentaire DABIA",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Sicap Foire, 2 voies Liberté 6 (à 150 m du Uno)",
            addressLocality: "Dakar",
            addressCountry: "SN",
          },
        },
      },
    ],
  },
  "/": {
    title: "Dentiste à Dakar : clinique et cabinet dentaire, urgences | DABIA",
    description:
      "Dentiste à Dakar à Liberté 6 (Sicap Foire) : consultation, urgences, détartrage, implants, orthodontie, facettes. Devis clair, RDV en ligne ou WhatsApp.",
    h1: "Clinique Dentaire DABIA à Dakar",
    intro:
      "Votre dentiste à Dakar — soins modernes, équipe expérimentée et accompagnement personnalisé.",
  },
  "/cabinet-dentaire-vdn": {
    title: "Clinique dentaire La VDN Dakar : urgences et RDV | DABIA",
    description:
      "Cabinet et clinique dentaire proche de la VDN à Dakar (Sicap Foire, Liberté 6) : urgences, détartrage, implants, orthodontie. Devis clair, RDV rapide.",
    h1: "Clinique dentaire proche de la VDN (Dakar)",
    intro:
      "La Clinique Dentaire DABIA accueille les patient·es de la VDN, Mermoz, Yoff et Sicap Foire pour tous les soins dentaires. Située à deux pas de la Voie de Dégagement Nord, elle reçoit les urgences et propose détartrage, implants, orthodontie et esthétique avec un devis clair.",
    faq: [
      {
        q: "Où se trouve la clinique dentaire près de la VDN à Dakar ?",
        a: "La Clinique Dentaire DABIA est située à Sicap Foire, 2 voies Liberté 6 (à 150m du Uno), à deux pas de la VDN, facilement accessible depuis Mermoz, Yoff et les Almadies.",
      },
      {
        q: "Quels soins sont proposés près de la VDN ?",
        a: "Urgences dentaires, détartrage, soins des caries, implants, orthodontie, facettes et blanchiment, avec devis détaillé et prise de rendez-vous rapide.",
      },
      {
        q: "Comment prendre rendez-vous à la clinique près de la VDN ?",
        a: "Par téléphone, WhatsApp ou via le formulaire en ligne : confirmation rapide par l'équipe de la Clinique DABIA.",
      },
    ],
  },
  "/cabinet-dentaire-mermoz": {
    title: "Dentiste à Mermoz, Dakar : urgences, implants et RDV | DABIA",
    description:
      "Cabinet dentaire proche de Mermoz (Sicap Foire, Liberté 6) : urgences le jour même, détartrage, implants, orthodontie et facettes. Accès facile, RDV en ligne disponible.",
    h1: "Votre dentiste près de Mermoz",
    intro:
      "La Clinique Dentaire DABIA reçoit les habitants de Mermoz, Sicap Foire et des quartiers voisins dans un cadre moderne et apaisant : urgences dentaires, implantologie, orthodontie adulte et enfant, esthétique du sourire. Chaque plan de traitement est expliqué avec transparence, du diagnostic au devis.",
    faq: [
      {
        q: "Où trouver un dentiste à Mermoz ou à proximité ?",
        a: "La Clinique Dentaire DABIA, située à Sicap Foire (Liberté 6), est à quelques minutes de Mermoz. Accès facile via la VDN ou la Corniche. L'équipe propose urgences, implants, orthodontie et soins esthétiques.",
      },
      {
        q: "Quels sont les tarifs d'une consultation dentaire près de Mermoz ?",
        a: "Les tarifs varient selon les soins nécessaires. Un devis détaillé est remis après l'examen clinique, avec explication des options et alternatives. Consultez notre guide des tarifs sur le blog.",
      },
      {
        q: "Puis-je avoir un rendez-vous en urgence depuis Mermoz ?",
        a: "Oui, des créneaux d'urgence sont ouverts chaque jour. Appelez avant de vous déplacer pour être orienté et obtenir un créneau adapté à votre situation.",
      },
    ],
  },
  "/cabinet-dentaire-fann": {
    title: "Dentiste à Fann, Dakar : consultation, urgences et RDV | DABIA",
    description:
      "Dentiste proche de Fann, Point E et du Plateau (Sicap Foire, Liberté 6) : consultation, urgences, implants, orthodontie, facettes. Devis clair, rendez-vous rapide.",
    h1: "Votre dentiste près de Fann",
    intro:
      "La Clinique Dentaire DABIA accueille les patients de Fann, Point E et du Plateau à Sicap Foire (Liberté 6). Notre équipe propose des soins dentaires complets : de la consultation de routine aux traitements avancés (implants, orthodontie, facettes), avec un accompagnement personnalisé et un devis clair.",
    faq: [
      {
        q: "Où trouver un dentiste à Fann ?",
        a: "La Clinique Dentaire DABIA est à quelques minutes de Fann, à Sicap Foire (Liberté 6). Consultations, urgences dentaires, implants, orthodontie et soins esthétiques avec devis transparent.",
      },
    ],
  },
  "/cabinet-dentaire-almadies": {
    title: "Dentiste et clinique dentaire aux Almadies, Dakar | DABIA",
    description:
      "Dentiste proche des Almadies à Dakar (Liberté 6, Sicap Foire) : urgence, consultation, implants, orthodontie, blanchiment. Accès facile par la VDN. RDV en ligne ou au 77 703 93 93.",
    h1: "Votre dentiste près des Almadies",
    intro:
      "La Clinique Dentaire DABIA accueille les patients des Almadies, de Ngor et d'Ouakam à quelques minutes en voiture. Située à Sicap Foire (Liberté 6), facilement accessible par la VDN, notre équipe propose des soins dentaires complets : de la consultation de routine à l'implantologie avancée, en passant par l'orthodontie et l'esthétique du sourire.",
    faq: [
      {
        q: "Y a-t-il un bon dentiste proche des Almadies ?",
        a: "Oui, la Clinique Dentaire DABIA est située à Sicap Foire (Liberté 6), à quelques minutes en voiture des Almadies. L'équipe prend en charge urgences, implants, orthodontie et esthétique avec un plateau technique moderne.",
      },
      {
        q: "Puis-je prendre rendez-vous rapidement depuis les Almadies ?",
        a: "Absolument. Les créneaux sont disponibles en ligne ou par téléphone, avec des plages adaptées aux urgences sous 24h. La clinique est facilement accessible depuis la VDN et la Corniche.",
      },
      {
        q: "Quels soins sont proposés pour les résidents des Almadies ?",
        a: "Consultation, bilan complet, détartrage, traitement des caries, implants, prothèses, facettes, blanchiment, orthodontie (aligneurs/bagues) et urgences dentaires. Devis clair remis après examen.",
      },
    ],
  },
  "/cabinet-dentaire-plateau": {
    title: "Dentiste près du Plateau, Dakar : urgences et RDV rapide | DABIA",
    description:
      "Dentiste proche du Plateau de Dakar (Liberté 6, Sicap Foire) : consultation, urgence, implants, orthodontie, esthétique. Créneaux adaptés aux professionnels. RDV en ligne.",
    h1: "Votre dentiste près du Plateau",
    intro:
      "Vous travaillez au Plateau de Dakar et cherchez un dentiste à proximité ? La Clinique Dentaire DABIA, située à Sicap Foire (Liberté 6), est accessible en quelques minutes depuis le Plateau : consultations de routine, urgences dentaires, implantologie, orthodontie, facettes et blanchiment, avec des créneaux adaptés et un devis transparent.",
    faq: [
      {
        q: "Existe-t-il un dentiste au Plateau de Dakar ?",
        a: "La Clinique Dentaire DABIA est idéalement située à Sicap Foire (Liberté 6), à moins de 15 minutes du Plateau. Nous accueillons les professionnels travaillant au Plateau pour des consultations sur rendez-vous, avec des créneaux adaptés aux emplois du temps chargés.",
      },
      {
        q: "Puis-je venir pendant ma pause déjeuner ?",
        a: "Oui, nous proposons des créneaux entre 9h et 16h30. Pour une consultation rapide (bilan, détartrage, urgence), prévoyez environ 45 minutes. Appelez pour réserver le créneau qui vous convient.",
      },
      {
        q: "Quels soins proposez-vous aux travailleurs du Plateau ?",
        a: "Consultation et bilan complet, détartrage, traitement des caries, urgences, implants, couronnes, facettes et blanchiment. Devis clair et transparent remis après examen. Nous accompagnons aussi les dossiers de mutuelle.",
      },
    ],
  },
  "/infos/post-visite": {
    title: "Après une extraction dentaire : que faire, que manger ? | DABIA",
    description:
      "Que faire après une extraction de dent de sagesse, une chirurgie ou une opération dentaire : compresses, glace, alimentation, hygiène. Recommandations de la Clinique DABIA (Dakar).",
    h1: "Conseils après visite (Post-opération)",
    intro:
      "Ces recommandations vous permettent de bien récupérer après vos soins dentaires à la Clinique Dentaire DABIA : extraction, chirurgie, implant, détartrage, orthodontie, prothèses. En cas de doute, n'hésitez pas à nous contacter.",
  },
  "/en/dental-clinic-dakar": {
    title: "Dentist Near Me in Dakar — Accepting New Patients | DABIA",
    description:
      "English-speaking dentist near you in Dakar, Senegal. New patients welcome — implants, emergency care, teeth whitening. Clear quotes, fast appointments at DABIA Clinic, Liberté 6.",
    h1: "Dental clinic in Dakar for complete and modern care",
    intro:
      "Looking for an English-speaking dentist near you in Dakar? DABIA Clinic (Liberté 6, Sicap Foire) welcomes new patients for consultations, emergencies, implants, orthodontics and cosmetic dentistry — with clear quotes and fast appointments by phone or WhatsApp.",
    faq: [
      {
        q: "Is there an English-speaking dentist near me in Dakar?",
        a: "Yes. DABIA Clinic in Dakar (Sicap Foire, Liberté 6) provides English-speaking dental care and welcomes new patients for consultations, emergencies and treatments.",
      },
      {
        q: "How do I book an appointment at DABIA Clinic?",
        a: "Book online in about a minute, call directly, or send a WhatsApp message. The team confirms your appointment quickly.",
      },
      {
        q: "Does DABIA Clinic accept new patients?",
        a: "Yes, DABIA Clinic welcomes new patients for all treatments: check-ups, cleanings, implants, orthodontics and cosmetic dentistry.",
      },
    ],
  },
  "/blog": {
    title: "Blog dentaire à Dakar : prix, urgences et conseils | DABIA",
    description:
      "Articles clairs et fiables par la Clinique Dentaire DABIA : urgences dentaires à Dakar, blanchiment, implants, orthodontie, prévention, enfants.",
    h1: "Blog de la Clinique Dentaire DABIA",
    intro:
      "Conseils pratiques, urgences, technologies et guides prix pour mieux prendre soin de votre sourire à Dakar.",
  },
  "/rendez-vous": {
    title: "RDV dentiste à Dakar : réservez en ligne en 1 minute | DABIA",
    description:
      "Prenez rendez-vous chez le dentiste à Dakar en 1 minute. Consultation, urgence, détartrage, implant ou orthodontie. Formulaire en ligne, appel ou WhatsApp.",
    h1: "Prendre RDV chez le dentiste à Dakar — Consultation & Urgence",
    intro:
      "Formulaire rapide pour réserver votre consultation, urgence ou soin à la Clinique DABIA. Confirmation rapide par l'équipe.",
  },
  "/dentiste-dakar": {
    title: "Dentiste à Dakar : urgence, consultation et RDV rapide | DABIA",
    description:
      "Dentiste Dakar à Liberté 6 : consultation, urgence dentaire, implants, orthodontie et esthétique. Devis clair + rendez-vous rapide par appel, WhatsApp ou formulaire.",
    h1: "Dentiste Dakar – Clinique Dentaire DABIA",
    intro:
      "À la recherche d'un dentiste près de chez vous à Dakar ? La Clinique DABIA (Liberté 6, Sicap Foire) est facilement accessible depuis la VDN, Mermoz, Yoff et les Almadies. Consultations, urgences et soins complets avec devis clair et prise de rendez-vous rapide.",
  },
  "/cabinet-dentaire-dakar": {
    title: "Cabinet dentaire à Dakar : devis clair et RDV rapide | DABIA",
    description:
      "Cabinet dentaire à Dakar : prévention, esthétique, implants, orthodontie et urgences. Devis transparent + prise de rendez-vous rapide.",
    h1: "Cabinet dentaire à Dakar – Clinique DABIA",
    intro:
      "Un cabinet dentaire moderne à Dakar pour vos soins, urgences et plans de traitement personnalisés.",
  },
  "/clinique-dentaire-dakar": {
    title: "Clinique et cabinet dentaire à Dakar : soins et urgences | DABIA",
    description:
      "Cabinet et clinique dentaire à Dakar (Sicap Foire, Liberté 6) : dentiste, urgences, implants, orthodontie et esthétique. Devis expliqué avant chaque soin.",
    h1: "Clinique dentaire à Dakar pour soins, urgences et devis clairs",
    intro:
      "Diagnostic, explication des options, devis détaillé et suivi pour vos soins dentaires à Dakar.",
  },
  "/urgence-dentaire-dakar": {
    title: "SOS dentiste à Dakar : urgence dentaire, douleur, abcès | DABIA",
    description:
      "Douleur, abcès, gonflement ou dent cassée ? La Clinique Dentaire DABIA (Liberté 6) reçoit les urgences en priorité. Appelez, écrivez sur WhatsApp ou demandez un RDV urgent.",
    h1: "SOS dentiste à Dakar – urgence dentaire rapide",
    intro:
      "Rage de dent, abcès, gonflement ou dent cassée : contactez la clinique pour une orientation immédiate.",
  },
  "/infos/assurances": {
    title: "Assurances, IPM et mutuelles dentaires à Dakar | DABIA",
    description:
      "IPM Sénélec, mutuelles et assurances santé au Sénégal : prise en charge de vos soins dentaires à la Clinique DABIA (Dakar). Dossier, remboursement et devis clair.",
    h1: "Assurances, IPM et mutuelles : prise en charge à la Clinique DABIA",
    intro:
      "Vous avez une IPM (Institution de Prévoyance Maladie), une mutuelle ou une assurance santé ? La Clinique Dentaire DABIA à Dakar vous aide à préparer votre dossier de prise en charge et vous remet un devis détaillé avant tout soin.",
    faq: [
      {
        q: "L'IPM Senelec ou une IPM prend-elle en charge les soins dentaires ?",
        a: "La plupart des IPM et mutuelles au Sénégal prennent en charge une partie des soins dentaires. La Clinique DABIA vous remet un devis et le dossier nécessaire à votre demande de prise en charge.",
      },
      {
        q: "Comment préparer mon dossier d'assurance pour des soins dentaires ?",
        a: "Présentez votre carte d'assuré et votre pièce d'identité. La clinique établit un devis détaillé et les documents requis pour votre IPM ou mutuelle avant le début des soins.",
      },
      {
        q: "Les soins esthétiques (blanchiment, facettes) sont-ils remboursés ?",
        a: "La prise en charge dépend du contrat de votre IPM ou mutuelle. Le devis vous indique clairement les postes couverts et ceux qui restent à votre charge.",
      },
    ],
  },
  "/apropos": {
    title: "Clinique Dentaire DABIA à Dakar : qui sommes-nous",
    description:
      "Découvrez l’histoire, les valeurs, l’équipe et les engagements qualité de la Clinique Dentaire DABIA à Dakar (Liberté 6).",
    h1: "À propos de la Clinique Dentaire DABIA",
    intro:
      "Située à Sicap Foire (Liberté 6), la Clinique Dentaire DABIA accompagne les patients de Dakar avec des soins précis, des explications claires et un suivi humain : soins du quotidien, urgences, esthétique du sourire, implants, réhabilitations et orthodontie.",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "Clinique Dentaire DABIA à Dakar : qui sommes-nous",
        description:
          "Découvrez l’histoire, les valeurs, l’équipe et les engagements qualité de la Clinique Dentaire DABIA à Dakar (Liberté 6).",
        url: "https://www.cliniquedentairedabia.com/apropos",
        mainEntity: {
          "@type": "Dentist",
          name: "Clinique Dentaire DABIA",
          url: "https://www.cliniquedentairedabia.com/",
        },
      },
    ],
  },
  "/cabinet-dentaire-sicap-foire": {
    title: "Dentiste à Sicap Foire (Dakar) : clinique dentaire à Liberté 6 | DABIA",
    description:
      "Clinique dentaire à Sicap Foire (Liberté 6, Dakar) : consultations, urgences, détartrage, implants et orthodontie. Devis clair, RDV en ligne ou par téléphone.",
    h1: "Votre dentiste près de Sicap Foire",
    intro:
      "La Clinique Dentaire DABIA est installée au cœur de Sicap Foire, sur les 2 voies de Liberté 6 (à 150 m du Uno). Les habitants du quartier y accèdent à pied ou en quelques minutes : consultation, détartrage, soins des caries, urgences dentaires, implants, orthodontie et esthétique du sourire. Un devis détaillé est remis et expliqué avant chaque soin.",
  },
  "/cabinet-dentaire-medina": {
    title: "Dentiste près de la Médina, Dakar : soins et urgences | DABIA",
    description:
      "Dentiste proche de la Médina à Dakar (Sicap Foire, Liberté 6) : consultation, détartrage, urgences, prothèses, implants et orthodontie. Devis clair avant soin.",
    h1: "Votre dentiste près de la Médina",
    intro:
      "Les patients de la Médina rejoignent la Clinique Dentaire DABIA par l'avenue Cheikh Anta Diop puis le secteur de Liberté 6. La clinique prend en charge les soins courants (consultation, détartrage, caries), les urgences dentaires, les prothèses, les implants, l'orthodontie et l'esthétique du sourire, avec un devis écrit avant tout traitement.",
  },
  "/cabinet-dentaire-petersen": {
    title: "Dentiste près de Petersen, Dakar : RDV et urgences | DABIA",
    description:
      "Dentiste proche de Petersen (Dakar) : consultation, détartrage, urgences, implants, orthodontie et esthétique du sourire à la Clinique DABIA, Liberté 6. RDV rapide.",
    h1: "Votre dentiste près de Petersen",
    intro:
      "Depuis Petersen, Fann et Point E, la Clinique Dentaire DABIA est rapidement accessible par la Corniche puis la VDN ou les voies de Liberté 6. L'équipe assure les consultations, le détartrage, les soins de caries, les urgences dentaires, les couronnes, les implants, l'orthodontie et les soins esthétiques du sourire.",
  },
  "/cabinet-dentaire-ouest-foire": {
    title: "Dentiste à Ouest-Foire (Dakar) : cabinet dentaire et RDV | DABIA",
    description:
      "Dentiste proche d'Ouest-Foire et de la Foire (Dakar) : consultation, urgences, détartrage, implants, orthodontie, esthétique. Clinique DABIA, Liberté 6.",
    h1: "Votre dentiste près d'Ouest-Foire",
    intro:
      "Les habitants d'Ouest-Foire, de la Foire et de la Cité Keur Gorgui rejoignent la Clinique Dentaire DABIA par la VDN puis les voies de Liberté 6. La clinique propose l'ensemble des soins dentaires : prévention, détartrage, traitement des caries, prothèses, implants, orthodontie, chirurgie buccale simple et esthétique du sourire.",
  },
  "/cabinet-dentaire-dieuppeul": {
    title: "Dentiste près de Dieuppeul, Dakar : soins et RDV | DABIA",
    description:
      "Dentiste proche de Dieuppeul, Derklé et Castors à Dakar : consultations, urgences, détartrage, implants et orthodontie à la Clinique DABIA, Liberté 6.",
    h1: "Votre dentiste près de Dieuppeul",
    intro:
      "Dieuppeul, Derklé et Castors sont limitrophes du secteur de Liberté 6 : la Clinique Dentaire DABIA est donc tout proche. L'équipe y réalise consultations et bilans, détartrage, soins des caries, extractions, couronnes et prothèses, implants, orthodontie et esthétique du sourire, avec un devis remis avant chaque traitement.",
  },
  "/cabinet-dentaire-keur-massar": {
    title: "Dentiste pour Keur Massar, Yeumbeul et Malika (Dakar) | DABIA",
    description:
      "Vous cherchez un dentiste pour Keur Massar, Yeumbeul ou Malika ? La Clinique Dentaire DABIA (Liberté 6, Dakar) reçoit consultations, urgences, prothèses et implants.",
    h1: "Votre dentiste près de Keur Massar",
    intro:
      "Les patients de Keur Massar, Yeumbeul et Malika rejoignent la Clinique Dentaire DABIA par la route nationale 1 en direction de Dakar, puis le secteur de Liberté 6. La clinique dispose d'un plateau technique complet (imagerie, stérilisation) et traite les soins courants comme les cas plus lourds : prothèses, implants, orthodontie, chirurgie simple.",
  },
  "/cabinet-dentaire-pikine": {
    title: "Dentiste pour Pikine et Thiaroye (Dakar) : RDV rapide | DABIA",
    description:
      "Dentiste pour les patients de Pikine, Thiaroye et Guédiawaye : consultation, détartrage, urgences, prothèses et implants à la Clinique DABIA (Liberté 6, Dakar).",
    h1: "Votre dentiste près de Pikine",
    intro:
      "Depuis Pikine, Guédiawaye et Thiaroye, la Clinique Dentaire DABIA se rejoint par la route nationale 1 puis le secteur de Liberté 6. La clinique traite l'ensemble des soins dentaires : prévention, caries, gencives, extractions, prothèses, implants, orthodontie et esthétique, avec un devis écrit et expliqué avant chaque intervention.",
  },
  "/cabinet-dentaire-guediawaye": {
    title: "Dentiste pour Guédiawaye (Dakar) : soins et urgences | DABIA",
    description:
      "Patients de Guédiawaye : consultations, détartrage, urgences, prothèses, implants et orthodontie à la Clinique Dentaire DABIA, Sicap Foire (Liberté 6), Dakar.",
    h1: "Votre dentiste près de Guédiawaye",
    intro:
      "Les patients de Guédiawaye accèdent à la Clinique Dentaire DABIA par la route nationale 1 puis le secteur de Liberté 6, à Dakar. La clinique assure le diagnostic, les soins courants (détartrage, caries, gencives), les extractions, les prothèses, les implants et l'orthodontie, avec un plateau technique moderne et un devis remis avant traitement.",
  },
  "/cabinet-dentaire-mbao": {
    title: "Dentiste pour Mbao et Rufisque (Dakar) : RDV et urgences | DABIA",
    description:
      "Patients de Mbao (Petit Mbao, Grand Mbao, ZAC Mbao) et Rufisque : consultations, urgences, prothèses et implants à la Clinique Dentaire DABIA, Liberté 6, Dakar.",
    h1: "Votre dentiste près de Mbao",
    intro:
      "Depuis Mbao (Petit Mbao, Grand Mbao, ZAC Mbao) et les communes voisines, la Clinique Dentaire DABIA se rejoint par la route nationale 1 en direction de Dakar puis le secteur de Liberté 6. La clinique traite prévention, caries, gencives, extractions, prothèses, implants, orthodontie et esthétique du sourire, devis écrit avant chaque soin.",
  },
  "/cabinet-dentaire-yeumbeul": {
    title: "Dentiste pour Yeumbeul et Malika (Dakar) : soins, prix | DABIA",
    description:
      "Dentiste pour Yeumbeul et Malika : consultations, détartrage, urgences, prothèses, implants et orthodontie à la Clinique Dentaire DABIA, Sicap Foire, Dakar.",
    h1: "Votre dentiste près de Yeumbeul",
    intro:
      "Les patients de Yeumbeul et de Malika rejoignent la Clinique Dentaire DABIA par la route nationale 1 puis le secteur de Liberté 6, à Dakar. La clinique regroupe sur un même lieu le diagnostic, l'imagerie, les soins courants, les prothèses, les implants et l'orthodontie, ce qui évite de multiplier les déplacements et les interlocuteurs.",
  },
  "/cabinet-dentaire-thiaroye": {
    title: "Dentiste pour Thiaroye (Dakar) : consultation et urgences | DABIA",
    description:
      "Patients de Thiaroye : consultations, détartrage, urgences dentaires, prothèses et implants à la Clinique Dentaire DABIA, Sicap Foire (Liberté 6), Dakar.",
    h1: "Votre dentiste près de Thiaroye",
    intro:
      "Depuis Thiaroye, la Clinique Dentaire DABIA se rejoint par la route nationale 1 en direction de Dakar puis le secteur de Liberté 6. La clinique prend en charge les urgences dentaires (douleur, abcès, dent cassée), les soins courants, les prothèses, les implants et l'orthodontie, avec un devis détaillé remis avant chaque traitement.",
  },
  "/cabinet-dentaire-rufisque": {
    title: "Dentiste pour Rufisque, Bargny et Diamniadio (Dakar) | DABIA",
    description:
      "Dentiste pour les patients de Rufisque, Bargny et Diamniadio : implants, prothèses, orthodontie et urgences à la Clinique Dentaire DABIA (Dakar), plateau technique complet.",
    h1: "Votre dentiste près de Rufisque",
    intro:
      "Depuis Rufisque, Bargny et Diamniadio, la Clinique Dentaire DABIA se rejoint par l'autoroute ou la route nationale 1 puis le secteur de Liberté 6, à Dakar. La clinique dispose d'un plateau technique complet (CBCT 3D, scanner intra-oral, stérilisation) pour les soins courants comme pour l'implantologie, l'orthodontie et la prothèse.",
  },
};

const esc = (s) =>
  String(s || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const readFileSafe = async (p) => {
  try {
    return await readFile(p, "utf8");
  } catch {
    return "";
  }
};

const absUrl = (path) => `${DOMAIN}${path === "/" ? "/" : path}`;

const slugify = (str = "") =>
  str
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

function toTitleCase(text) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function labelFromPath(path) {
  if (path === "/") return "Accueil";
  const segment = decodeURIComponent(path.split("/").filter(Boolean).pop() || "");
  return toTitleCase(segment.replaceAll("-", " "));
}

function defaultRouteMeta(path) {
  const label = labelFromPath(path);
  return {
    path,
    title: `${label} | Clinique Dentaire DABIA`,
    description: `Clinique Dentaire DABIA à Dakar : ${label}.`,
    h1: label,
    intro: `Informations utiles sur ${label.toLowerCase()} à la Clinique Dentaire DABIA.`,
    type: "website",
  };
}

function upsertTag(html, regex, replacement) {
  if (regex.test(html)) return html.replace(regex, replacement);
  return html.replace("</head>", `${replacement}\n</head>`);
}

function removeHomeHeroPreloads(html) {
  return html.replace(
    /\n\s*<link\s+rel=["']preload["']\s+as=["']image["']\s+href=["']\/hero4[^"']+["'][^>]*>/gi,
    "",
  );
}

function injectRouteImagePreload(html, cover) {
  if (!cover) return html;
  const preload = `    <link rel="preload" as="image" href="${esc(cover)}" fetchpriority="high" />`;
  if (html.includes(preload)) return html;
  const heroPreloadComment = /(\n\s*<!-- Hero image preload[\s\S]*?-->\s*)/i;
  if (heroPreloadComment.test(html)) {
    return html.replace(heroPreloadComment, `$1${preload}\n`);
  }
  return html.replace("</head>", `${preload}\n</head>`);
}

function injectModulePreloads(html, files = []) {
  let out = html;
  for (const file of files) {
    if (!file || out.includes(`href="${file}"`)) continue;
    const preload = `    <link rel="modulepreload" crossorigin href="${esc(file)}" />`;
    const imagePreload = /(\n\s*<link\s+rel=["']preload["']\s+as=["']image["'][^>]*>\s*)/i;
    if (imagePreload.test(out)) {
      out = out.replace(imagePreload, `$1${preload}\n`);
    } else {
      out = out.replace("</head>", `${preload}\n</head>`);
    }
  }
  return out;
}

function buildHomeHeroHtml() {
  // Rendu statique du hero éditorial de la homepage — strictement identique au
  // composant React HeroSlideshow (mêmes classes, mêmes textes, même image
  // préchargée à fetchpriority=high). heroImages n'a pas de champ avif, donc le
  // <picture> ne garde que l'<img> — DOM 100 % déterministe. Au commit React
  // remplace ce shell par le même contenant sans flash (CSS déjà chargé).
  return `
    <section class="editorial-hero" aria-labelledby="home-title">
      <div class="editorial-hero__copy">
        <p class="editorial-hero__eyebrow">Clinique dentaire · Sicap Foire, Liberté 6</p>
        <h1 id="home-title">Comprendre vos soins.<br /><em>Décider sereinement.</em></h1>
        <p class="editorial-hero__lead">
          À Dakar, l’équipe DABIA vous reçoit pour les soins du quotidien,
          les urgences et les traitements qui demandent un vrai temps d’explication.
        </p>
        <div class="editorial-hero__actions">
          <a href="/rendez-vous" class="btn-cta">Prendre rendez-vous</a>
          <a href="/urgence-dentaire-dakar" class="btn-secondary">J’ai une urgence</a>
        </div>
        <div class="editorial-hero__proof" aria-label="Horaires d’ouverture">
          <span><strong>Lun–Jeu</strong> 9h–16h30</span>
          <span><strong>Vendredi</strong> 9h–13h · 15h–16h30</span>
          <span><strong>Samedi</strong> 9h–14h</span>
        </div>
      </div>
      <figure class="editorial-hero__media">
        <picture>
          <img src="/hero4.webp" srcset="/hero4-mobile.webp 640w, /hero4.webp 1600w" sizes="(min-width: 900px) 46vw, 100vw" alt="Accueil de la Clinique Dentaire DABIA à Dakar" width="1600" height="900" decoding="sync" fetchpriority="high" loading="eager" />
        </picture>
        <figcaption>Un lieu de soin pensé pour accueillir, écouter et expliquer.</figcaption>
      </figure>
    </section>`;
}

function isGeoPath(p) {
  // Pages géo (compétence × pays, hubs pays, secteurs/équipements) dont le LCP
  // est le hero React-rendu (`p.text-lg` + h1) — on pré-rend ce hero dans le
  // shell pour que le LCP soit saisi au FCP au lieu d'attendre l'hydratation.
  return /^\/(soins|pays|secteurs|equipements)(\/|$)/.test(p);
}

function buildGeoHeroHtml(route, sections) {
  // Rendu statique du hero des pages géo — strictement identique au composant
  // React GeoPage (conteneur `page-shell px-4 max-w-4xl mx-auto`, h1
  // `text-3xl md:text-4xl ... text-[#ad9d64] mb-6`, paragraphe
  // `text-lg text-gray-700 mb-8 leading-relaxed` qui est l'élément LCP). Le CSS
  // tailwind index-*.css est render-blocking (chargé avant le paint), donc ces
  // classes sont déjà stylées au premier rendu → le hero est peint au FCP et
  // React le remplace au montage sans flash ni décalage (mêmes classes).
  const h1 = esc(route.h1);
  const intro = esc(route.intro);
  const body = route.bodyHtml || sections.join("\n") || "";
  return `
    <section class="page-shell px-4 max-w-4xl mx-auto">
      <h1 class="text-3xl md:text-4xl font-bold text-center text-[#ad9d64] mb-6">${h1}</h1>
      <p class="text-lg text-gray-700 mb-8 leading-relaxed">${intro}</p>
      <p style="margin:0;color:#111827">👉 <a href="/rendez-vous">Prendre rendez-vous</a> · <a href="tel:+221777039393">Appeler</a> · <a href="https://wa.me/221777039393">WhatsApp</a></p>
      ${body}
      ${compLinksFor(route)}
      ${coverForRoute(route)}
    </section>`;
}

function compLinksFor(route) {
  return route.competenceLinks?.length
    ? `<h2 style="font-size:1.35rem;margin:26px 0 10px;color:#6b5d34">Voir aussi</h2><p style="margin:0 0 18px;color:#374151">${route.competenceLinks
        .map(
          (c) =>
            `<a style="color:#bb2988;text-decoration:underline" href="${esc(c.to)}">${esc(c.label)}</a>`,
        )
        .join(" · ")}</p>`
    : "";
}

function coverForRoute(route) {
  return route.cover
    ? `
      <style>@media (max-width:1023px){#root .seo-cover{display:none}}</style>
      <div class="seo-cover" style="margin:24px 0 0;border-radius:12px;overflow:hidden;aspect-ratio:16/9;background:#f3f4f6">
        <img src="${esc(route.cover)}" alt="${esc(route.h1)}" width="1200" height="675" loading="eager" decoding="async" fetchpriority="high" style="display:block;width:100%;height:100%;object-fit:cover" />
      </div>`
    : "";
}

function injectServerH1(html, route) {
  const guard = `    <script data-seo-shell-guard="true">(function(){var html=document.documentElement;html.setAttribute("data-seo-app-loading","true");window.setTimeout(function(){html.removeAttribute("data-seo-app-loading");},8000);}());</script>\n    <style>html[data-seo-app-loading="true"] #root[data-seo-shell-root="true"]{visibility:visible}</style>\n    <noscript><style>#root[data-seo-shell-root="true"]{visibility:visible}</style></noscript>`;
  const guardedHtml = html.replace("</head>", `${guard}\n</head>`);

  // ── LCP homepage : pré-rendre le VRAI hero éditorial (celui que HeroSlideshow
  // rend côté client) pour qu'il soit peint au FCP au lieu d'attendre l'hydratation.
  // Le markup est identique au composant React (mêmes classes .editorial-hero,
  // même H1, même <img> préchargé) → au commit React remplace le shell sans
  // flash ni décalage (le CSS index-*.css, render-blocking, est déjà chargé).
  // heroImages n'a pas de champ avif → le <picture> ne garde que l'<img>.
  const homeHero = route.path === "/" ? buildHomeHeroHtml() : "";

  // ── Contenu statique riche pour les crawlers LLM (GPTBot, ClaudeBot…) ──
  // Ce contenu est visible dans le HTML brut AVANT le rendu JS ; il est
  // remplacé par l'application React au montage (removeSeoShellBody).
  const sections = [];
  if (route.quickAnswer) {
    sections.push(`<p style="margin:0 0 18px;padding:14px 16px;background:#fffaf0;border:1px solid #ded4cc;border-radius:12px;color:#374151">${esc(route.quickAnswer)}</p>`);
  }
  if (route.pointsForts?.length) {
    sections.push(`<h2 style="font-size:1.35rem;margin:26px 0 10px;color:#6b5d34">Points clés du traitement</h2><ul style="margin:0 0 18px;padding-left:22px">${route.pointsForts
      .map((p) => `<li style="margin:6px 0">${esc(p)}</li>`)
      .join("")}</ul>`);
  }
  if (route.deroule?.length) {
    sections.push(`<h2 style="font-size:1.35rem;margin:26px 0 10px;color:#6b5d34">Comment se déroule le traitement ?</h2><ol style="margin:0 0 18px;padding-left:22px">${route.deroule
      .map((d) => `<li style="margin:6px 0">${esc(d)}</li>`)
      .join("")}</ol>`);
  }
  if (route.faq?.length) {
    sections.push(`<h2 style="font-size:1.35rem;margin:26px 0 10px;color:#6b5d34">Questions fréquentes</h2>${route.faq
      .map(
        (f) =>
          `<div style="margin:0 0 14px"><h3 style="font-size:1.05rem;margin:0 0 4px;color:#111827">${esc(f.q)}</h3><p style="margin:0;color:#374151">${esc(f.a)}</p></div>`
      )
      .join("")}`);
  }

  // FAQPage JSON-LD statique (marqué data-seo-shell → retiré au montage React,
  // qui réinjecte le même bloc via le composant Seo)
  let faqJsonLd = "";
  if (route.faq?.length) {
    const faq = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: route.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    };
    faqJsonLd = `\n    <script type="application/ld+json" data-seo-shell="true">${JSON.stringify(faq)}</script>`;
  }

  // JSON-LD supplémentaires statiques (ex. AboutPage/Person pour l'entity anchor)
  let extraJsonLd = "";
  if (route.jsonLd?.length) {
    extraJsonLd = route.jsonLd
      .map(
        (b) =>
          `\n    <script type="application/ld+json" data-seo-shell="true">${JSON.stringify(b)}</script>`
      )
      .join("");
  }

  // Liens internes statiques vers les compétences (relie les articles blog
  // à fort trafic vers les pages compétences sous-exploitées)
  let competenceLinksSection = "";
  if (route.competenceLinks?.length) {
    competenceLinksSection = `<h2 style="font-size:1.35rem;margin:26px 0 10px;color:#6b5d34">Voir aussi</h2><p style="margin:0 0 18px;color:#374151">${route.competenceLinks
      .map(
        (c) =>
          `<a style="color:#bb2988;text-decoration:underline" href="${esc(c.to)}">${esc(c.label)}</a>`
      )
      .join(" · ")}</p>`;
  }

  const cover = route.cover
    ? `
      <style>@media (max-width:1023px){#root .seo-cover{display:none}}</style>
      <div class="seo-cover" style="margin:24px 0 0;border-radius:12px;overflow:hidden;aspect-ratio:16/9;background:#f3f4f6">
        <img src="${esc(route.cover)}" alt="${esc(route.h1)}" width="1200" height="675" loading="eager" decoding="async" fetchpriority="high" style="display:block;width:100%;height:100%;object-fit:cover" />
      </div>`
    : "";
  const geoHero = isGeoPath(route.path) && route.intro ? buildGeoHeroHtml(route, sections) : "";
  const shell = homeHero
    ? `\n    ${homeHero}\n    <main style="max-width:880px;margin:32px auto 0;padding:0 16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5">
      ${route.bodyHtml || sections.join("\n")}
    </main>`
    : geoHero
      ? geoHero
      : `
    <main style="max-width:880px;margin:40px auto;padding:0 16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.5">
      <h1 style="font-size:clamp(1.8rem,4vw,2.6rem);margin:0 0 12px;color:#6b5d34">${esc(route.h1)}</h1>
      <p style="margin:0 0 18px;color:#374151">${esc(route.intro)}</p>
      <p style="margin:0;color:#111827">👉 <a href="/rendez-vous">Prendre rendez-vous</a> · <a href="tel:+221777039393">Appeler</a> · <a href="https://wa.me/221777039393">WhatsApp</a></p>
      ${route.bodyHtml || sections.join("\n")}
      ${competenceLinksSection}
      ${cover}
    </main>`;

  const withFaqHead = guardedHtml.replace(
    "</head>",
    `${faqJsonLd}${extraJsonLd}\n</head>`,
  );
  return withFaqHead.replace(
    /<div id="root"><\/div>/i,
    `<div id="root" data-seo-shell-root="true">${shell}</div>`,
  );
}

function renderForRoute(baseHtml, route) {
  const url = absUrl(route.path);
  const title = route.title;
  const desc = esc(route.description);
  const ogType = route.type || "website";
  const image = route.cover ? `${DOMAIN}${route.cover}` : "/og-image.webp";

  let html = baseHtml;
  if (route.path !== "/") html = removeHomeHeroPreloads(html);
  html = upsertTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  html = upsertTag(
    html,
    /<meta[^>]*name=["']description["'][^>]*>/i,
    `<meta name="description" content="${desc}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*name=["']robots["'][^>]*>/i,
    `<meta data-seo-shell="true" name="robots" content="${route.robots || "index, follow"}" />`,
  );
  html = upsertTag(
    html,
    /<link[^>]*rel=["']canonical["'][^>]*>/i,
    `<link rel="canonical" href="${url}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*property=["']og:title["'][^>]*>/i,
    `<meta property="og:title" content="${esc(title)}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*property=["']og:description["'][^>]*>/i,
    `<meta property="og:description" content="${desc}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*property=["']og:url["'][^>]*>/i,
    `<meta property="og:url" content="${url}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*property=["']og:type["'][^>]*>/i,
    `<meta property="og:type" content="${ogType}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*property=["']og:image["'][^>]*>/i,
    `<meta property="og:image" content="${esc(image)}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*name=["']twitter:title["'][^>]*>/i,
    `<meta name="twitter:title" content="${esc(title)}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*name=["']twitter:description["'][^>]*>/i,
    `<meta name="twitter:description" content="${desc}" />`,
  );
  html = upsertTag(
    html,
    /<meta[^>]*name=["']twitter:image["'][^>]*>/i,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  );
  html = injectRouteImagePreload(html, route.cover);
  html = injectModulePreloads(html, route.modulePreloads);

  return markSeoShellHead(injectServerH1(html, route));
}

async function readManifestEntries() {
  const raw = await readFileSafe(MANIFEST_PATH);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function buildAssetManifest(entries) {
  const out = new Map();
  for (const [key, entry] of Object.entries(entries)) {
    if (!entry?.file) continue;
    const file = `/${entry.file}`;
    out.set(key.replace(/^\/+/, ""), file);
    if (entry.src) out.set(entry.src.replace(/^\/+/, ""), file);
  }
  return out;
}

function normalizePostImportPath(importPath) {
  if (!importPath) return "";
  if (importPath.startsWith("../")) return `src/${importPath.slice(3)}`;
  if (importPath.startsWith("./")) return `src/data/${importPath.slice(2)}`;
  return importPath.replace(/^\/+/, "");
}

function resolvePostAsset(importPath, manifest) {
  const sourcePath = normalizePostImportPath(importPath);
  return manifest.get(sourcePath) || "";
}

function extractPostCovers(postsSource, manifest) {
  const imports = new Map();
  for (const m of postsSource.matchAll(/import\s+([\w$]+)\s+from\s+["']([^"']+)["'];?/g)) {
    imports.set(m[1], m[2]);
  }

  const covers = new Map();
  for (const m of postsSource.matchAll(/slug:\s*"([^"]+)"[\s\S]*?cover:\s*([\w$]+),/g)) {
    const importPath = imports.get(m[2]);
    const cover = resolvePostAsset(importPath, manifest);
    if (cover) covers.set(m[1], cover);
  }
  return covers;
}

async function readPostsMeta() {
  try {
    const raw = await readFile(POSTS_META_PATH, "utf8");
    const list = JSON.parse(raw);
    return (Array.isArray(list) ? list : []).filter((p) => p?.slug);
  } catch {
    return [];
  }
}

async function readPostsSource(manifest) {
  const src = await readFileSafe(POSTS_SOURCE_PATH);
  const covers = extractPostCovers(src, manifest);
  const matches = Array.from(
    src.matchAll(
      /\{[\s\S]*?slug:\s*"([^"]+)",[\s\S]*?title:\s*"([^"]+)",[\s\S]*?description:\s*"([^"]+)",[\s\S]*?date:\s*"([0-9]{4}-[0-9]{2}-[0-9]{2})"/g
    )
  );
  const posts = [];
  // Bornes de chaque article : du `slug:` courant au `slug:` SUIVANT.
  // Sans cette borne, la fenêtre de 60 KB débordait sur les articles suivants et
  // le shell héritait de LEUR seoTitle/faq (146 articles servaient un title
  // étranger, dont 48 celui de la page Point E — boucle GSC du 21/09/2026).
  const slugPositions = Array.from(src.matchAll(/slug:\s*"([^"]+)"/g))
    .map((m) => ({ slug: m[1], idx: m.index }))
    .sort((a, b) => a.idx - b.idx);
  const postBlocks = new Map();
  for (let i = 0; i < slugPositions.length; i += 1) {
    const end =
      i + 1 < slugPositions.length ? slugPositions[i + 1].idx : src.length;
    postBlocks.set(slugPositions[i].slug, src.slice(slugPositions[i].idx, end));
  }
  for (const m of matches) {
    const block = m[0];
    const slug = m[1];
    // Fenêtre STRICTEMENT limitée à l'article courant (slug → slug suivant).
    const window = postBlocks.get(slug) || block;
    // Title SEO distinct du H1 visible (convention `seoTitle` de posts.js) :
    // sans cette capture, le shell SSG servait le H1 comme title SERP.
    const seoTitleMatch = window.match(/seoTitle:\s*"((?:[^"\\]|\\.)*)"/);
    const headingMatch = window.match(
      /title:\s*\n?\s*"((?:[^"\\]|\\.)*)"/
    );
    const tagsMatch = window.match(/tags:\s*\[([\s\S]*?)\]/);
    const tags = tagsMatch
      ? Array.from(tagsMatch[1].matchAll(/"([^"]+)"|'([^']+)'/g)).map(
          (t) => t[1] || t[2]
        )
      : [];
    // Le contenu est désormais chargé depuis src/data/content/<slug>.json
    // (posts.js ne contient plus le markdown, pour alléger le bundle client).
    let content = "";
    try {
      const cf = await readFileSafe(
        join(ROOT, "src", "data", "content", `${slug}.json`)
      );
      if (cf) content = JSON.parse(cf).content || "";
    } catch {
      content = "";
    }
    // FAQ de l'article (rendue en statique + FAQPage JSON-LD pour les crawlers LLM)
    const faqMatch = window.match(
      /faq:\s*\[([\s\S]*?)\]\s*,?\n\s*(?:author|cover|pinned|readingMinutes|content|date|category|tags|\})/
    );
    let faq = [];
    if (faqMatch) {
      const qs = Array.from(
        faqMatch[1].matchAll(/q:\s*"((?:[^"\\]|\\.)*)"/g)
      ).map((mm) => mm[1]);
      const as = Array.from(
        faqMatch[1].matchAll(/a:\s*"((?:[^"\\]|\\.)*)"/g)
      ).map((mm) => mm[1]);
      faq = qs
        .map((q, i) => ({ q, a: as[i] || "" }))
        .filter((f) => f.q && f.a)
        .slice(0, 6);
    }
    posts.push({
      slug,
      title: m[2],
      seoTitle: seoTitleMatch ? seoTitleMatch[1] : undefined,
      heading: headingMatch ? headingMatch[1] : undefined,
      description: m[3],
      date: m[4],
      cover: covers.get(slug),
      tags,
      content,
      faq,
    });
  }
  return posts;
}

async function readTagSlugs() {
  const src = await readFileSafe(POSTS_SOURCE_PATH);
  const slugs = new Set(PRIORITY_TAG_SLUGS);

  for (const block of src.matchAll(/tags:\s*\[([\s\S]*?)\]/g)) {
    for (const match of block[1].matchAll(/"([^"]+)"|'([^']+)'/g)) {
      const slug = slugify(match[1] || match[2]);
      if (slug) slugs.add(slug);
    }
  }

  return Array.from(slugs).sort((a, b) => {
    const ai = PRIORITY_TAG_SLUGS.indexOf(a);
    const bi = PRIORITY_TAG_SLUGS.indexOf(b);
    if (ai !== -1 || bi !== -1) {
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    }
    return a.localeCompare(b);
  });
}

async function readCompetences() {
  const src = await readFileSafe(COMPETENCES_PATH);
  return Array.from(src.matchAll(/titre:\s*"([^"]+)"[\s\S]*?slug:\s*"([^"]+)"/g)).map(
    (m) => ({ title: m[1], slug: m[2] })
  );
}

// Réécritures de titres par compétence (boucle GSC hebdo) — mêmes valeurs que seoTitle dans competences.js
const COMPETENCE_TITLE_OVERRIDES = {
  orthodontie:
    "Orthodontiste à Dakar : bagues et aligneurs | DABIA",
  "facettes-dentaires":
    "Facettes dentaires à Dakar : prix, pose et RDV | DABIA",
  "esthétique-dentaire":
    "Esthétique dentaire à Dakar : blanchiment et facettes | DABIA",
  parodontologie: "Parodontologie à Dakar : gencives qui saignent | DABIA",
  implantologie: "Implant dentaire à Dakar : pose, prix et devis | DABIA",
  endodontie: "Dévitalisation et traitement canalaire à Dakar | DABIA",
  "greffe-osseuse": "Greffe osseuse dentaire à Dakar : avant l'implant | DABIA",
  "blanchiment-dentaire": "Blanchiment dentaire à Dakar : prix et résultat | DABIA",
  pedodontie: "Dentiste pour enfants à Dakar : pédodontie | DABIA",
};

// Descriptions SERP courtes (le paragraphe long de competences.js est tronqué par Google)
const COMPETENCE_DESCRIPTION_OVERRIDES = {
  "esthétique-dentaire":
    "Esthétique dentaire à Dakar : blanchiment, facettes, aligneurs et harmonisation du sourire. Diagnostic, simulation et devis clair à la Clinique DABIA.",
  parodontologie:
    "Parodontologie à Dakar : gencives qui saignent, déchaussement, détartrage en profondeur et traitement de la parodontite à la Clinique Dentaire DABIA.",
  implantologie:
    "Implantologie à Dakar : implant dentaire, greffe osseuse, prothèse sur implant. Bilan 3D, plan de traitement expliqué et devis détaillé à la Clinique DABIA.",
  endodontie:
    "Endodontie à Dakar : dévitalisation et traitement canalaire sans douleur, sous contrôle radiologique, à la Clinique Dentaire DABIA (Liberté 6).",
  "facettes-dentaires":
    "Facettes dentaires à Dakar : rendu naturel, étapes de la pose, entretien et prix. Simulation du sourire et devis clair à la Clinique Dentaire DABIA.",
  orthodontie:
    "Orthodontiste à Dakar : bagues et aligneurs transparents pour adultes et enfants. Bilan orthodontique, durée du traitement et devis clair à la Clinique DABIA.",
  "greffe-osseuse":
    "Greffe osseuse dentaire à Dakar : reconstruction de l'os avant la pose d'un implant. Bilan 3D et plan de traitement expliqué à la Clinique Dentaire DABIA.",
  "blanchiment-dentaire":
    "Blanchiment dentaire à Dakar : éclaircissement professionnel sécurisé, résultat visible et sensibilité maîtrisée à la Clinique Dentaire DABIA.",
  pedodontie:
    "Pédodontie à Dakar : dentiste pour enfants, première visite, prévention, scellement des sillons et soins en douceur à la Clinique Dentaire DABIA.",
};

async function readTechnologies() {
  const src = await readFileSafe(TECHNOLOGIES_PATH);
  // Bloc par technologie : du `{` d'ouverture jusqu'au suivant. Sans cette
  // borne, la capture de seoTitle pouvait lire celui de la technologie
  // voisine (même classe de bug que la fenêtre 60 KB des articles).
  return src
    .split(/\n\s{2}\{\n/)
    .slice(1)
    .map((block) => {
      const slug = block.match(/slug:\s*"([^"]+)"/);
      const titre = block.match(/titre:\s*"([^"]+)"/);
      if (!slug || !titre) return null;
      const seoTitle = block.match(/seoTitle:\s*"((?:[^"\\]|\\.)*)"/);
      const seoDescription = block.match(/seoDescription:\s*"((?:[^"\\]|\\.)*)"/);
      return {
        slug: slug[1],
        title: titre[1],
        seoTitle: seoTitle ? seoTitle[1] : undefined,
        seoDescription: seoDescription ? seoDescription[1] : undefined,
      };
    })
    .filter(Boolean);
}

function mergePosts(metaPosts, sourcePosts) {
  const merged = new Map();
  for (const p of sourcePosts) merged.set(p.slug, { ...p });
  for (const p of metaPosts) {
    merged.set(p.slug, {
      ...(merged.get(p.slug) || {}),
      ...p,
    });
  }
  return Array.from(merged.values()).filter((p) => p?.slug);
}

// Mapping tags → pages compétences (liens internes statiques dans les shells SSG)
const COMPETENCE_LINK_MAP = [
  {
    keys: ["implant", "implantologie", "bridge", "prothèse", "prothese", "all-on-4", "dentier"],
    to: "/competences/implantologie",
    label: "Implantologie",
  },
  {
    keys: ["orthodontie", "aligneur", "bagues", "invisalign", "appareil dentaire", "bracket"],
    to: "/competences/orthodontie",
    label: "Orthodontie",
  },
  {
    keys: ["facette", "facettes", "hollywood smile", "sourire"],
    to: "/competences/facettes-dentaires",
    label: "Facettes dentaires",
  },
  {
    keys: ["blanchiment", "blanchir", "eclat", "taches"],
    to: "/competences/blanchiment-dentaire",
    label: "Blanchiment dentaire",
  },
  {
    keys: ["detartrage", "parodont", "gingivite", "gencive", "saignement", "tartre", "plaque dentaire", "surfacage"],
    to: "/competences/parodontologie",
    label: "Parodontologie",
  },
  {
    keys: ["devitalisation", "dévitalisation", "canalaire", "canal", "endodontie", "nerf dentaire", "pulpe"],
    to: "/competences/endodontie",
    label: "Endodontie",
  },
  {
    keys: ["enfant", "pédodontie", "pedodontie", "pédiatrique", "biberon", "scellant", "première visite"],
    to: "/competences/pedodontie",
    label: "Pédodontie (soins enfants)",
  },
  {
    keys: ["greffe", "osseuse", "os", "sinus"],
    to: "/competences/greffe-osseuse",
    label: "Greffe osseuse",
  },
  {
    keys: ["esthetique", "esthétique", "sourire", "facette", "blanchiment", "éclat"],
    to: "/competences/esthétique-dentaire",
    label: "Esthétique dentaire",
  },
  {
    keys: ["urgence", "douleur", "rage de dent", "abcès", "abces", "dent cassée", "gonflement", "traumatisme", "nuit", "weekend", "24"],
    to: "/urgence-dentaire-dakar",
    label: "Urgence dentaire à Dakar",
  },
];

function competenceLinksForPost(post) {
  if (!post?.tags?.length) return [];
  // Normalise les accents : « détartrage » == « detartrage » pour le matching
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const out = [];
  const seen = new Set();
  for (const m of COMPETENCE_LINK_MAP) {
    if (
      m.keys.some((k) =>
        post.tags.some((t) => norm(t).includes(norm(k)))
      )
    ) {
      if (!seen.has(m.to)) {
        seen.add(m.to);
        out.push(m);
      }
    }
  }
  return out.slice(0, 3);
}

// Convertit le début d'un article markdown en HTML statique simple pour les
// crawlers LLM : Quick Answer (premier paragraphe) + H2/H3 + listes + FAQ.
// Limite volontairement à ~1200 mots pour garder des shells raisonnables.
function markdownToStaticHtml(markdown, maxChars = 7000) {
  if (!markdown) return "";
  let out = "";
  let remaining = markdown;
  for (const line of remaining.split("\n")) {
    if (out.length >= maxChars) break;
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("### ")) {
      out += `<h3 style="font-size:1.05rem;margin:16px 0 6px;color:#111827">${esc(t.slice(4))}</h3>`;
    } else if (t.startsWith("## ")) {
      out += `<h2 style="font-size:1.35rem;margin:22px 0 8px;color:#6b5d34">${esc(t.slice(3))}</h2>`;
    } else if (t.startsWith("# ")) {
      out += `<h2 style="font-size:1.35rem;margin:22px 0 8px;color:#6b5d34">${esc(t.slice(2))}</h2>`;
    } else if (t.startsWith("- ") || t.startsWith("* ")) {
      out += `<li style="margin:4px 0">${esc(t.slice(2))}</li>`;
    } else if (/^\d+\.\s/.test(t)) {
      out += `<li style="margin:4px 0">${esc(t.replace(/^\d+\.\s/, ""))}</li>`;
    } else if (t.startsWith("> ")) {
      out += `<p style="margin:12px 0;color:#6b5d34;font-style:italic">${esc(t.slice(2))}</p>`;
    } else if (t.startsWith("**") && t.endsWith("**")) {
      out += `<p style="margin:0 0 14px;color:#111827"><strong>${esc(t.slice(2, -2))}</strong></p>`;
    } else {
      out += `<p style="margin:0 0 14px;color:#374151">${esc(t)}</p>`;
    }
  }
  return out;
}

function buildRouteCatalog({ posts, competences, technologies, tagSlugs }) {
  const routes = [];

  for (const path of STATIC_PATHS) {
    const override = STATIC_OVERRIDES[path];
    routes.push({
      ...defaultRouteMeta(path),
      ...(override || {}),
      path,
      type: "website",
    });
  }

  // Pages géo (usine à pages : pays × compétences, pays × filières, hubs pays)
  for (const page of getAllGeoPages()) {
    routes.push({
      path: page.path,
      title: page.title,
      description: page.description,
      h1: page.h1,
      intro: page.intro || page.quickAnswer || "",
      // Contenu statique pour les crawlers LLM
      pointsForts: page.pointsForts || [],
      deroule: page.deroule || [],
      faq: page.faq || [],
      quickAnswer: page.quickAnswer || "",
      type: "website",
    });
  }
  // Index des hubs pays
  routes.push({
    path: "/pays",
    title: "Soins dentaires à Dakar pour les patients de la sous-région | DABIA",
    description:
      "La Clinique DABIA à Dakar accueille les patients d'Afrique de l'Ouest, d'Afrique centrale et de la diaspora : devis clair, planning de séjour et suivi après le retour.",
    h1: "Soins dentaires à Dakar pour les patients de la sous-région",
    intro:
      "De nombreux patients d'Afrique de l'Ouest, d'Afrique centrale et de la diaspora choisissent la Clinique DABIA à Dakar pour leurs soins dentaires.",
    type: "website",
  });

  for (const post of posts) {
    const competenceLinks = competenceLinksForPost(post);
    const bodyHtml = markdownToStaticHtml(post.content);
    routes.push({
      path: `/blog/${post.slug}`,
      title:
        post.seoTitle ||
        post.title ||
        `Article de blog | Clinique Dentaire DABIA`,
      description:
        post.description ||
        "Article du blog de la Clinique Dentaire DABIA à Dakar.",
      h1: post.heading || post.title || "Article de blog",
      intro:
        post.description ||
        "Découvrez nos conseils et informations pratiques en santé bucco-dentaire.",
      type: "article",
      cover: post.cover,
      // Contenu statique pour les crawlers LLM (Quick Answer + premières sections)
      bodyHtml,
      // FAQ statique + FAQPage JSON-LD (mêmes questions que le rendu client)
      faq: post.faq || [],
      // Liens internes statiques vers les pages compétences (le sub : links as real HTML)
      competenceLinks,
    });
  }

  for (const item of competences) {
    const content = competenceContent[item.slug] || {};
    routes.push({
      path: `/competences/${item.slug}`,
      title:
        COMPETENCE_TITLE_OVERRIDES[item.slug] ||
        `${item.title} à Dakar | Clinique Dentaire DABIA`,
      description:
        COMPETENCE_DESCRIPTION_OVERRIDES[item.slug] ||
        `${item.title} à Dakar : indications, bénéfices et prise en charge à la Clinique Dentaire DABIA.`,
      h1: item.title,
      intro:
        content.quickAnswer ||
        `Découvrez ${item.title.toLowerCase()} à la Clinique Dentaire DABIA à Dakar.`,
      // Contenu statique supplémentaire (lu par les crawlers LLM avant le rendu JS)
      pointsForts: content.pointsForts || [],
      deroule: content.deroule || [],
      faq: content.faq || [],
      type: "website",
    });
  }

  for (const item of technologies) {
    routes.push({
      path: `/infos/technologie/${item.slug}`,
      // Le shell SSG lisait `${item.title} – Technologies dentaires à Dakar`
      // alors que la page rendue sert `item.seoTitle` : Google recevait un
      // titre générique (« AirFlow dentaire – Technologies dentaires… ») et
      // le seoTitle soigné n'était jamais indexé.
      title: item.seoTitle || `${item.title} – Technologies dentaires à Dakar`,
      description:
        item.seoDescription ||
        `${item.title} à la Clinique Dentaire DABIA : précision, sécurité et confort pour vos soins dentaires à Dakar.`,
      h1: item.title,
      intro: `Technologie utilisée à la Clinique Dentaire DABIA pour améliorer votre prise en charge.`,
      type: "article",
    });
  }

  for (const slug of tagSlugs) {
    const label = toTitleCase(slug.replaceAll("-", " "));
    // Tags éditorialisés : le shell doit servir EXACTEMENT le title/description
    // du runtime (TAG_META), sinon Google lit un titre générique de listing.
    // Les autres tags sont de simples archives de navigation (0,09 clic/page sur
    // 214 pages en 90 j, cf. audit du 28/11/2026) : noindex,follow.
    const meta = TAG_META[slug] || null;
    routes.push({
      path: `/blog/tag/${slug}`,
      title: meta?.title || `${label} – Articles & conseils | Clinique Dentaire DABIA`,
      description:
        meta?.description ||
        `Articles du blog de la Clinique Dentaire DABIA à Dakar sur le thème « ${label} ».`,
      h1: label,
      intro: `Retrouvez nos articles et conseils pratiques sur ${label.toLowerCase()} à Dakar.`,
      type: "website",
      robots: meta ? "index, follow" : "noindex, follow",
    });
  }

  const deduped = new Map();
  for (const route of routes) {
    deduped.set(route.path, route);
  }
  return Array.from(deduped.values());
}

async function main() {
  const indexPath = join(DIST, "index.html");
  const base = await readFile(indexPath, "utf8");

  const manifestEntries = await readManifestEntries();
  const manifest = buildAssetManifest(manifestEntries);
  const [metaPosts, sourcePosts, competences, technologies] = await Promise.all([
    readPostsMeta(),
    readPostsSource(manifest),
    readCompetences(),
    readTechnologies(),
  ]);
  const tagSlugs = await readTagSlugs();

  const posts = mergePosts(metaPosts, sourcePosts);
  const routes = buildRouteCatalog({
    posts,
    competences,
    technologies,
    tagSlugs,
  });

  for (const route of routes) {
    const html = renderForRoute(base, route);
    const out =
      route.path === "/"
        ? join(DIST, "index.html")
        : join(DIST, route.path.replace(/^\//, ""), "index.html");
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, html, "utf8");
    console.log(`SEO shell generated: ${route.path}`);
  }

  console.log(`✅ SEO shells générés: ${routes.length} routes`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
