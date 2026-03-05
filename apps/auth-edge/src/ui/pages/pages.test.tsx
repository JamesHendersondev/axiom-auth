import { html } from 'hono/html';
import { describe, expect, it } from 'vitest';
import LoginPage from '@/ui/pages/LoginPage';
import RegisterPage from '@/ui/pages/RegisterPage';

const mockTheme = {
  primaryColor: '#ff0000',
  logoUrl: null,
  companyName: 'Test Corp',
};

describe('UI Page Rendering', () => {
  it('should render the Login Page correctly', async () => {
    const login = LoginPage(mockTheme);
    expect(login.toString()).toMatchSnapshot();
    expect(login.toString()).toContain('--primary-color: #ff0000');
    expect(login.toString()).toContain(html`<h1>Sign In to Your Account</h1>`.toString());
    expect(login.toString()).toContain('action="/v1/auth/login"');
  });

  it('should render the Register Page correctly', async () => {
    const register = RegisterPage(mockTheme);
    expect(register.toString()).toMatchSnapshot();
    expect(register.toString()).toContain('--primary-color: #ff0000');
    expect(register.toString()).toContain(html`<h1>Create Your Account</h1>`.toString());
    expect(register.toString()).toContain('action="/v1/auth/register"');
  });
});
