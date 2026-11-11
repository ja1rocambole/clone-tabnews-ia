import "./globals.css";

export const metadata = {
  title: "Coisas que eu aprendi até meus 24 anos",
};

export default function RootLayout({
  children,
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
