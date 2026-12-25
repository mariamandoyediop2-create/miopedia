'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../niveau.css';

export default function Register() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [erreur, setErreur] = useState('');

  async function sInscrire(e) {
    e.preventDefault();
    setErreur('');

    const { data, error } = await supabase.auth.signUp({
      email, password: motDePasse,
    });

    if (error) return setErreur(error.message);

    // Créer le profil
    if (data.user) {
      await supabase.from('profils').insert({
        id: data.user.id,
        nom, prenom,
        role: 'etudiant',
      });
    }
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
          <h1>📝 <span style={{ color: '#a5b4fc' }}>Inscription</span></h1>
        </header>

        {erreur && (
          <div style={{ padding: 12, background: 'rgba(192,57,43,0.3)', border: '1px solid #c0392b', borderRadius: 10, marginBottom: 15 }}>
            ❌ {erreur}
          </div>
        )}

        <form onSubmit={sInscrire} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input placeholder="Nom" value={nom}
            onChange={e => setNom(e.target.value)} required style={inputStyle} />
          <input placeholder="Prénom" value={prenom}
            onChange={e => setPrenom(e.target.value)} required style={inputStyle} />
          <input type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)} required style={inputStyle} />
          <input type="password" placeholder="Mot de passe (min 6 caractères)" value={motDePasse}
            onChange={e => setMotDePasse(e.target.value)} required style={inputStyle} />
          <button type="submit" style={btnPrimary}>S&apos;inscrire</button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20 }}>
          Déjà un compte ? <Link href="/login" style={{ color: '#a5b4fc', fontWeight: 'bold' }}>Se connecter</Link>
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