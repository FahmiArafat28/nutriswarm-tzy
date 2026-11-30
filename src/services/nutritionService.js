// Nutrisi bahan dihitung dari basis per 100 g dikali gramasi / 100.
export function nutrientsOf(food, gram) {
  const r = gram / 100;
  return { energi: food.energi_kcal * r, protein: food.protein_g * r, lemak: food.lemak_g * r, karbohidrat: food.karbohidrat_g * r };
}
