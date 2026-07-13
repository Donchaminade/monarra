import { Product, UserProfile } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'prod-moto',
    name: 'Moto Électrique YELKOD-X',
    category: 'Mobilité',
    price: 1200000, // 1 200 000 FCFA
    discount: 5,
    insuranceRate: 1.5,
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80',
    description: 'Une moto électrique robuste conçue pour la conduite urbaine à Lomé. Économique, écologique et silencieuse, avec une autonomie de 100 km par charge.',
    specs: ['Autonomie : 100 km', 'Vitesse Max : 85 km/h', 'Temps de charge : 4h', 'Garantie : 2 ans']
  },
  {
    id: 'prod-solar',
    name: 'Kit Solaire Domestique Autonome',
    category: 'Énergie',
    price: 450000, // 450 000 FCFA
    discount: 10,
    insuranceRate: 1.0,
    image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80',
    description: 'Système complet d\'énergie solaire avec 4 panneaux solaires, batterie lithium haute capacité, onduleur et 5 ampoules LED haute luminosité.',
    specs: ['Puissance : 500W', 'Capacité Batterie : 1.2 kWh', 'Inclus : Port de charge USB', 'Installation gratuite']
  },
  {
    id: 'prod-tv',
    name: 'Smart TV LED 55" 4K Crystal',
    category: 'Électroménager',
    price: 350000, // 350 000 FCFA
    discount: 0,
    insuranceRate: 2.0,
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=600&q=80',
    description: 'Une expérience visuelle immersive 4K avec applications intégrées (Netflix, YouTube, Prime) et connectivité Wi-Fi / Bluetooth.',
    specs: ['Écran : 55 pouces Ultra HD', 'OS : Tizen Smart', 'Audio : Dolby Atmos 20W', 'Connecteurs : 3x HDMI, 2x USB']
  },
  {
    id: 'prod-laptop',
    name: 'Ordinateur Portable Pro 14"',
    category: 'High-Tech',
    price: 600000, // 600 000 FCFA
    discount: 8,
    insuranceRate: 1.8,
    image: 'https://images.unsplash.com/photo-1496181130204-755241524eab?auto=format&fit=crop&w=600&q=80',
    description: 'Ordinateur ultra-fin, performant pour les études et le travail professionnel. Batterie longue durée et processeur de dernière génération.',
    specs: ['Processeur : Intel Core i5', 'Mémoire : 16 Go RAM', 'Stockage : 512 Go SSD', 'Poids : 1.3 kg']
  },
  {
    id: 'prod-phone',
    name: 'Smartphone Ultra 5G',
    category: 'High-Tech',
    price: 250000, // 250 000 FCFA
    discount: 12,
    insuranceRate: 2.5,
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
    description: 'Prenez des photos exceptionnelles avec le capteur 108 MP, profitez d\'un écran AMOLED 120Hz fluide et d\'une connectivité 5G ultra-rapide.',
    specs: ['Écran : 6.7" AMOLED', 'Caméra : 108 MP + 12 MP', 'Batterie : 5000 mAh', 'Charge rapide : 67W']
  },
  {
    id: 'prod-fridge',
    name: 'Réfrigérateur Solaire Double Porte',
    category: 'Électroménager',
    price: 550000, // 550 000 FCFA
    discount: 5,
    insuranceRate: 1.2,
    image: 'https://images.unsplash.com/photo-1571175432244-5f02c1d33ef2?auto=format&fit=crop&w=600&q=80',
    description: 'Réfrigérateur congélateur de classe A+++ fonctionnant sur courant ou raccordable directement à un panneau solaire 12V/24V.',
    specs: ['Volume utile : 210 Litres', 'Technologie : No Frost', 'Consommation : Ultra faible', 'Alimentation : AC / DC Solaire']
  },
  {
    id: 'prod-mule',
    name: 'Tricycle Électrique de Transport "YELKOD Mule"',
    category: 'Mobilité',
    price: 1800000,
    discount: 8,
    insuranceRate: 2.0,
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    description: 'Tricycle robuste conçu pour le transport de marchandises dans les marchés locaux (Assigamé, Hedzranawoé). Zéro émission et grande capacité de chargement.',
    specs: ['Charge utile : 500 kg', 'Autonomie : 80 km', 'Moteur : 1500W', 'Marche arrière incluse']
  },
  {
    id: 'prod-pump',
    name: 'Pompe à Eau Solaire Agricole Pro-Flow',
    category: 'Agriculture',
    price: 750000,
    discount: 15,
    insuranceRate: 1.0,
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
    description: 'Pompe solaire submersible pour l\'irrigation agricole autonome au Togo. Idéal pour optimiser les rendements pendant les saisons sèches.',
    specs: ['Débit : 3.5 m³/heure', 'Profondeur max : 50m', 'Inclus : 2 Panneaux 300W', 'Garantie : 3 ans']
  },
  {
    id: 'prod-milling',
    name: 'Moulin à Grains Électrique de Village',
    category: 'Agriculture',
    price: 980000,
    discount: 5,
    insuranceRate: 1.8,
    image: 'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?auto=format&fit=crop&w=600&q=80',
    description: 'Moulin électrique à haut rendement pour broyer le maïs, manioc et autres grains. Idéal pour démarrer ou équiper une petite entreprise agroalimentaire.',
    specs: ['Moteur : Triphasé 3kW', 'Capacité : 150kg/h', 'Structure : Acier renforcé', 'Entretien facilité']
  },
  {
    id: 'prod-climo',
    name: 'Climatiseur Solaire Inverter EcoCool',
    category: 'Énergie',
    price: 680000,
    discount: 10,
    insuranceRate: 1.5,
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
    description: 'Climatiseur split d\'une puissance de 12000 BTU, fonctionnant en courant hybride (solaire direct en journée et secteur la nuit) pour un confort maximal sans facture.',
    specs: ['Puissance : 1.5 CV', 'BTU : 12000', 'Technologie : DC Inverter', 'Gaz : R410a Écologique']
  },
  {
    id: 'prod-mill-small',
    name: 'Mini Moulin Électrique Domestique',
    category: 'Maison',
    price: 180000,
    discount: 0,
    insuranceRate: 1.0,
    image: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=600&q=80',
    description: 'Moulin de table compact pour moudre de petites quantités d\'épices, de céréales ou de café à la maison. Robuste et économe.',
    specs: ['Puissance : 800W', 'Bol : Acier inoxydable', 'Vitesse : 25000 tr/min', 'Sécurité enfant']
  },
  {
    id: 'prod-sewing',
    name: 'Machine à Coudre Industrielle Pro-Stitch',
    category: 'Maison',
    price: 320000,
    discount: 6,
    insuranceRate: 1.4,
    image: 'https://images.unsplash.com/photo-1528570224079-121bf69abf45?auto=format&fit=crop&w=600&q=80',
    description: 'Machine à coudre professionnelle à grande vitesse, idéale pour les ateliers de couture à Lomé. Table de support incluse avec moteur silencieux.',
    specs: ['Vitesse : 5000 points/min', 'Type de point : Droit', 'Lubrification : Automatique', 'Lampe LED intégrée']
  },
  {
    id: 'prod-tablet',
    name: 'Tablette Éducative MonArra Tab 10"',
    category: 'High-Tech',
    price: 140000,
    discount: 15,
    insuranceRate: 2.0,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80',
    description: 'Tablette éducative préchargée avec des applications de soutien scolaire pour le programme togolais. Écran de protection pour les yeux.',
    specs: ['Écran : 10.1" HD IPS', 'Mémoire : 4 Go RAM, 64 Go', 'Contrôle parental complet', 'Housse antichoc incluse']
  },
  {
    id: 'prod-router',
    name: 'Routeur 4G/5G LTE Solaire Extérieur',
    category: 'High-Tech',
    price: 95000,
    discount: 5,
    insuranceRate: 1.2,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=600&q=80',
    description: 'Routeur haut débit autonome alimenté par son propre petit panneau solaire. Fournit une couverture Wi-Fi stable même en zone rurale ou lors des délestages.',
    specs: ['Vitesse : Jusqu\'à 300 Mbps', 'Autonomie batterie : 24h', 'Double SIM', 'Étanche IP66']
  },
  {
    id: 'prod-stove',
    name: 'Foyer Amélioré Écologique à Biomasse',
    category: 'Maison',
    price: 65000,
    discount: 0,
    insuranceRate: 0.8,
    image: 'https://images.unsplash.com/photo-1595273670150-db0a3e3681e5?auto=format&fit=crop&w=600&q=80',
    description: 'Foyer de cuisson moderne et écologique réduisant de 70% l\'utilisation de charbon ou de bois. Plus propre, sans fumée nocive, avec ventilateur de tirage rechargeable par USB.',
    specs: ['Réduction charbon : 70%', 'Batterie ventilateur : 12h', 'Port USB de recharge', 'Structure en fonte']
  },
  {
    id: 'prod-water',
    name: 'Purificateur d\'Eau Solaire par UV',
    category: 'Maison',
    price: 150000,
    discount: 10,
    insuranceRate: 1.0,
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
    description: 'Système autonome de purification d\'eau potable par filtration physique et lampe UV solaire. Élimine 99.9% des bactéries et virus sans produits chimiques.',
    specs: ['Débit : 10 Litres / min', 'Filtration : 3 étapes + UV', 'Panneau solaire : 20W inclus', 'Indicateur de filtre usé']
  },
  {
    id: 'prod-freezer',
    name: 'Congélateur Horizontal Solaire Direct',
    category: 'Électroménager',
    price: 490000,
    discount: 5,
    insuranceRate: 1.2,
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
    description: 'Congélateur coffre de 150 litres conçu pour fonctionner directement sur panneaux solaires sans onduleur. Idéal pour conserver vos aliments et boissons au frais.',
    specs: ['Volume : 150 Litres', 'Isolation : Épaisse 100mm', 'Tension : 12V / 24V DC', 'Température : Jusqu\'à -18°C']
  },
  {
    id: 'prod-tricycle-agri',
    name: 'Tricycle Benne Agricole Essence 250cc',
    category: 'Agriculture',
    price: 1650000,
    discount: 4,
    insuranceRate: 2.2,
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
    description: 'Tricycle thermique robuste avec benne basculante manuelle, idéal pour le transport des récoltes des champs vers les centres de stockage au Togo.',
    specs: ['Moteur : 250cc 4-temps', 'Charge max : 800 kg', 'Transmission : 5 vitesses', 'Refroidissement par eau']
  },
  {
    id: 'prod-solar-fan',
    name: 'Ventilateur Solaire sur Pied avec Éclairage',
    category: 'Énergie',
    price: 65000,
    discount: 8,
    insuranceRate: 1.0,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    description: 'Ventilateur oscillant ultra-silencieux alimenté par un panneau solaire de 15W. Comprend 2 ampoules LED externes et un port USB pour recharger vos téléphones pendant la nuit.',
    specs: ['Diamètre : 16 pouces', 'Vitesses : 3 niveaux', 'Autonomie : Jusqu\'à 10h', 'Inclus : Panneau + 2 Ampoules']
  },
  {
    id: 'prod-solar-street',
    name: 'Lampadaire Solaire LED Intelligent',
    category: 'Énergie',
    price: 110000,
    discount: 10,
    insuranceRate: 1.1,
    image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80',
    description: 'Lampadaire d\'extérieur solaire tout-en-un avec détecteur de mouvement intelligent, parfait pour sécuriser la devanture de votre maison ou commerce à Lomé.',
    specs: ['Luminosité : 3000 Lumens', 'Batterie : LiFePO4 30Ah', 'Détection : Radar 8m', 'Protection : IP65 Étanche']
  },
  {
    id: 'prod-incubator',
    name: 'Couveuse Électrique Automatique 120 Œufs',
    category: 'Agriculture',
    price: 280000,
    discount: 5,
    insuranceRate: 1.5,
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
    description: 'Couveuse intelligente avec retournement automatique des œufs, contrôle précis de la température et de l\'humidité pour optimiser l\'élevage de volaille.',
    specs: ['Capacité : 120 œufs', 'Retournement : Auto 2h', 'Alimentation : Hybride AC / DC', 'Taux d\'éclosion : > 90%']
  },
  {
    id: 'prod-mill-rice',
    name: 'Décortiqueuse de Riz Professionnelle',
    category: 'Agriculture',
    price: 850000,
    discount: 12,
    insuranceRate: 1.6,
    image: 'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?auto=format&fit=crop&w=600&q=80',
    description: 'Décortiqueuse motorisée pour un traitement rapide et propre du paddy de riz local. Idéal pour valoriser la production rizicole du Togo.',
    specs: ['Rendement : 250kg/h', 'Taux de brisure : < 5%', 'Moteur : Électrique 2.2kW', 'Châssis robuste antichoc']
  },
  {
    id: 'prod-oven-bakery',
    name: 'Four Électrique de Pâtisserie Pro-Bake',
    category: 'Maison',
    price: 450000,
    discount: 5,
    insuranceRate: 1.4,
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
    description: 'Four à double chambre idéal pour les boulangeries et pâtisseries artisanales. Cuisson homogène avec contrôle indépendant de la chaleur haute et basse.',
    specs: ['Capacité : 2 plateaux', 'Température : 0 - 400°C', 'Puissance : 4.4 kW', 'Timer automatique intégré']
  },
  {
    id: 'prod-drone-agri',
    name: 'Drone de Cartographie Agricole EcoFly',
    category: 'Agriculture',
    price: 2400000,
    discount: 15,
    insuranceRate: 3.0,
    image: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=600&q=80',
    description: 'Drone équipé de capteurs multispectraux pour analyser la santé des cultures, repérer les maladies et optimiser l\'irrigation et l\'engrais au Togo.',
    specs: ['Autonomie : 40 min', 'Caméra : Multispectrale 4K', 'Portée : 5 km', 'Logiciel d\'analyse inclus']
  },
  {
    id: 'prod-press-oil',
    name: 'Presse à Huile Électrique Automatique',
    category: 'Agriculture',
    price: 380000,
    discount: 8,
    insuranceRate: 1.3,
    image: 'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=600&q=80',
    description: 'Presse de haute qualité pour extraire l\'huile d\'arachide, de sésame, de soja, de coco ou de graines de neem. Extraction à froid ou à chaud.',
    specs: ['Capacité : 5-8 kg / h', 'Rendement d\'huile : > 95%', 'Moteur : 1500W', 'Matériau : Inox de qualité alimentaire']
  },
  {
    id: 'prod-solar-home-premium',
    name: 'Kit Solaire Maison Premium 3kVA',
    category: 'Énergie',
    price: 1950000,
    discount: 10,
    insuranceRate: 1.2,
    image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80',
    description: 'Solution d\'énergie solaire complète de 3kVA pour l\'alimentation totale d\'une villa ou d\'un grand bureau commercial à Lomé (TV, réfrigérateur, lumières, climatiseur).',
    specs: ['Puissance : 3kVA / 2400W', 'Batterie : Lithium 4.8kWh', 'Inclus : 6x Panneaux 400W', 'Inclus : Onduleur intelligent hybride']
  },
  {
    id: 'prod-sound-system',
    name: 'Système de Sonorisation Mobile Pro YELKOD',
    category: 'High-Tech',
    price: 290000,
    discount: 6,
    insuranceRate: 1.8,
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=600&q=80',
    description: 'Enceinte amplifiée portable autonome avec microphones sans fil, connectivité Bluetooth/USB, idéale pour les événements extérieurs ou commerces.',
    specs: ['Puissance : 400W RMS', 'Autonomie batterie : 12h', '2 micros sans fil UHF', 'Inclus : Poignée trolley de transport']
  },
  {
    id: 'prod-irrigation-drip',
    name: 'Système d\'Irrigation Goutte-à-Goutte 1 Hectare',
    category: 'Agriculture',
    price: 520000,
    discount: 10,
    insuranceRate: 0.9,
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
    description: 'Kit complet d\'irrigation au goutte-à-goutte pour couvrir un champ d\'un hectare. Économise l\'eau et apporte les nutriments directement aux racines.',
    specs: ['Surface : 1 Hectare', 'Tuyaux : PE résistant UV', 'Raccords : Inclus complet', 'Filtre à disque de protection']
  },
  {
    id: 'prod-solar-freezer-large',
    name: 'Congélateur Solaire Double Compartiment 250L',
    category: 'Électroménager',
    price: 640000,
    discount: 5,
    insuranceRate: 1.2,
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
    description: 'Grand congélateur solaire de 250 litres offrant un compartiment réfrigérateur et un compartiment congélateur. Parfait pour les commerces d\'alimentation.',
    specs: ['Capacité : 250 Litres', 'Double thermostat', 'Alimentation : 12V / 24V / 220V', 'Consommation : 55W']
  },
  {
    id: 'prod-agro-dryer',
    name: 'Séchoir Solaire de Fruits et Aliments',
    category: 'Agriculture',
    price: 220000,
    discount: 0,
    insuranceRate: 1.0,
    image: 'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?auto=format&fit=crop&w=600&q=80',
    description: 'Séchoir solaire thermique professionnel pour sécher de manière hygiénique les fruits (mangues, bananes), légumes et herbes aromatiques à Lomé.',
    specs: ['Capacité : 30 kg / lot', 'Plateaux : 8x inox perforés', 'Type : Chauffage thermique direct', 'Protection insectes intégrée']
  }
];

// Dynamically populate images field for each product with high-quality category specific variants
PRODUCTS.forEach(p => {
  const cat = p.category;
  let variants: string[] = [];
  if (cat === 'Mobilité') {
    variants = [
      'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1558981852-416158c2a919?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80',
    ];
  } else if (cat === 'Énergie') {
    variants = [
      'https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1620038650424-8547d2a2c289?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1548613053-220a29df1013?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=600&q=80',
    ];
  } else if (cat === 'Électroménager') {
    variants = [
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1571175432244-5f02c1d33ef2?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=600&q=80',
    ];
  } else if (cat === 'High-Tech') {
    variants = [
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1525609004556-c46c7d6cf0a3?auto=format&fit=crop&w=600&q=80',
    ];
  } else if (cat === 'Agriculture') {
    variants = [
      'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1590779033100-9f60a05a013d?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1534710954588-aa589679237c?auto=format&fit=crop&w=600&q=80',
    ];
  } else {
    variants = [
      'https://images.unsplash.com/photo-1528570224079-121bf69abf45?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80',
    ];
  }
  p.images = [p.image, ...variants.slice(0, 4)];
});

export const ONBOARDING_SLIDES = [
  {
    title: 'Achetez en toute confiance',
    description: 'Sélectionnez des produits de haute qualité parmi notre catalogue diversifié et gérez vos finances à votre propre rythme.',
    icon: 'ShieldCheck',
    color: 'from-blue-600 to-indigo-700'
  },
  {
    title: 'Paiement par tranches',
    description: 'Pas besoin de payer tout d\'un coup ! Choisissez votre fréquence préférée : chaque semaine, chaque mois, trimestre ou année.',
    icon: 'CalendarClock',
    color: 'from-amber-500 to-orange-600'
  },
  {
    title: 'Assurance incluse d\'office',
    description: 'Tous vos achats sont automatiquement couverts par notre assurance intégrée en cas de dommage ou sinistre sur le produit.',
    icon: 'FileCheck',
    color: 'from-emerald-500 to-teal-600'
  },
  {
    title: 'Pour vos proches au pays',
    description: 'Vous vivez à l\'étranger (diaspora) ? Souscrivez et payez facilement pour vos proches restés au Togo avec Tmoney, Flooz ou Visa.',
    icon: 'Globe',
    color: 'from-purple-500 to-pink-600'
  },
  {
    title: 'Optimisé hors ligne',
    description: 'Visualisez vos contrats, faites vos paiements de tranches ou souscrivez même sans connexion Internet. Synchronisation automatique dès votre retour en ligne.',
    icon: 'WifiOff',
    color: 'from-sky-500 to-blue-600'
  }
];

export const DEFAULT_USER: UserProfile = {
  name: 'WAKAD',
  firstname: 'Koffi Jean',
  email: 'koffi.wakad@gmail.com',
  phone: '+228 90 12 34 56',
  country: 'Togo',
  city: 'Lomé',
  address: 'Kégué, près du grand stade'
};

export const CONTRACT_LEGAL_TEMPLATE = `CONTRAT DE VENTE À TEMPÉRAMENT ET D'ASSURANCE ASSOCIÉE
Réf : MONARRA-2026-CTR

ENTRE LES SOUSSIGNÉS :
La structure YELKOD, Lomé, Togo, agissant pour le compte de MonArra (ci-après le "Vendeur"), d'une part ;
ET
L'acheteur dont l'identité est validée sur son compte personnel MonArra (ci-après l' "Acheteur"), d'autre part.

IL A ÉTÉ CONVENU CE QUI SUIT :

Art. 1 : OBJET DU CONTRAT
Le présent contrat a pour objet la vente par tranches du produit sélectionné, intégrant une couverture d'assurance tous risques pour la durée de la période de paiement.

Art. 2 : MODALITÉS DE PAIEMENT
L'acheteur s'engage à régler la prime d'achat selon l'échéancier choisi (Hebdomadaire, Mensuel, Trimestriel, ou Annuel). Chaque tranche payée à date donne droit à la poursuite de l'utilisation et prolonge la couverture d'assurance.

Art. 3 : ASSURANCE INCLUSE
Une couverture de protection matériel est souscrite d'office pour le produit. Elle couvre les pannes mécaniques imprévues, les surtensions électriques (fréquentes sur le réseau local), et les dégâts accidentels.

Art. 4 : CLAUSE DE RÉSERVE DE PROPRIÉTÉ
Le transfert de propriété du produit n'est effectif qu'après le paiement intégral de la dernière tranche convenue. En cas de non-paiement prolongé de plus de 3 échéances successives, le Vendeur se réserve le droit de suspendre la couverture d'assurance et de réclamer la restitution du produit.

Art. 5 : SOUSCRIPTION POUR TIERS (DIASPORA)
Si le contrat est validé par un acheteur résidant à l'étranger pour le compte d'un proche désigné résidant au Togo, l'acheteur assume l'entière responsabilité financière des échéances, tandis que le bénéficiaire désigné au Togo reçoit la jouissance directe du produit couvert par l'assurance.`;
