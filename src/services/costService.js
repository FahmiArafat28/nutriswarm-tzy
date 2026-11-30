// Harga disimpan per kg, jadi biaya = harga/1000 × gram.
export function costOf(food, gram) { return (food.harga / 1000) * gram; }
