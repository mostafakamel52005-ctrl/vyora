import unittest

from app.services import calc


class CalcTests(unittest.TestCase):
    def test_bmi(self):
        self.assertEqual(round(calc.bmi(70, 175), 1), 22.9)
        self.assertEqual(calc.bmi_class(24.9), "normal")
        self.assertEqual(calc.bmi_class(25), "over")
        self.assertEqual(calc.bmi_class(0), "unknown")

    def test_mifflin(self):
        self.assertEqual(calc.bmr_mifflin("male", 80, 180, 30), 800 + 1125 - 150 + 5)
        self.assertEqual(calc.bmr_mifflin("female", 60, 165, 25), 600 + 1031.25 - 125 - 161)

    def test_deficit_is_capped_and_floored(self):
        g = calc.calorie_goal(2600, "male", "lose_fat", "fast", 30)
        self.assertGreaterEqual(g["kcal"], 2600 * 0.75 - 1)
        low = calc.calorie_goal(1500, "female", "lose_fat", "normal", 30)
        self.assertGreaterEqual(low["kcal"], 1200)

    def test_no_auto_loss_for_flagged_users(self):
        for flags in ({"pregnant": True}, {"ed_concern": True}, {"medical": True}):
            g = calc.calorie_goal(2400, "female", "lose_fat", "normal", 30, flags)
            self.assertEqual(g["kcal"], 2400)
            self.assertTrue(g["eligibility"]["block_loss"])
        minor = calc.calorie_goal(2400, "male", "lose_fat", "normal", 16)
        self.assertEqual(minor["delta"], 0)

    def test_macros_add_up(self):
        m = calc.macros(2400, 75, "build_muscle")
        kcal = m["protein"]["g"] * 4 + m["carbs"]["g"] * 4 + m["fat"]["g"] * 9
        self.assertLessEqual(abs(kcal - 2400), 8)
        self.assertEqual(m["protein"]["g"], 135)
        self.assertLessEqual(abs(sum(v["pct"] for v in m.values()) - 100), 1)

    def test_matches_web_example(self):
        r = calc.analyze("male", 21, 175, 70, 1.55, "maintain")
        self.assertEqual(r["bmr"], round(10 * 70 + 6.25 * 175 - 105 + 5))
        self.assertEqual(r["tdee"], round((10 * 70 + 6.25 * 175 - 105 + 5) * 1.55))
        self.assertEqual(r["kcal"], r["tdee"])

    def test_water(self):
        self.assertEqual(calc.water_goal_ml(70), 2450)
        self.assertEqual(calc.water_goal_ml(70, override=3000), 3000)

    def test_katch_only_with_body_fat(self):
        self.assertEqual(calc.analyze("male", 30, 180, 80, 1.2, "maintain", body_fat=15, use_katch=True)["bmr_formula"], "katch")
        self.assertEqual(calc.analyze("male", 30, 180, 80, 1.2, "maintain", use_katch=True)["bmr_formula"], "mifflin")


if __name__ == "__main__":
    unittest.main()
