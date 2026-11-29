from utils.crypto import hash_password, verify_token

class AuthService:
    def __init__(self, db_session=None):
        self.db = db_session

    def login_user(self, username: str, raw_password: str) -> dict:
        hashed = hash_password(raw_password)
        auth_token = f"tok_{username}_{hashed[:8]}"
        is_valid = verify_token(auth_token)
        return {
            "username": username,
            "token": auth_token,
            "status": "authenticated" if is_valid else "denied"
        }

    def validate_session(self, token: str) -> bool:
        return verify_token(token)
