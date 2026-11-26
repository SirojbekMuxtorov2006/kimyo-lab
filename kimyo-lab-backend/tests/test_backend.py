import hashlib
import hmac
import time
import pytest


def _sign_telegram(data: dict, bot_token: str) -> str:
    check_str = "\n".join(f"{k}={data[k]}" for k in sorted(data.keys()))
    secret_key = hashlib.sha256(bot_token.encode("utf-8")).digest()
    return hmac.new(secret_key, check_str.encode("utf-8"), hashlib.sha256).hexdigest()


@pytest.mark.asyncio
async def test_health_endpoints(client):
    r1 = await client.get("/health")
    assert r1.status_code == 200
    assert r1.json()["success"] is True

    r2 = await client.get("/api/v1/system/health")
    assert r2.status_code == 200
    assert r2.json()["data"]["status"] == "healthy"


@pytest.mark.asyncio
async def test_auth_register_login_refresh_and_rbac(client):
    reg = await client.post(
        "/api/v1/auth/register",
        json={
            "username": "ali_chem",
            "email": "ali@kimyolab.uz",
            "password": "StrongPassword123",
            "full_name": "Ali Valiyev",
            "role": "STUDENT",
        },
    )
    assert reg.status_code == 201
    body = reg.json()
    assert body["success"] is True
    access = body["data"]["access_token"]
    refresh = body["data"]["refresh_token"]

    me = await client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {access}"})
    assert me.status_code == 200
    assert me.json()["data"]["user"]["username"] == "ali_chem"

    # RBAC: student cannot access Super Admin or Teacher endpoints
    admin_resp = await client.get("/api/v1/admin/dashboard", headers={"Authorization": f"Bearer {access}"})
    assert admin_resp.status_code == 403

    teacher_resp = await client.post(
        "/api/v1/teacher/classes",
        json={"name": "9-A Kimyo"},
        headers={"Authorization": f"Bearer {access}"},
    )
    assert teacher_resp.status_code == 403

    # Refresh token rotation
    ref = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh})
    assert ref.status_code == 200
    assert ref.json()["data"]["refresh_token"] != refresh

    # Reusing old refresh token must fail
    reuse = await client.post("/api/v1/auth/refresh", json={"refresh_token": refresh})
    assert reuse.status_code == 401


@pytest.mark.asyncio
async def test_telegram_auth_signature_verification(client):
    payload = {
        "id": 99887766,
        "first_name": "Sardor",
        "username": "sardor_chem",
        "auth_date": int(time.time()),
    }
    # Invalid hash must be rejected
    bad = await client.post("/api/v1/auth/telegram/verify", json={**payload, "hash": "invalid_hash"})
    assert bad.status_code == 401

    # Valid HMAC-SHA256 hash succeeds
    valid_hash = _sign_telegram(payload, "123456:TEST_TELEGRAM_BOT_TOKEN")
    good = await client.post("/api/v1/auth/telegram/verify", json={**payload, "hash": valid_hash})
    assert good.status_code == 200
    assert good.json()["success"] is True
    assert good.json()["data"]["user"]["full_name"] == "Sardor"


@pytest.mark.asyncio
async def test_chemistry_calculators_and_balancer(client):
    mr = await client.post("/api/v1/calculator/molar-mass", json={"formula": "H2SO4"})
    assert mr.status_code == 200
    assert abs(mr.json()["data"]["result"] - 98.072) < 0.1

    bad_formula = await client.post("/api/v1/calculator/molar-mass", json={"formula": "Xx2O3"})
    assert bad_formula.status_code == 422

    bal = await client.post("/api/v1/calculator/equation-balance", json={"equation": "Fe + O2 -> Fe2O3"})
    assert bal.status_code == 200
    assert bal.json()["data"]["coefficients"] == [4, 3, 2]

    gas = await client.post("/api/v1/calculator/gas-law", json={"p_kpa": 101.325, "v_l": None, "n_mol": 1, "t_k": 273.15})
    assert gas.status_code == 200
    assert abs(gas.json()["data"]["result"] - 22.413) < 0.05

    ph = await client.post("/api/v1/calculator/ph", json={"h_concentration": 0.001})
    assert ph.status_code == 200
    assert ph.json()["data"]["result"] == 3.0


@pytest.mark.asyncio
async def test_payment_click_rejects_bad_signature(client):
    resp = await client.post(
        "/api/v1/payments/click/callback",
        json={"click_trans_id": "1", "service_id": "1", "merchant_trans_id": "x", "amount": "1000", "action": "1", "sign_time": "2026-01-01", "sign_string": "fake"},
    )
    assert resp.status_code == 401
