// Auto-extracted from NutriLearn Android v1.3.0 (15 generic food groups + 84+ USDA reference profiles)
import type { GenericFoodGroupDef, ReferenceMicroProfile } from '../../domain/types';

export const GENERIC_FOOD_GROUPS: Record<string, GenericFoodGroupDef> = {
  "DAIRY_YOGURT": {
    "key": "DAIRY_YOGURT",
    "label": "Dairy & Yogurt",
    "microsPer100": {
      "VITAMIN_A": 28,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.18,
      "VITAMIN_B3": 0.12,
      "VITAMIN_B5": 0.38,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B7": 3,
      "VITAMIN_B9": 8,
      "VITAMIN_B12": 0.45,
      "VITAMIN_D": 0.2,
      "VITAMIN_E": 0.05,
      "VITAMIN_K": 0.2,
      "CALCIUM": 118,
      "PHOSPHORUS": 110,
      "POTASSIUM": 145,
      "SODIUM": 45,
      "MAGNESIUM": 11,
      "IRON": 0.05,
      "ZINC": 0.5,
      "IODINE": 28,
      "SELENIUM": 6,
      "COPPER": 0.02,
      "MANGANESE": 0.01
    }
  },
  "CHEESE": {
    "key": "CHEESE",
    "label": "Cheese",
    "microsPer100": {
      "VITAMIN_A": 210,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.32,
      "VITAMIN_B3": 0.1,
      "VITAMIN_B5": 0.35,
      "VITAMIN_B6": 0.07,
      "VITAMIN_B7": 3,
      "VITAMIN_B9": 15,
      "VITAMIN_B12": 1.1,
      "VITAMIN_D": 0.4,
      "VITAMIN_E": 0.45,
      "VITAMIN_K": 2.5,
      "CALCIUM": 580,
      "PHOSPHORUS": 430,
      "POTASSIUM": 95,
      "SODIUM": 550,
      "MAGNESIUM": 24,
      "IRON": 0.4,
      "ZINC": 2.8,
      "IODINE": 35,
      "SELENIUM": 15,
      "COPPER": 0.04,
      "MANGANESE": 0.02
    }
  },
  "MEAT_POULTRY": {
    "key": "MEAT_POULTRY",
    "label": "Meat & Poultry",
    "microsPer100": {
      "VITAMIN_A": 12,
      "VITAMIN_B1": 0.2,
      "VITAMIN_B2": 0.18,
      "VITAMIN_B3": 8,
      "VITAMIN_B5": 0.9,
      "VITAMIN_B6": 0.5,
      "VITAMIN_B7": 5,
      "VITAMIN_B9": 6,
      "VITAMIN_B12": 1.2,
      "VITAMIN_D": 0.2,
      "VITAMIN_E": 0.32,
      "VITAMIN_K": 1.2,
      "CALCIUM": 14,
      "PHOSPHORUS": 215,
      "POTASSIUM": 310,
      "SODIUM": 68,
      "MAGNESIUM": 25,
      "IRON": 1.6,
      "ZINC": 2.8,
      "IODINE": 6,
      "SELENIUM": 28,
      "COPPER": 0.08,
      "MANGANESE": 0.02
    }
  },
  "FISH_SEAFOOD": {
    "key": "FISH_SEAFOOD",
    "label": "Fish & Seafood",
    "microsPer100": {
      "VITAMIN_A": 40,
      "VITAMIN_B1": 0.14,
      "VITAMIN_B2": 0.2,
      "VITAMIN_B3": 7.5,
      "VITAMIN_B5": 0.8,
      "VITAMIN_B6": 0.4,
      "VITAMIN_B7": 4.5,
      "VITAMIN_B9": 14,
      "VITAMIN_B12": 4.5,
      "VITAMIN_D": 6.5,
      "VITAMIN_E": 1.3,
      "VITAMIN_K": 2,
      "CALCIUM": 45,
      "PHOSPHORUS": 250,
      "POTASSIUM": 340,
      "SODIUM": 110,
      "MAGNESIUM": 38,
      "IRON": 1.1,
      "ZINC": 0.9,
      "IODINE": 45,
      "SELENIUM": 48,
      "COPPER": 0.08,
      "MANGANESE": 0.03
    }
  },
  "WHOLE_GRAINS_BREAD": {
    "key": "WHOLE_GRAINS_BREAD",
    "label": "Whole Grains & Cereals",
    "microsPer100": {
      "VITAMIN_B1": 0.36,
      "VITAMIN_B2": 0.15,
      "VITAMIN_B3": 3.4,
      "VITAMIN_B5": 0.75,
      "VITAMIN_B6": 0.2,
      "VITAMIN_B7": 9,
      "VITAMIN_B9": 38,
      "VITAMIN_E": 0.9,
      "VITAMIN_K": 3,
      "CALCIUM": 55,
      "PHOSPHORUS": 260,
      "POTASSIUM": 280,
      "MAGNESIUM": 95,
      "IRON": 3,
      "ZINC": 2.2,
      "IODINE": 3,
      "SELENIUM": 24,
      "COPPER": 0.3,
      "MANGANESE": 2.2
    }
  },
  "REFINED_GRAINS_PASTA": {
    "key": "REFINED_GRAINS_PASTA",
    "label": "Grains & Pasta",
    "microsPer100": {
      "VITAMIN_B1": 0.14,
      "VITAMIN_B2": 0.06,
      "VITAMIN_B3": 1.8,
      "VITAMIN_B5": 0.38,
      "VITAMIN_B6": 0.1,
      "VITAMIN_B7": 2,
      "VITAMIN_B9": 18,
      "VITAMIN_E": 0.2,
      "CALCIUM": 18,
      "PHOSPHORUS": 115,
      "POTASSIUM": 140,
      "MAGNESIUM": 32,
      "IRON": 1.1,
      "ZINC": 0.95,
      "IODINE": 1.5,
      "SELENIUM": 18,
      "COPPER": 0.15,
      "MANGANESE": 0.6
    }
  },
  "LEGUMES": {
    "key": "LEGUMES",
    "label": "Legumes & Pulses",
    "microsPer100": {
      "VITAMIN_B1": 0.18,
      "VITAMIN_B2": 0.07,
      "VITAMIN_B3": 0.75,
      "VITAMIN_B5": 0.4,
      "VITAMIN_B6": 0.14,
      "VITAMIN_B7": 3.5,
      "VITAMIN_B9": 150,
      "VITAMIN_C": 1.5,
      "VITAMIN_E": 0.4,
      "VITAMIN_K": 3,
      "CALCIUM": 35,
      "PHOSPHORUS": 165,
      "POTASSIUM": 340,
      "MAGNESIUM": 52,
      "IRON": 2.7,
      "ZINC": 1.3,
      "IODINE": 1.5,
      "SELENIUM": 3,
      "COPPER": 0.27,
      "MANGANESE": 0.65
    }
  },
  "NUTS_SEEDS": {
    "key": "NUTS_SEEDS",
    "label": "Nuts & Seeds",
    "microsPer100": {
      "VITAMIN_B1": 0.45,
      "VITAMIN_B2": 0.25,
      "VITAMIN_B3": 3.5,
      "VITAMIN_B5": 0.65,
      "VITAMIN_B6": 0.35,
      "VITAMIN_B7": 22,
      "VITAMIN_B9": 75,
      "VITAMIN_E": 9.5,
      "VITAMIN_K": 2.5,
      "CALCIUM": 110,
      "PHOSPHORUS": 520,
      "POTASSIUM": 640,
      "MAGNESIUM": 240,
      "IRON": 4.2,
      "ZINC": 3.8,
      "IODINE": 2,
      "SELENIUM": 14,
      "COPPER": 1.25,
      "MANGANESE": 2.4
    }
  },
  "VEGETABLES": {
    "key": "VEGETABLES",
    "label": "Vegetables",
    "microsPer100": {
      "VITAMIN_A": 140,
      "VITAMIN_B1": 0.06,
      "VITAMIN_B2": 0.09,
      "VITAMIN_B3": 0.65,
      "VITAMIN_B5": 0.25,
      "VITAMIN_B6": 0.15,
      "VITAMIN_B7": 1.5,
      "VITAMIN_B9": 55,
      "VITAMIN_C": 30,
      "VITAMIN_E": 0.75,
      "VITAMIN_K": 70,
      "CALCIUM": 36,
      "PHOSPHORUS": 38,
      "POTASSIUM": 290,
      "MAGNESIUM": 22,
      "IRON": 0.85,
      "ZINC": 0.3,
      "IODINE": 4,
      "SELENIUM": 0.8,
      "COPPER": 0.07,
      "MANGANESE": 0.22
    }
  },
  "FRUITS": {
    "key": "FRUITS",
    "label": "Fruits & Fruit Juice",
    "microsPer100": {
      "VITAMIN_A": 12,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.04,
      "VITAMIN_B3": 0.4,
      "VITAMIN_B5": 0.18,
      "VITAMIN_B6": 0.1,
      "VITAMIN_B7": 1,
      "VITAMIN_B9": 22,
      "VITAMIN_C": 36,
      "VITAMIN_E": 0.35,
      "VITAMIN_K": 5,
      "CALCIUM": 18,
      "PHOSPHORUS": 22,
      "POTASSIUM": 200,
      "MAGNESIUM": 13,
      "IRON": 0.25,
      "ZINC": 0.12,
      "IODINE": 1.5,
      "SELENIUM": 0.4,
      "COPPER": 0.06,
      "MANGANESE": 0.14
    }
  },
  "PLANT_OILS_FATS": {
    "key": "PLANT_OILS_FATS",
    "label": "Plant Oils & Fats",
    "microsPer100": {
      "VITAMIN_E": 16,
      "VITAMIN_K": 42
    }
  },
  "PLANT_MILK": {
    "key": "PLANT_MILK",
    "label": "Plant-Based Milk",
    "microsPer100": {
      "VITAMIN_B2": 0.12,
      "VITAMIN_B12": 0.35,
      "VITAMIN_D": 0.75,
      "VITAMIN_E": 0.45,
      "CALCIUM": 110,
      "PHOSPHORUS": 45,
      "POTASSIUM": 90,
      "MAGNESIUM": 12,
      "IRON": 0.25,
      "ZINC": 0.2,
      "SELENIUM": 1.5,
      "COPPER": 0.05,
      "MANGANESE": 0.12
    }
  },
  "COCOA_BAKERY": {
    "key": "COCOA_BAKERY",
    "label": "Cocoa & Baked Snacks",
    "microsPer100": {
      "VITAMIN_B1": 0.09,
      "VITAMIN_B2": 0.08,
      "VITAMIN_B3": 1,
      "VITAMIN_B5": 0.3,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B9": 16,
      "VITAMIN_E": 0.7,
      "VITAMIN_K": 3,
      "CALCIUM": 45,
      "PHOSPHORUS": 145,
      "POTASSIUM": 240,
      "MAGNESIUM": 68,
      "IRON": 3.2,
      "ZINC": 1.2,
      "SELENIUM": 6,
      "COPPER": 0.42,
      "MANGANESE": 0.65
    }
  },
  "VEGETABLE_JUICE": {
    "key": "VEGETABLE_JUICE",
    "label": "Vegetable Juice & Broth",
    "microsPer100": {
      "VITAMIN_A": 180,
      "VITAMIN_B1": 0.05,
      "VITAMIN_B2": 0.04,
      "VITAMIN_B3": 0.65,
      "VITAMIN_B5": 0.22,
      "VITAMIN_B6": 0.14,
      "VITAMIN_B9": 26,
      "VITAMIN_C": 14,
      "VITAMIN_E": 0.45,
      "VITAMIN_K": 8,
      "CALCIUM": 18,
      "PHOSPHORUS": 26,
      "POTASSIUM": 230,
      "SODIUM": 120,
      "MAGNESIUM": 13,
      "IRON": 0.45,
      "ZINC": 0.16,
      "COPPER": 0.06,
      "MANGANESE": 0.12
    }
  },
  "FRUIT_SPRITZER": {
    "key": "FRUIT_SPRITZER",
    "label": "Fruit Spritzer (Schorle)",
    "microsPer100": {
      "VITAMIN_A": 2,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.02,
      "VITAMIN_B3": 0.1,
      "VITAMIN_B5": 0.06,
      "VITAMIN_B6": 0.03,
      "VITAMIN_B9": 6,
      "VITAMIN_C": 9,
      "CALCIUM": 8,
      "PHOSPHORUS": 8,
      "POTASSIUM": 72,
      "SODIUM": 4,
      "MAGNESIUM": 5,
      "IRON": 0.08,
      "ZINC": 0.03,
      "COPPER": 0.02,
      "MANGANESE": 0.03
    }
  }
};

export const REFERENCE_MICRO_PROFILES: ReferenceMicroProfile[] = [
  {
    "id": "yogurt_whole",
    "displayName": "Whole Milk Yogurt 3.5%",
    "categoryTags": [
      "en:plain-yogurts",
      "en:yogurts",
      "en:whole-milk-yogurts",
      "de:naturjoghurt"
    ],
    "keywords": [
      "yogurt",
      "yoghurt",
      "joghurt",
      "naturjoghurt",
      "vollmilchjoghurt"
    ],
    "microsPer100": {
      "VITAMIN_A": 27,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.14,
      "VITAMIN_B3": 0.08,
      "VITAMIN_B5": 0.39,
      "VITAMIN_B6": 0.03,
      "VITAMIN_B7": 2.9,
      "VITAMIN_B9": 7,
      "VITAMIN_B12": 0.37,
      "VITAMIN_C": 0.5,
      "VITAMIN_D": 0.1,
      "VITAMIN_E": 0.06,
      "VITAMIN_K": 0.2,
      "CALCIUM": 121,
      "PHOSPHORUS": 95,
      "POTASSIUM": 155,
      "SODIUM": 46,
      "MAGNESIUM": 12,
      "IRON": 0.05,
      "ZINC": 0.59,
      "IODINE": 26,
      "SELENIUM": 2.2,
      "COPPER": 0.01,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "ayran",
    "displayName": "Ayran (Salted Yogurt Drink)",
    "categoryTags": [
      "en:ayran",
      "en:yogurt-drinks"
    ],
    "keywords": [
      "ayran",
      "trinkjoghurt"
    ],
    "microsPer100": {
      "VITAMIN_A": 16,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.09,
      "VITAMIN_B3": 0.05,
      "VITAMIN_B5": 0.23,
      "VITAMIN_B6": 0.02,
      "VITAMIN_B7": 1.7,
      "VITAMIN_B9": 4,
      "VITAMIN_B12": 0.22,
      "VITAMIN_C": 0.3,
      "VITAMIN_D": 0.05,
      "VITAMIN_E": 0.03,
      "VITAMIN_K": 0.1,
      "CALCIUM": 73,
      "PHOSPHORUS": 57,
      "POTASSIUM": 93,
      "SODIUM": 280,
      "MAGNESIUM": 7,
      "IRON": 0.03,
      "ZINC": 0.35,
      "IODINE": 15,
      "SELENIUM": 1.3,
      "COPPER": 0.01,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "greek_yogurt",
    "displayName": "Greek Yogurt (Plain 2%)",
    "categoryTags": [
      "en:greek-style-yogurts",
      "en:strained-yogurts"
    ],
    "keywords": [
      "greek yogurt",
      "griechischer joghurt",
      "griechische art"
    ],
    "microsPer100": {
      "VITAMIN_A": 20,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.23,
      "VITAMIN_B3": 0.2,
      "VITAMIN_B5": 0.33,
      "VITAMIN_B6": 0.06,
      "VITAMIN_B7": 3.2,
      "VITAMIN_B9": 12,
      "VITAMIN_B12": 0.52,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0.1,
      "VITAMIN_E": 0.04,
      "VITAMIN_K": 0.2,
      "CALCIUM": 115,
      "PHOSPHORUS": 137,
      "POTASSIUM": 141,
      "SODIUM": 36,
      "MAGNESIUM": 11,
      "IRON": 0.04,
      "ZINC": 0.6,
      "IODINE": 30,
      "SELENIUM": 9.7,
      "COPPER": 0.02,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "whole_milk",
    "displayName": "Whole Milk 3.5%",
    "categoryTags": [
      "en:whole-milks",
      "en:milks",
      "en:uht-milks",
      "en:fresh-milks",
      "en:semi-skimmed-milks",
      "en:skimmed-milks"
    ],
    "keywords": [
      "vollmilch",
      "frischmilch",
      "h-milch",
      "alpenmilch",
      "weidemilch",
      "whole milk",
      "cow milk",
      "milch"
    ],
    "microsPer100": {
      "VITAMIN_A": 46,
      "VITAMIN_B1": 0.05,
      "VITAMIN_B2": 0.17,
      "VITAMIN_B3": 0.09,
      "VITAMIN_B5": 0.37,
      "VITAMIN_B6": 0.04,
      "VITAMIN_B7": 3,
      "VITAMIN_B9": 5,
      "VITAMIN_B12": 0.45,
      "VITAMIN_C": 0,
      "VITAMIN_D": 1.3,
      "VITAMIN_E": 0.07,
      "VITAMIN_K": 0.3,
      "CALCIUM": 113,
      "PHOSPHORUS": 84,
      "POTASSIUM": 132,
      "SODIUM": 43,
      "MAGNESIUM": 10,
      "IRON": 0.03,
      "ZINC": 0.37,
      "IODINE": 34,
      "SELENIUM": 3.7,
      "COPPER": 0.02,
      "MANGANESE": 0
    }
  },
  {
    "id": "cottage_cheese",
    "displayName": "Cottage Cheese (Low Fat 2%)",
    "categoryTags": [
      "en:cottage-cheeses"
    ],
    "keywords": [
      "cottage cheese",
      "körniger frischkäse",
      "koerniger frischkaese",
      "hüttenkäse",
      "huettenkaese"
    ],
    "microsPer100": {
      "VITAMIN_A": 20,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.25,
      "VITAMIN_B3": 0.14,
      "VITAMIN_B5": 0.56,
      "VITAMIN_B6": 0.06,
      "VITAMIN_B7": 2,
      "VITAMIN_B9": 12,
      "VITAMIN_B12": 0.47,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0.1,
      "VITAMIN_E": 0.05,
      "VITAMIN_K": 0.2,
      "CALCIUM": 103,
      "PHOSPHORUS": 148,
      "POTASSIUM": 120,
      "SODIUM": 321,
      "MAGNESIUM": 9,
      "IRON": 0.13,
      "ZINC": 0.51,
      "IODINE": 26,
      "SELENIUM": 14.6,
      "COPPER": 0.03,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "cheddar",
    "displayName": "Aged Cheddar Cheese",
    "categoryTags": [
      "en:cheddars",
      "en:hard-cheeses",
      "en:gouda",
      "en:emmentaler",
      "en:parmesan",
      "en:edam"
    ],
    "keywords": [
      "cheddar",
      "gouda",
      "emmentaler",
      "bergkäse",
      "bergkaese",
      "parmesan",
      "grana padano",
      "edamer",
      "tilsiter",
      "schnittkäse",
      "hartkäse"
    ],
    "microsPer100": {
      "VITAMIN_A": 265,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.38,
      "VITAMIN_B3": 0.08,
      "VITAMIN_B5": 0.41,
      "VITAMIN_B6": 0.07,
      "VITAMIN_B7": 3.8,
      "VITAMIN_B9": 18,
      "VITAMIN_B12": 0.83,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0.6,
      "VITAMIN_E": 0.71,
      "VITAMIN_K": 2.8,
      "CALCIUM": 721,
      "PHOSPHORUS": 512,
      "POTASSIUM": 98,
      "SODIUM": 621,
      "MAGNESIUM": 28,
      "IRON": 0.68,
      "ZINC": 3.11,
      "IODINE": 39,
      "SELENIUM": 13.9,
      "COPPER": 0.03,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "beef_steak",
    "displayName": "Beef Steak (Sirloin, Cooked)",
    "categoryTags": [
      "en:beef",
      "en:beef-steaks"
    ],
    "keywords": [
      "beef",
      "steak",
      "sirloin",
      "rindfleisch",
      "rindersteak",
      "rinderfilet",
      "roastbeef"
    ],
    "microsPer100": {
      "VITAMIN_A": 2,
      "VITAMIN_B1": 0.09,
      "VITAMIN_B2": 0.19,
      "VITAMIN_B3": 6.8,
      "VITAMIN_B5": 0.72,
      "VITAMIN_B6": 0.54,
      "VITAMIN_B7": 3.1,
      "VITAMIN_B9": 9,
      "VITAMIN_B12": 2.4,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0.1,
      "VITAMIN_E": 0.42,
      "VITAMIN_K": 1.6,
      "CALCIUM": 18,
      "PHOSPHORUS": 219,
      "POTASSIUM": 356,
      "SODIUM": 56,
      "MAGNESIUM": 24,
      "IRON": 2.6,
      "ZINC": 5.4,
      "IODINE": 4,
      "SELENIUM": 31.8,
      "COPPER": 0.09,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "beef_liver",
    "displayName": "Beef Liver (Pan-Seared)",
    "categoryTags": [
      "en:livers",
      "en:beef-liver"
    ],
    "keywords": [
      "beef liver",
      "rinderleber",
      "kalbsleber",
      "leber"
    ],
    "microsPer100": {
      "VITAMIN_A": 7740,
      "VITAMIN_B1": 0.19,
      "VITAMIN_B2": 3.42,
      "VITAMIN_B3": 17.5,
      "VITAMIN_B5": 7.1,
      "VITAMIN_B6": 1.03,
      "VITAMIN_B7": 41.6,
      "VITAMIN_B9": 253,
      "VITAMIN_B12": 70.6,
      "VITAMIN_C": 1.9,
      "VITAMIN_D": 1.2,
      "VITAMIN_E": 0.46,
      "VITAMIN_K": 3.9,
      "CALCIUM": 6,
      "PHOSPHORUS": 497,
      "POTASSIUM": 352,
      "SODIUM": 79,
      "MAGNESIUM": 21,
      "IRON": 6.54,
      "ZINC": 5.3,
      "IODINE": 14,
      "SELENIUM": 36.1,
      "COPPER": 14.3,
      "MANGANESE": 0.37
    }
  },
  {
    "id": "chicken_thigh",
    "displayName": "Chicken Thighs (Skin-On, Cooked)",
    "categoryTags": [
      "en:chicken-thighs",
      "en:chicken-legs"
    ],
    "keywords": [
      "chicken thigh",
      "hähnchenschenkel",
      "haehnchenschenkel",
      "hähnchenkeule",
      "geflügelkeule"
    ],
    "microsPer100": {
      "VITAMIN_A": 44,
      "VITAMIN_B1": 0.08,
      "VITAMIN_B2": 0.22,
      "VITAMIN_B3": 6.2,
      "VITAMIN_B5": 1.25,
      "VITAMIN_B6": 0.41,
      "VITAMIN_B7": 10,
      "VITAMIN_B9": 7,
      "VITAMIN_B12": 0.44,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0.2,
      "VITAMIN_E": 0.35,
      "VITAMIN_K": 3.2,
      "CALCIUM": 12,
      "PHOSPHORUS": 188,
      "POTASSIUM": 238,
      "SODIUM": 84,
      "MAGNESIUM": 23,
      "IRON": 1.1,
      "ZINC": 1.9,
      "IODINE": 7,
      "SELENIUM": 24.5,
      "COPPER": 0.08,
      "MANGANESE": 0.02
    }
  },
  {
    "id": "chicken_breast",
    "displayName": "Chicken Breast (Skinless, Cooked)",
    "categoryTags": [
      "en:chicken-breasts",
      "en:chickens",
      "en:poultry"
    ],
    "keywords": [
      "chicken breast",
      "hähnchenbrust",
      "haehnchenbrust",
      "hühnerbrust",
      "huehnerbrust",
      "hähnchen",
      "chicken"
    ],
    "microsPer100": {
      "VITAMIN_A": 6,
      "VITAMIN_B1": 0.07,
      "VITAMIN_B2": 0.11,
      "VITAMIN_B3": 13.7,
      "VITAMIN_B5": 0.97,
      "VITAMIN_B6": 0.6,
      "VITAMIN_B7": 6,
      "VITAMIN_B9": 4,
      "VITAMIN_B12": 0.34,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0.1,
      "VITAMIN_E": 0.27,
      "VITAMIN_K": 0.3,
      "CALCIUM": 15,
      "PHOSPHORUS": 228,
      "POTASSIUM": 256,
      "SODIUM": 74,
      "MAGNESIUM": 29,
      "IRON": 1.04,
      "ZINC": 1,
      "IODINE": 6,
      "SELENIUM": 27.6,
      "COPPER": 0.05,
      "MANGANESE": 0.02
    }
  },
  {
    "id": "eggs",
    "displayName": "Eggs (Whole, Boiled)",
    "categoryTags": [
      "en:eggs",
      "en:chicken-eggs",
      "en:free-range-eggs"
    ],
    "keywords": [
      "eggs",
      "eier",
      "freilandeier",
      "bodenhaltung",
      "bio-eier",
      "vollei"
    ],
    "microsPer100": {
      "VITAMIN_A": 149,
      "VITAMIN_B1": 0.07,
      "VITAMIN_B2": 0.51,
      "VITAMIN_B3": 0.06,
      "VITAMIN_B5": 1.4,
      "VITAMIN_B6": 0.12,
      "VITAMIN_B7": 20,
      "VITAMIN_B9": 44,
      "VITAMIN_B12": 1.11,
      "VITAMIN_C": 0,
      "VITAMIN_D": 2.2,
      "VITAMIN_E": 1.03,
      "VITAMIN_K": 0.3,
      "CALCIUM": 50,
      "PHOSPHORUS": 172,
      "POTASSIUM": 126,
      "SODIUM": 124,
      "MAGNESIUM": 10,
      "IRON": 1.19,
      "ZINC": 1.05,
      "IODINE": 48,
      "SELENIUM": 30.8,
      "COPPER": 0.06,
      "MANGANESE": 0.03
    }
  },
  {
    "id": "salmon",
    "displayName": "Atlantic Salmon (Baked)",
    "categoryTags": [
      "en:salmons",
      "en:atlantic-salmons",
      "en:smoked-salmons"
    ],
    "keywords": [
      "salmon",
      "lachs",
      "räucherlachs",
      "raeucherlachs",
      "wildlachs",
      "lachsfilet"
    ],
    "microsPer100": {
      "VITAMIN_A": 69,
      "VITAMIN_B1": 0.34,
      "VITAMIN_B2": 0.15,
      "VITAMIN_B3": 8,
      "VITAMIN_B5": 1.46,
      "VITAMIN_B6": 0.64,
      "VITAMIN_B7": 5,
      "VITAMIN_B9": 34,
      "VITAMIN_B12": 2.8,
      "VITAMIN_C": 3.7,
      "VITAMIN_D": 13.1,
      "VITAMIN_E": 1.14,
      "VITAMIN_K": 0.5,
      "CALCIUM": 15,
      "PHOSPHORUS": 252,
      "POTASSIUM": 384,
      "SODIUM": 61,
      "MAGNESIUM": 30,
      "IRON": 0.34,
      "ZINC": 0.43,
      "IODINE": 32,
      "SELENIUM": 41.4,
      "COPPER": 0.05,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "sardines",
    "displayName": "Sardines (Canned in Olive Oil)",
    "categoryTags": [
      "en:sardines",
      "en:canned-sardines"
    ],
    "keywords": [
      "sardines",
      "sardinen",
      "ölsardinen"
    ],
    "microsPer100": {
      "VITAMIN_A": 32,
      "VITAMIN_B1": 0.08,
      "VITAMIN_B2": 0.23,
      "VITAMIN_B3": 5.2,
      "VITAMIN_B5": 0.64,
      "VITAMIN_B6": 0.17,
      "VITAMIN_B7": 5,
      "VITAMIN_B9": 10,
      "VITAMIN_B12": 8.94,
      "VITAMIN_C": 0,
      "VITAMIN_D": 4.8,
      "VITAMIN_E": 2.04,
      "VITAMIN_K": 2.6,
      "CALCIUM": 382,
      "PHOSPHORUS": 490,
      "POTASSIUM": 397,
      "SODIUM": 307,
      "MAGNESIUM": 39,
      "IRON": 2.92,
      "ZINC": 1.31,
      "IODINE": 36,
      "SELENIUM": 52.7,
      "COPPER": 0.19,
      "MANGANESE": 0.11
    }
  },
  {
    "id": "mackerel",
    "displayName": "Mackerel (Baked)",
    "categoryTags": [
      "en:mackerels"
    ],
    "keywords": [
      "mackerel",
      "makrele",
      "makrelenfilet"
    ],
    "microsPer100": {
      "VITAMIN_A": 54,
      "VITAMIN_B1": 0.16,
      "VITAMIN_B2": 0.41,
      "VITAMIN_B3": 6.8,
      "VITAMIN_B5": 0.99,
      "VITAMIN_B6": 0.46,
      "VITAMIN_B7": 6,
      "VITAMIN_B9": 2,
      "VITAMIN_B12": 19,
      "VITAMIN_C": 0.4,
      "VITAMIN_D": 16.1,
      "VITAMIN_E": 2.38,
      "VITAMIN_K": 7.8,
      "CALCIUM": 15,
      "PHOSPHORUS": 278,
      "POTASSIUM": 401,
      "SODIUM": 83,
      "MAGNESIUM": 97,
      "IRON": 1.57,
      "ZINC": 0.94,
      "IODINE": 55,
      "SELENIUM": 51.6,
      "COPPER": 0.09,
      "MANGANESE": 0.02
    }
  },
  {
    "id": "tuna",
    "displayName": "Tuna (Light, Canned in Water)",
    "categoryTags": [
      "en:tunas",
      "en:canned-tunas"
    ],
    "keywords": [
      "tuna",
      "thunfisch",
      "thunfischfilet"
    ],
    "microsPer100": {
      "VITAMIN_A": 17,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.12,
      "VITAMIN_B3": 13.3,
      "VITAMIN_B5": 0.21,
      "VITAMIN_B6": 0.35,
      "VITAMIN_B7": 3,
      "VITAMIN_B9": 4,
      "VITAMIN_B12": 2.99,
      "VITAMIN_C": 0,
      "VITAMIN_D": 2,
      "VITAMIN_E": 0.85,
      "VITAMIN_K": 2.5,
      "CALCIUM": 11,
      "PHOSPHORUS": 163,
      "POTASSIUM": 237,
      "SODIUM": 247,
      "MAGNESIUM": 27,
      "IRON": 1.53,
      "ZINC": 0.77,
      "IODINE": 18,
      "SELENIUM": 80.4,
      "COPPER": 0.07,
      "MANGANESE": 0.02
    }
  },
  {
    "id": "oats",
    "displayName": "Rolled Oats (Dry)",
    "categoryTags": [
      "en:rolled-oats",
      "en:oat-flakes",
      "en:oats",
      "en:porridge"
    ],
    "keywords": [
      "oats",
      "oatmeal",
      "haferflocken",
      "kernige haferflocken",
      "zarte haferflocken",
      "porridge",
      "hafer"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.46,
      "VITAMIN_B2": 0.15,
      "VITAMIN_B3": 1.12,
      "VITAMIN_B5": 1.12,
      "VITAMIN_B6": 0.1,
      "VITAMIN_B7": 20,
      "VITAMIN_B9": 32,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.42,
      "VITAMIN_K": 2,
      "CALCIUM": 52,
      "PHOSPHORUS": 410,
      "POTASSIUM": 362,
      "SODIUM": 6,
      "MAGNESIUM": 138,
      "IRON": 4.25,
      "ZINC": 3.64,
      "IODINE": 1.5,
      "SELENIUM": 28.9,
      "COPPER": 0.39,
      "MANGANESE": 3.63
    }
  },
  {
    "id": "potatoes",
    "displayName": "Potatoes (Boiled with Skin)",
    "categoryTags": [
      "en:potatoes"
    ],
    "keywords": [
      "potato",
      "potatoes",
      "kartoffel",
      "kartoffeln",
      "pellkartoffeln"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.11,
      "VITAMIN_B2": 0.02,
      "VITAMIN_B3": 1.44,
      "VITAMIN_B5": 0.52,
      "VITAMIN_B6": 0.3,
      "VITAMIN_B7": 0.6,
      "VITAMIN_B9": 10,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 13,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.01,
      "VITAMIN_K": 2.2,
      "CALCIUM": 5,
      "PHOSPHORUS": 44,
      "POTASSIUM": 379,
      "SODIUM": 4,
      "MAGNESIUM": 22,
      "IRON": 0.31,
      "ZINC": 0.3,
      "IODINE": 4.5,
      "SELENIUM": 0.3,
      "COPPER": 0.19,
      "MANGANESE": 0.14
    }
  },
  {
    "id": "sweet_potato",
    "displayName": "Sweet Potato (Baked)",
    "categoryTags": [
      "en:sweet-potatoes"
    ],
    "keywords": [
      "sweet potato",
      "süßkartoffel",
      "suesskartoffel"
    ],
    "microsPer100": {
      "VITAMIN_A": 961,
      "VITAMIN_B1": 0.11,
      "VITAMIN_B2": 0.11,
      "VITAMIN_B3": 1.49,
      "VITAMIN_B5": 0.88,
      "VITAMIN_B6": 0.29,
      "VITAMIN_B7": 4.8,
      "VITAMIN_B9": 6,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 19.6,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.71,
      "VITAMIN_K": 2.3,
      "CALCIUM": 38,
      "PHOSPHORUS": 54,
      "POTASSIUM": 475,
      "SODIUM": 36,
      "MAGNESIUM": 27,
      "IRON": 0.69,
      "ZINC": 0.32,
      "IODINE": 3,
      "SELENIUM": 0.2,
      "COPPER": 0.16,
      "MANGANESE": 0.5
    }
  },
  {
    "id": "quinoa",
    "displayName": "Quinoa (Cooked)",
    "categoryTags": [
      "en:quinoa"
    ],
    "keywords": [
      "quinoa"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.11,
      "VITAMIN_B2": 0.11,
      "VITAMIN_B3": 0.41,
      "VITAMIN_B5": 0.28,
      "VITAMIN_B6": 0.12,
      "VITAMIN_B7": 2.5,
      "VITAMIN_B9": 42,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.63,
      "VITAMIN_K": 0,
      "CALCIUM": 17,
      "PHOSPHORUS": 152,
      "POTASSIUM": 172,
      "SODIUM": 7,
      "MAGNESIUM": 64,
      "IRON": 1.49,
      "ZINC": 1.09,
      "IODINE": 0.5,
      "SELENIUM": 2.8,
      "COPPER": 0.19,
      "MANGANESE": 0.63
    }
  },
  {
    "id": "brown_rice",
    "displayName": "Brown Rice (Cooked)",
    "categoryTags": [
      "en:brown-rices",
      "en:wholegrain-rices"
    ],
    "keywords": [
      "brown rice",
      "vollkornreis",
      "naturreis"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.18,
      "VITAMIN_B2": 0.07,
      "VITAMIN_B3": 2.56,
      "VITAMIN_B5": 0.39,
      "VITAMIN_B6": 0.12,
      "VITAMIN_B7": 3,
      "VITAMIN_B9": 9,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.18,
      "VITAMIN_K": 0.2,
      "CALCIUM": 3,
      "PHOSPHORUS": 103,
      "POTASSIUM": 86,
      "SODIUM": 4,
      "MAGNESIUM": 39,
      "IRON": 0.56,
      "ZINC": 0.71,
      "IODINE": 1,
      "SELENIUM": 5.8,
      "COPPER": 0.11,
      "MANGANESE": 0.97
    }
  },
  {
    "id": "whole_wheat_bread",
    "displayName": "Whole Wheat Sourdough Bread",
    "categoryTags": [
      "en:wholemeal-breads",
      "en:sourdough-breads",
      "en:rye-breads",
      "en:breads"
    ],
    "keywords": [
      "vollkornbrot",
      "sauerteigbrot",
      "roggenbrot",
      "dinkelbrot",
      "bauernbrot",
      "whole wheat bread",
      "sourdough",
      "knäckebrot",
      "knaeckebrot",
      "brot"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.39,
      "VITAMIN_B2": 0.17,
      "VITAMIN_B3": 4.4,
      "VITAMIN_B5": 0.65,
      "VITAMIN_B6": 0.21,
      "VITAMIN_B7": 6,
      "VITAMIN_B9": 44,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 1.6,
      "VITAMIN_K": 7.8,
      "CALCIUM": 107,
      "PHOSPHORUS": 212,
      "POTASSIUM": 254,
      "SODIUM": 450,
      "MAGNESIUM": 75,
      "IRON": 2.47,
      "ZINC": 1.76,
      "IODINE": 8,
      "SELENIUM": 30,
      "COPPER": 0.25,
      "MANGANESE": 2.13
    }
  },
  {
    "id": "lentils",
    "displayName": "Lentils (Cooked)",
    "categoryTags": [
      "en:lentils",
      "en:red-lentils",
      "en:green-lentils"
    ],
    "keywords": [
      "lentils",
      "linsen",
      "rote linsen",
      "berg-linsen",
      "belugalinsen"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.17,
      "VITAMIN_B2": 0.07,
      "VITAMIN_B3": 1.06,
      "VITAMIN_B5": 0.64,
      "VITAMIN_B6": 0.18,
      "VITAMIN_B7": 4,
      "VITAMIN_B9": 181,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 1.5,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.11,
      "VITAMIN_K": 1.7,
      "CALCIUM": 19,
      "PHOSPHORUS": 180,
      "POTASSIUM": 369,
      "SODIUM": 2,
      "MAGNESIUM": 36,
      "IRON": 3.33,
      "ZINC": 1.27,
      "IODINE": 1,
      "SELENIUM": 2.8,
      "COPPER": 0.25,
      "MANGANESE": 0.49
    }
  },
  {
    "id": "chickpeas",
    "displayName": "Chickpeas (Cooked)",
    "categoryTags": [
      "en:chickpeas"
    ],
    "keywords": [
      "chickpeas",
      "kichererbsen"
    ],
    "microsPer100": {
      "VITAMIN_A": 1,
      "VITAMIN_B1": 0.12,
      "VITAMIN_B2": 0.06,
      "VITAMIN_B3": 0.53,
      "VITAMIN_B5": 0.29,
      "VITAMIN_B6": 0.14,
      "VITAMIN_B7": 3,
      "VITAMIN_B9": 172,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 1.3,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.35,
      "VITAMIN_K": 4,
      "CALCIUM": 49,
      "PHOSPHORUS": 168,
      "POTASSIUM": 291,
      "SODIUM": 7,
      "MAGNESIUM": 48,
      "IRON": 2.89,
      "ZINC": 1.53,
      "IODINE": 1.5,
      "SELENIUM": 3.7,
      "COPPER": 0.35,
      "MANGANESE": 1.03
    }
  },
  {
    "id": "black_beans",
    "displayName": "Black Beans (Cooked)",
    "categoryTags": [
      "en:black-beans",
      "en:kidney-beans",
      "en:beans"
    ],
    "keywords": [
      "black beans",
      "kidneybohnen",
      "schwarze bohnen",
      "weiße bohnen",
      "bohnen",
      "kidney beans"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.24,
      "VITAMIN_B2": 0.06,
      "VITAMIN_B3": 0.51,
      "VITAMIN_B5": 0.24,
      "VITAMIN_B6": 0.07,
      "VITAMIN_B7": 2.5,
      "VITAMIN_B9": 149,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.87,
      "VITAMIN_K": 3.3,
      "CALCIUM": 27,
      "PHOSPHORUS": 140,
      "POTASSIUM": 355,
      "SODIUM": 1,
      "MAGNESIUM": 70,
      "IRON": 2.1,
      "ZINC": 1.12,
      "IODINE": 1,
      "SELENIUM": 1.2,
      "COPPER": 0.21,
      "MANGANESE": 0.44
    }
  },
  {
    "id": "tofu",
    "displayName": "Firm Tofu (Calcium-Set)",
    "categoryTags": [
      "en:tofu",
      "en:plain-tofu",
      "en:smoked-tofu"
    ],
    "keywords": [
      "tofu",
      "räuchertofu",
      "raeuchertofu",
      "naturtofu"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.16,
      "VITAMIN_B2": 0.1,
      "VITAMIN_B3": 0.38,
      "VITAMIN_B5": 0.13,
      "VITAMIN_B6": 0.09,
      "VITAMIN_B7": 5,
      "VITAMIN_B9": 29,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0.2,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.01,
      "VITAMIN_K": 2.4,
      "CALCIUM": 683,
      "PHOSPHORUS": 190,
      "POTASSIUM": 237,
      "SODIUM": 14,
      "MAGNESIUM": 58,
      "IRON": 2.66,
      "ZINC": 1.57,
      "IODINE": 1,
      "SELENIUM": 17.4,
      "COPPER": 0.38,
      "MANGANESE": 1.18
    }
  },
  {
    "id": "spinach",
    "displayName": "Spinach (Raw)",
    "categoryTags": [
      "en:spinaches",
      "en:frozen-spinach"
    ],
    "keywords": [
      "spinach",
      "spinat",
      "blattspinat",
      "rahmsinat",
      "babyspinat"
    ],
    "microsPer100": {
      "VITAMIN_A": 469,
      "VITAMIN_B1": 0.08,
      "VITAMIN_B2": 0.19,
      "VITAMIN_B3": 0.72,
      "VITAMIN_B5": 0.07,
      "VITAMIN_B6": 0.2,
      "VITAMIN_B7": 6.9,
      "VITAMIN_B9": 194,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 28.1,
      "VITAMIN_D": 0,
      "VITAMIN_E": 2.03,
      "VITAMIN_K": 483,
      "CALCIUM": 99,
      "PHOSPHORUS": 49,
      "POTASSIUM": 558,
      "SODIUM": 79,
      "MAGNESIUM": 79,
      "IRON": 2.71,
      "ZINC": 0.53,
      "IODINE": 12,
      "SELENIUM": 1,
      "COPPER": 0.13,
      "MANGANESE": 0.9
    }
  },
  {
    "id": "broccoli",
    "displayName": "Broccoli (Steamed)",
    "categoryTags": [
      "en:broccolis"
    ],
    "keywords": [
      "broccoli",
      "brokkoli"
    ],
    "microsPer100": {
      "VITAMIN_A": 77,
      "VITAMIN_B1": 0.06,
      "VITAMIN_B2": 0.12,
      "VITAMIN_B3": 0.55,
      "VITAMIN_B5": 0.62,
      "VITAMIN_B6": 0.2,
      "VITAMIN_B7": 0.9,
      "VITAMIN_B9": 108,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 64.9,
      "VITAMIN_D": 0,
      "VITAMIN_E": 1.45,
      "VITAMIN_K": 141,
      "CALCIUM": 40,
      "PHOSPHORUS": 67,
      "POTASSIUM": 293,
      "SODIUM": 41,
      "MAGNESIUM": 21,
      "IRON": 0.67,
      "ZINC": 0.45,
      "IODINE": 15,
      "SELENIUM": 1.6,
      "COPPER": 0.06,
      "MANGANESE": 0.19
    }
  },
  {
    "id": "sauerkraut",
    "displayName": "Sauerkraut (Fermented Cabbage)",
    "categoryTags": [
      "en:sauerkraut",
      "en:kimchi"
    ],
    "keywords": [
      "sauerkraut",
      "weinsauerkraut",
      "kimchi"
    ],
    "microsPer100": {
      "VITAMIN_A": 1,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.02,
      "VITAMIN_B3": 0.14,
      "VITAMIN_B5": 0.09,
      "VITAMIN_B6": 0.13,
      "VITAMIN_B7": 0.5,
      "VITAMIN_B9": 24,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 14.7,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.14,
      "VITAMIN_K": 13,
      "CALCIUM": 30,
      "PHOSPHORUS": 20,
      "POTASSIUM": 170,
      "SODIUM": 661,
      "MAGNESIUM": 13,
      "IRON": 1.47,
      "ZINC": 0.19,
      "IODINE": 3,
      "SELENIUM": 0.6,
      "COPPER": 0.1,
      "MANGANESE": 0.15
    }
  },
  {
    "id": "kale",
    "displayName": "Kale (Raw)",
    "categoryTags": [
      "en:kales"
    ],
    "keywords": [
      "kale",
      "grünkohl",
      "gruenkohl"
    ],
    "microsPer100": {
      "VITAMIN_A": 241,
      "VITAMIN_B1": 0.11,
      "VITAMIN_B2": 0.35,
      "VITAMIN_B3": 1.18,
      "VITAMIN_B5": 0.37,
      "VITAMIN_B6": 0.15,
      "VITAMIN_B7": 0.5,
      "VITAMIN_B9": 62,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 93.4,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.66,
      "VITAMIN_K": 390,
      "CALCIUM": 254,
      "PHOSPHORUS": 55,
      "POTASSIUM": 348,
      "SODIUM": 53,
      "MAGNESIUM": 33,
      "IRON": 1.6,
      "ZINC": 0.39,
      "IODINE": 3,
      "SELENIUM": 0.9,
      "COPPER": 0.05,
      "MANGANESE": 0.92
    }
  },
  {
    "id": "bell_pepper",
    "displayName": "Red Bell Pepper (Raw)",
    "categoryTags": [
      "en:bell-peppers",
      "en:sweet-peppers"
    ],
    "keywords": [
      "bell pepper",
      "paprika",
      "spitzpaprika"
    ],
    "microsPer100": {
      "VITAMIN_A": 157,
      "VITAMIN_B1": 0.05,
      "VITAMIN_B2": 0.09,
      "VITAMIN_B3": 0.98,
      "VITAMIN_B5": 0.32,
      "VITAMIN_B6": 0.29,
      "VITAMIN_B7": 1,
      "VITAMIN_B9": 46,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 127.7,
      "VITAMIN_D": 0,
      "VITAMIN_E": 1.58,
      "VITAMIN_K": 4.9,
      "CALCIUM": 7,
      "PHOSPHORUS": 26,
      "POTASSIUM": 211,
      "SODIUM": 4,
      "MAGNESIUM": 12,
      "IRON": 0.43,
      "ZINC": 0.25,
      "IODINE": 1,
      "SELENIUM": 0.1,
      "COPPER": 0.02,
      "MANGANESE": 0.11
    }
  },
  {
    "id": "carrots",
    "displayName": "Carrots (Raw)",
    "categoryTags": [
      "en:carrots"
    ],
    "keywords": [
      "carrot",
      "carrots",
      "karotte",
      "karotten",
      "möhre",
      "möhren",
      "moehren"
    ],
    "microsPer100": {
      "VITAMIN_A": 835,
      "VITAMIN_B1": 0.07,
      "VITAMIN_B2": 0.06,
      "VITAMIN_B3": 0.98,
      "VITAMIN_B5": 0.27,
      "VITAMIN_B6": 0.14,
      "VITAMIN_B7": 3,
      "VITAMIN_B9": 19,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 5.9,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.66,
      "VITAMIN_K": 13.2,
      "CALCIUM": 33,
      "PHOSPHORUS": 35,
      "POTASSIUM": 320,
      "SODIUM": 69,
      "MAGNESIUM": 12,
      "IRON": 0.3,
      "ZINC": 0.24,
      "IODINE": 2,
      "SELENIUM": 0.1,
      "COPPER": 0.05,
      "MANGANESE": 0.14
    }
  },
  {
    "id": "tomatoes",
    "displayName": "Tomatoes (Fresh)",
    "categoryTags": [
      "en:tomatoes",
      "en:canned-tomatoes",
      "en:tomato-purees",
      "en:passata"
    ],
    "keywords": [
      "tomato",
      "tomatoes",
      "tomaten",
      "passata",
      "passierte tomaten",
      "stückige tomaten",
      "tomatenmark"
    ],
    "microsPer100": {
      "VITAMIN_A": 42,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.02,
      "VITAMIN_B3": 0.59,
      "VITAMIN_B5": 0.09,
      "VITAMIN_B6": 0.08,
      "VITAMIN_B7": 1.5,
      "VITAMIN_B9": 15,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 13.7,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.54,
      "VITAMIN_K": 7.9,
      "CALCIUM": 10,
      "PHOSPHORUS": 24,
      "POTASSIUM": 237,
      "SODIUM": 5,
      "MAGNESIUM": 11,
      "IRON": 0.27,
      "ZINC": 0.17,
      "IODINE": 1,
      "SELENIUM": 0,
      "COPPER": 0.06,
      "MANGANESE": 0.11
    }
  },
  {
    "id": "mushrooms",
    "displayName": "Mushrooms (Cremini / UV-Exposed)",
    "categoryTags": [
      "en:mushrooms",
      "en:cultivated-mushrooms"
    ],
    "keywords": [
      "mushroom",
      "mushrooms",
      "champignons",
      "pilze",
      "shiitake",
      "pfifferlinge"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.1,
      "VITAMIN_B2": 0.49,
      "VITAMIN_B3": 3.8,
      "VITAMIN_B5": 1.5,
      "VITAMIN_B6": 0.11,
      "VITAMIN_B7": 12,
      "VITAMIN_B9": 25,
      "VITAMIN_B12": 0.04,
      "VITAMIN_C": 0,
      "VITAMIN_D": 10,
      "VITAMIN_E": 0.01,
      "VITAMIN_K": 0,
      "CALCIUM": 18,
      "PHOSPHORUS": 120,
      "POTASSIUM": 448,
      "SODIUM": 6,
      "MAGNESIUM": 9,
      "IRON": 0.4,
      "ZINC": 1.1,
      "IODINE": 3,
      "SELENIUM": 26,
      "COPPER": 0.5,
      "MANGANESE": 0.14
    }
  },
  {
    "id": "nori",
    "displayName": "Nori Seaweed (Dried Sheets)",
    "categoryTags": [
      "en:nori",
      "en:seaweeds"
    ],
    "keywords": [
      "nori",
      "seaweed",
      "algen",
      "wakame",
      "sushi-algen"
    ],
    "microsPer100": {
      "VITAMIN_A": 260,
      "VITAMIN_B1": 0.1,
      "VITAMIN_B2": 0.45,
      "VITAMIN_B3": 1.47,
      "VITAMIN_B5": 0.06,
      "VITAMIN_B6": 0.16,
      "VITAMIN_B7": 1,
      "VITAMIN_B9": 146,
      "VITAMIN_B12": 4.9,
      "VITAMIN_C": 39,
      "VITAMIN_D": 0,
      "VITAMIN_E": 1,
      "VITAMIN_K": 4,
      "CALCIUM": 70,
      "PHOSPHORUS": 58,
      "POTASSIUM": 356,
      "SODIUM": 48,
      "MAGNESIUM": 2,
      "IRON": 1.8,
      "ZINC": 1.05,
      "IODINE": 2320,
      "SELENIUM": 0.7,
      "COPPER": 0.26,
      "MANGANESE": 0.31
    }
  },
  {
    "id": "bananas",
    "displayName": "Bananas",
    "categoryTags": [
      "en:bananas"
    ],
    "keywords": [
      "banana",
      "bananas",
      "banane",
      "bananen"
    ],
    "microsPer100": {
      "VITAMIN_A": 3,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.07,
      "VITAMIN_B3": 0.67,
      "VITAMIN_B5": 0.33,
      "VITAMIN_B6": 0.37,
      "VITAMIN_B7": 2.6,
      "VITAMIN_B9": 20,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 8.7,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.1,
      "VITAMIN_K": 0.5,
      "CALCIUM": 5,
      "PHOSPHORUS": 22,
      "POTASSIUM": 358,
      "SODIUM": 1,
      "MAGNESIUM": 27,
      "IRON": 0.26,
      "ZINC": 0.15,
      "IODINE": 3,
      "SELENIUM": 1,
      "COPPER": 0.08,
      "MANGANESE": 0.27
    }
  },
  {
    "id": "oranges",
    "displayName": "Oranges (Navel)",
    "categoryTags": [
      "en:oranges",
      "en:mandarins",
      "en:clementines"
    ],
    "keywords": [
      "orange",
      "oranges",
      "orangen",
      "mandarine",
      "clementine"
    ],
    "microsPer100": {
      "VITAMIN_A": 12,
      "VITAMIN_B1": 0.07,
      "VITAMIN_B2": 0.05,
      "VITAMIN_B3": 0.43,
      "VITAMIN_B5": 0.26,
      "VITAMIN_B6": 0.08,
      "VITAMIN_B7": 1,
      "VITAMIN_B9": 34,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 59.1,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.15,
      "VITAMIN_K": 0,
      "CALCIUM": 43,
      "PHOSPHORUS": 23,
      "POTASSIUM": 166,
      "SODIUM": 1,
      "MAGNESIUM": 11,
      "IRON": 0.13,
      "ZINC": 0.08,
      "IODINE": 1,
      "SELENIUM": 0.5,
      "COPPER": 0.04,
      "MANGANESE": 0.03
    }
  },
  {
    "id": "kiwi",
    "displayName": "Kiwi (Green)",
    "categoryTags": [
      "en:kiwis"
    ],
    "keywords": [
      "kiwi"
    ],
    "microsPer100": {
      "VITAMIN_A": 4,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.03,
      "VITAMIN_B3": 0.34,
      "VITAMIN_B5": 0.18,
      "VITAMIN_B6": 0.06,
      "VITAMIN_B7": 0.5,
      "VITAMIN_B9": 25,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 92.7,
      "VITAMIN_D": 0,
      "VITAMIN_E": 1.46,
      "VITAMIN_K": 40.3,
      "CALCIUM": 34,
      "PHOSPHORUS": 34,
      "POTASSIUM": 312,
      "SODIUM": 3,
      "MAGNESIUM": 17,
      "IRON": 0.31,
      "ZINC": 0.14,
      "IODINE": 1,
      "SELENIUM": 0.2,
      "COPPER": 0.13,
      "MANGANESE": 0.1
    }
  },
  {
    "id": "blueberries",
    "displayName": "Blueberries (Fresh)",
    "categoryTags": [
      "en:blueberries",
      "en:berries"
    ],
    "keywords": [
      "blueberry",
      "blueberries",
      "blaubeeren",
      "heidelbeeren",
      "waldbeeren",
      "beerenmix"
    ],
    "microsPer100": {
      "VITAMIN_A": 3,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.04,
      "VITAMIN_B3": 0.42,
      "VITAMIN_B5": 0.12,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B7": 0.8,
      "VITAMIN_B9": 6,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 9.7,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.57,
      "VITAMIN_K": 19.3,
      "CALCIUM": 6,
      "PHOSPHORUS": 12,
      "POTASSIUM": 77,
      "SODIUM": 1,
      "MAGNESIUM": 6,
      "IRON": 0.28,
      "ZINC": 0.16,
      "IODINE": 1,
      "SELENIUM": 0.1,
      "COPPER": 0.06,
      "MANGANESE": 0.34
    }
  },
  {
    "id": "strawberries",
    "displayName": "Strawberries (Fresh)",
    "categoryTags": [
      "en:strawberries",
      "en:raspberries"
    ],
    "keywords": [
      "strawberry",
      "strawberries",
      "erdbeeren",
      "himbeeren"
    ],
    "microsPer100": {
      "VITAMIN_A": 1,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.02,
      "VITAMIN_B3": 0.39,
      "VITAMIN_B5": 0.13,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B7": 1.5,
      "VITAMIN_B9": 24,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 58.8,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.29,
      "VITAMIN_K": 2.2,
      "CALCIUM": 16,
      "PHOSPHORUS": 24,
      "POTASSIUM": 153,
      "SODIUM": 1,
      "MAGNESIUM": 13,
      "IRON": 0.41,
      "ZINC": 0.14,
      "IODINE": 13,
      "SELENIUM": 0.4,
      "COPPER": 0.05,
      "MANGANESE": 0.39
    }
  },
  {
    "id": "avocado",
    "displayName": "Avocado",
    "categoryTags": [
      "en:avocados",
      "en:guacamoles"
    ],
    "keywords": [
      "avocado",
      "guacamole"
    ],
    "microsPer100": {
      "VITAMIN_A": 7,
      "VITAMIN_B1": 0.07,
      "VITAMIN_B2": 0.13,
      "VITAMIN_B3": 1.74,
      "VITAMIN_B5": 1.39,
      "VITAMIN_B6": 0.26,
      "VITAMIN_B7": 3.6,
      "VITAMIN_B9": 81,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 10,
      "VITAMIN_D": 0,
      "VITAMIN_E": 2.07,
      "VITAMIN_K": 21,
      "CALCIUM": 12,
      "PHOSPHORUS": 52,
      "POTASSIUM": 485,
      "SODIUM": 7,
      "MAGNESIUM": 29,
      "IRON": 0.55,
      "ZINC": 0.64,
      "IODINE": 1,
      "SELENIUM": 0.4,
      "COPPER": 0.19,
      "MANGANESE": 0.14
    }
  },
  {
    "id": "almonds",
    "displayName": "Almonds (Raw)",
    "categoryTags": [
      "en:almonds",
      "en:almond-butters"
    ],
    "keywords": [
      "almond",
      "almonds",
      "mandeln",
      "mandelmus",
      "mandelkerne"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.21,
      "VITAMIN_B2": 1.14,
      "VITAMIN_B3": 3.62,
      "VITAMIN_B5": 0.47,
      "VITAMIN_B6": 0.14,
      "VITAMIN_B7": 49,
      "VITAMIN_B9": 44,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 25.6,
      "VITAMIN_K": 0,
      "CALCIUM": 269,
      "PHOSPHORUS": 481,
      "POTASSIUM": 733,
      "SODIUM": 1,
      "MAGNESIUM": 270,
      "IRON": 3.71,
      "ZINC": 3.12,
      "IODINE": 2,
      "SELENIUM": 4.1,
      "COPPER": 1.03,
      "MANGANESE": 2.18
    }
  },
  {
    "id": "olive_oil",
    "displayName": "Extra Virgin Olive Oil",
    "categoryTags": [
      "en:olive-oils",
      "en:extra-virgin-olive-oils",
      "en:rapeseed-oils",
      "en:sunflower-oils"
    ],
    "keywords": [
      "olive oil",
      "olivenöl",
      "olivenoel",
      "rapsöl",
      "rapsoel",
      "sonnenblumenöl"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0,
      "VITAMIN_B2": 0,
      "VITAMIN_B3": 0,
      "VITAMIN_B5": 0,
      "VITAMIN_B6": 0,
      "VITAMIN_B7": 0,
      "VITAMIN_B9": 0,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 14.35,
      "VITAMIN_K": 60.2,
      "CALCIUM": 1,
      "PHOSPHORUS": 0,
      "POTASSIUM": 1,
      "SODIUM": 2,
      "MAGNESIUM": 0,
      "IRON": 0.56,
      "ZINC": 0,
      "IODINE": 0,
      "SELENIUM": 0,
      "COPPER": 0,
      "MANGANESE": 0
    }
  },
  {
    "id": "walnuts",
    "displayName": "Walnuts (Raw)",
    "categoryTags": [
      "en:walnuts"
    ],
    "keywords": [
      "walnut",
      "walnuts",
      "walnüsse",
      "walnuesse",
      "walnusskerne"
    ],
    "microsPer100": {
      "VITAMIN_A": 1,
      "VITAMIN_B1": 0.34,
      "VITAMIN_B2": 0.15,
      "VITAMIN_B3": 1.13,
      "VITAMIN_B5": 0.57,
      "VITAMIN_B6": 0.54,
      "VITAMIN_B7": 19,
      "VITAMIN_B9": 98,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 1.3,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.7,
      "VITAMIN_K": 2.7,
      "CALCIUM": 98,
      "PHOSPHORUS": 346,
      "POTASSIUM": 441,
      "SODIUM": 2,
      "MAGNESIUM": 158,
      "IRON": 2.91,
      "ZINC": 3.09,
      "IODINE": 2,
      "SELENIUM": 4.9,
      "COPPER": 1.59,
      "MANGANESE": 3.41
    }
  },
  {
    "id": "pumpkin_seeds",
    "displayName": "Pumpkin Seeds (Pepitas)",
    "categoryTags": [
      "en:pumpkin-seeds"
    ],
    "keywords": [
      "pumpkin seeds",
      "kürbiskerne",
      "kuerbiskerne"
    ],
    "microsPer100": {
      "VITAMIN_A": 1,
      "VITAMIN_B1": 0.27,
      "VITAMIN_B2": 0.15,
      "VITAMIN_B3": 4.99,
      "VITAMIN_B5": 0.75,
      "VITAMIN_B6": 0.14,
      "VITAMIN_B7": 6,
      "VITAMIN_B9": 58,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 1.9,
      "VITAMIN_D": 0,
      "VITAMIN_E": 2.18,
      "VITAMIN_K": 7.3,
      "CALCIUM": 46,
      "PHOSPHORUS": 1233,
      "POTASSIUM": 809,
      "SODIUM": 7,
      "MAGNESIUM": 592,
      "IRON": 8.82,
      "ZINC": 7.81,
      "IODINE": 2,
      "SELENIUM": 9.4,
      "COPPER": 1.34,
      "MANGANESE": 4.54
    }
  },
  {
    "id": "sunflower_seeds",
    "displayName": "Sunflower Seeds (Kernels)",
    "categoryTags": [
      "en:sunflower-seeds"
    ],
    "keywords": [
      "sunflower seeds",
      "sonnenblumenkerne"
    ],
    "microsPer100": {
      "VITAMIN_A": 3,
      "VITAMIN_B1": 1.48,
      "VITAMIN_B2": 0.36,
      "VITAMIN_B3": 8.34,
      "VITAMIN_B5": 1.13,
      "VITAMIN_B6": 1.35,
      "VITAMIN_B7": 66,
      "VITAMIN_B9": 227,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 1.4,
      "VITAMIN_D": 0,
      "VITAMIN_E": 35.17,
      "VITAMIN_K": 0,
      "CALCIUM": 78,
      "PHOSPHORUS": 660,
      "POTASSIUM": 645,
      "SODIUM": 9,
      "MAGNESIUM": 325,
      "IRON": 5.25,
      "ZINC": 5,
      "IODINE": 2,
      "SELENIUM": 53,
      "COPPER": 1.8,
      "MANGANESE": 1.95
    }
  },
  {
    "id": "brazil_nuts",
    "displayName": "Brazil Nuts",
    "categoryTags": [
      "en:brazil-nuts"
    ],
    "keywords": [
      "brazil nuts",
      "paranüsse",
      "paranuesse"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.62,
      "VITAMIN_B2": 0.04,
      "VITAMIN_B3": 0.3,
      "VITAMIN_B5": 0.18,
      "VITAMIN_B6": 0.1,
      "VITAMIN_B7": 4,
      "VITAMIN_B9": 22,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 0.7,
      "VITAMIN_D": 0,
      "VITAMIN_E": 5.65,
      "VITAMIN_K": 0,
      "CALCIUM": 160,
      "PHOSPHORUS": 725,
      "POTASSIUM": 659,
      "SODIUM": 3,
      "MAGNESIUM": 376,
      "IRON": 2.43,
      "ZINC": 4.06,
      "IODINE": 1,
      "SELENIUM": 1917,
      "COPPER": 1.74,
      "MANGANESE": 1.22
    }
  },
  {
    "id": "chia_seeds",
    "displayName": "Chia Seeds",
    "categoryTags": [
      "en:chia-seeds"
    ],
    "keywords": [
      "chia",
      "chiasamen"
    ],
    "microsPer100": {
      "VITAMIN_A": 0,
      "VITAMIN_B1": 0.62,
      "VITAMIN_B2": 0.17,
      "VITAMIN_B3": 8.83,
      "VITAMIN_B5": 0,
      "VITAMIN_B6": 0,
      "VITAMIN_B7": 4,
      "VITAMIN_B9": 49,
      "VITAMIN_B12": 0,
      "VITAMIN_C": 1.6,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.5,
      "VITAMIN_K": 0,
      "CALCIUM": 631,
      "PHOSPHORUS": 860,
      "POTASSIUM": 407,
      "SODIUM": 16,
      "MAGNESIUM": 335,
      "IRON": 7.72,
      "ZINC": 4.58,
      "IODINE": 1,
      "SELENIUM": 55.2,
      "COPPER": 0.92,
      "MANGANESE": 2.72
    }
  },
  {
    "id": "dark_chocolate",
    "displayName": "Dark Chocolate 85% Cocoa",
    "categoryTags": [
      "en:dark-chocolates",
      "en:chocolates",
      "en:cocoa-powder"
    ],
    "keywords": [
      "dark chocolate",
      "zartbitterschokolade",
      "edelschokolade",
      "bitterschokolade",
      "kakao",
      "backkakao",
      "schokolade"
    ],
    "microsPer100": {
      "VITAMIN_A": 2,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.08,
      "VITAMIN_B3": 1.05,
      "VITAMIN_B5": 0.42,
      "VITAMIN_B6": 0.04,
      "VITAMIN_B7": 2,
      "VITAMIN_B9": 10,
      "VITAMIN_B12": 0.28,
      "VITAMIN_C": 0,
      "VITAMIN_D": 0,
      "VITAMIN_E": 0.59,
      "VITAMIN_K": 7.3,
      "CALCIUM": 73,
      "PHOSPHORUS": 308,
      "POTASSIUM": 715,
      "SODIUM": 20,
      "MAGNESIUM": 228,
      "IRON": 11.9,
      "ZINC": 3.31,
      "IODINE": 1,
      "SELENIUM": 6.8,
      "COPPER": 1.77,
      "MANGANESE": 1.95
    }
  },
  {
    "id": "quark_skyr",
    "displayName": "Quark / Skyr",
    "categoryTags": [
      "en:quarks",
      "en:skyr",
      "en:fromages-blancs",
      "de:magerquark",
      "de:speisequark"
    ],
    "keywords": [
      "magerquark",
      "speisequark",
      "quark",
      "skyr",
      "topfen"
    ],
    "microsPer100": {
      "VITAMIN_A": 18,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.28,
      "VITAMIN_B3": 0.15,
      "VITAMIN_B5": 0.45,
      "VITAMIN_B6": 0.06,
      "VITAMIN_B7": 4,
      "VITAMIN_B9": 16,
      "VITAMIN_B12": 0.8,
      "VITAMIN_D": 0.05,
      "VITAMIN_E": 0.04,
      "CALCIUM": 110,
      "PHOSPHORUS": 165,
      "POTASSIUM": 125,
      "SODIUM": 38,
      "MAGNESIUM": 11,
      "IRON": 0.15,
      "ZINC": 0.55,
      "IODINE": 24,
      "SELENIUM": 9.5,
      "COPPER": 0.02,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "mozzarella",
    "displayName": "Mozzarella",
    "categoryTags": [
      "en:mozzarella",
      "en:fresh-cheeses"
    ],
    "keywords": [
      "mozzarella",
      "burrata",
      "feta",
      "hirtenkäse",
      "schafskäse"
    ],
    "microsPer100": {
      "VITAMIN_A": 179,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.28,
      "VITAMIN_B3": 0.1,
      "VITAMIN_B5": 0.14,
      "VITAMIN_B6": 0.04,
      "VITAMIN_B7": 2.5,
      "VITAMIN_B9": 7,
      "VITAMIN_B12": 2.28,
      "VITAMIN_D": 0.4,
      "VITAMIN_E": 0.19,
      "VITAMIN_K": 2.3,
      "CALCIUM": 505,
      "PHOSPHORUS": 354,
      "POTASSIUM": 76,
      "SODIUM": 486,
      "MAGNESIUM": 20,
      "IRON": 0.44,
      "ZINC": 2.92,
      "IODINE": 30,
      "SELENIUM": 17,
      "COPPER": 0.02,
      "MANGANESE": 0.03
    }
  },
  {
    "id": "cream_cheese",
    "displayName": "Cream Cheese (Frischkäse)",
    "categoryTags": [
      "en:cream-cheeses"
    ],
    "keywords": [
      "frischkäse",
      "frischkaese",
      "cream cheese",
      "philadelphia",
      "ricotta",
      "mascarpone"
    ],
    "microsPer100": {
      "VITAMIN_A": 280,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.19,
      "VITAMIN_B3": 0.14,
      "VITAMIN_B5": 0.52,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B7": 2,
      "VITAMIN_B9": 11,
      "VITAMIN_B12": 0.42,
      "VITAMIN_D": 0.4,
      "VITAMIN_E": 0.65,
      "VITAMIN_K": 2.5,
      "CALCIUM": 98,
      "PHOSPHORUS": 106,
      "POTASSIUM": 138,
      "SODIUM": 321,
      "MAGNESIUM": 9,
      "IRON": 0.38,
      "ZINC": 0.51,
      "IODINE": 22,
      "SELENIUM": 8.6,
      "COPPER": 0.02,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "butter",
    "displayName": "Butter",
    "categoryTags": [
      "en:butters",
      "en:unsalted-butters",
      "en:salted-butters"
    ],
    "keywords": [
      "butter",
      "süßrahmbutter",
      "suessrahmbutter",
      "markenbutter",
      "kerrygold",
      "ghee"
    ],
    "microsPer100": {
      "VITAMIN_A": 684,
      "VITAMIN_B2": 0.03,
      "VITAMIN_B12": 0.17,
      "VITAMIN_D": 1.5,
      "VITAMIN_E": 2.32,
      "VITAMIN_K": 7,
      "CALCIUM": 24,
      "PHOSPHORUS": 24,
      "POTASSIUM": 24,
      "SODIUM": 11,
      "MAGNESIUM": 2,
      "ZINC": 0.09,
      "IODINE": 15,
      "SELENIUM": 1
    }
  },
  {
    "id": "kefir_buttermilk",
    "displayName": "Kefir / Buttermilk",
    "categoryTags": [
      "en:kefir",
      "en:buttermilks",
      "en:fermented-milk-drinks"
    ],
    "keywords": [
      "kefir",
      "buttermilch",
      "buttermilk",
      "dickmilch",
      "molke"
    ],
    "microsPer100": {
      "VITAMIN_A": 19,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.17,
      "VITAMIN_B3": 0.08,
      "VITAMIN_B5": 0.35,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B7": 2.5,
      "VITAMIN_B9": 8,
      "VITAMIN_B12": 0.35,
      "VITAMIN_D": 0.1,
      "VITAMIN_E": 0.04,
      "CALCIUM": 116,
      "PHOSPHORUS": 92,
      "POTASSIUM": 151,
      "SODIUM": 50,
      "MAGNESIUM": 11,
      "IRON": 0.05,
      "ZINC": 0.42,
      "IODINE": 26,
      "SELENIUM": 3
    }
  },
  {
    "id": "oat_milk",
    "displayName": "Oat Milk (Haferdrink)",
    "categoryTags": [
      "en:oat-milks"
    ],
    "keywords": [
      "haferdrink",
      "hafermilch",
      "oat milk",
      "oat drink",
      "oatly"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.12,
      "VITAMIN_B5": 0.12,
      "VITAMIN_B9": 10,
      "VITAMIN_B12": 0.38,
      "VITAMIN_D": 0.75,
      "VITAMIN_E": 0.25,
      "CALCIUM": 120,
      "PHOSPHORUS": 50,
      "POTASSIUM": 85,
      "SODIUM": 40,
      "MAGNESIUM": 12,
      "IRON": 0.25,
      "ZINC": 0.2,
      "SELENIUM": 1.5,
      "MANGANESE": 0.2
    }
  },
  {
    "id": "soy_milk",
    "displayName": "Soy Milk (Sojadrink)",
    "categoryTags": [
      "en:soy-milks",
      "en:plant-based-milk-substitutes"
    ],
    "keywords": [
      "sojadrink",
      "sojamilch",
      "soy milk",
      "soy drink"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.05,
      "VITAMIN_B2": 0.18,
      "VITAMIN_B3": 0.35,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B9": 18,
      "VITAMIN_B12": 0.38,
      "VITAMIN_D": 0.75,
      "VITAMIN_E": 0.6,
      "CALCIUM": 120,
      "PHOSPHORUS": 55,
      "POTASSIUM": 118,
      "SODIUM": 35,
      "MAGNESIUM": 19,
      "IRON": 0.45,
      "ZINC": 0.25,
      "COPPER": 0.11,
      "MANGANESE": 0.17
    }
  },
  {
    "id": "almond_coconut_drink",
    "displayName": "Almond / Coconut / Rice Drink",
    "categoryTags": [
      "en:almond-milks",
      "en:coconut-milks",
      "en:rice-milks"
    ],
    "keywords": [
      "mandeldrink",
      "mandelmilch",
      "almond milk",
      "almond drink",
      "kokosdrink",
      "kokosmilch",
      "coconut drink",
      "coconut milk",
      "reisdrink",
      "reismilch",
      "rice milk",
      "rice drink"
    ],
    "microsPer100": {
      "VITAMIN_B2": 0.14,
      "VITAMIN_B12": 0.38,
      "VITAMIN_D": 0.75,
      "VITAMIN_E": 1.8,
      "CALCIUM": 120,
      "PHOSPHORUS": 24,
      "POTASSIUM": 65,
      "SODIUM": 45,
      "MAGNESIUM": 8,
      "IRON": 0.25,
      "ZINC": 0.15,
      "SELENIUM": 1,
      "COPPER": 0.04,
      "MANGANESE": 0.07
    }
  },
  {
    "id": "coconut_water",
    "displayName": "Coconut Water (Kokoswasser)",
    "categoryTags": [
      "en:coconut-waters",
      "en:coconut-water",
      "de:kokoswasser"
    ],
    "keywords": [
      "coconut water",
      "kokoswasser",
      "kokosnusswasser",
      "coco water",
      "eau de coco",
      "agua de coco",
      "kokosnuss wasser"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.06,
      "VITAMIN_B3": 0.08,
      "VITAMIN_B5": 0.04,
      "VITAMIN_B6": 0.03,
      "VITAMIN_B9": 3,
      "VITAMIN_C": 2.4,
      "CALCIUM": 24,
      "PHOSPHORUS": 20,
      "POTASSIUM": 250,
      "SODIUM": 105,
      "MAGNESIUM": 25,
      "IRON": 0.29,
      "ZINC": 0.1,
      "SELENIUM": 1,
      "COPPER": 0.04,
      "MANGANESE": 0.14
    }
  },
  {
    "id": "whey_protein",
    "displayName": "Whey Protein Powder",
    "categoryTags": [
      "en:protein-powders",
      "en:whey-proteins"
    ],
    "keywords": [
      "whey",
      "protein powder",
      "eiweißpulver",
      "eiweisspulver",
      "proteinpulver",
      "casein",
      "isolat"
    ],
    "microsPer100": {
      "VITAMIN_B2": 0.8,
      "VITAMIN_B5": 1.5,
      "VITAMIN_B6": 0.35,
      "VITAMIN_B12": 2,
      "CALCIUM": 450,
      "PHOSPHORUS": 340,
      "POTASSIUM": 520,
      "SODIUM": 220,
      "MAGNESIUM": 75,
      "IRON": 1,
      "ZINC": 1.5,
      "IODINE": 40,
      "SELENIUM": 18
    }
  },
  {
    "id": "pasta_dry",
    "displayName": "Dry Pasta / Semolina (Nudeln)",
    "categoryTags": [
      "en:pastas",
      "en:dry-pastas",
      "en:spaghetti",
      "en:durum-wheat-pasta"
    ],
    "keywords": [
      "pasta",
      "spaghetti",
      "penne",
      "fusilli",
      "nudeln",
      "teigwaren",
      "hartweizen",
      "macaroni",
      "tagliatelle",
      "couscous"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.16,
      "VITAMIN_B2": 0.07,
      "VITAMIN_B3": 2.2,
      "VITAMIN_B5": 0.45,
      "VITAMIN_B6": 0.14,
      "VITAMIN_B7": 2.5,
      "VITAMIN_B9": 22,
      "VITAMIN_E": 0.22,
      "CALCIUM": 21,
      "PHOSPHORUS": 189,
      "POTASSIUM": 223,
      "SODIUM": 6,
      "MAGNESIUM": 53,
      "IRON": 1.3,
      "ZINC": 1.41,
      "IODINE": 2,
      "SELENIUM": 63,
      "COPPER": 0.29,
      "MANGANESE": 0.92
    }
  },
  {
    "id": "white_rice",
    "displayName": "White Rice (Dry / Basmati / Jasmine)",
    "categoryTags": [
      "en:white-rices",
      "en:basmati-rices",
      "en:jasmine-rices",
      "en:rices"
    ],
    "keywords": [
      "basmati",
      "jasminreis",
      "parboiled",
      "milchreis",
      "risotto",
      "white rice",
      "reis",
      "rice"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.07,
      "VITAMIN_B2": 0.05,
      "VITAMIN_B3": 1.6,
      "VITAMIN_B5": 1.01,
      "VITAMIN_B6": 0.16,
      "VITAMIN_B9": 8,
      "VITAMIN_E": 0.11,
      "CALCIUM": 28,
      "PHOSPHORUS": 115,
      "POTASSIUM": 115,
      "SODIUM": 5,
      "MAGNESIUM": 25,
      "IRON": 0.8,
      "ZINC": 1.09,
      "IODINE": 1.5,
      "SELENIUM": 15.1,
      "COPPER": 0.22,
      "MANGANESE": 1.09
    }
  },
  {
    "id": "wheat_bread_rolls",
    "displayName": "Wheat Bread / Rolls (Brötchen / Toast)",
    "categoryTags": [
      "en:white-breads",
      "en:sliced-breads",
      "en:baguettes",
      "en:wraps",
      "en:tortillas"
    ],
    "keywords": [
      "toastbrot",
      "brötchen",
      "broetchen",
      "baguette",
      "ciabatta",
      "wrap",
      "tortilla",
      "weißbrot",
      "weissbrot",
      "toast"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.18,
      "VITAMIN_B2": 0.09,
      "VITAMIN_B3": 1.8,
      "VITAMIN_B5": 0.42,
      "VITAMIN_B6": 0.08,
      "VITAMIN_B9": 26,
      "VITAMIN_E": 0.35,
      "VITAMIN_K": 1.8,
      "CALCIUM": 60,
      "PHOSPHORUS": 98,
      "POTASSIUM": 126,
      "SODIUM": 490,
      "MAGNESIUM": 23,
      "IRON": 1.25,
      "ZINC": 0.78,
      "IODINE": 5,
      "SELENIUM": 22,
      "COPPER": 0.15,
      "MANGANESE": 0.56
    }
  },
  {
    "id": "pork",
    "displayName": "Pork (Schwein)",
    "categoryTags": [
      "en:pork",
      "en:hams",
      "en:cured-hams",
      "en:sausages"
    ],
    "keywords": [
      "pork",
      "schwein",
      "schweinefleisch",
      "schweinefilet",
      "schinken",
      "kochschinken",
      "speck",
      "bacon",
      "bratwurst",
      "wurst",
      "salami"
    ],
    "microsPer100": {
      "VITAMIN_A": 2,
      "VITAMIN_B1": 0.72,
      "VITAMIN_B2": 0.24,
      "VITAMIN_B3": 5.8,
      "VITAMIN_B5": 0.75,
      "VITAMIN_B6": 0.52,
      "VITAMIN_B7": 4,
      "VITAMIN_B9": 4,
      "VITAMIN_B12": 0.7,
      "VITAMIN_D": 0.8,
      "VITAMIN_E": 0.26,
      "CALCIUM": 15,
      "PHOSPHORUS": 220,
      "POTASSIUM": 360,
      "SODIUM": 62,
      "MAGNESIUM": 25,
      "IRON": 1,
      "ZINC": 2.35,
      "IODINE": 5,
      "SELENIUM": 36,
      "COPPER": 0.08,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "turkey",
    "displayName": "Turkey Breast (Pute)",
    "categoryTags": [
      "en:turkeys",
      "en:turkey-breasts"
    ],
    "keywords": [
      "turkey",
      "pute",
      "putenbrust",
      "putenfilet",
      "putenfleisch"
    ],
    "microsPer100": {
      "VITAMIN_A": 5,
      "VITAMIN_B1": 0.06,
      "VITAMIN_B2": 0.14,
      "VITAMIN_B3": 9.6,
      "VITAMIN_B5": 0.85,
      "VITAMIN_B6": 0.55,
      "VITAMIN_B7": 5,
      "VITAMIN_B9": 8,
      "VITAMIN_B12": 0.9,
      "VITAMIN_D": 0.2,
      "VITAMIN_E": 0.18,
      "CALCIUM": 14,
      "PHOSPHORUS": 215,
      "POTASSIUM": 290,
      "SODIUM": 65,
      "MAGNESIUM": 28,
      "IRON": 1.15,
      "ZINC": 1.85,
      "IODINE": 6,
      "SELENIUM": 30,
      "COPPER": 0.07,
      "MANGANESE": 0.02
    }
  },
  {
    "id": "shrimp_whitefish",
    "displayName": "White Fish / Shrimp (Kabeljau / Garnelen)",
    "categoryTags": [
      "en:cods",
      "en:pollocks",
      "en:shrimps",
      "en:prawns",
      "en:white-fishes"
    ],
    "keywords": [
      "cod",
      "kabeljau",
      "seelachs",
      "pangasius",
      "forelle",
      "trout",
      "shrimp",
      "garnelen",
      "fischstäbchen",
      "fischfilet"
    ],
    "microsPer100": {
      "VITAMIN_A": 18,
      "VITAMIN_B1": 0.07,
      "VITAMIN_B2": 0.07,
      "VITAMIN_B3": 2.4,
      "VITAMIN_B5": 0.35,
      "VITAMIN_B6": 0.25,
      "VITAMIN_B9": 10,
      "VITAMIN_B12": 1.5,
      "VITAMIN_D": 1.2,
      "VITAMIN_E": 0.85,
      "CALCIUM": 35,
      "PHOSPHORUS": 215,
      "POTASSIUM": 320,
      "SODIUM": 110,
      "MAGNESIUM": 34,
      "IRON": 0.45,
      "ZINC": 0.85,
      "IODINE": 110,
      "SELENIUM": 38,
      "COPPER": 0.12,
      "MANGANESE": 0.03
    }
  },
  {
    "id": "peanut_butter",
    "displayName": "Peanut Butter / Peanuts (Erdnussmus)",
    "categoryTags": [
      "en:peanut-butters",
      "en:peanuts"
    ],
    "keywords": [
      "peanut butter",
      "peanuts",
      "erdnussbutter",
      "erdnussmus",
      "erdnüsse",
      "erdnuesse"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.15,
      "VITAMIN_B2": 0.19,
      "VITAMIN_B3": 13.4,
      "VITAMIN_B5": 1.14,
      "VITAMIN_B6": 0.44,
      "VITAMIN_B7": 34,
      "VITAMIN_B9": 87,
      "VITAMIN_E": 9.1,
      "CALCIUM": 49,
      "PHOSPHORUS": 339,
      "POTASSIUM": 558,
      "SODIUM": 17,
      "MAGNESIUM": 168,
      "IRON": 1.74,
      "ZINC": 2.51,
      "IODINE": 2,
      "SELENIUM": 4.1,
      "COPPER": 0.43,
      "MANGANESE": 1.45
    }
  },
  {
    "id": "hummus",
    "displayName": "Hummus",
    "categoryTags": [
      "en:hummus"
    ],
    "keywords": [
      "hummus",
      "humus",
      "kichererbsenaufstrich"
    ],
    "microsPer100": {
      "VITAMIN_A": 2,
      "VITAMIN_B1": 0.15,
      "VITAMIN_B2": 0.06,
      "VITAMIN_B3": 0.58,
      "VITAMIN_B5": 0.25,
      "VITAMIN_B6": 0.2,
      "VITAMIN_B9": 83,
      "VITAMIN_C": 0.8,
      "VITAMIN_E": 1.2,
      "VITAMIN_K": 4.5,
      "CALCIUM": 49,
      "PHOSPHORUS": 176,
      "POTASSIUM": 228,
      "SODIUM": 379,
      "MAGNESIUM": 71,
      "IRON": 2.44,
      "ZINC": 1.83,
      "SELENIUM": 2.6,
      "COPPER": 0.53,
      "MANGANESE": 0.77
    }
  },
  {
    "id": "orange_juice",
    "displayName": "Orange Juice (Orangensaft)",
    "categoryTags": [
      "en:orange-juices",
      "en:citrus-juices",
      "en:multivitamin-juices"
    ],
    "keywords": [
      "orange juice",
      "orangensaft",
      "o-saft",
      "multivitaminsaft",
      "grapefruitsaft"
    ],
    "microsPer100": {
      "VITAMIN_A": 10,
      "VITAMIN_B1": 0.09,
      "VITAMIN_B2": 0.03,
      "VITAMIN_B3": 0.4,
      "VITAMIN_B5": 0.19,
      "VITAMIN_B6": 0.04,
      "VITAMIN_B9": 30,
      "VITAMIN_C": 50,
      "VITAMIN_E": 0.04,
      "CALCIUM": 11,
      "PHOSPHORUS": 17,
      "POTASSIUM": 200,
      "SODIUM": 1,
      "MAGNESIUM": 11,
      "IRON": 0.2,
      "ZINC": 0.05,
      "COPPER": 0.04,
      "MANGANESE": 0.01
    }
  },
  {
    "id": "apple_juice_apples",
    "displayName": "Apples / Apple Juice (Apfel)",
    "categoryTags": [
      "en:apples",
      "en:apple-juices",
      "en:applesauces"
    ],
    "keywords": [
      "apple",
      "apples",
      "apfel",
      "äpfel",
      "apfelsaft",
      "apfelmus",
      "birne",
      "pear"
    ],
    "microsPer100": {
      "VITAMIN_A": 3,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.03,
      "VITAMIN_B3": 0.09,
      "VITAMIN_B5": 0.06,
      "VITAMIN_B6": 0.04,
      "VITAMIN_B9": 3,
      "VITAMIN_C": 4.6,
      "VITAMIN_E": 0.18,
      "VITAMIN_K": 2.2,
      "CALCIUM": 6,
      "PHOSPHORUS": 11,
      "POTASSIUM": 107,
      "SODIUM": 1,
      "MAGNESIUM": 5,
      "IRON": 0.12,
      "ZINC": 0.04,
      "COPPER": 0.03,
      "MANGANESE": 0.04
    }
  },
  {
    "id": "green_peas",
    "displayName": "Green Peas / Sweet Corn (Erbsen / Mais)",
    "categoryTags": [
      "en:peas",
      "en:green-peas",
      "en:sweet-corn"
    ],
    "keywords": [
      "peas",
      "erbsen",
      "zuckermais",
      "mais",
      "sweet corn"
    ],
    "microsPer100": {
      "VITAMIN_A": 38,
      "VITAMIN_B1": 0.27,
      "VITAMIN_B2": 0.13,
      "VITAMIN_B3": 2.09,
      "VITAMIN_B5": 0.1,
      "VITAMIN_B6": 0.17,
      "VITAMIN_B9": 65,
      "VITAMIN_C": 14.2,
      "VITAMIN_E": 0.13,
      "VITAMIN_K": 24.8,
      "CALCIUM": 25,
      "PHOSPHORUS": 108,
      "POTASSIUM": 244,
      "SODIUM": 5,
      "MAGNESIUM": 33,
      "IRON": 1.47,
      "ZINC": 1.24,
      "SELENIUM": 1.8,
      "COPPER": 0.18,
      "MANGANESE": 0.41
    }
  },
  {
    "id": "cashews",
    "displayName": "Cashews",
    "categoryTags": [
      "en:cashew-nuts"
    ],
    "keywords": [
      "cashew",
      "cashews",
      "cashewkerne",
      "cashewmus"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.42,
      "VITAMIN_B2": 0.06,
      "VITAMIN_B3": 1.06,
      "VITAMIN_B5": 0.86,
      "VITAMIN_B6": 0.42,
      "VITAMIN_B9": 25,
      "VITAMIN_E": 0.9,
      "VITAMIN_K": 34.1,
      "CALCIUM": 37,
      "PHOSPHORUS": 593,
      "POTASSIUM": 660,
      "SODIUM": 12,
      "MAGNESIUM": 292,
      "IRON": 6.68,
      "ZINC": 5.78,
      "SELENIUM": 19.9,
      "COPPER": 2.2,
      "MANGANESE": 1.66
    }
  },
  {
    "id": "hazelnuts",
    "displayName": "Hazelnuts (Haselnüsse)",
    "categoryTags": [
      "en:hazelnuts",
      "en:mixed-nuts"
    ],
    "keywords": [
      "hazelnut",
      "hazelnuts",
      "haselnüsse",
      "haselnuesse",
      "haselnuss",
      "studentenfutter",
      "nussmix",
      "trail mix"
    ],
    "microsPer100": {
      "VITAMIN_A": 1,
      "VITAMIN_B1": 0.64,
      "VITAMIN_B2": 0.11,
      "VITAMIN_B3": 1.8,
      "VITAMIN_B5": 0.92,
      "VITAMIN_B6": 0.56,
      "VITAMIN_B7": 30,
      "VITAMIN_B9": 113,
      "VITAMIN_C": 6.3,
      "VITAMIN_E": 15,
      "VITAMIN_K": 14.2,
      "CALCIUM": 114,
      "PHOSPHORUS": 290,
      "POTASSIUM": 680,
      "SODIUM": 0,
      "MAGNESIUM": 163,
      "IRON": 4.7,
      "ZINC": 2.45,
      "SELENIUM": 2.4,
      "COPPER": 1.73,
      "MANGANESE": 6.18
    }
  },
  {
    "id": "flaxseeds",
    "displayName": "Flaxseeds (Leinsamen)",
    "categoryTags": [
      "en:flax-seeds"
    ],
    "keywords": [
      "flax",
      "flaxseed",
      "leinsamen",
      "geschrotete leinsamen"
    ],
    "microsPer100": {
      "VITAMIN_B1": 1.64,
      "VITAMIN_B2": 0.16,
      "VITAMIN_B3": 3.08,
      "VITAMIN_B5": 0.99,
      "VITAMIN_B6": 0.47,
      "VITAMIN_B9": 87,
      "VITAMIN_E": 0.31,
      "VITAMIN_K": 4.3,
      "CALCIUM": 255,
      "PHOSPHORUS": 642,
      "POTASSIUM": 813,
      "SODIUM": 30,
      "MAGNESIUM": 392,
      "IRON": 5.73,
      "ZINC": 4.34,
      "SELENIUM": 25.4,
      "COPPER": 1.22,
      "MANGANESE": 2.48
    }
  },
  {
    "id": "sesame_tahini",
    "displayName": "Sesame / Tahini",
    "categoryTags": [
      "en:sesame-seeds",
      "en:tahini"
    ],
    "keywords": [
      "sesame",
      "sesam",
      "tahini",
      "tahina",
      "sesammus"
    ],
    "microsPer100": {
      "VITAMIN_B1": 1.22,
      "VITAMIN_B2": 0.47,
      "VITAMIN_B3": 5.45,
      "VITAMIN_B5": 0.69,
      "VITAMIN_B6": 0.15,
      "VITAMIN_B9": 98,
      "VITAMIN_E": 0.25,
      "CALCIUM": 426,
      "PHOSPHORUS": 732,
      "POTASSIUM": 414,
      "SODIUM": 115,
      "MAGNESIUM": 95,
      "IRON": 8.95,
      "ZINC": 4.62,
      "SELENIUM": 34.4,
      "COPPER": 1.61,
      "MANGANESE": 1.45
    }
  },
  {
    "id": "rice_cakes_corn",
    "displayName": "Rice / Corn Cakes (Reiswaffeln)",
    "categoryTags": [
      "en:puffed-rice-cakes",
      "en:corn-cakes"
    ],
    "keywords": [
      "reiswaffel",
      "reiswaffeln",
      "maiswaffel",
      "rice cake",
      "corn cake",
      "knusperbrot"
    ],
    "microsPer100": {
      "VITAMIN_B1": 0.06,
      "VITAMIN_B2": 0.17,
      "VITAMIN_B3": 7.8,
      "VITAMIN_B5": 1,
      "VITAMIN_B6": 0.15,
      "VITAMIN_B9": 21,
      "CALCIUM": 11,
      "PHOSPHORUS": 360,
      "POTASSIUM": 290,
      "SODIUM": 26,
      "MAGNESIUM": 131,
      "IRON": 1.49,
      "ZINC": 3,
      "SELENIUM": 23.4,
      "COPPER": 0.42,
      "MANGANESE": 3.74
    }
  },
  {
    "id": "cucumber_lettuce",
    "displayName": "Cucumber / Lettuce / Zucchini",
    "categoryTags": [
      "en:cucumbers",
      "en:lettuces",
      "en:zucchinis",
      "en:salads"
    ],
    "keywords": [
      "cucumber",
      "gurke",
      "salatgurke",
      "salat",
      "feldsalat",
      "rucola",
      "eisbergsalat",
      "zucchini",
      "aubergine"
    ],
    "microsPer100": {
      "VITAMIN_A": 35,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.05,
      "VITAMIN_B3": 0.25,
      "VITAMIN_B5": 0.22,
      "VITAMIN_B6": 0.07,
      "VITAMIN_B9": 35,
      "VITAMIN_C": 9,
      "VITAMIN_E": 0.15,
      "VITAMIN_K": 45,
      "CALCIUM": 24,
      "PHOSPHORUS": 28,
      "POTASSIUM": 195,
      "SODIUM": 8,
      "MAGNESIUM": 15,
      "IRON": 0.45,
      "ZINC": 0.22,
      "IODINE": 2,
      "SELENIUM": 0.3,
      "COPPER": 0.05,
      "MANGANESE": 0.13
    }
  },
  {
    "id": "tomato_juice",
    "displayName": "Tomato / Vegetable Juice (Tomatensaft)",
    "categoryTags": [
      "en:tomato-juices",
      "en:vegetable-juices"
    ],
    "keywords": [
      "tomato juice",
      "tomatensaft",
      "gemüsesaft",
      "gemuesesaft",
      "vegetable juice"
    ],
    "microsPer100": {
      "VITAMIN_A": 23,
      "VITAMIN_B1": 0.05,
      "VITAMIN_B2": 0.03,
      "VITAMIN_B3": 0.67,
      "VITAMIN_B5": 0.25,
      "VITAMIN_B6": 0.11,
      "VITAMIN_B9": 20,
      "VITAMIN_C": 18.3,
      "VITAMIN_E": 0.32,
      "VITAMIN_K": 2.3,
      "CALCIUM": 10,
      "PHOSPHORUS": 18,
      "POTASSIUM": 217,
      "SODIUM": 250,
      "MAGNESIUM": 11,
      "IRON": 0.43,
      "ZINC": 0.15,
      "COPPER": 0.06,
      "MANGANESE": 0.07
    }
  },
  {
    "id": "carrot_juice",
    "displayName": "Carrot Juice (Karottensaft)",
    "categoryTags": [
      "en:carrot-juices"
    ],
    "keywords": [
      "carrot juice",
      "karottensaft",
      "möhrensaft",
      "moehrensaft"
    ],
    "microsPer100": {
      "VITAMIN_A": 956,
      "VITAMIN_B1": 0.09,
      "VITAMIN_B2": 0.05,
      "VITAMIN_B3": 0.39,
      "VITAMIN_B5": 0.23,
      "VITAMIN_B6": 0.22,
      "VITAMIN_B9": 4,
      "VITAMIN_C": 8.5,
      "VITAMIN_E": 1.16,
      "VITAMIN_K": 15.5,
      "CALCIUM": 24,
      "PHOSPHORUS": 42,
      "POTASSIUM": 292,
      "SODIUM": 66,
      "MAGNESIUM": 14,
      "IRON": 0.46,
      "ZINC": 0.18,
      "SELENIUM": 0.6,
      "COPPER": 0.05,
      "MANGANESE": 0.13
    }
  },
  {
    "id": "beetroot_juice",
    "displayName": "Beetroot Juice (Rote-Bete-Saft)",
    "categoryTags": [
      "en:beetroot-juices",
      "en:beet-juices"
    ],
    "keywords": [
      "beetroot juice",
      "beet juice",
      "rote bete saft",
      "rote-bete-saft",
      "rote betesaft",
      "randensaft"
    ],
    "microsPer100": {
      "VITAMIN_A": 2,
      "VITAMIN_B1": 0.03,
      "VITAMIN_B2": 0.04,
      "VITAMIN_B3": 0.3,
      "VITAMIN_B5": 0.14,
      "VITAMIN_B6": 0.06,
      "VITAMIN_B9": 80,
      "VITAMIN_C": 4.5,
      "CALCIUM": 16,
      "PHOSPHORUS": 36,
      "POTASSIUM": 290,
      "SODIUM": 65,
      "MAGNESIUM": 21,
      "IRON": 0.75,
      "ZINC": 0.3,
      "COPPER": 0.07,
      "MANGANESE": 0.3
    }
  },
  {
    "id": "berry_pomegranate_grape_juice",
    "displayName": "Berry / Pomegranate / Grape Juice",
    "categoryTags": [
      "en:grape-juices",
      "en:cranberry-juices",
      "en:pomegranate-juices",
      "en:berry-juices",
      "en:blackcurrant-juices",
      "en:cherry-juices"
    ],
    "keywords": [
      "grape juice",
      "traubensaft",
      "pomegranate juice",
      "granatapfelsaft",
      "cranberry juice",
      "cranberrysaft",
      "johannisbeersaft",
      "kirschsaft",
      "holundersaft",
      "aroniasaft",
      "heidelbeersaft",
      "beerensaft",
      "sauerkirschsaft"
    ],
    "microsPer100": {
      "VITAMIN_A": 3,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.02,
      "VITAMIN_B3": 0.25,
      "VITAMIN_B5": 0.1,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B9": 16,
      "VITAMIN_C": 24,
      "VITAMIN_E": 0.18,
      "VITAMIN_K": 8,
      "CALCIUM": 11,
      "PHOSPHORUS": 14,
      "POTASSIUM": 175,
      "SODIUM": 5,
      "MAGNESIUM": 9,
      "IRON": 0.24,
      "ZINC": 0.09,
      "COPPER": 0.05,
      "MANGANESE": 0.18
    }
  },
  {
    "id": "tropical_smoothie_juice",
    "displayName": "Fruit Smoothie / Direct Juice (Smoothie / Direktsaft)",
    "categoryTags": [
      "en:smoothies",
      "en:fruit-smoothies",
      "en:pineapple-juices",
      "en:mango-juices",
      "en:fruit-juices",
      "en:squeezed-juices",
      "en:multifruit-juices"
    ],
    "keywords": [
      "smoothie",
      "ananassaft",
      "pineapple juice",
      "mangosaft",
      "mango juice",
      "maracujasaft",
      "passion fruit juice",
      "direktsaft",
      "fruchtsaft",
      "mehrfruchtsaft",
      "multisaft",
      "birnensaft",
      "pfirsichsaft"
    ],
    "microsPer100": {
      "VITAMIN_A": 32,
      "VITAMIN_B1": 0.05,
      "VITAMIN_B2": 0.03,
      "VITAMIN_B3": 0.35,
      "VITAMIN_B5": 0.15,
      "VITAMIN_B6": 0.1,
      "VITAMIN_B9": 22,
      "VITAMIN_C": 34,
      "VITAMIN_E": 0.35,
      "VITAMIN_K": 3.5,
      "CALCIUM": 14,
      "PHOSPHORUS": 16,
      "POTASSIUM": 185,
      "SODIUM": 3,
      "MAGNESIUM": 13,
      "IRON": 0.28,
      "ZINC": 0.1,
      "COPPER": 0.06,
      "MANGANESE": 0.25
    }
  },
  {
    "id": "fruit_spritzer_schorle",
    "displayName": "Fruit Spritzer (Schorle)",
    "categoryTags": [
      "en:apple-spritzers",
      "en:fruit-spritzers",
      "de:schorlen",
      "de:apfelschorlen"
    ],
    "keywords": [
      "apfelschorle",
      "saftschorle",
      "johannisbeerschorle",
      "maracujaschorle",
      "rhabarberschorle",
      "traubenschorle",
      "schorle",
      "spritzer"
    ],
    "microsPer100": {
      "VITAMIN_A": 2,
      "VITAMIN_B1": 0.02,
      "VITAMIN_B2": 0.02,
      "VITAMIN_B3": 0.08,
      "VITAMIN_B5": 0.05,
      "VITAMIN_B6": 0.03,
      "VITAMIN_B9": 5,
      "VITAMIN_C": 7,
      "CALCIUM": 7,
      "PHOSPHORUS": 7,
      "POTASSIUM": 65,
      "SODIUM": 4,
      "MAGNESIUM": 4.5,
      "IRON": 0.08,
      "ZINC": 0.03,
      "COPPER": 0.02,
      "MANGANESE": 0.03
    }
  },
  {
    "id": "brewed_coffee",
    "displayName": "Brewed Coffee / Espresso (Kaffee)",
    "categoryTags": [
      "en:coffees",
      "en:brewed-coffees",
      "en:espressos",
      "en:iced-coffees"
    ],
    "keywords": [
      "coffee",
      "kaffee",
      "espresso",
      "cold brew",
      "americano",
      "filterkaffee"
    ],
    "microsPer100": {
      "VITAMIN_B2": 0.08,
      "VITAMIN_B3": 0.19,
      "VITAMIN_B5": 0.25,
      "VITAMIN_B9": 2,
      "CALCIUM": 2,
      "PHOSPHORUS": 3,
      "POTASSIUM": 49,
      "SODIUM": 2,
      "MAGNESIUM": 3,
      "MANGANESE": 0.02
    }
  },
  {
    "id": "green_black_tea",
    "displayName": "Green / Black Tea & Matcha (Tee)",
    "categoryTags": [
      "en:green-teas",
      "en:black-teas",
      "en:teas",
      "en:herbal-teas",
      "en:matcha",
      "en:kombucha"
    ],
    "keywords": [
      "green tea",
      "grüner tee",
      "gruener tee",
      "grüntee",
      "gruentee",
      "matcha",
      "black tea",
      "schwarztee",
      "kräutertee",
      "kraeutertee",
      "kombucha"
    ],
    "microsPer100": {
      "VITAMIN_B2": 0.06,
      "VITAMIN_B9": 5,
      "POTASSIUM": 18,
      "SODIUM": 1,
      "MAGNESIUM": 2,
      "MANGANESE": 0.22
    }
  },
  {
    "id": "vegetable_broth",
    "displayName": "Vegetable / Bone Broth (Brühe)",
    "categoryTags": [
      "en:broths",
      "en:vegetable-broths",
      "en:bouillons"
    ],
    "keywords": [
      "broth",
      "brühe",
      "bruehe",
      "gemüsebrühe",
      "gemuesebruehe",
      "knochenbrühe",
      "knochenbruehe",
      "bouillon",
      "hühnerbrühe",
      "rinderbrühe"
    ],
    "microsPer100": {
      "VITAMIN_A": 18,
      "VITAMIN_B3": 0.35,
      "VITAMIN_B6": 0.04,
      "VITAMIN_B9": 4,
      "CALCIUM": 10,
      "PHOSPHORUS": 14,
      "POTASSIUM": 85,
      "SODIUM": 360,
      "MAGNESIUM": 6,
      "IRON": 0.2,
      "ZINC": 0.1,
      "SELENIUM": 1.5
    }
  },
  {
    "id": "cocoa_milk_drink",
    "displayName": "Chocolate Milk / Cocoa Drink (Kakao)",
    "categoryTags": [
      "en:chocolate-milks",
      "en:cocoa-drinks"
    ],
    "keywords": [
      "chocolate milk",
      "schokomilch",
      "kakaodrink",
      "trinkschokolade",
      "kakao",
      "cocoa drink"
    ],
    "microsPer100": {
      "VITAMIN_A": 28,
      "VITAMIN_B1": 0.04,
      "VITAMIN_B2": 0.17,
      "VITAMIN_B3": 0.18,
      "VITAMIN_B5": 0.34,
      "VITAMIN_B6": 0.05,
      "VITAMIN_B9": 7,
      "VITAMIN_B12": 0.38,
      "VITAMIN_D": 0.5,
      "CALCIUM": 112,
      "PHOSPHORUS": 105,
      "POTASSIUM": 168,
      "SODIUM": 52,
      "MAGNESIUM": 18,
      "IRON": 0.35,
      "ZINC": 0.5,
      "IODINE": 22,
      "SELENIUM": 4,
      "COPPER": 0.07,
      "MANGANESE": 0.05
    }
  }
];
