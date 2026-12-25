'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabase';

export default function AuthButton() {
  const [user, setUser] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function charger() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setChargement(false);
    }
    charger();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  async function seDeconnecter() {
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  if (chargement) return null;

  if (!user) {
    return (
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 15 }}>
        <Link href="/login" style={btnLogin}>Se connecter</Link>
        <Link href="/register" style={btnRegister}>S&apos;inscrire</Link>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', marginTop: 15 }}>
      <p style={{ fontSize: 13, opacity: 0.8, marginBottom: 8 }}>
        Connecté : <strong>{user.email}</strong>
      </p>
      <button onClick={seDeconnecter} style={btnLogout}>
        🚪 Se déconnecter
      </button>
    </div>
  );
}

const btnLogin = {
  padding: '10px 18px',
  background: '#1e1b4b',
  color: '#ffffff',
  borderRadius: 10,
  textDecoration: 'none',
  fontSize: 14,
  fontWeight: 'bold',
  border: '2px solid #4F46E5',
};

const btnRegister = {
  padding: '10px 18px',
  background: '#4F46E5',
  color: '#ffffff',
  borderRadius: 10,
  textDecoration: 'none',
  fontSize: 14,
  fontWeight: 'bold',
};

const btnLogout = {
  padding: '10px 18px',
  background: '#c0392b',
  color: '#ffffff',
  borderRadius: 10,
  fontSize: 14,
  fontWeight: 'bold',
  border: 'none',
  cursor: 'pointer',
};