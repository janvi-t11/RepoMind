export class AuthService {
  private db: any;

  constructor(dbSession: any = null) {
    this.db = dbSession;
  }

  public login_user(username: string, raw_password: string): { username: string; token: string; status: string } {
    const hashed = `hash_${raw_password}`;
    const auth_token = `tok_${username}_${hashed.slice(0, 8)}`;
    const is_valid = this.validate_session(auth_token);
    return {
      username,
      token: auth_token,
      status: is_valid ? "authenticated" : "denied"
    };
  }

  public validate_session(token: string): boolean {
    return token.startsWith("tok_");
  }
}
