import { describe, expect, it } from 'vitest';
import { render } from '../index';
import { WelcomeEmail } from './WelcomeEmail';

describe('WelcomeEmail Template', () => {
  it('should match the snapshot for a standard welcome email', async () => {
    const props = {
      name: 'Sarah Connor',
      dashboardUrl: 'https://app.axiom.com/dashboard',
    };

    const html = await render(<WelcomeEmail {...props} />);

    expect(html).toMatchSnapshot();
  });

  it('should contain the user name and dashboard link in the rendered output', async () => {
    const props = {
      name: 'John Doe',
      dashboardUrl: 'https://app.axiom.com/welcome',
    };

    const html = await render(<WelcomeEmail {...props} />);

    expect(html).toContain('John Doe');
    expect(html).toContain('https://app.axiom.com/welcome');
    expect(html).toContain('Welcome to Axiom');
  });
});
