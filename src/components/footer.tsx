import Link from 'next/link';

export function SiteFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="footer" className="bg-secondary py-8 text-secondary-foreground">
      <div className="container">
        <div className="text-center text-sm">
          <p>&copy; {currentYear} Livi Skov. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
}
