import { AuthService } from "../services/auth";

export class UserController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  public async handleLogin(req: any, res: any): Promise<void> {
    const { username, password } = req.body;
    const result = this.authService.login_user(username, password);
    res.json(result);
  }
}
