const PASSWORD = "-0.366866, 51.884009";

let _authenticated = false;

export function checkPassword(input: string): boolean {
  return input.trim() === PASSWORD;
}

export function getAuthState(): boolean {
  return _authenticated;
}

export function setAuthenticated(value: boolean): void {
  _authenticated = value;
}
