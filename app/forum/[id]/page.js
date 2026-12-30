'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import '../../cyber.css';

export default function SujetDetail() {
  const params = useParams();
  const sujetId = params.id;
  const [user, setUser] = useState(null);
  const [sujet, setSujet] = useState(null);
  const [reponses, setReponses] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [contenu, setContenu] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      await charger();
      setChargement(false);
    }
    init();
  }, []);

  async function charger() {
    const { data: s } = await supabase
      .from('forum_sujets')
      .select(`id, titre, contenu, date_creation, auteur_id, profils (nom, prenom)`)
      .eq('id', sujetId)
      .single();
    setSujet(s);

    const { data: r } = await supabase
      .from('forum_reponses')
      .select(`id, contenu, date_creation, auteur_id, profils (nom, prenom)`)
      .eq('sujet_id', sujetId)
      .order('date_creation', { ascending: true });
    setReponses(r || []);
  }

  async function repondre(e) {
    e.preventDefault();
    if (!user) {
      setMessage('❌ Connecte-toi pour répondre');
      return;
    }
    if (!contenu.trim()) return;

    const { error } = await supabase.from('forum_reponses').insert({
      sujet_id: Number(sujetId),
      auteur_id: user.id,
      contenu: contenu.trim(),
    });

    if (error) {
      setMessage('❌ ' + error.message);
      return;
    }
    setContenu('');
    await charger();
    setMessage('✅ Réponse publiée !');
    setTimeout(() => setMessage(''), 3000);
  }

  function tempsEcoule(date) {
    const diff = (Date.now() - new Date(date).getTime()) / 1000;
    if (diff < 60) return 'à l\'instant';
    if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
    if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
    return `il y a ${Math.floor(diff / 86400)} j`;
  }

  if (chargement) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <p className="cyber-sub">Chargement...</p>
        </div>
      </>
    );
  }

  if (!sujet) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <p className="cyber-sub">Sujet introuvable.</p>
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Link href="/forum" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
              ← Retour au forum
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container" style={{ maxWidth: 900 }}>
        {/* SUJET PRINCIPAL */}
        <div className="cyber-question-card">
          <h1 style={{ fontSize: 22, color: '#a8c8f0', marginBottom: 10 }}>{sujet.titre}</h1>
          <div style={{ fontSize: 12, color: '#cfe0f7', opacity: 0.7, marginBottom: 15 }}>
            👤 {`${sujet.profils?.prenom || ''} ${sujet.profils?.nom || ''}`.trim() || 'Anonyme'}
            · {tempsEcoule(sujet.date_creation)}
          </div>
          <p style={{ fontSize: 15, color: '#f0f5ff', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {sujet.contenu}
          </p>
        </div>

        {/* RÉPONSES */}
        <h3 style={{ fontSize: 16, color: '#a8c8f0', margin: '25px 0 15px' }}>
          💬 {reponses.length} réponse{reponses.length > 1 ? 's' : ''}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {reponses.length === 0 && (
            <div className="cyber-question-card" style={{ textAlign: 'center', opacity: 0.8 }}>
              <p className="cyber-question-text" style={{ fontSize: 14 }}>
                Aucune réponse. Sois le premier à aider ! 🤝
              </p>
            </div>
          )}

          {reponses.map((r) => (
            <div key={r.id} className="cyber-question-card" style={{ padding: 18 }}>
              <div style={{ fontSize: 12, color: '#cfe0f7', opacity: 0.7, marginBottom: 8 }}>
                👤 {`${r.profils?.prenom || ''} ${r.profils?.nom || ''}`.trim() || 'Anonyme'}
                · {tempsEcoule(r.date_creation)}
              </div>
              <p style={{ fontSize: 14, color: '#f0f5ff', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {r.contenu}
              </p>
            </div>
          ))}
        </div>

        {/* FORMULAIRE RÉPONSE */}
        {user ? (
          <form onSubmit={repondre} className="cyber-question-card" style={{ marginTop: 25 }}>
            <h3 style={{ fontSize: 15, color: '#f0f5ff', marginBottom: 12 }}>
              ✍️ Ta réponse
            </h3>
            {message && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  marginBottom: 12,
                  background: message.startsWith('✅') ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                  border: `1px solid ${message.startsWith('✅') ? '#10b981' : '#ef4444'}`,
                  fontSize: 13,
                }}
              >
                {message}
              </div>
            )}
            <textarea
              placeholder="Écris ta réponse..."
              rows={4}
              value={contenu}
              onChange={(e) => setContenu(e.target.value)}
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
            <button type="submit" className="cyber-next-btn" style={{ width: '100%', marginTop: 12 }}>
              📤 Publier
            </button>
          </form>
        ) : (
          <div className="cyber-question-card" style={{ textAlign: 'center', marginTop: 25 }}>
            <p className="cyber-question-text" style={{ fontSize: 14, marginBottom: 15 }}>
              Connecte-toi pour répondre.
            </p>
            <Link href="/login" className="cyber-next-btn" style={{ textDecoration: 'none', margin: 0, display: 'inline-block' }}>
              🔐 Se connecter
            </Link>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href="/forum" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour au forum
          </Link>
        </div>
      </div>
    </>
  );
}