import './globals.css';
import Link from 'next/link';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav className="bg-white border-b">
          <div className="container py-3 flex gap-4">
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/leads">Leads</Link>
            <Link href="/customers">Customers</Link>
            <Link href="/tasks">Tasks</Link>
            <div className="ml-auto"><Link href="/login">Login</Link></div>
          </div>
        </nav>
        <main className="container py-6">{children}</main>
      </body>
    </html>
  );
}
