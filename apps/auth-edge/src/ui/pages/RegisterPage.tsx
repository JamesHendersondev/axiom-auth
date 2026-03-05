import { html } from 'hono/html';
import BaseLayout from '@/ui/layouts/BaseLayout';

const RegisterPage = (theme: {
  primaryColor: string;
  logoUrl: string | null;
  companyName: string;
}) => {
  const content = html`
    <div class="register-container">
      <h1>Create Your Account</h1>
      <form method="POST" action="/v1/auth/register">
        <div class="form-field">
          <label for="name">Full Name</label>
          <input type="text" name="name" id="name" />
        </div>
        <div class="form-field">
          <label for="email">Email Address</label>
          <input type="email" name="email" id="email" required />
        </div>
        <div class="form-field">
          <label for="password">Password</label>
          <input type="password" name="password" id="password" required />
        </div>
        <button type="submit">Create Account</button>
      </form>
      <p>
        <a href="/v1/auth/login">Already have an account? Sign in.</a>
      </p>
    </div>
  `;

  return BaseLayout('Create Account', content, theme);
};

export default RegisterPage;
