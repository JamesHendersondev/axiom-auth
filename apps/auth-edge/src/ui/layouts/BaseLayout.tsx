import type { HtmlEscapedString } from 'hono/utils/html';

const BaseLayout = (
  title: string,
  children: HtmlEscapedString | Promise<HtmlEscapedString>,
  theme: {
    primaryColor: string;
    logoUrl: string | null;
    companyName: string;
  },
) => {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title} | Axiom Auth</title>
    <style>
      :root {
        --primary-color: ${theme.primaryColor};
      }
    </style>
    <link rel="stylesheet" href="/public/css/main.css" />
  </head>
  <body>
    <main id="axiom-container">
      ${theme.logoUrl ? `<img src="${theme.logoUrl}" alt="${theme.companyName}" />` : ''}
      ${children}
    </main>
  </body>
</html>`;
};

export default BaseLayout;
