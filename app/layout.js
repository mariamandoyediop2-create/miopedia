import './globals.css';

export const metadata = {
  title: 'MIOpédia',
  description: "L'encyclopédie des révisions pour la filière MIO",
  manifest: '/manifest.json',
  themeColor: '#4F46E5',
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#4F46E5" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}