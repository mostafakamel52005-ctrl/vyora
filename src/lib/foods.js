// Offline food database + free-text parser (Arabic/Egyptian + common foods).
// Values are per typical serving, rough estimates (USDA / common nutrition tables).
// key: [aliases, serving ar, serving en, kcal, protein, carbs, fat, grams per serving]
const RAW = {
  egg: [['بيض', 'بيضه', 'egg', 'eggs', 'بيضة'], 'بيضة', 'egg', 72, 6.3, 0.4, 4.8, 50],
  omelet: [['اومليت', 'omelet', 'omelette'], 'أومليت (بيضتين)', 'omelet (2 eggs)', 190, 13, 1, 15, 120],
  boiledegg: [['بيض مسلوق', 'مسلوق'], 'بيضة مسلوقة', 'boiled egg', 78, 6.3, 0.6, 5.3, 50],
  eish: [['عيش بلدي', 'عيش', 'رغيف', 'bread', 'baladi'], 'رغيف بلدي', 'baladi loaf', 270, 9, 55, 1.5, 100],
  eishfino: [['عيش فينو', 'فينو', 'fino'], 'رغيف فينو', 'fino roll', 160, 5, 31, 2, 60],
  toast: [['توست', 'toast'], 'شريحة توست', 'toast slice', 80, 3, 14, 1, 30],
  ful: [['فول', 'ful', 'fava'], 'طبق فول', 'fava beans plate', 220, 13, 30, 6, 200],
  falafel: [['طعميه', 'فلافل', 'falafel', 'taameya'], 'قرص طعمية', 'falafel piece', 57, 2.3, 5, 3, 17],
  koshari: [['كشري', 'koshari', 'koshary'], 'طبق كشري', 'koshari plate', 560, 17, 95, 11, 400],
  rice: [['رز', 'ارز', 'rice'], 'كوب رز مطبوخ', 'cup cooked rice', 205, 4.2, 45, 0.4, 158],
  pasta: [['مكرونه', 'مكرونة', 'pasta', 'macaroni'], 'طبق مكرونة', 'pasta plate', 380, 13, 74, 3, 250],
  potato: [['بطاطس', 'بطاطا', 'potato', 'potatoes'], 'حبة بطاطس', 'potato', 160, 4, 37, 0.2, 173],
  fries: [['بطاطس مقليه', 'فرايز', 'fries', 'french fries'], 'طبق بطاطس مقلية', 'fries portion', 365, 4, 48, 17, 120],
  chicken: [['فراخ', 'دجاج', 'صدر فراخ', 'صدور فراخ', 'chicken', 'chicken breast'], 'صدر فراخ مشوي', 'grilled chicken breast', 280, 53, 0, 6, 170],
  chickenthigh: [['وراك فراخ', 'وراك', 'ورك فراخ', 'thigh', 'chicken thigh'], 'ورك فراخ', 'chicken thigh', 210, 26, 0, 11, 120],
  friedchicken: [['فراخ مقليه', 'بانيه', 'شيكن بانيه', 'fried chicken', 'crispy'], 'قطعة فراخ مقلية', 'fried chicken piece', 320, 22, 12, 21, 130],
  beef: [['لحمه', 'لحم', 'beef', 'steak', 'ستيك'], 'قطعة لحم مشوي', 'grilled beef', 290, 36, 0, 16, 140],
  kofta: [['كفته', 'كفتة', 'kofta', 'kebab', 'كباب'], 'سيخ كفتة', 'kofta skewer', 230, 17, 3, 17, 100],
  liver: [['كبده', 'كبدة', 'liver'], 'طبق كبدة', 'liver portion', 190, 26, 4, 8, 120],
  fish: [['سمك', 'fish', 'بلطي', 'سلمون', 'salmon'], 'سمكة مشوية', 'grilled fish fillet', 230, 34, 0, 10, 150],
  tuna: [['تونه', 'تونة', 'tuna'], 'علبة تونة', 'can of tuna', 130, 28, 0, 2, 140],
  shrimp: [['جمبري', 'shrimp'], 'طبق جمبري', 'shrimp portion', 170, 32, 2, 3, 170],
  shawarma: [['شاورما', 'shawarma'], 'ساندوتش شاورما', 'shawarma sandwich', 520, 28, 45, 25, 250],
  burger: [['برجر', 'همبرجر', 'burger'], 'ساندوتش برجر', 'burger', 540, 27, 42, 28, 220],
  pizza: [['بيتزا', 'pizza'], 'شريحة بيتزا', 'pizza slice', 285, 12, 36, 10, 107],
  feteer: [['فطير', 'feteer'], 'فطيرة مشلتتة', 'feteer', 600, 12, 65, 32, 200],
  molokhia: [['ملوخيه', 'ملوخية', 'molokhia'], 'طبق ملوخية', 'molokhia bowl', 110, 6, 12, 4, 250],
  okra: [['بامية', 'bamia', 'okra'], 'طبق بامية', 'okra stew', 180, 5, 18, 10, 250],
  mahshi: [['محشي', 'mahshi'], 'حبة محشي', 'stuffed veg piece', 65, 1.5, 11, 2, 60],
  fattah: [['فته', 'فتة', 'fattah'], 'طبق فتة', 'fattah plate', 650, 28, 80, 22, 350],
  soup: [['شوربه', 'شوربة', 'soup', 'lentil soup', 'شوربة عدس'], 'طبق شوربة', 'soup bowl', 160, 8, 24, 3, 250],
  salad: [['سلطه', 'سلطة', 'salad', 'خضار'], 'طبق سلطة', 'salad bowl', 60, 2, 9, 2, 200],
  tahini: [['طحينه', 'طحينة', 'tahini'], 'معلقة طحينة', 'tbsp tahini', 90, 2.6, 3, 8, 15],
  cheese: [['جبنه', 'جبنة', 'جبنه بيضا', 'جبنة بيضاء', 'cheese', 'feta'], 'قطعة جبنة بيضاء', 'feta piece', 75, 4, 1, 6, 30],
  romicheese: [['جبنه رومي', 'رومي', 'جبنة رومي'], 'شريحة جبنة رومي', 'romano slice', 110, 8, 0.5, 9, 30],
  cottage: [['قريش', 'cottage', 'جبنه قريش'], 'علبة جبنة قريش', 'cottage cheese cup', 160, 22, 6, 5, 200],
  yogurt: [['زباديه', 'زبادي', 'yogurt', 'yoghurt'], 'علبة زبادي', 'yogurt cup', 100, 8, 12, 2.5, 170],
  greekyogurt: [['زبادي يوناني', 'greek yogurt'], 'علبة زبادي يوناني', 'greek yogurt cup', 130, 17, 7, 3, 170],
  milk: [['لبن', 'حليب', 'milk'], 'كوب لبن', 'cup milk', 150, 8, 12, 8, 244],
  oats: [['شوفان', 'oats', 'oatmeal'], 'نصف كوب شوفان', 'half cup oats', 150, 5, 27, 3, 40],
  honey: [['عسل', 'honey'], 'معلقة عسل', 'tbsp honey', 64, 0, 17, 0, 21],
  jam: [['مربى', 'مربي', 'jam'], 'معلقة مربى', 'tbsp jam', 50, 0, 13, 0, 20],
  nutella: [['نوتيلا', 'nutella'], 'معلقة نوتيلا', 'tbsp nutella', 100, 1, 11, 6, 19],
  peanutbutter: [['زبدة فول سوداني', 'peanut butter'], 'معلقة زبدة فول سوداني', 'tbsp peanut butter', 95, 4, 3, 8, 16],
  butter: [['زبده', 'زبدة', 'butter', 'سمنه', 'سمنة'], 'معلقة زبدة', 'tbsp butter', 100, 0.1, 0, 11, 14],
  oil: [['زيت', 'oil', 'olive oil', 'زيت زيتون'], 'معلقة زيت', 'tbsp oil', 120, 0, 0, 14, 14],
  almonds: [['لوز', 'almonds', 'مكسرات', 'nuts', 'بندق', 'كاجو'], 'حفنة مكسرات', 'handful of nuts', 170, 6, 6, 15, 28],
  peanuts: [['فول سوداني', 'سوداني', 'peanuts'], 'حفنة فول سوداني', 'handful peanuts', 165, 7, 5, 14, 28],
  dates: [['تمر', 'تمره', 'dates', 'date'], 'تمرة', 'date', 23, 0.2, 6, 0, 8],
  banana: [['موز', 'موزه', 'موزة', 'banana'], 'موزة', 'banana', 105, 1.3, 27, 0.4, 118],
  apple: [['تفاح', 'تفاحه', 'تفاحة', 'apple'], 'تفاحة', 'apple', 95, 0.5, 25, 0.3, 182],
  orange: [['برتقال', 'برتقاله', 'برتقالة', 'orange'], 'برتقالة', 'orange', 62, 1.2, 15, 0.2, 131],
  mango: [['مانجو', 'mango'], 'حبة مانجو', 'mango', 200, 2.8, 50, 1.3, 336],
  grapes: [['عنب', 'grapes'], 'كوب عنب', 'cup grapes', 105, 1, 27, 0.2, 150],
  watermelon: [['بطيخ', 'watermelon'], 'شريحة بطيخ', 'watermelon slice', 85, 1.7, 21, 0.4, 280],
  juice: [['عصير', 'juice'], 'كوب عصير', 'glass juice', 120, 1, 28, 0.3, 250],
  soda: [['بيبسي', 'كوكاكولا', 'كولا', 'مشروب غازي', 'pepsi', 'coke', 'cola', 'soda', 'سفن اب'], 'علبة بيبسي', 'can soda', 140, 0, 39, 0, 330],
  energy: [['ريد بول', 'redbull', 'red bull', 'مشروب طاقه', 'مشروب طاقة'], 'علبة مشروب طاقة', 'energy drink', 110, 0, 28, 0, 250],
  tea: [['شاي', 'tea'], 'كوب شاي بسكر معلقتين', 'tea with 2 tsp sugar', 32, 0, 8, 0, 240],
  coffee: [['قهوه', 'قهوة', 'coffee', 'نسكافيه', 'اسبريسو'], 'فنجان قهوة سادة', 'black coffee', 5, 0.3, 0, 0, 240],
  latte: [['لاتيه', 'latte', 'كابتشينو', 'cappuccino'], 'كوب لاتيه', 'latte', 150, 8, 12, 8, 360],
  sugar: [['سكر', 'sugar'], 'معلقة سكر', 'tsp sugar', 16, 0, 4, 0, 4],
  chocolate: [['شوكولاته', 'شوكولاتة', 'شيكولاته', 'chocolate'], 'قطعة شوكولاتة', 'chocolate bar', 230, 3, 26, 13, 45],
  biscuit: [['بسكويت', 'biscuit', 'cookies', 'كوكيز'], 'قطعة بسكويت', 'biscuit', 50, 0.7, 7, 2, 11],
  chips: [['شيبسي', 'شيبس', 'كيس شيبسي', 'chips', 'chipsy', 'potato chips', 'crisps'], 'كيس شيبس', 'bag of chips', 160, 2, 15, 10, 28],
  icecream: [['ايس كريم', 'آيس كريم', 'ice cream', 'icecream'], 'كوب آيس كريم', 'ice cream scoop cup', 210, 3.5, 24, 11, 100],
  baklava: [['بقلاوه', 'بقلاوة', 'كنافه', 'كنافة', 'basbousa', 'بسبوسه', 'بسبوسة', 'baklava', 'kunafa'], 'قطعة حلو شرقي', 'oriental sweet piece', 330, 5, 42, 16, 100],
  whey: [['واي', 'بروتين', 'whey', 'protein shake', 'واي بروتين'], 'سكوب واي بروتين', 'whey scoop', 120, 24, 3, 1.5, 30],
  proteinbar: [['بروتين بار', 'protein bar'], 'بروتين بار', 'protein bar', 210, 20, 22, 7, 60],
  hummus: [['حمص', 'hummus'], 'طبق حمص', 'hummus portion', 180, 8, 18, 9, 100],
  lentils: [['عدس', 'lentils'], 'طبق عدس', 'lentils bowl', 230, 18, 40, 1, 200],
  baba: [['بابا غنوج', 'باذنجان', 'eggplant'], 'طبق باذنجان', 'eggplant portion', 150, 3, 12, 10, 150],
  sandwichcheese: [['ساندوتش جبنه', 'ساندوتش جبنة', 'sandwich'], 'ساندوتش جبنة', 'cheese sandwich', 320, 14, 38, 12, 150],
  avocado: [['افوكادو', 'avocado'], 'نصف حبة أفوكادو', 'half avocado', 160, 2, 9, 15, 100],
  cucumber: [['خيار', 'cucumber'], 'حبة خيار', 'cucumber', 16, 1, 4, 0.1, 120],
  tomato: [['طماطم', 'tomato'], 'حبة طماطم', 'tomato', 22, 1, 5, 0.2, 120],
  water: [['ميه', 'مياه', 'water'], 'كوب مياه', 'glass water', 0, 0, 0, 0, 250]
}

export const FOODS = Object.entries(RAW).map(([key, r]) => ({
  key, aliases: r[0], sAr: r[1], sEn: r[2], kcal: r[3], p: r[4], c: r[5], f: r[6], g: r[7]
}))
export const byKey = Object.fromEntries(FOODS.map((f) => [f.key, f]))

export const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/[^\p{L}\p{N}.\s/]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const ALIASES = FOODS.flatMap((f) => f.aliases.map((a) => ({ a: norm(a), f }))).sort((x, y) => y.a.length - x.a.length)

const WORDNUM = {
  واحد: 1, واحده: 1, اتنين: 2, اثنين: 2, تنين: 2, تلاته: 3, تلات: 3, ثلاثه: 3, اربعه: 4, اربع: 4, خمسه: 5, خمس: 5,
  سته: 6, ست: 6, سبعه: 7, سبع: 7, تمانيه: 8, تمن: 8, تسعه: 9, تسع: 9, عشره: 10, عشر: 10, نص: 0.5, نصف: 0.5, ربع: 0.25,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, half: 0.5, a: 1, an: 1
}
const DUAL = { بيضتين: 'بيضه', رغيفين: 'رغيف', موزتين: 'موزه', تفاحتين: 'تفاحه', تمرتين: 'تمره', كوبايتين: 'كوب' }
const GRAM_UNIT = /^(جرام|جم|غرام|g|gr|gm|grams?)$/
const KG_UNIT = /^(كيلو|kg)$/

const SPOON = /^(معلقه|معالق|ملعقه|ملاعق|معلقتين|ملعقتين|spoon|spoons|tbsp|tablespoons?)$/
const CUP = /^(كوب|كوباية|كوبايه|اكواب|كاسه|cup|cups)$/
const PIECE = /^(حته|حتت|قطعه|قطع|حبه|حبات|شريحه|شرايح|piece|pieces|slice|slices)$/
const SPOON_G = 20
const CUP_G = 200
const fmtQty = (q) => ({ 0.25: '¼', 0.5: '½', 0.75: '¾', 1.5: '1½' }[q] || String(q))

/** Parse free text like "2 بيضة وعيش وطبق رز و150 جرام فراخ" into items. */
export function parseMeal(text, lang = 'ar') {
  // separators must be turned into a marker BEFORE norm() strips punctuation
  let s = norm(String(text).replace(/[+,،؛;\n\r|\u2022]+/g, ' zzsepzz '))
  s = s.replace(/\s*zzsepzz\s*/g, ' | ')
  const dual = Object.fromEntries([...Object.entries(DUAL), ['معلقتين', 'معلقه'], ['ملعقتين', 'معلقه'], ['حتتين', 'حته'], ['قطعتين', 'قطعه'], ['كوبين', 'كوب']].map(([k, v]) => [norm(k), norm(v)]))
  // glued Arabic "و" (e.g. "وعيش"): split before it unless the word itself is a known food word
  s = s
    .split(' ')
    .map((w) => {
      if (dual[w]) return '2 ' + dual[w]
      if (w.length > 2 && w[0] === 'و' && !ALIASES.some(({ a }) => a.startsWith(w) || w.startsWith(a)) && !dual[w]) return ' | ' + w.slice(1)
      if (/^و\d/.test(w)) return ' | ' + w.slice(1)
      return w
    })
    .join(' ')
  const parts = s
    .split(/\s*(?:\||\band\b|\bwith\b|\s+و\s+|\s+مع\s+)\s*/)
    .map((x) => x.trim())
    .filter(Boolean)
  const items = []
  const unknown = []
  for (const seg of parts) {
    let rest = ' ' + seg + ' '
    let hit = null
    for (const { a, f } of ALIASES) {
      const i = rest.indexOf(a)
      if (i >= 0) {
        const before = rest[i - 1]
        if (before !== ' ' && before !== undefined && !/[0-9]/.test(before)) continue
        hit = f
        rest = rest.slice(0, i) + ' ' + rest.slice(i + a.length)
        break
      }
    }
    if (!hit) {
      unknown.push(seg)
      continue
    }
    const toks = rest.trim().split(' ').filter(Boolean)
    let qty = 1
    let grams = null
    let unit = null
    for (let i = 0; i < toks.length; i++) {
      const w = toks[i]
      const nx = toks[i + 1]
      const n = parseFloat(w)
      if (SPOON.test(w)) unit = 'spoon'
      else if (CUP.test(w)) unit = 'cup'
      else if (PIECE.test(w)) unit = 'piece'
      else if (!isNaN(n) && /^\d/.test(w)) {
        if (nx && GRAM_UNIT.test(nx)) grams = n
        else if (nx && KG_UNIT.test(nx)) grams = n * 1000
        else if (/^\d+(\.\d+)?(g|gm|جم|جرام)$/.test(w)) grams = n
        else qty = n
      } else if (w.includes('/') && /^\d+\/\d+$/.test(w)) {
        const [x, y] = w.split('/').map(Number)
        qty = x / y
      } else if (WORDNUM[w] !== undefined && !(w === 'a' || w === 'an')) {
        // "نص" / "ربع" after a number ("1 ونص") adds, otherwise sets
        qty = WORDNUM[w]
      }
    }
    let mult = qty
    let desc = null
    const nm = lang === 'ar' ? hit.sAr : hit.sEn
    const base = lang === 'ar' ? hit.aliases[0] : hit.sEn
    if (grams) {
      mult = grams / hit.g
    } else if (unit === 'spoon') {
      grams = Math.round(qty * SPOON_G)
      mult = grams / hit.g
      desc = `${fmtQty(qty)} ${lang === 'ar' ? (qty === 1 ? 'معلقة' : 'معالق') : qty === 1 ? 'spoon' : 'spoons'} ${base} (~${grams}g)`
    } else if (unit === 'cup') {
      if (/^(كوب|cup)/.test(nm)) mult = qty
      else { grams = Math.round(qty * CUP_G); mult = grams / hit.g }
      desc = `${fmtQty(qty)} ${lang === 'ar' ? 'كوب' : qty === 1 ? 'cup' : 'cups'} ${base}`
    } else if (unit === 'piece') {
      desc = `${fmtQty(qty)} ${lang === 'ar' ? 'قطعة' : 'piece'} ${base}`
    } else if (qty !== 1 || /\bنص\b|\bربع\b|half|quarter/.test(seg)) {
      desc = `${fmtQty(qty)} ${nm}`
    }
    items.push({
      key: hit.key,
      name: nm,
      desc,
      mult: Math.round(mult * 100) / 100,
      grams: grams ? Math.round(grams) : null
    })
  }
  return { items, unknown }
}

export function itemMacros(it) {
  if (it.est) {
    const k = it.mult || 1
    return { kcal: Math.round((Number(it.kcal) || 0) * k), protein_g: Math.round((Number(it.protein_g) || 0) * k * 10) / 10, carbs_g: Math.round((Number(it.carbs_g) || 0) * k * 10) / 10, fat_g: Math.round((Number(it.fat_g) || 0) * k * 10) / 10 }
  }
  const f = byKey[it.key]
  const m = it.mult
  return {
    kcal: Math.round(f.kcal * m),
    protein_g: Math.round(f.p * m * 10) / 10,
    carbs_g: Math.round(f.c * m * 10) / 10,
    fat_g: Math.round(f.f * m * 10) / 10
  }
}

/* ---------------- meal plan ---------------- */
// Templates: [[foodKey, servings], ...]. Scaled to each meal's calorie target.
export const TEMPLATES = {
  breakfast: [
    [['ful', 1], ['eish', 1], ['egg', 2], ['tomato', 1]],
    [['omelet', 1], ['eishfino', 1], ['cheese', 2], ['cucumber', 1]],
    [['oats', 1.5], ['milk', 1], ['banana', 1], ['almonds', 0.5]],
    [['greekyogurt', 1], ['oats', 1], ['honey', 1], ['dates', 3]]
  ],
  lunch: [
    [['chicken', 1], ['rice', 1.5], ['salad', 1], ['molokhia', 0.5]],
    [['fish', 1], ['rice', 1.5], ['salad', 1], ['soup', 1]],
    [['kofta', 2], ['potato', 1.5], ['salad', 1], ['eish', 0.5]],
    [['beef', 1], ['pasta', 1], ['salad', 1]]
  ],
  snack: [
    [['greekyogurt', 1], ['banana', 1], ['almonds', 0.5]],
    [['whey', 1], ['banana', 1], ['dates', 2]],
    [['tuna', 1], ['eishfino', 1], ['cucumber', 1]],
    [['cottage', 1], ['apple', 1], ['peanutbutter', 1]]
  ],
  dinner: [
    [['tuna', 1], ['eishfino', 1], ['salad', 1], ['yogurt', 1]],
    [['chicken', 1], ['potato', 1], ['salad', 1]],
    [['omelet', 1], ['cottage', 0.5], ['salad', 1], ['eish', 0.5]],
    [['liver', 1], ['salad', 1], ['eish', 1]]
  ]
}

const roundHalf = (x) => Math.max(0.5, Math.round(x * 2) / 2)

export function buildPlan(targets, variant = 0) {
  const split = [
    ['breakfast', 0.27],
    ['lunch', 0.35],
    ['snack', 0.13],
    ['dinner', 0.25]
  ]
  return split.map(([slot, share]) => {
    const list = TEMPLATES[slot]
    const tpl = list[(variant + (slot === 'lunch' ? 1 : 0) + (slot === 'dinner' ? 2 : 0)) % list.length]
    const target = targets.kcal * share
    const base = tpl.reduce((s, [k, q]) => s + byKey[k].kcal * q, 0)
    const factor = target / base
    // scale only the calorie-dense items so veg/salad stay put
    const items = tpl.map(([k, q]) => {
      const free = ['salad', 'cucumber', 'tomato'].includes(k)
      return { key: k, mult: free ? q : roundHalf(q * factor) }
    })
    const tot = items.reduce(
      (a, it) => {
        const m = itemMacros(it)
        return { kcal: a.kcal + m.kcal, p: a.p + m.protein_g, c: a.c + m.carbs_g, f: a.f + m.fat_g }
      },
      { kcal: 0, p: 0, c: 0, f: 0 }
    )
    return { slot, target: Math.round(target), items, tot }
  })
}
