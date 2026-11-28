import time
import unittest

import jwt
from fastapi.testclient import TestClient

from app.core.config import config
from app.main import app

SECRET = "test-secret-test-secret-test-secret-123"
BODY = {"sex": "male", "age": 21, "height_cm": 178, "weight_kg": 82, "activity_factor": 1.55, "goal_kind": "lose_fat"}


def token(sub="user-1", secret=SECRET, exp=3600):
    return jwt.encode({"sub": sub, "aud": "authenticated", "exp": int(time.time()) + exp}, secret, algorithm="HS256")


class ApiTests(unittest.TestCase):
    def setUp(self):
        config.supabase_jwt_secret = SECRET
        config.rate_limit_per_min = 5
        self.c = TestClient(app)

    def test_health_is_public(self):
        self.assertEqual(self.c.get("/health").json(), {"status": "ok"})

    def test_requires_token(self):
        self.assertEqual(self.c.post("/v1/analysis", json=BODY).status_code, 401)
        bad = self.c.post("/v1/analysis", json=BODY, headers={"Authorization": "Bearer " + token(secret="x" * 40)})
        self.assertEqual(bad.status_code, 401)

    def test_valid_request(self):
        r = self.c.post("/v1/analysis", json=BODY, headers={"Authorization": "Bearer " + token("u-ok")})
        self.assertEqual(r.status_code, 200)
        self.assertGreater(r.json()["kcal"], 1500)

    def test_validation_rejects_extreme_input(self):
        r = self.c.post("/v1/analysis", json={**BODY, "weight_kg": 5}, headers={"Authorization": "Bearer " + token("u-val")})
        self.assertEqual(r.status_code, 422)

    def test_rate_limit(self):
        h = {"Authorization": "Bearer " + token("u-rate")}
        codes = [self.c.post("/v1/analysis", json=BODY, headers=h).status_code for _ in range(7)]
        self.assertEqual(codes[:5], [200] * 5)
        self.assertEqual(codes[5], 429)


if __name__ == "__main__":
    unittest.main()
