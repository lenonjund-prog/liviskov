'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useUser } from '@/firebase';
import { getAuth, signOut } from 'firebase/auth';
import Image from 'next/image'; // Import Image component

export function SiteHeader() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const { user, isUserLoading } = useUser();
  const auth = getAuth();

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled ? 'border-b border-border/50 bg-background/80 backdrop-blur-sm' : 'bg-transparent'
      }`}
    >
      <div className="container flex h-20 items-center">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Livi Skov Logo" width={100} height={40} className="h-10 w-auto" priority />
        </Link>
        <nav className="ml-auto hidden items-center gap-6 md:flex">
          {!isUserLoading && user ? (
            <>
              <Button variant="ghost" size="icon" onClick={handleLogout} title="Sair">
                <LogOut className="h-5 w-5" />
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button>Login</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}