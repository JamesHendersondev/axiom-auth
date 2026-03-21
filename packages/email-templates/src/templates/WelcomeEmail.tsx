import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import type React from 'react';

interface WelcomeEmailProps {
  name: string;
  dashboardUrl: string;
}
const WelcomeEmail: React.FC<WelcomeEmailProps> = ({ name, dashboardUrl }) => {
  return (
    <Html>
      <Head />
      <Preview>{`Welcome to Axiom, ${name}!`}</Preview>
      <Body style={{ backgroundColor: '#f9f9f9', fontFamily: 'Arial, sans-serif' }}>
        <Container
          style={{
            width: '480px',
            margin: '0 auto',
            padding: '20px',
            backgroundColor: '#ffffff',
            borderRadius: '8px',
          }}
        >
          <Section>
            <Heading style={{ color: '#000000' }}>Welcome to Axiom!</Heading>
            <Text style={{ fontSize: '16px', lineHeight: '24px', color: '#333333' }}>
              Hi {name}, we're excited to have you here.
            </Text>
            <Button
              href={dashboardUrl}
              style={{
                backgroundColor: '#000000',
                color: '#ffffff',
                textDecoration: 'none',
                padding: '12px 24px',
                borderRadius: '4px',
                display: 'inline-block',
                marginTop: '16px',
              }}
            >
              Go to Dashboard
            </Button>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

export default WelcomeEmail;
