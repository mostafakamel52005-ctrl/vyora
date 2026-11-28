// Exercise library. [ar, en, muscle, equipment, MET, cue ar, cue en]
export const MUSCLES = {
  chest: ['الصدر', 'Chest'], back: ['الضهر', 'Back'], shoulders: ['الأكتاف', 'Shoulders'], biceps: ['الباي', 'Biceps'],
  triceps: ['التراي', 'Triceps'], forearms: ['الساعد', 'Forearms'], abs: ['البطن / الكور', 'Abs / Core'], quads: ['الفخذ الأمامي', 'Quads'],
  hamstrings: ['الفخذ الخلفي', 'Hamstrings'], glutes: ['الجلوتس', 'Glutes'], calves: ['السمانة', 'Calves'], traps: ['الترابيس', 'Traps'],
  cardio: ['كارديو', 'Cardio'], full: ['جسم كامل', 'Full body'], mobility: ['إطالة ومرونة', 'Mobility']
}
export const EQUIP = { bar: ['بار', 'Barbell'], db: ['دمبل', 'Dumbbell'], mach: ['جهاز', 'Machine'], cable: ['كابل', 'Cable'], bw: ['وزن الجسم', 'Bodyweight'], none: ['بدون أدوات', 'No equipment'], kb: ['كيتل بيل', 'Kettlebell'], band: ['استك', 'Band'] }

const R = [
  // chest
  ['بنش بريس بار', 'Barbell bench press', 'chest', 'bar', 5, 'كتافك لورا وتحت، انزل البار لنص الصدر وادفع لفوق من غير ما تقوّس ضهرك زيادة.', 'Shoulder blades back and down, lower to mid-chest, press up without over-arching.'],
  ['بنش بريس دمبل', 'Dumbbell bench press', 'chest', 'db', 5, 'مدى حركة أكبر من البار. نزّل ببطء ولمّ الدمبلز فوق الصدر.', 'Longer range than barbell. Lower slowly and bring the dumbbells together on top.'],
  ['انكلاين بنش بريس', 'Incline bench press', 'chest', 'bar', 5, 'ميلة 30 درجة تركز على أعلى الصدر.', '30-degree incline targets the upper chest.'],
  ['انكلاين دمبل بريس', 'Incline dumbbell press', 'chest', 'db', 5, 'نفس الانكلاين بالدمبل، ادفع لفوق وللداخل.', 'Press up and slightly in on an incline bench.'],
  ['ديكلاين بريس', 'Decline press', 'chest', 'bar', 5, 'بيركز على أسفل الصدر.', 'Emphasizes lower chest.'],
  ['فلاي دمبل', 'Dumbbell fly', 'chest', 'db', 3.5, 'دراعك مثنية شوية، افتح لحد ما تحس بشد في الصدر وارجع.', 'Slight elbow bend, open until you feel a chest stretch, then return.'],
  ['كيبل كروس أوفر', 'Cable crossover', 'chest', 'cable', 3.5, 'اسحب الكابلات لقدام وعصر الصدر في الآخر.', 'Pull cables forward and squeeze the chest at the end.'],
  ['بيك ديك', 'Pec deck', 'chest', 'mach', 3.5, 'اقفل الدراعين وعصر ثانية.', 'Bring arms together and squeeze for a second.'],
  ['بوش أب (تمرين الضغط)', 'Push-up', 'chest', 'bw', 3.8, 'جسمك خط مستقيم، انزل لحد ما صدرك يقرب من الأرض.', 'Body in a straight line, lower until the chest nears the floor.'],
  ['ديبس', 'Chest dips', 'chest', 'bw', 5, 'ميّل جسمك لقدام عشان الصدر يشتغل أكتر.', 'Lean forward to bias the chest.'],
  ['تشيست بريس جهاز', 'Machine chest press', 'chest', 'mach', 4, 'ظبّط الكرسي ودفع بتحكم.', 'Set seat height and press with control.'],
  // back
  ['ديدلفت', 'Deadlift', 'back', 'bar', 6, 'ضهر مفرود، البار قريب من رجلك، ادفع الأرض برجلك.', 'Neutral spine, bar close to legs, push the floor away.'],
  ['بول أب (عقلة)', 'Pull-up', 'back', 'bw', 5, 'اسحب صدرك للبار وانزل لآخر الدراع.', 'Drive chest to the bar and lower to full extension.'],
  ['شين أب', 'Chin-up', 'back', 'bw', 5, 'قبضة معكوسة، بتشغل الباي أكتر.', 'Underhand grip, adds biceps.'],
  ['لات بول داون', 'Lat pulldown', 'back', 'cable', 4, 'اسحب البار لأعلى الصدر وكتافك لتحت.', 'Pull the bar to upper chest with shoulders down.'],
  ['باربل رو', 'Barbell row', 'back', 'bar', 5, 'ميّل 45 درجة واسحب لبطنك.', 'Hinge ~45 degrees and row to the belly.'],
  ['دمبل رو', 'One-arm dumbbell row', 'back', 'db', 4.5, 'استند بإيد واسحب الدمبل لجنبك.', 'Brace on a bench and row to the hip.'],
  ['سيتد كيبل رو', 'Seated cable row', 'back', 'cable', 4, 'صدرك مرفوع واسحب لنص البطن.', 'Chest up, pull to mid-belly.'],
  ['تي بار رو', 'T-bar row', 'back', 'bar', 5, 'ضهر ثابت وشد بالكوع.', 'Stable back, drive with elbows.'],
  ['فيس بول', 'Face pull', 'shoulders', 'cable', 3, 'اسحب الحبل لوشك وافتح الكوع. ممتاز للكتف الخلفي والوقفة.', 'Pull rope to the face, elbows high. Great for rear delts and posture.'],
  ['هايبر اكستنشن', 'Back extension', 'back', 'bw', 3.5, 'اطلع بالجذع لحد خط مستقيم من غير مبالغة.', 'Rise to a straight line, do not hyperextend.'],
  ['سوبرمان', 'Superman', 'back', 'none', 3, 'ارفع دراعاتك ورجلك مع بعض واثبت ثانيتين.', 'Lift arms and legs together and hold 2 seconds.'],
  ['شراج', 'Barbell/Dumbbell shrug', 'traps', 'db', 3.5, 'ارفع كتافك لودانك وانزل ببطء من غير لف.', 'Shrug straight up, lower slowly, no rolling.'],
  // shoulders
  ['أوفرهيد بريس', 'Overhead press', 'shoulders', 'bar', 5, 'شد بطنك وادفع البار فوق راسك.', 'Brace the core and press overhead.'],
  ['دمبل شولدر بريس', 'Dumbbell shoulder press', 'shoulders', 'db', 4.5, 'ادفع الدمبلز فوق راسك من غير ما تقوّس.', 'Press overhead without arching.'],
  ['ارنولد بريس', 'Arnold press', 'shoulders', 'db', 4.5, 'لفّ الإيد وانت بتدفع.', 'Rotate the palms as you press.'],
  ['لاترال رايز', 'Lateral raise', 'shoulders', 'db', 3.5, 'ارفع للجنب لحد مستوى الكتف، الكوع أعلى من الإيد شوية.', 'Raise to shoulder height, elbows slightly above hands.'],
  ['فرونت رايز', 'Front raise', 'shoulders', 'db', 3.5, 'ارفع لقدام لمستوى الكتف.', 'Raise forward to shoulder height.'],
  ['ريفرس فلاي', 'Reverse fly', 'shoulders', 'db', 3.5, 'ميّل وافتح دراعاتك للجنب لتشغيل الكتف الخلفي.', 'Hinge and open arms to hit rear delts.'],
  ['أبرايت رو', 'Upright row', 'shoulders', 'bar', 4, 'اسحب لحد الصدر والكوع لفوق.', 'Pull to chest height, elbows high.'],
  // arms
  ['باربل كيرل', 'Barbell curl', 'biceps', 'bar', 3.5, 'كوعك ثابت جنبك، اطلع ونزّل بتحكم.', 'Elbows fixed at your sides, curl and lower with control.'],
  ['دمبل كيرل', 'Dumbbell curl', 'biceps', 'db', 3.5, 'لفّ الكف لفوق وانت طالع.', 'Supinate the wrist as you curl.'],
  ['هامر كيرل', 'Hammer curl', 'biceps', 'db', 3.5, 'قبضة محايدة، بتشغل الساعد كمان.', 'Neutral grip, also hits the forearm.'],
  ['بريتشر كيرل', 'Preacher curl', 'biceps', 'bar', 3.5, 'اسند دراعك على الدعامة وانزل لآخر الدراع.', 'Rest arms on the pad and lower fully.'],
  ['كونسنتريشن كيرل', 'Concentration curl', 'biceps', 'db', 3, 'مرفقك على فخذك، عصر في القمة.', 'Elbow on the thigh, squeeze at the top.'],
  ['تراي بوش داون', 'Triceps pushdown', 'triceps', 'cable', 3.5, 'كوعك ثابت وافرد الدراع كامل.', 'Elbows pinned, fully extend.'],
  ['سكل كراشر', 'Skull crusher', 'triceps', 'bar', 3.5, 'نزّل البار ناحية الجبهة وافرد.', 'Lower the bar toward the forehead and extend.'],
  ['اوفرهيد تراي اكستنشن', 'Overhead triceps extension', 'triceps', 'db', 3.5, 'دمبل ورا راسك، افرد لفوق.', 'Dumbbell behind head, extend overhead.'],
  ['كلوز جريب بنش', 'Close-grip bench press', 'triceps', 'bar', 5, 'إيدك أضيق من الكتف شوية.', 'Hands just inside shoulder width.'],
  ['ديبس بنش', 'Bench dips', 'triceps', 'bw', 3.8, 'انزل لحد 90 درجة بالكوع.', 'Lower to ~90 degrees at the elbow.'],
  ['دايموند بوش أب', 'Diamond push-up', 'triceps', 'bw', 4, 'إيدك مع بعض تحت الصدر.', 'Hands together under the chest.'],
  ['ريست كيرل', 'Wrist curl', 'forearms', 'db', 2.5, 'ساعدك على فخذك وحرّك الرسغ بس.', 'Forearm on thigh, move only the wrist.'],
  ['فارمر ووك', "Farmer's walk", 'forearms', 'db', 4.5, 'امسك أتقل وزن وامشي بوقفة مفرودة.', 'Carry heavy weights and walk tall.'],
  // legs
  ['سكوات', 'Barbell back squat', 'quads', 'bar', 6, 'ركبك على اتجاه صوابعك، انزل لحد ما فخذك يوازي الأرض.', 'Knees track toes, descend to parallel or below.'],
  ['فرونت سكوات', 'Front squat', 'quads', 'bar', 6, 'كوعك عالي والجذع مفرود.', 'Elbows high, torso upright.'],
  ['جوبلت سكوات', 'Goblet squat', 'quads', 'db', 5, 'امسك دمبل عند الصدر، مناسب للمبتدئين.', 'Hold a dumbbell at the chest. Beginner friendly.'],
  ['ليج بريس', 'Leg press', 'quads', 'mach', 5, 'متقفلش الركبة بالكامل في الآخر.', 'Do not lock out the knees.'],
  ['هاك سكوات', 'Hack squat', 'quads', 'mach', 5, 'ضهرك ملزق وانزل بتحكم.', 'Back flat on the pad, lower with control.'],
  ['ليج اكستنشن', 'Leg extension', 'quads', 'mach', 3.5, 'افرد الرجل وعصر الفخذ.', 'Extend and squeeze the quads.'],
  ['لانجز', 'Walking lunges', 'quads', 'db', 5, 'خطوة واسعة وركبتك الأمامية فوق الكعب.', 'Long step, front knee over the ankle.'],
  ['بلغاريان سبلت سكوات', 'Bulgarian split squat', 'quads', 'db', 5.5, 'رجل ورا على بنش وانزل عمودي.', 'Rear foot on a bench, drop straight down.'],
  ['ستيب أب', 'Step-up', 'quads', 'db', 5, 'اطلع بالرجل الأمامية بس.', 'Drive through the front leg.'],
  ['وول سيت', 'Wall sit', 'quads', 'bw', 3, 'ضهرك على الحيطة وركبك 90 درجة.', 'Back on the wall, knees at 90 degrees.'],
  ['رومانيان ديدلفت', 'Romanian deadlift', 'hamstrings', 'bar', 5.5, 'ارجع بوسطك لورا والضهر مفرود وحس بشد الفخذ الخلفي.', 'Push hips back with a flat back, feel the hamstring stretch.'],
  ['ليج كيرل', 'Leg curl', 'hamstrings', 'mach', 3.5, 'اثني الركبة وعصر الفخذ الخلفي.', 'Curl and squeeze the hamstrings.'],
  ['جود مورنينج', 'Good morning', 'hamstrings', 'bar', 4.5, 'انحني من الوسط والضهر مفرود.', 'Hinge at the hips, flat back.'],
  ['هيب ثراست', 'Hip thrust', 'glutes', 'bar', 5, 'كتفك على البنش وادفع الوسط لفوق وعصر.', 'Upper back on the bench, drive hips up and squeeze.'],
  ['جلوت بريدج', 'Glute bridge', 'glutes', 'bw', 3.5, 'ارفع وسطك وعصر الجلوتس.', 'Lift hips and squeeze the glutes.'],
  ['كيبل كيك باك', 'Cable kickback', 'glutes', 'cable', 3.5, 'ادفع الرجل لورا من غير ما تقوّس.', 'Kick back without arching the spine.'],
  ['سومو ديدلفت', 'Sumo deadlift', 'glutes', 'bar', 6, 'رجلك واسعة وصوابعك للخارج.', 'Wide stance, toes out.'],
  ['كالف رايز واقف', 'Standing calf raise', 'calves', 'mach', 3, 'اطلع على مشط رجلك لآخر نقطة.', 'Rise to full tiptoe.'],
  ['كالف رايز جالس', 'Seated calf raise', 'calves', 'mach', 3, 'بيشغل السمانة العميقة.', 'Targets the deeper soleus.'],
  ['جامب سكوات', 'Jump squat', 'quads', 'bw', 8, 'انزل واطلع بانفجار وانزل بنعومة.', 'Explode up and land softly.'],
  // abs
  ['بلانك', 'Plank', 'abs', 'bw', 3.3, 'جسم مستقيم، شد البطن وماتنزلش بوسطك.', 'Straight line, brace the core, no sagging.'],
  ['سايد بلانك', 'Side plank', 'abs', 'bw', 3.3, 'ارفع وسطك على جنب واثبت.', 'Stack hips and hold.'],
  ['كرانش', 'Crunch', 'abs', 'bw', 3.8, 'ارفع كتفك بس، من غير شد الرقبة.', 'Lift the shoulders only, do not pull the neck.'],
  ['ليج ريز معلق', 'Hanging leg raise', 'abs', 'bw', 4.5, 'اعلق من البار وارفع رجلك بدون تأرجح.', 'Hang from a bar and raise legs without swinging.'],
  ['ليج ريز على الأرض', 'Lying leg raise', 'abs', 'bw', 3.8, 'ظهرك ملزق في الأرض.', 'Keep the lower back pressed down.'],
  ['روسيان تويست', 'Russian twist', 'abs', 'bw', 4, 'لف جذعك مش دراعك.', 'Rotate the torso, not just the arms.'],
  ['ماونتن كلايمبر', 'Mountain climber', 'abs', 'bw', 8, 'من وضع الضغط اسحب الركبة بسرعة.', 'From a push-up position, drive knees quickly.'],
  ['اب رول أوت', 'Ab wheel rollout', 'abs', 'none', 5, 'ابدأ بمسافة قصيرة والبطن مشدودة.', 'Short range first, core braced.'],
  ['كيبل كرانش', 'Cable crunch', 'abs', 'cable', 3.8, 'اثني العمود الفقري مش الوسط.', 'Flex the spine, not the hips.'],
  ['بيرد دوج', 'Bird dog', 'abs', 'none', 2.5, 'دراع ورجل عكس بعض وثبات.', 'Opposite arm and leg, stay stable.'],
  ['ديد باج', 'Dead bug', 'abs', 'none', 2.5, 'ضهرك ملزق وحرّك دراع ورجل عكس بعض.', 'Back flat, extend opposite arm and leg.'],
  // full body / functional
  ['كلين اند بريس', 'Clean and press', 'full', 'bar', 7, 'تمرين أولمبي، اتعلمه مع مدرب الأول.', 'Olympic lift, learn with a coach first.'],
  ['كيتل بيل سوينج', 'Kettlebell swing', 'full', 'kb', 9.8, 'حركة وسط (hip hinge) مش رفع بالدراع.', 'A hip hinge, not an arm lift.'],
  ['بيربي', 'Burpee', 'full', 'bw', 8, 'انزل ضغط وانط. شديد جداً.', 'Drop, push-up, jump. Very demanding.'],
  ['ثروستر', 'Thruster', 'full', 'db', 7, 'سكوات وبعدها بريس في حركة واحدة.', 'Squat into a press in one motion.'],
  ['باتل روب', 'Battle ropes', 'full', 'none', 10, 'موجات سريعة بالحبال لمدة 20-30 ثانية.', 'Fast waves for 20-30 seconds.'],
  ['سليد بوش', 'Sled push', 'full', 'none', 8, 'ادفع بجسمك مايل لقدام.', 'Drive with a forward lean.'],
  // cardio
  ['مشي سريع', 'Brisk walking', 'cardio', 'none', 4.3, 'مناسب للكل وبيحرق دهون من غير ضغط على المفاصل.', 'Suits everyone, burns fat with low joint stress.'],
  ['مشي على الجهاز ميل', 'Incline treadmill walk', 'cardio', 'mach', 6, 'ميل 8-12% وسرعة 5 كم/س. بدون ما تمسك الدرابزين.', '8-12% incline at ~5 km/h, no handrails.'],
  ['جري خفيف', 'Easy jog', 'cardio', 'none', 7, 'سرعة تقدر تتكلم فيها (Zone 2).', 'Pace where you can still talk (Zone 2).'],
  ['جري', 'Running (10 km/h)', 'cardio', 'none', 9.8, 'خطوات قصيرة وتنفس منتظم.', 'Short strides and steady breathing.'],
  ['سبرنت', 'Sprints', 'cardio', 'none', 15, '10-30 ثانية بأقصى سرعة وراحة كاملة.', '10-30 s all-out with full rest.'],
  ['عجلة ثابتة', 'Stationary bike', 'cardio', 'mach', 7, 'مقاومة متوسطة وكدانس ثابت.', 'Moderate resistance, steady cadence.'],
  ['سيكلنج خارجي', 'Cycling outdoors', 'cardio', 'none', 8, 'ماتنساش الخوذة.', 'Wear a helmet.'],
  ['سباحة', 'Swimming', 'cardio', 'none', 8, 'كارديو لجسم كامل ولطيف على المفاصل.', 'Full-body, joint-friendly cardio.'],
  ['رو ماشين', 'Rowing machine', 'cardio', 'mach', 7, 'الرجل أولاً وبعدها الضهر وبعدين الدراع.', 'Legs, then back, then arms.'],
  ['إليبتيكال', 'Elliptical', 'cardio', 'mach', 5, 'لطيف على الركب.', 'Easy on the knees.'],
  ['سلم أو ستير ماستر', 'Stair climber', 'cardio', 'mach', 9, 'وقفة مفرودة ومتسندش على الجهاز.', 'Stand tall, do not lean on the rails.'],
  ['نط الحبل', 'Jump rope', 'cardio', 'none', 11, 'نط خفيف على مشط الرجل.', 'Light bounces on the balls of your feet.'],
  ['جامبينج جاكس', 'Jumping jacks', 'cardio', 'none', 8, 'إحماء ممتاز.', 'Great warm-up.'],
  ['HIIT', 'HIIT intervals', 'cardio', 'none', 10, '30 ثانية مجهود و30 راحة × 10-15 جولة.', '30 s hard, 30 s easy, 10-15 rounds.'],
  ['ملاكمة / شادو بوكسينج', 'Shadow boxing', 'cardio', 'none', 7, 'ضربات خفيفة وحركة رجل.', 'Light punches and footwork.'],
  ['كرة قدم', 'Football', 'cardio', 'none', 7, 'لعب جماعي بيحرق عالي.', 'High-burn team sport.'],
  // mobility
  ['إطالة الفخذ الأمامي', 'Quad stretch', 'mobility', 'none', 2, '30 ثانية لكل رجل بعد التمرين.', '30 s per leg after training.'],
  ['إطالة الفخذ الخلفي', 'Hamstring stretch', 'mobility', 'none', 2, 'ارفع رجل ومد إيدك لمشط الرجل.', 'Reach toward the toes with a straight leg.'],
  ['إطالة الصدر عند الباب', 'Doorway chest stretch', 'mobility', 'none', 2, 'ادعم الإيد على الباب وميّل.', 'Forearm on the frame, lean through.'],
  ['وضعية الطفل', "Child's pose", 'mobility', 'none', 2, 'بتريح الضهر والوسط.', 'Relaxes the back and hips.'],
  ['كات كاو', 'Cat-cow', 'mobility', 'none', 2.3, 'تقويس وتقعير العمود الفقري مع النفس.', 'Flex and extend the spine with breath.'],
  ['فوم رولر', 'Foam rolling', 'mobility', 'none', 2, 'اتمرجح ببطء على العضلات المشدودة.', 'Roll slowly over tight muscles.'],
  ['يوجا', 'Yoga flow', 'mobility', 'none', 3, 'مرونة وتنفس وتقليل توتر.', 'Mobility, breathing and stress relief.']
]

export const EXERCISES = R.map((r, i) => ({ id: i, ar: r[0], en: r[1], m: r[2], eq: r[3], met: r[4], cueAr: r[5], cueEn: r[6] }))

/** Calories burned: MET * kg * hours */
export const burn = (met, kg, minutes) => Math.round(met * kg * (minutes / 60))

// Weekly splits
export const SPLITS = {
  3: [['فول بادي', 'Full body A', ['quads', 'chest', 'back', 'shoulders', 'abs']], ['كارديو + كور', 'Cardio + core', ['cardio', 'abs']], ['فول بادي B', 'Full body B', ['hamstrings', 'back', 'chest', 'biceps', 'triceps']]],
  4: [['علوي A', 'Upper A', ['chest', 'back', 'shoulders', 'triceps']], ['سفلي A', 'Lower A', ['quads', 'hamstrings', 'calves', 'abs']], ['علوي B', 'Upper B', ['back', 'chest', 'shoulders', 'biceps']], ['سفلي B', 'Lower B', ['glutes', 'hamstrings', 'quads', 'abs']]],
  5: [['صدر + تراي', 'Chest + triceps', ['chest', 'triceps']], ['ضهر + باي', 'Back + biceps', ['back', 'biceps']], ['رجل', 'Legs', ['quads', 'hamstrings', 'calves']], ['أكتاف + بطن', 'Shoulders + abs', ['shoulders', 'abs', 'traps']], ['ضعيف عندك + كارديو', 'Weak points + cardio', ['cardio', 'glutes', 'forearms']]],
  6: [['دفع (Push)', 'Push', ['chest', 'shoulders', 'triceps']], ['سحب (Pull)', 'Pull', ['back', 'biceps', 'traps']], ['رجل', 'Legs', ['quads', 'hamstrings', 'glutes', 'calves']], ['دفع (Push)', 'Push', ['chest', 'shoulders', 'triceps']], ['سحب (Pull)', 'Pull', ['back', 'biceps', 'forearms']], ['رجل + بطن', 'Legs + abs', ['quads', 'hamstrings', 'abs']]]
}
