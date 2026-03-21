import { AxiomEvent } from '@axiom/config';
import type { IEmailProvider, StreamHandler } from '@axiom/core';
import { createElement, render, WelcomeEmail } from '@axiom/email-templates';
import { inject, singleton } from 'tsyringe';

interface Payload {
  email: string;
  name: string;
  dashboardUrl: string;
}

@singleton()
export class EmailStreamHandler implements StreamHandler {
  constructor(@inject('IEmailProvider') private readonly provider: IEmailProvider) {}

  private async sendWelcomeEmail(payload: Payload): Promise<void> {
    const { email, name, dashboardUrl } = payload;

    const html = await render(
      createElement(WelcomeEmail, {
        name: name ?? 'there',
        dashboardUrl: dashboardUrl ?? 'https://axiom.com/dashboard',
      }),
    );

    await this.provider.send({
      to: email,
      from: 'noreply@axiom.com',
      subject: 'Welcome to Axiom!',
      html,
      text: `Hi ${name ?? 'there'}, welcome to Axiom! Visit your dashboard: ${dashboardUrl ?? 'https://axiom.com/dashboard'}`,
    });
  }

  async handle(eventName: string, payload: Payload): Promise<void> {
    switch (eventName) {
      case AxiomEvent.USER_REGISTERED:
        await this.sendWelcomeEmail(payload);
        break;
      default:
        return;
    }
  }
}
