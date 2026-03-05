import { html } from 'hono/html';
import BaseLayout from '@/ui/layouts/BaseLayout';

const LoginPage = (theme: {
  primaryColor: string;
  logoUrl: string | null;
  companyName: string;
}) => {
  const content = html`
    <div class="login-container">
      <h1>Sign In to Your Account</h1>
      <form method="POST" action="/v1/auth/login">
        <div class="form-field">
          <label for="email">Email Address</label>
          <input type="email" name="email" id="email" required />
        </div>
        <div class="form-field">
          <label for="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <button type="submit">Sign In</button>
      </form>
      <p>
        <a href="/v1/auth/register">Don't have an account? Register here.</a>
      </p>
    </div>
  `;

  return BaseLayout('Sign In', content, theme);
};

export default LoginPage;
