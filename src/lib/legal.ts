import type { Locale } from "@/lib/i18n";

/**
 * Textes légaux du site.
 *
 * Ils vivent à part de `i18n.ts` pour deux raisons. La première tient au
 * volume : deux cents lignes de texte de loi au milieu des libellés de boutons
 * rendent les deux illisibles. La seconde est technique : `DICT` est figé par
 * `as const`, ce qui transforme chaque tableau en tuple littéral, et
 * l'inférence devient fragile dès qu'on parcourt une structure profonde dont
 * les deux langues n'ont pas exactement la même forme. Ici le type est écrit à
 * la main : si une section manque en anglais, la compilation le dit.
 *
 * Sur le fond, ces pages ne sont pas un formulaire recopié. Elles décrivent ce
 * que ce site fait réellement, ce qui se trouve être remarquablement peu :
 *
 * - aucune mesure d'audience, aucun témoin de suivi, aucun pixel, aucun
 *   réseau publicitaire (vérifiable : `grep -rn "gtag\|analytics\|fbq" src/`
 *   ne renvoie rien) ;
 * - le formulaire de soumission **envoie à ce site**, depuis le 25 octobre
 *   2026. Une action serveur relaie le message par SMTP vers la boîte du
 *   studio, puis l'oublie : rien n'est écrit dans une base de données. La
 *   version précédente remettait le message au logiciel de courrier du
 *   visiteur — ce qui ne marchait pas sur un téléphone sans client de
 *   messagerie configuré, et perdait les demandes en silence ;
 * - la seule chose écrite sur l'appareil est la préférence de thème
 *   (clair / sombre / système), posée par le visiteur lui-même.
 *
 * Dire cela honnêtement vaut mieux, juridiquement comme commercialement, que
 * la page de consentement générique qu'on colle sur un site qui, lui, traque.
 *
 * Références : Loi 25 (Loi modernisant des dispositions législatives en
 * matière de protection des renseignements personnels), qui modifie la Loi sur
 * la protection des renseignements personnels dans le secteur privé ; Charte
 * de la langue française pour la primauté du français.
 */

/** Une section d'une page légale : un titre, des paragraphes, parfois une liste. */
export interface SectionLegale {
  titre: string;
  corps: string[];
  /** Puces, quand l'énumération est plus claire que la phrase. */
  liste?: string[];
  /**
   * Repère stable, pour les sections que la page remplace selon l'état réel
   * du site. Un index de tableau aurait suffi jusqu'au jour où quelqu'un
   * insère une section avant.
   */
  cle?: string;
}

export interface PageLegale {
  titre: string;
  chapo: string;
  sections: SectionLegale[];
}

export interface TextesLegaux {
  /** Libellé de la ligne « dernière mise à jour ». */
  maj: string;
  /** Titre du sommaire latéral. */
  sommaire: string;
  mentions: PageLegale & {
    identiteTitre: string;
    /** Libellés de la fiche d'identité de l'exploitant. */
    identite: {
      nomLegal: string;
      neq: string;
      adresse: string;
      hebergeur: string;
      courriel: string;
    };
    /** Affiché à la place d'une valeur qui n'est pas encore connue. */
    trou: string;
    /** Avertissement affiché tant qu'il reste un trou. */
    trouNote: string;
  };
  confidentialite: PageLegale & {
    /**
     * La variante servie quand la mesure d'audience est réellement active.
     *
     * La politique ne peut pas être un texte fixe : elle affirme des choses
     * vérifiables en dix secondes dans l'onglet Réseau, et elle invite à le
     * faire. Elle doit donc suivre l'état du site, pas l'intention. Tant
     * qu'aucun identifiant de mesure n'est posé, c'est la version « ce site
     * ne mesure rien » qui est servie, et elle est vraie.
     */
    mesure: {
      chapo: string;
      quoi: SectionLegale;
      retrait: SectionLegale;
    };
  };
}

export const TEXTES_LEGAUX: Record<Locale, TextesLegaux> = {
  fr: {
    maj: "Dernière mise à jour",
    sommaire: "Sommaire",

    mentions: {
      titre: "Mentions légales",
      chapo:
        "Qui édite ce site, ce qu'il contient, et ce que les prix affichés engagent.",
      identiteTitre: "Éditeur du site",
      identite: {
        nomLegal: "Nom légal",
        neq: "Numéro d'entreprise du Québec (NEQ)",
        adresse: "Établissement",
        hebergeur: "Hébergement",
        courriel: "Courriel",
      },
      trou: "à compléter",
      trouNote:
        "Les renseignements marqués « à compléter » ne sont pas encore inscrits : ils seront ajoutés dès l'immatriculation au Registraire des entreprises et le choix de l'hébergeur. Tant qu'il en reste un, cette page demande aux moteurs de recherche de ne pas l'indexer.",
      sections: [
        {
          titre: "Ce que présente ce site",
          corps: [
            "La section Réalisations est vide, et c'est délibéré : le studio n'a pas encore livré de mandat, et n'emprunte ni logo ni témoignage pour faire croire le contraire. Elle porte à la place une offre de lancement dont les conditions y figurent en entier.",
            "Ce site est lui-même la première pièce du studio. Les photographies qui l'illustrent montrent des objets et des lieux, jamais le studio, ses locaux ou des clients.",
          ],
        },
        {
          titre: "Prix affichés",
          corps: [
            "Les montants indiqués sur la page Services sont des prix de départ, donnés à titre indicatif pour un projet aux caractéristiques courantes. Ils ne constituent pas une offre au sens du Code civil du Québec.",
            "Seule une soumission écrite, datée et signée engage le studio sur un prix et sur une date. C'est aussi ce qui vous protège : un chiffre affiché sur une page peut changer, une soumission acceptée ne change plus.",
          ],
        },
        {
          titre: "Propriété intellectuelle",
          corps: [
            "Les textes, illustrations, animations et le code de ce site appartiennent au studio, à l'exception des composants tiers cités ci-dessous, qui restent la propriété de leurs auteurs et sont utilisés selon leurs licences respectives.",
            "Les photographies ne sont pas du studio. Elles viennent de Wikimedia Commons, sous licence libre (CC0 ou CC BY 4.0), et leur auteur et leur licence sont indiqués sur chacune. Aucune ne montre une personne, et aucune ne prétend montrer le studio, ses locaux ou ses clients.",
            "Ce qui est livré à un client lui appartient. Le code, les fichiers sources de l'identité visuelle et le nom de domaine sont transférés à la livraison, sans redevance ni location. C'est un engagement commercial du studio, et il figure au contrat.",
          ],
        },
        {
          titre: "Logiciels tiers",
          corps: [
            "Ce site est construit sur des logiciels libres, cités par honnêteté autant que par obligation de licence :",
          ],
          liste: [
            "Next.js et React, sous licence MIT",
            "Tailwind CSS, sous licence MIT",
            "Motion, sous licence MIT",
            "Radix UI et shadcn/ui, sous licence MIT",
            "Les polices Inter, Archivo et IBM Plex, sous licence SIL Open Font License",
            "Les pictogrammes Lucide, sous licence ISC",
            "Le trait de côte du globe, dérivé des données Natural Earth, dans le domaine public",
          ],
        },
        {
          titre: "Langue",
          corps: [
            "Ce site est conçu en français et traduit en anglais, conformément à la Charte de la langue française. En cas de divergence entre les deux versions d'un texte contractuel ou légal, la version française prévaut.",
          ],
        },
        {
          titre: "Responsabilité",
          corps: [
            "Le contenu de ce site est tenu à jour avec soin, mais il décrit une offre qui évolue. Une erreur ou une information périmée peut s'y trouver ; elle sera corrigée sur signalement.",
            "Le studio met en œuvre les moyens raisonnables pour que le site reste accessible, sans pouvoir le garantir : un site dépend d'un hébergeur, d'un réseau et d'un navigateur qui ne lui appartiennent pas.",
          ],
        },
        {
          titre: "Droit applicable",
          corps: [
            "Ce site et les relations qu'il engage sont régis par les lois applicables au Québec et au Canada. Tout différend relève des tribunaux compétents du Québec.",
          ],
        },
      ],
    },

    confidentialite: {
      titre: "Politique de confidentialité",
      chapo:
        "Ce site ne mesure rien et ne suit personne. La seule chose qu'il reçoit, c'est le message que vous choisissez de m'envoyer. Voici comment le vérifier, et ce qu'il en advient.",
      mesure: {
        chapo:
          "Ce site mesure comment il est utilisé — et seulement si vous l'avez accepté. Voici exactement quoi, par qui, et comment revenir sur votre choix.",
        quoi: {
          titre: "Ce que je mesure, et seulement après votre accord",
          corps: [
            "Rien n'est chargé tant que vous n'avez pas accepté. Les scripts de mesure ne sont pas chargés puis bridés : ils ne sont pas chargés du tout. C'est vérifiable sans me croire sur parole — avant votre accord, l'onglet Réseau de votre navigateur ne montre aucune requête vers un service de mesure.",
            "Si vous acceptez, deux outils se mettent en place :",
          ],
          liste: [
            "Google Analytics, qui compte les visites et les pages consultées, et indique d'où vous venez (une recherche, un lien, une adresse tapée), de quel pays, et avec quel type d'appareil.",
            "Microsoft Clarity, qui enregistre le déroulement anonyme des visites — mouvements, clics, défilement — pour voir où les gens bloquent. Le contenu des champs de formulaire est masqué : ce que vous tapez n'est pas enregistré.",
          ],
        },
        retrait: {
          titre: "Revenir sur votre choix",
          corps: [
            "Votre choix est gardé sur votre appareil et ne m'est jamais transmis. Savoir qui a refusé serait déjà une mesure, et refuser d'être mesuré ne peut pas créer une donnée sur soi.",
            "Vous pouvez en changer à tout moment, dans les deux sens, avec le bouton ci-dessous. Retirer votre consentement recharge la page sans les scripts : un script déjà chargé ne se décharge pas, et repartir d'une page qui ne l'a jamais chargé est la seule façon honnête d'arrêter dans l'instant.",
            "Ces deux services sont exploités par des entreprises établies hors du Québec, et les données y sont traitées. C'est la contrepartie d'outils gratuits, et c'est dit ici plutôt qu'enfoui. Effacer les données de votre navigateur efface aussi votre choix, et la question vous sera reposée.",
          ],
        },
      },
      sections: [
        {
          cle: "sans-mesure",
          titre: "Ce que ce site ne fait pas",
          corps: [
            "Aucune mesure d'audience, aucun témoin de suivi, aucun pixel de réseau social, aucun réseau publicitaire, aucun profilage. Le site ne sait pas qui le consulte, ni combien de personnes le font.",
            "La seule chose écrite sur votre appareil est votre préférence d'affichage — thème clair, sombre ou automatique — que vous posez vous-même en cliquant sur le sélecteur du menu. Elle reste sur votre appareil, ne m'est jamais transmise, et s'efface avec les données de votre navigateur.",
            "C'est vérifiable sans me croire sur parole : l'onglet Réseau des outils de développement de votre navigateur montre les requêtes que fait cette page, et aucune ne part vers un service de mesure d'audience.",
          ],
        },
        {
          titre: "Le test de site, si vous l'utilisez",
          corps: [
            "Sur la page d'accueil, l'outil « Testez votre site » envoie l'adresse que vous y entrez à Google PageSpeed Insights, un service de Google qui charge cette page et en mesure la vitesse. La demande part de votre navigateur directement vers Google : elle ne passe par aucun serveur du studio, et je ne la vois pas.",
            "Rien n'est envoyé tant que vous n'avez pas cliqué sur « Tester mon site ». Google traite cette demande selon sa propre politique de confidentialité (policies.google.com/privacy).",
          ],
        },
        {
          titre: "Ce que devient votre message",
          corps: [
            "Le formulaire de demande de soumission envoie votre message à un serveur du studio, qui le transmet aussitôt par courriel à ma boîte professionnelle. Il n'est écrit dans aucune base de données : le serveur le relaie et l'oublie. Les seules traces qui subsistent sont le courriel lui-même, dans ma boîte, et les journaux techniques de l'hébergeur, qui ne contiennent pas le contenu de votre message.",
            "Tant que vous n'avez pas cliqué sur « Envoyer », rien n'a quitté votre appareil : ce que vous tapez dans les champs reste dans votre navigateur et n'est enregistré nulle part.",
          ],
        },
        {
          titre: "Ce que je reçois, si vous m'écrivez",
          corps: [
            "Si vous choisissez de m'envoyer ce message, je reçois un courriel contenant ce que vous y avez mis :",
          ],
          liste: [
            "votre nom",
            "le nom de votre entreprise, si vous l'indiquez",
            "votre adresse courriel",
            "votre numéro de téléphone, si vous l'indiquez",
            "le service qui vous intéresse et la fourchette de budget que vous avez choisie",
            "la description de votre projet, et tout ce que vous décidez d'y ajouter",
          ],
        },
        {
          titre: "Pourquoi je les demande",
          corps: [
            "Pour vous répondre, comprendre votre projet, préparer une soumission et, si nous travaillons ensemble, exécuter le mandat. Rien d'autre. Ces renseignements ne servent à aucune prospection : je n'envoie pas d'infolettre et je n'inscris personne à une liste.",
            "Vous me les transmettez parce que vous me sollicitez : c'est votre démarche qui autorise le traitement, et vous pouvez y mettre fin à tout moment.",
          ],
        },
        {
          titre: "Où ils sont conservés, et hors du Québec",
          corps: [
            "Mon adresse professionnelle est hébergée par Zoho, dans son centre de données canadien. Vos messages y sont conservés, au Canada. L'hébergeur reste une entreprise étrangère et peut, dans des cas prévus par la loi, être tenu de communiquer des renseignements à des autorités : c'est à prendre en compte, et c'est dit ici plutôt qu'enfoui.",
            "La Loi 25 exige que cette communication hors Québec soit dite clairement plutôt qu'enfouie : c'est fait. Si cela vous pose un problème, écrivez-moi par tout autre moyen, ou appelez — les renseignements sensibles n'ont pas à passer par un formulaire.",
            "Les documents de travail d'un mandat en cours sont conservés sur mes appareils, protégés par mot de passe et chiffrement de disque.",
          ],
        },
        {
          titre: "Combien de temps",
          corps: [
            "Une demande restée sans suite est supprimée au plus tard vingt-quatre mois après le dernier échange.",
            "Le dossier d'un mandat réalisé est conservé le temps du mandat, puis six ans après la fin de l'année d'imposition concernée, durée pendant laquelle les obligations fiscales et comptables m'imposent de pouvoir produire les pièces. Passé ce délai, il est détruit.",
          ],
        },
        {
          titre: "À qui ils sont communiqués",
          corps: [
            "À personne. Vos renseignements ne sont ni vendus, ni loués, ni échangés, ni transmis à un partenaire commercial.",
            "Si un mandat exigeait l'intervention d'un tiers — un imprimeur pour une carte d'affaires, un hébergeur pour mettre un site en ligne —, je vous le dirais avant, et seul le nécessaire lui serait transmis.",
          ],
        },
        {
          titre: "Ce que vous pouvez exiger",
          corps: [
            "La loi québécoise vous donne des droits sur les renseignements qui vous concernent, et je m'engage à y répondre dans les trente jours :",
          ],
          liste: [
            "savoir quels renseignements je détiens sur vous et en obtenir copie",
            "les faire corriger s'ils sont inexacts, incomplets ou équivoques",
            "en demander la suppression lorsque leur conservation n'est plus justifiée",
            "obtenir les renseignements que vous m'avez fournis dans un format technologique structuré et couramment utilisé",
            "retirer votre demande, ce qui met fin au traitement",
          ],
        },
        {
          titre: "Si ma réponse ne vous satisfait pas",
          corps: [
            "Vous pouvez porter plainte auprès de la Commission d'accès à l'information du Québec, qui surveille l'application de la loi et peut être saisie sans frais. Vous n'avez pas à me demander la permission ni à m'en informer.",
          ],
        },
        {
          titre: "Responsable de la protection des renseignements personnels",
          corps: [
            "Le studio est une personne seule : celle qui répond à vos courriels est aussi celle qui est responsable de la protection des renseignements personnels, au sens de la loi. Toute demande relative à cette politique se fait à l'adresse courriel indiquée en bas de page, et je réponds moi-même.",
          ],
        },
        {
          titre: "En cas d'incident",
          corps: [
            "Si un incident de confidentialité présentait un risque de préjudice sérieux, je vous en aviserais ainsi que la Commission d'accès à l'information, avec diligence, et je tiens le registre des incidents que la loi exige. Vu ce qui précède — aucune base de données, aucun stockage de votre message sur ce site, un serveur qui relaie et oublie —, la surface exposée se limite à ma boîte de courriel.",
          ],
        },
        {
          titre: "Décisions automatisées",
          corps: [
            "Aucune décision vous concernant n'est prise automatiquement, et aucun profil n'est constitué. Vos soumissions sont chiffrées par une personne qui lit votre message.",
          ],
        },
        {
          titre: "Modifications",
          corps: [
            "Cette politique change quand le site change. Elle a déjà été réécrite le jour où le formulaire s'est mis à envoyer réellement, et elle le sera le jour où une mesure d'audience apparaîtra. La date de dernière mise à jour figure en tête de page ; c'est elle qui fait foi.",
          ],
        },
      ],
    },
  },

  en: {
    maj: "Last updated",
    sommaire: "Contents",

    mentions: {
      titre: "Legal notice",
      chapo:
        "Who publishes this site, what it contains, and what the prices shown commit anyone to.",
      identiteTitre: "Publisher",
      identite: {
        nomLegal: "Legal name",
        neq: "Quebec enterprise number (NEQ)",
        adresse: "Place of business",
        hebergeur: "Hosting",
        courriel: "Email",
      },
      trou: "to be completed",
      trouNote:
        "Details marked “to be completed” are not on record yet: they will be added once the business is registered with the Registraire des entreprises and a host is chosen. While any remain, this page asks search engines not to index it.",
      sections: [
        {
          titre: "What this site shows",
          corps: [
            "The Work section is empty, and deliberately so: the studio has not yet delivered a mandate, and borrows neither logos nor testimonials to suggest otherwise. It carries a launch offer instead, whose conditions are set out there in full.",
            "This site is the studio's first exhibit. The photographs illustrating it show objects and places, never the studio, its premises or clients.",
          ],
        },
        {
          titre: "Prices shown",
          corps: [
            "The amounts on the Services page are starting prices, given as an indication for a project with ordinary characteristics. They are not an offer within the meaning of the Civil Code of Québec.",
            "Only a written, dated and signed quote commits the studio to a price and a date. That protects you too: a number on a page can change, an accepted quote cannot.",
          ],
        },
        {
          titre: "Intellectual property",
          corps: [
            "The text, illustrations, animations and code of this site belong to the studio, except for the third-party components listed below, which remain their authors' property and are used under their respective licences.",
            "The photographs are not the studio's. They come from Wikimedia Commons under free licences (CC0 or CC BY 4.0), and each one carries its author and licence. None shows a person, and none claims to show the studio, its premises or its clients.",
            "What is delivered to a client belongs to that client. Code, visual identity source files and the domain name are transferred on delivery, with no royalty and no rental. That is a commercial commitment of the studio, and it is written into the contract.",
          ],
        },
        {
          titre: "Third-party software",
          corps: [
            "This site is built on free software, credited out of honesty as much as licence obligation:",
          ],
          liste: [
            "Next.js and React, MIT licence",
            "Tailwind CSS, MIT licence",
            "Motion, MIT licence",
            "Radix UI and shadcn/ui, MIT licence",
            "The Inter, Archivo and IBM Plex typefaces, SIL Open Font License",
            "The Lucide icons, ISC licence",
            "The globe's coastline, derived from Natural Earth data, public domain",
          ],
        },
        {
          titre: "Language",
          corps: [
            "This site is designed in French and translated into English, in keeping with the Charter of the French Language. Where the two versions of a contractual or legal text diverge, the French version prevails.",
          ],
        },
        {
          titre: "Liability",
          corps: [
            "The content of this site is kept current with care, but it describes an offering that evolves. An error or an out-of-date detail may appear; it will be corrected once reported.",
            "The studio takes reasonable steps to keep the site available, without being able to guarantee it: a site depends on a host, a network and a browser that are not its own.",
          ],
        },
        {
          titre: "Governing law",
          corps: [
            "This site and the relationships it engages are governed by the laws applicable in Quebec and Canada. Any dispute falls to the competent courts of Quebec.",
          ],
        },
      ],
    },

    confidentialite: {
      titre: "Privacy policy",
      chapo:
        "This site measures nothing and tracks no one. The only thing it receives is the message you choose to send me. Here is how to check that, and what happens to it.",
      mesure: {
        chapo:
          "This site measures how it is used — and only if you have accepted. Here is exactly what, by whom, and how to change your mind.",
        quoi: {
          titre: "What I measure, and only after you agree",
          corps: [
            "Nothing is loaded until you accept. The measurement scripts are not loaded and then held back: they are not loaded at all. You do not have to take my word for it — before you agree, your browser's Network tab shows no request to any measurement service.",
            "If you accept, two tools are set up:",
          ],
          liste: [
            "Google Analytics, which counts visits and pages viewed, and shows where you came from (a search, a link, a typed address), from which country, and on what kind of device.",
            "Microsoft Clarity, which records anonymous playbacks of visits — movement, clicks, scrolling — to show where people get stuck. Form field content is masked: what you type is not recorded.",
          ],
        },
        retrait: {
          titre: "Changing your mind",
          corps: [
            "Your choice is kept on your device and is never sent to me. Knowing who refused would itself be a measurement, and refusing to be measured cannot create a record about you.",
            "You can change it at any time, either way, with the button below. Withdrawing reloads the page without the scripts: a script already loaded cannot be unloaded, and starting again from a page that never loaded it is the only honest way to stop right away.",
            "Both services are run by companies established outside Quebec, and the data is processed there. That is the price of free tools, and it is said here rather than buried. Clearing your browser data also clears your choice, and you will be asked again.",
          ],
        },
      },
      sections: [
        {
          cle: "sans-mesure",
          titre: "What this site does not do",
          corps: [
            "No analytics, no tracking cookies, no social network pixel, no ad network, no profiling. The site does not know who visits it, or how many people do.",
            "The only thing written to your device is your display preference — light, dark or automatic — which you set yourself using the switch in the menu. It stays on your device, is never sent to me, and disappears when you clear your browser data.",
            "You do not have to take my word for it: the Network tab of your browser's developer tools shows every request this page makes, and none goes to an audience measurement service.",
          ],
        },
        {
          titre: "The site test, if you use it",
          corps: [
            "On the home page, the “Test your site” tool sends the address you enter to Google PageSpeed Insights, a Google service that loads that page and measures its speed. The request goes from your browser straight to Google: it passes through no studio server, and I do not see it.",
            "Nothing is sent until you press “Test my site”. Google handles that request under its own privacy policy (policies.google.com/privacy).",
          ],
        },
        {
          titre: "What happens to your message",
          corps: [
            "The quote request form sends your message to a studio server, which immediately forwards it by email to my professional mailbox. It is written to no database: the server relays it and forgets it. The only traces left are the email itself, in my mailbox, and the host's technical logs, which do not contain the body of your message.",
            "Until you press Send, nothing has left your device: what you type into the fields stays in your browser and is stored nowhere.",
          ],
        },
        {
          titre: "What I receive, if you write to me",
          corps: [
            "If you choose to send that message, I receive an email containing what you put in it:",
          ],
          liste: [
            "your name",
            "your company name, if you give it",
            "your email address",
            "your phone number, if you give it",
            "the service you are interested in and the budget range you selected",
            "your description of the project, and anything else you choose to add",
          ],
        },
        {
          titre: "Why I ask for them",
          corps: [
            "To reply to you, understand your project, prepare a quote and, if we work together, carry out the mandate. Nothing else. None of it feeds any prospecting: I send no newsletter and add no one to a list.",
            "You give them to me because you approached me: your own step is what authorises the processing, and you can end it at any time.",
          ],
        },
        {
          titre: "Where they are kept, including outside Quebec",
          corps: [
            "My working address is hosted by Zoho, in its Canadian data centre. Your messages are kept there, in Canada. The host is still a foreign company and may, in cases provided by law, be required to disclose information to authorities: that is worth knowing, and it is stated here rather than buried.",
            "Law 25 requires this communication outside Quebec to be stated plainly rather than buried: here it is. If that is a problem for you, write to me by any other means, or call — sensitive information does not have to go through a form.",
            "Working documents for an active mandate are kept on my own devices, behind a password and full-disk encryption.",
          ],
        },
        {
          titre: "For how long",
          corps: [
            "A request that goes nowhere is deleted no later than twenty-four months after the last exchange.",
            "The file for a completed mandate is kept for the duration of the mandate, then for six years after the end of the relevant tax year — the period during which tax and accounting obligations require me to be able to produce the records. After that it is destroyed.",
          ],
        },
        {
          titre: "Who they are shared with",
          corps: [
            "No one. Your information is not sold, rented, traded or passed to a commercial partner.",
            "If a mandate required a third party — a printer for a business card, a host to put a site online — I would tell you beforehand, and only what was necessary would be passed on.",
          ],
        },
        {
          titre: "What you can require",
          corps: [
            "Quebec law gives you rights over the information that concerns you, and I undertake to answer within thirty days:",
          ],
          liste: [
            "to know what information I hold about you and obtain a copy",
            "to have it corrected if it is inaccurate, incomplete or ambiguous",
            "to ask for its deletion where keeping it is no longer justified",
            "to obtain the information you gave me in a structured, commonly used technological format",
            "to withdraw your request, which ends the processing",
          ],
        },
        {
          titre: "If my answer does not satisfy you",
          corps: [
            "You may complain to the Commission d'accès à l'information du Québec, which oversees the application of the law and can be petitioned free of charge. You need neither my permission nor to tell me.",
          ],
        },
        {
          titre: "Person responsible for the protection of personal information",
          corps: [
            "The studio is one person: whoever answers your email is also the person responsible for the protection of personal information under the law. Any request concerning this policy goes to the email address in the footer, and I answer it myself.",
          ],
        },
        {
          titre: "In case of an incident",
          corps: [
            "If a confidentiality incident presented a risk of serious injury, I would notify you and the Commission d'accès à l'information promptly, and I keep the incident register the law requires. Given the above — no database, no storage of your message on this site, a server that relays and forgets — the exposed surface is limited to my mailbox.",
          ],
        },
        {
          titre: "Automated decisions",
          corps: [
            "No decision concerning you is made automatically, and no profile is built. Your quotes are priced by a person who reads your message.",
          ],
        },
        {
          titre: "Changes",
          corps: [
            "This policy changes when the site changes. It was already rewritten the day the form started actually sending, and it will be again the day an analytics script appears. The last-updated date at the top of the page is the one that counts.",
          ],
        },
      ],
    },
  },
};
