// Valeurs nutritionnelles pour 100g (ou 100ml) + poids d'une unité standard (base Ciqual)
const LOCAL_FOOD_DB = [
  // =========================================================================
  // VIANDES, VOLAILLES & ŒUFS
  // =========================================================================
  { name: "Blanc de poulet (cuit / grillé)", unitWeight: 150, unitLabel: "1 filet (150g)", kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: "Blanc de poulet (cru)", unitWeight: 150, unitLabel: "1 filet (150g)", kcal: 110, protein: 23, carbs: 0, fat: 1.5 },
  { name: "Cuisse de poulet rôtie", unitWeight: 180, unitLabel: "1 cuisse (180g)", kcal: 215, protein: 25, carbs: 0, fat: 12 },
  { name: "Poulet rôti", unitWeight: 150, unitLabel: "1 portion (150g)", kcal: 215, protein: 27, carbs: 0, fat: 11 },
  { name: "Escalope de dinde", unitWeight: 140, unitLabel: "1 escalope (140g)", kcal: 135, protein: 29, carbs: 0, fat: 1.5 },
  { name: "Blanc de dinde (tranche)", unitWeight: 40, unitLabel: "1 tranche (40g)", kcal: 105, protein: 22, carbs: 1, fat: 1.2 },
  { name: "Steak haché 5% MG", unitWeight: 125, unitLabel: "1 steak (125g)", kcal: 125, protein: 21, carbs: 0, fat: 5 },
  { name: "Steak haché 10% MG", unitWeight: 125, unitLabel: "1 steak (125g)", kcal: 170, protein: 20, carbs: 0, fat: 10 },
  { name: "Steak haché 15% MG", unitWeight: 125, unitLabel: "1 steak (125g)", kcal: 215, protein: 19, carbs: 0, fat: 15 },
  { name: "Bavette / Faux-filet de bœuf", unitWeight: 150, unitLabel: "1 pièce (150g)", kcal: 185, protein: 26, carbs: 0, fat: 9 },
  { name: "Jambon blanc", unitWeight: 40, unitLabel: "1 tranche (40g)", kcal: 115, protein: 21, carbs: 1, fat: 3 },
  { name: "Jambon cru / Serrano", unitWeight: 30, unitLabel: "2 tranches (30g)", kcal: 240, protein: 29, carbs: 0.5, fat: 13 },
  { name: "Lardons fumés", unitWeight: 75, unitLabel: "1/2 barquette (75g)", kcal: 330, protein: 15, carbs: 0.5, fat: 30 },
  { name: "Œuf entier (dur / au plat / brouillé)", unitWeight: 60, unitLabel: "1 œuf (60g)", kcal: 145, protein: 12.6, carbs: 0.7, fat: 10 },
  { name: "Blanc d'œuf", unitWeight: 35, unitLabel: "1 blanc (35g)", kcal: 52, protein: 11, carbs: 0.7, fat: 0.2 },
  { name: "Omelette nature", unitWeight: 120, unitLabel: "2 œufs (120g)", kcal: 154, protein: 11, carbs: 0.8, fat: 12 },

  // =========================================================================
  // POISSONS & FRUITS DE MER
  // =========================================================================
  { name: "Saumon cuit", unitWeight: 140, unitLabel: "1 pavé (140g)", kcal: 208, protein: 20, carbs: 0, fat: 13 },
  { name: "Saumon fumé", unitWeight: 40, unitLabel: "1 tranche (40g)", kcal: 185, protein: 21, carbs: 0.5, fat: 11 },
  { name: "Thon au naturel (égoutté)", unitWeight: 100, unitLabel: "1 boîte (100g)", kcal: 116, protein: 26, carbs: 0, fat: 1 },
  { name: "Thon à l'huile", unitWeight: 100, unitLabel: "1 boîte (100g)", kcal: 198, protein: 24, carbs: 0, fat: 11 },
  { name: "Cabillaud / Colin", unitWeight: 140, unitLabel: "1 filet (140g)", kcal: 82, protein: 18, carbs: 0, fat: 0.7 },
  { name: "Sardines à l'huile", unitWeight: 90, unitLabel: "1 boîte (90g)", kcal: 208, protein: 24, carbs: 0, fat: 12 },
  { name: "Maquereau au naturel", unitWeight: 100, unitLabel: "1 boîte (100g)", kcal: 190, protein: 21, carbs: 0, fat: 11.5 },
  { name: "Crevettes cuites décortiquées", unitWeight: 100, unitLabel: "100g", kcal: 99, protein: 24, carbs: 0.2, fat: 0.3 },
  { name: "Surimi", unitWeight: 100, unitLabel: "5 bâtonnets (100g)", kcal: 98, protein: 8, carbs: 12, fat: 1.5 },

  // =========================================================================
  // PRODUITS LAITIERS & FROMAGES
  // =========================================================================
  { name: "Skyr nature", unitWeight: 140, unitLabel: "1 pot (140g)", kcal: 57, protein: 10, carbs: 4, fat: 0.2 },
  { name: "Fromage blanc 0%", unitWeight: 100, unitLabel: "1 pot (100g)", kcal: 48, protein: 8, carbs: 4, fat: 0.2 },
  { name: "Fromage blanc 3%", unitWeight: 100, unitLabel: "1 pot (100g)", kcal: 75, protein: 7.5, carbs: 3.8, fat: 3.2 },
  { name: "Petit-suisse nature", unitWeight: 60, unitLabel: "1 pot (60g)", kcal: 115, protein: 9.5, carbs: 3.5, fat: 7 },
  { name: "Yaourt nature", unitWeight: 125, unitLabel: "1 pot (125g)", kcal: 61, protein: 4.5, carbs: 5, fat: 2.5 },
  { name: "Yaourt grec", unitWeight: 150, unitLabel: "1 pot (150g)", kcal: 115, protein: 6, carbs: 4, fat: 8.5 },
  { name: "Lait demi-écrémé", unitWeight: 250, unitLabel: "1 bol (250ml)", kcal: 46, protein: 3.2, carbs: 4.8, fat: 1.5 },
  { name: "Lait écrémé", unitWeight: 250, unitLabel: "1 bol (250ml)", kcal: 34, protein: 3.3, carbs: 4.9, fat: 0.1 },
  { name: "Lait d'amande sans sucre", unitWeight: 250, unitLabel: "1 verre (250ml)", kcal: 15, protein: 0.5, carbs: 0.2, fat: 1.2 },
  { name: "Lait d'avoine", unitWeight: 250, unitLabel: "1 verre (250ml)", kcal: 45, protein: 1, carbs: 7, fat: 1.5 },
  { name: "Emmental râpé", unitWeight: 30, unitLabel: "1 portion (30g)", kcal: 380, protein: 28, carbs: 0.5, fat: 29 },
  { name: "Mozzarella", unitWeight: 125, unitLabel: "1 boule (125g)", kcal: 280, protein: 18, carbs: 2, fat: 22 },
  { name: "Feta", unitWeight: 50, unitLabel: "1 portion (50g)", kcal: 264, protein: 14, carbs: 4, fat: 21 },
  { name: "Camembert", unitWeight: 30, unitLabel: "1 part (30g)", kcal: 290, protein: 20, carbs: 0.5, fat: 23 },
  { name: "Comté / Gruyère", unitWeight: 30, unitLabel: "1 part (30g)", kcal: 410, protein: 27, carbs: 0.5, fat: 33 },
  { name: "Chèvre frais", unitWeight: 30, unitLabel: "1 portion (30g)", kcal: 190, protein: 11, carbs: 2, fat: 15 },
  { name: "Cottage cheese", unitWeight: 100, unitLabel: "100g", kcal: 98, protein: 11, carbs: 3.4, fat: 4.3 },

  // =========================================================================
  // FÉCULENTS, CÉRÉALES, PAINS & LÉGUMINEUSES
  // =========================================================================
  { name: "Riz basmati cuit", unitWeight: 150, unitLabel: "1 portion (150g)", kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: "Riz blanc cuit", unitWeight: 150, unitLabel: "1 portion (150g)", kcal: 130, protein: 2.4, carbs: 28.5, fat: 0.3 },
  { name: "Riz complet cuit", unitWeight: 150, unitLabel: "1 portion (150g)", kcal: 123, protein: 2.7, carbs: 25.5, fat: 1 },
  { name: "Riz cru (pesé sec)", unitWeight: 80, unitLabel: "1 portion sèche (80g)", kcal: 355, protein: 7.5, carbs: 78, fat: 0.8 },
  { name: "Pâtes cuites", unitWeight: 180, unitLabel: "1 assiette (180g)", kcal: 131, protein: 5, carbs: 25, fat: 1.1 },
  { name: "Pâtes complètes cuites", unitWeight: 180, unitLabel: "1 assiette (180g)", kcal: 124, protein: 5.3, carbs: 24, fat: 1.2 },
  { name: "Pâtes crues (pesées sèches)", unitWeight: 80, unitLabel: "1 portion sèche (80g)", kcal: 358, protein: 12.5, carbs: 71, fat: 1.5 },
  { name: "Flocons d'avoine", unitWeight: 50, unitLabel: "1 bol (50g)", kcal: 379, protein: 13, carbs: 67, fat: 6.5 },
  { name: "Muesli sans sucre ajouté", unitWeight: 50, unitLabel: "1 bol (50g)", kcal: 365, protein: 10, carbs: 62, fat: 6.5 },
  { name: "Pain baguette", unitWeight: 50, unitLabel: "1/4 baguette (50g)", kcal: 274, protein: 9, carbs: 56, fat: 1.2 },
  { name: "Pain complet", unitWeight: 40, unitLabel: "1 tranche (40g)", kcal: 247, protein: 9.5, carbs: 45, fat: 2.5 },
  { name: "Pain de mie", unitWeight: 35, unitLabel: "1 tranche (35g)", kcal: 265, protein: 8.5, carbs: 49, fat: 3.5 },
  { name: "Pain de mie complet", unitWeight: 35, unitLabel: "1 tranche (35g)", kcal: 250, protein: 9.5, carbs: 44, fat: 3.8 },
  { name: "Biscotte", unitWeight: 10, unitLabel: "1 biscotte (10g)", kcal: 410, protein: 11, carbs: 74, fat: 6.5 },
  { name: "Galette de riz soufflé", unitWeight: 9, unitLabel: "1 galette (9g)", kcal: 385, protein: 8, carbs: 81, fat: 2.8 },
  { name: "Pommes de terre cuites (vapeur/eau)", unitWeight: 150, unitLabel: "150g", kcal: 86, protein: 2, carbs: 19, fat: 0.1 },
  { name: "Patate douce cuite", unitWeight: 150, unitLabel: "150g", kcal: 90, protein: 2, carbs: 20.7, fat: 0.2 },
  { name: "Purée de pommes de terre", unitWeight: 200, unitLabel: "200g", kcal: 105, protein: 2, carbs: 16, fat: 3.5 },
  { name: "Frites", unitWeight: 150, unitLabel: "1 portion (150g)", kcal: 312, protein: 3.4, carbs: 41, fat: 15 },
  { name: "Semoule / Couscous cuit", unitWeight: 150, unitLabel: "150g", kcal: 112, protein: 3.8, carbs: 23, fat: 0.2 },
  { name: "Quinoa cuit", unitWeight: 150, unitLabel: "150g", kcal: 120, protein: 4.4, carbs: 21, fat: 1.9 },
  { name: "Lentilles cuites", unitWeight: 150, unitLabel: "150g", kcal: 116, protein: 9, carbs: 20, fat: 0.4 },
  { name: "Pois chiches cuits", unitWeight: 150, unitLabel: "150g", kcal: 164, protein: 8.9, carbs: 27, fat: 2.6 },
  { name: "Haricots rouges cuits", unitWeight: 150, unitLabel: "150g", kcal: 127, protein: 8.7, carbs: 22.8, fat: 0.5 },
  { name: "Maïs doux", unitWeight: 100, unitLabel: "100g", kcal: 96, protein: 3.4, carbs: 19, fat: 1.5 },

  // =========================================================================
  // LÉGUMES
  // =========================================================================
  { name: "Haricots verts", unitWeight: 150, unitLabel: "1 portion (150g)", kcal: 31, protein: 1.8, carbs: 7, fat: 0.1 },
  { name: "Brocoli cuit", unitWeight: 150, unitLabel: "1 portion (150g)", kcal: 35, protein: 2.4, carbs: 7, fat: 0.4 },
  { name: "Courgette cuite", unitWeight: 150, unitLabel: "150g", kcal: 17, protein: 1.2, carbs: 3.1, fat: 0.3 },
  { name: "Épinards cuits", unitWeight: 150, unitLabel: "150g", kcal: 23, protein: 2.9, carbs: 3.6, fat: 0.4 },
  { name: "Carottes crues / râpées", unitWeight: 100, unitLabel: "100g", kcal: 41, protein: 0.9, carbs: 9.6, fat: 0.2 },
  { name: "Carottes cuites", unitWeight: 150, unitLabel: "150g", kcal: 35, protein: 0.8, carbs: 8.2, fat: 0.2 },
  { name: "Tomate", unitWeight: 120, unitLabel: "1 tomate (120g)", kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2 },
  { name: "Concombre", unitWeight: 100, unitLabel: "100g", kcal: 15, protein: 0.7, carbs: 3.6, fat: 0.1 },
  { name: "Salade verte / Laitue", unitWeight: 80, unitLabel: "1 bol (80g)", kcal: 15, protein: 1.3, carbs: 2.9, fat: 0.2 },
  { name: "Poivron", unitWeight: 120, unitLabel: "1 poivron (120g)", kcal: 26, protein: 1, carbs: 6, fat: 0.3 },
  { name: "Champignons de Paris", unitWeight: 100, unitLabel: "100g", kcal: 22, protein: 3.1, carbs: 3.3, fat: 0.3 },
  { name: "Aubergine cuite", unitWeight: 150, unitLabel: "150g", kcal: 35, protein: 0.8, carbs: 8.7, fat: 0.2 },
  { name: "Chou-fleur cuit", unitWeight: 150, unitLabel: "150g", kcal: 25, protein: 1.9, carbs: 5, fat: 0.3 },
  { name: "Petits pois", unitWeight: 150, unitLabel: "150g", kcal: 81, protein: 5.4, carbs: 14, fat: 0.4 },
  { name: "Ratatouille", unitWeight: 200, unitLabel: "1 portion (200g)", kcal: 55, protein: 1.2, carbs: 6, fat: 2.8 },

  // =========================================================================
  // FRUITS
  // =========================================================================
  { name: "Banane", unitWeight: 120, unitLabel: "1 banane (120g)", kcal: 89, protein: 1.1, carbs: 23, fat: 0.3 },
  { name: "Pomme", unitWeight: 150, unitLabel: "1 pomme (150g)", kcal: 52, protein: 0.3, carbs: 14, fat: 0.2 },
  { name: "Orange", unitWeight: 150, unitLabel: "1 orange (150g)", kcal: 47, protein: 0.9, carbs: 12, fat: 0.1 },
  { name: "Clémentine / Mandarine", unitWeight: 70, unitLabel: "1 clémentine (70g)", kcal: 47, protein: 0.8, carbs: 12, fat: 0.2 },
  { name: "Poire", unitWeight: 150, unitLabel: "1 poire (150g)", kcal: 57, protein: 0.4, carbs: 15, fat: 0.1 },
  { name: "Kiwi", unitWeight: 75, unitLabel: "1 kiwi (75g)", kcal: 61, protein: 1.1, carbs: 15, fat: 0.5 },
  { name: "Fraises", unitWeight: 150, unitLabel: "150g", kcal: 32, protein: 0.7, carbs: 7.7, fat: 0.3 },
  { name: "Myrtilles", unitWeight: 100, unitLabel: "100g", kcal: 57, protein: 0.7, carbs: 14.5, fat: 0.3 },
  { name: "Framboises", unitWeight: 100, unitLabel: "100g", kcal: 52, protein: 1.2, carbs: 12, fat: 0.7 },
  { name: "Raisin", unitWeight: 120, unitLabel: "1 grappe (120g)", kcal: 69, protein: 0.7, carbs: 18, fat: 0.2 },
  { name: "Pastèque", unitWeight: 200, unitLabel: "1 tranche (200g)", kcal: 30, protein: 0.6, carbs: 7.6, fat: 0.2 },
  { name: "Melon", unitWeight: 200, unitLabel: "1/4 melon (200g)", kcal: 34, protein: 0.8, carbs: 8.2, fat: 0.2 },
  { name: "Mangue", unitWeight: 150, unitLabel: "1/2 mangue (150g)", kcal: 60, protein: 0.8, carbs: 15, fat: 0.4 },
  { name: "Ananas", unitWeight: 150, unitLabel: "150g", kcal: 50, protein: 0.5, carbs: 13, fat: 0.1 },
  { name: "Avocat", unitWeight: 100, unitLabel: "1/2 avocat (100g)", kcal: 160, protein: 2, carbs: 8.5, fat: 14.7 },
  { name: "Compote de pommes sans sucre", unitWeight: 100, unitLabel: "1 gourde/pot (100g)", kcal: 55, protein: 0.3, carbs: 13, fat: 0.1 },

  // =========================================================================
  // MATIÈRES GRASSES, OLÉAGINEUX & SAUCES
  // =========================================================================
  { name: "Huile d'olive", unitWeight: 10, unitLabel: "1 c. à soupe (10g)", kcal: 884, protein: 0, carbs: 0, fat: 100 },
  { name: "Beurre", unitWeight: 10, unitLabel: "1 plaquette (10g)", kcal: 717, protein: 0.9, carbs: 0.1, fat: 81 },
  { name: "Amandes", unitWeight: 30, unitLabel: "1 poignée (30g)", kcal: 579, protein: 21, carbs: 22, fat: 50 },
  { name: "Noix", unitWeight: 30, unitLabel: "1 poignée (30g)", kcal: 654, protein: 15, carbs: 14, fat: 65 },
  { name: "Noix de cajou", unitWeight: 30, unitLabel: "1 poignée (30g)", kcal: 553, protein: 18, carbs: 30, fat: 44 },
  { name: "Cacahuètes", unitWeight: 30, unitLabel: "1 poignée (30g)", kcal: 567, protein: 26, carbs: 16, fat: 49 },
  { name: "Beurre de cacahuète", unitWeight: 15, unitLabel: "1 c. à soupe (15g)", kcal: 588, protein: 25, carbs: 20, fat: 50 },
  { name: "Purée d'amande", unitWeight: 15, unitLabel: "1 c. à soupe (15g)", kcal: 615, protein: 21, carbs: 19, fat: 55 },
  { name: "Graines de chia", unitWeight: 15, unitLabel: "1 c. à soupe (15g)", kcal: 486, protein: 17, carbs: 42, fat: 31 },
  { name: "Mayonnaise", unitWeight: 15, unitLabel: "1 c. à soupe (15g)", kcal: 680, protein: 1, carbs: 2.5, fat: 75 },
  { name: "Ketchup", unitWeight: 15, unitLabel: "1 c. à soupe (15g)", kcal: 112, protein: 1.2, carbs: 26, fat: 0.2 },
  { name: "Sauce tomate nature", unitWeight: 100, unitLabel: "100g", kcal: 38, protein: 1.5, carbs: 7, fat: 0.3 },
  { name: "Crème fraîche 15% MG", unitWeight: 30, unitLabel: "1 c. à soupe (30g)", kcal: 165, protein: 2.8, carbs: 4, fat: 15 },
  { name: "Crème fraîche 30% MG", unitWeight: 30, unitLabel: "1 c. à soupe (30g)", kcal: 295, protein: 2.3, carbs: 3.2, fat: 30 },

  // =========================================================================
  // COMPLÉMENTS, SNACKS, BOISSONS & RESTAURATION
  // =========================================================================
  { name: "Whey protéine", unitWeight: 30, unitLabel: "1 scoop (30g)", kcal: 380, protein: 78, carbs: 7, fat: 5 },
  { name: "Whey isolate", unitWeight: 30, unitLabel: "1 scoop (30g)", kcal: 365, protein: 85, carbs: 2, fat: 1.5 },
  { name: "Barre protéinée", unitWeight: 60, unitLabel: "1 barre (60g)", kcal: 360, protein: 33, carbs: 35, fat: 11 },
  { name: "Chocolat noir 70%", unitWeight: 20, unitLabel: "2 carrés (20g)", kcal: 598, protein: 7.8, carbs: 46, fat: 43 },
  { name: "Chocolat au lait", unitWeight: 20, unitLabel: "4 carrés (20g)", kcal: 535, protein: 7.6, carbs: 59, fat: 30 },
  { name: "Nutella", unitWeight: 15, unitLabel: "1 c. à soupe (15g)", kcal: 539, protein: 6.3, carbs: 57.5, fat: 30.9 },
  { name: "Miel", unitWeight: 15, unitLabel: "1 c. à soupe (15g)", kcal: 304, protein: 0.3, carbs: 82, fat: 0 },
  { name: "Confiture", unitWeight: 20, unitLabel: "1 c. à soupe (20g)", kcal: 250, protein: 0.4, carbs: 61, fat: 0.1 },
  { name: "Croissant au beurre", unitWeight: 55, unitLabel: "1 croissant (55g)", kcal: 406, protein: 8.2, carbs: 45, fat: 21 },
  { name: "Pain au chocolat", unitWeight: 65, unitLabel: "1 pièce (65g)", kcal: 415, protein: 7.5, carbs: 46, fat: 22 },
  { name: "Café noir sans sucre", unitWeight: 150, unitLabel: "1 tasse (150ml)", kcal: 2, protein: 0.1, carbs: 0, fat: 0 },
  { name: "Café au lait", unitWeight: 200, unitLabel: "1 tasse (200ml)", kcal: 35, protein: 1.8, carbs: 2.8, fat: 1.5 },
  { name: "Jus d'orange", unitWeight: 200, unitLabel: "1 verre (200ml)", kcal: 45, protein: 0.7, carbs: 10.4, fat: 0.2 },
  { name: "Coca-Cola", unitWeight: 330, unitLabel: "1 canette (330ml)", kcal: 42, protein: 0, carbs: 10.6, fat: 0 },
  { name: "Coca-Cola Zero", unitWeight: 330, unitLabel: "1 canette (330ml)", kcal: 0.3, protein: 0, carbs: 0, fat: 0 },
  { name: "Big Mac (McDonald's)", unitWeight: 215, unitLabel: "1 burger (215g)", kcal: 236, protein: 12.5, carbs: 19.5, fat: 11.6 },
  { name: "Cheeseburger", unitWeight: 115, unitLabel: "1 burger (115g)", kcal: 263, protein: 13, carbs: 27, fat: 11 },
  { name: "Pizza Margherita", unitWeight: 350, unitLabel: "1 pizza (350g)", kcal: 245, protein: 10, carbs: 30, fat: 9 },
  { name: "Kebab (sandwich complet)", unitWeight: 400, unitLabel: "1 kebab (400g)", kcal: 215, protein: 12, carbs: 21, fat: 9 },
  { name: "Tacos français (M)", unitWeight: 420, unitLabel: "1 tacos (420g)", kcal: 240, protein: 11, carbs: 24, fat: 11 }
];