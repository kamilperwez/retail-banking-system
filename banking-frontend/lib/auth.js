const KEY = "rbs.desk";

export function isSignedIn() {
  return window.sessionStorage.getItem(KEY) === "admin";
}

export function signIn(username, password) {
  const ok = username.trim() === "admin" && password === "admin";
  if (ok) window.sessionStorage.setItem(KEY, "admin");
  return ok;
}

export function signOut() {
  window.sessionStorage.removeItem(KEY);
}
