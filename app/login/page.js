'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../niveau.css';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [erreur, setErreur] = useState('');

  async function seConnecter(e) {
    e.preventDefault();
    setErreur('');
    const { error } = await supabase.auth.signInWithPassword({
      email, password: motDePasse,
    });
    if (error) return setErreur(error.message);
    router.push('/');
  }

  return (
    <>
      <div className="bg">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      <main className="container" style={{ maxWidth: 500 }}>
        <header className="header">
          <h1>🔐 <span style={{ color: '#a5b4fc' }}>Connexion</span></h1>
        </header>

        {erreur && (
          <div style={{ padding: 12, background: 'rgba(192,57,43,0.3)', border: '1px solid #c0392b', borderRadius: 10, marginBottom: 15 }}>
            ❌ {erreur}
          </div>
        )}

        <form onSubmit={seConnecter} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)} required style={inputStyle} />
          <input type="password" placeholder="Mot de passe" value={motDePasse}
            onChange={e => setMotDePasse(e.target.value)} required style={inputStyle} />
          <button type="submit" style={btnPrimary}>Se connecter</button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20 }}>
          Pas de compte ? <Link href="/register" style={{ color: '#a5b4fc', fontWeight: 'bold' }}>S&apos;inscrire</Link>
        </p>

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Link href="/" className="btn-retour">← Retour</Link>
        </div>
      </main>
    </>
  );
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.3)',
  background: 'rgba(255,255,255,0.15)',
  color: 'white',
  fontSize: 15,
};

const btnPrimary = {
  padding: '12px 25px',
  background: '#1e1b4b',
  color: '#ffffff',
  border: '2px solid #4F46E5',
  borderRadius: 10,
  fontSize: 15,
  fontWeight: 'bold',
  cursor: 'pointer',
};