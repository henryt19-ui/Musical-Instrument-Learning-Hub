import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
type Mode = "login" | "signup";

export default function LoginSignupScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setMessage("");
    setPassword("");
  }

  async function submitForm(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  setMessage("Working...");

  if (mode === "signup") {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: name } }, // the trigger from Step 5a reads this
    });
    if (error) return setMessage(error.message);
    setMessage(data.session ? "Account created. You're logged in." : "Check your email to confirm your account.");
    return;
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return setMessage(error.message);
  window.location.href = "/"; // go to Home once logged in
}

  return (
    <div className="legato-ui legato-auth">
      <main className="legato-auth-main">
        <a className="legato-auth-logo legato-brand" href="/" aria-label="Legato home">
          <img src="/legato-logo.png" alt="Legato" />
        </a>
        <section className="legato-auth-card" aria-labelledby="legato-auth-heading">
          <div className="legato-auth-tabs" role="tablist" aria-label="Account access">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "selected" : ""}
              onClick={() => changeMode("login")}
            >Log in</button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              className={mode === "signup" ? "selected" : ""}
              onClick={() => changeMode("signup")}
            >Sign up</button>
          </div>
          <h1 id="legato-auth-heading">{mode === "login" ? "Welcome back" : "Join Legato"}</h1>
          <p className="legato-auth-description">
            {mode === "login"
              ? "Log in to pick up your roadmap where you left off."
              : "Create an account to save your musical progress."}
          </p>
          <form className="legato-auth-form" onSubmit={submitForm}>
          {mode === "signup" && (
              <label className="legato-field">
                <span className="legato-field-label">Name</span>
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  aria-label="Name"
                />
              </label>
            )}
            <label className="legato-field">
              <span className="legato-field-label">Email</span>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="legato-field">
              <span className="legato-field-label">Password</span>
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                placeholder="••••••••"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </label>
            <div className="legato-forgot-row">
              {mode === "login" ? (
                <a className="legato-text-link" href="/forgot-password">Forgot password?</a>
              ) : <span className="legato-password-hint">Use at least 8 characters.</span>}
            </div>
            <button type="submit" className="legato-primary-button">
              {mode === "login" ? "Log in" : "Sign up"}
            </button>
          </form>
          <p className="legato-auth-message" role="status" aria-live="polite">{message}</p>
        </section>
        <a href="/" className="legato-back-link">← Back to home</a>
      </main>
    </div>
  );
}
