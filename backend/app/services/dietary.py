"""
petaarti — Dietary Filtering Service
Cross-references customer allergen profiles against menu ingredients
"""
from typing import List, Dict, Any, Tuple


# Standard allergen categories mapped to common ingredient keywords
ALLERGEN_MAP: Dict[str, List[str]] = {
    "peanuts": ["peanut", "groundnut", "arachis"],
    "tree_nuts": ["almond", "cashew", "walnut", "pistachio", "hazelnut", "macadamia", "pecan"],
    "dairy": ["milk", "cream", "butter", "cheese", "paneer", "yogurt", "curd", "ghee", "whey"],
    "gluten": ["wheat", "barley", "rye", "semolina", "maida", "all-purpose flour", "bread"],
    "eggs": ["egg", "mayonnaise", "meringue"],
    "soy": ["soy", "soya", "tofu", "edamame", "miso"],
    "shellfish": ["shrimp", "prawn", "crab", "lobster", "crayfish"],
    "fish": ["fish", "anchovy", "sardine", "tuna", "salmon", "cod"],
    "sesame": ["sesame", "tahini", "til"],
}

# Preference-based exclusions
PREFERENCE_MAP: Dict[str, List[str]] = {
    "vegan": ["milk", "cream", "butter", "cheese", "paneer", "yogurt", "curd", "ghee",
              "egg", "honey", "meat", "chicken", "fish", "prawn", "shrimp"],
    "vegetarian": ["chicken", "mutton", "lamb", "pork", "beef", "fish", "prawn",
                   "shrimp", "crab", "meat"],
    "zero_sugar": ["sugar", "jaggery", "honey", "maple syrup", "condensed milk"],
    "keto": ["rice", "bread", "naan", "roti", "pasta", "potato", "sugar", "wheat"],
    "jain": ["onion", "garlic", "potato", "carrot", "beetroot", "turnip",
             "chicken", "mutton", "fish", "egg", "meat"],
}


def check_item_safety(
    item_ingredients: List[str],
    item_allergens: List[str],
    customer_allergies: List[str],
    customer_preferences: List[str],
) -> Tuple[bool, List[str]]:
    """
    Check if a menu item is safe for a customer.

    Returns:
        (is_safe, list_of_conflict_reasons)
    """
    conflicts = []
    ingredients_lower = [i.lower() for i in item_ingredients]
    allergens_lower = [a.lower() for a in item_allergens]

    # Check explicit allergen tags
    for allergy in customer_allergies:
        allergy_lower = allergy.lower()
        if allergy_lower in allergens_lower:
            conflicts.append(f"Contains allergen: {allergy}")
            continue

        # Check ingredient keywords
        keywords = ALLERGEN_MAP.get(allergy_lower, [allergy_lower])
        for keyword in keywords:
            if any(keyword in ing for ing in ingredients_lower):
                conflicts.append(f"May contain {allergy} (ingredient: {keyword})")
                break

    # Check preference exclusions
    for pref in customer_preferences:
        pref_lower = pref.lower()
        excluded = PREFERENCE_MAP.get(pref_lower, [])
        for excl in excluded:
            if any(excl in ing for ing in ingredients_lower):
                conflicts.append(f"Not {pref}-compatible (contains {excl})")
                break

    return (len(conflicts) == 0, conflicts)


def generate_kot_alerts(
    customer_allergies: List[str],
    customer_preferences: List[str],
    order_items: List[Dict[str, Any]],
) -> List[str]:
    """
    Generate KOT (Kitchen Order Ticket) alert strings for dietary needs.
    These get appended to the Petpooja order payload.
    """
    alerts = []

    if customer_allergies:
        allergen_str = ", ".join(a.upper() for a in customer_allergies)
        alerts.append(f"*** ALLERGY ALERT: NO {allergen_str} ***")

    if "vegan" in [p.lower() for p in customer_preferences]:
        alerts.append("*** VEGAN ORDER — NO ANIMAL PRODUCTS ***")
    elif "vegetarian" in [p.lower() for p in customer_preferences]:
        alerts.append("*** VEGETARIAN ORDER ***")

    if "jain" in [p.lower() for p in customer_preferences]:
        alerts.append("*** JAIN — NO ONION/GARLIC/ROOT VEG ***")

    if "zero_sugar" in [p.lower() for p in customer_preferences]:
        alerts.append("*** ZERO SUGAR ***")

    return alerts
