'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../cyber.css';

export default function Forum() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [sujets, setSujets] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState('');

  const [nouveau, setNouveau] = useState({ titre: '', contenu: '' });
  const [afficherForm, setAfficherForm] = useState(false);

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      await chargerSujets();
      setChargement(false);
    }
    init();
  }, []);

  async function chargerSujets() {
    const { data } = await supabase
      .from('forum_sujets')
      .select(`
        id, titre, contenu, date_creation,
        auteur_id,
        profils (nom, prenom),
        forum_reponses (id)
      `)
      .order('date_creation', { ascending: false });
    setSujets(data || []);
  }

  async function creerSujet(e) {
    e.preventDefault();
    if (!user) {
      setMessage('❌ Connecte-toi pour créer un sujet');
      return;
    }
    if (!nouveau.titre.trim() || !nouveau.contenu.trim()) {
      setMessage('❌ Titre et contenu obligatoires');
      return;
    }
    const { error } = await supabase.from('forum_sujets').insert({
      auteur_id: user.id,
      titre: nouveau.titre,
      contenu: nouveau.contenu,
    });
    if (error) {
      setMessage('❌ ' + error.message);
      return;
    }
    setNouveau({ titre: '', contenu: '' });
    setAfficherForm(false);
    setMessage('✅ Sujet créé !');
    chargerSujets();
    setTimeout(() => setMessage(''), 3000);
  }

  function tempsEcoule(date) {
    const diff = (Date.now() - new Date(date).getTime()) / 1000;
    if (diff < 60) return 'à l\'instant';
    if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
    return `il y a ${Math.floor(diff / 86400)} j`;
  }

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container" style={{ maxWidth: 900 }}>
        <h1 className="cyber-title">💬 FORUM MIO</h1>
        <p className="cyber-sub">Pose tes questions, aide tes camarades</p>

        {message && (
          <div
            className="cyber-feedback"
            style={{
              background: message.startsWith('✅') ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
              border: `1px solid ${message.startsWith('✅') ? '#10b981' : '#ef4444'}`,
              marginBottom: 20,
            }}
          >
            <h4>{message}</h4>
          </div>
        )}

        {/* BOUTON NEW SUJET */}
        {user ? (
          <div style={{ textAlign: 'center', marginBottom: 25 }}>
            <button
              onClick={() => setAfficherForm(!afficherForm)}
              className="cyber-next-btn"
              style={{ margin: 0, padding: '12px 28px', fontSize: 14 }}
            >
              {afficherForm ? '✕ Annuler' : '➕ Nouveau sujet'}
            </button>
          </div>
        ) : (
          <div className="cyber-question-card" style={{ textAlign: 'center', marginBottom: 25 }}>
            <p className="cyber-question-text" style={{ fontSize: 15, marginBottom: 15 }}>
              Connecte-toi pour créer un sujet ou répondre.
            </p>
            <Link href="/login" className="cyber-next-btn" style={{ textDecoration: 'none', margin: 0, display: 'inline-block' }}>
              🔐 Se connecter
            </Link>
          </div>
        )}

        {/* FORMULAIRE NOUVEAU SUJET */}
        {afficherForm && user && (
          <form onSubmit={creerSujet} className="cyber-question-card">
            <h3 style={{ fontSize: 16, color: '#f0f5ff', marginBottom: 15 }}>📝 Nouveau sujet</h3>
            <input
              type="text"
              placeholder="Titre du sujet (ex : Aide sur le crédit documentaire)"
              value={nouveau.titre}
              onChange={(e) => setNouveau({ ...nouveau, titre: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 12,
                border: '1px solid rgba(168,200,240,0.4)',
                background: 'rgba(44,62,107,0.8)',
                color: '#fff',
                fontSize: 15,
                marginBottom: 10,
              }}
            />
            <textarea
              placeholder="Explique ta question..."
              rows={4}
              value={nouveau.contenu}
              onChange={(e) => setNouveau({ ...nouveau, contenu: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 12,
                border: '1px solid rgba(168,200,240,0.4)',
                background: 'rgba(44,62,107,0.8)',
                color: '#fff',
                fontSize: 15,
                resize: 'vertical',
              }}
            />
            <button
              type="submit"
              className="cyber-next-btn"
              style={{ width: '100%', marginTop: 15 }}
            >
              📤 Publier
            </button>
          </form>
        )}

        {/* LISTE SUJETS */}
        {chargement && <p className="cyber-sub">Chargement...</p>}

        {!chargement && sujets.length === 0 && (
          <div className="cyber-question-card" style={{ textAlign: 'center' }}>
            <p className="cyber-question-text">Aucun sujet pour le moment. Sois le premier ! 🚀</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sujets.map((s) => (
            <Link
              key={s.id}
              href={`/forum/${s.id}`}
              className="cyber-question-card"
              style={{
                textDecoration: 'none',
                color: 'inherit',
                display: 'block',
                padding: 20,
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <h3 style={{ fontSize: 17, color: '#a8c8f0', marginBottom: 6 }}>
                  {s.titre}
                </h3>
                <span style={{ fontSize: 12, color: '#cfe0f7', opacity: 0.7 }}>
                  {tempsEcoule(s.date_creation)}
                </span>
              </div>
              <p
                style={{
                  fontSize: 14,
                  color: '#cfe0f7',
                  marginBottom: 10,
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                }}
              >
                {s.contenu}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#a8c8f0' }}>
                <span>
                  👤 {`${s.profils?.prenom || ''} ${s.profils?.nom || ''}`.trim() || 'Anonyme'}
                </span>
                <span>💬 {s.forum_reponses?.length || 0} réponse{(s.forum_reponses?.length || 0) > 1 ? 's' : ''}</span>
              </div>
            </Link>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href="/" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </>
  );
}