from services.auth import AuthService
from utils.crypto import verify_token

def test_verify_token_valid():
    assert verify_token("tok_alice_1234567890") == True

def test_verify_token_invalid():
    assert verify_token("short") == False

def test_login_user():
    service = AuthService()
    res = service.login_user("alice", "pass123")
    assert res["status"] == "authenticated"
