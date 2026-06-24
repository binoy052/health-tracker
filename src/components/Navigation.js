"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Navigation() {
  const { data: session } = useSession();

  return (
    <header className="header glass">
      <Link href="/">
        <h1>HealthSpark</h1>
      </Link>
      <nav className="nav-links">
        {session ? (
          <>
            <span>Hi, {session.user.name}</span>
            <button className="btn-secondary" onClick={() => signOut()}>Logout</button>
          </>
        ) : (
          <>
            <Link href="/login" className="btn-secondary">Login</Link>
            <Link href="/register" className="btn-primary">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
