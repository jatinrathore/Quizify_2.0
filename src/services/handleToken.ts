const TokenKey = process.env.NEXT_PUBLIC_QUIZIFY_KEY || 'quizify-token';

export class TokenManager {
  static isToken() {
    const isToken = localStorage.getItem(TokenKey);
    return !!isToken;
  }

  static getToken() {
    return localStorage.getItem(TokenKey);
  }

  static setToken(token: string) {
    localStorage.setItem(TokenKey, token);
  }

  static removeToken() {
    localStorage.removeItem(TokenKey);
  }
}
