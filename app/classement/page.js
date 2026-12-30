'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../cyber.css';

export default function Classement() {
  const [resultats, setResultats] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchData() {
      // Récupère tous les résultats avec les infos du profil et du quiz
      const { data, error } = await supabase
        .from('resultats_quiz')
        .select(`
          id, score, total, date_passage,
          utilisateur_id, quiz_id,
          profils (nom, prenom),
          quiz (titre, difficulte, matiere_id)
        `)
        .order('score', { ascending: false })
        .limit(100);

      if (!error && data) {
        // Calcule le pourcentage et trie par meilleur %
        const enrichis = data
          .map((r) => ({
            ...r,
            pourcentage: r.total ? Math.round((r.score / r.total) * 100) : 0,
          }))
          .sort((a, b) => b.pourcentage - a.pourcentage);
        setResultats(enrichis);
      }
      setChargement(false);
    }
    fetchData();
  }, []);

  // Regroupe les meilleurs scores par utilisateur (moyenne des % par étudiant)
  const classementParEtudiant = Object.values(
    resultats.reduce((acc, r) => {
      const id = r.utilisateur_id;
      if (!acc[id]) {
        acc[id] = {
          id,
          nom: `${r.profils?.prenom || ''} ${r.profils?.nom || ''}`.trim() || 'Anonyme',
          totalScore: 0,
          totalQuiz: 0,
          maxPct: 0,
        };
      }
      acc[id].totalScore += r.pourcentage;
      acc[id].totalQuiz += 1;
      if (r.pourcentage > acc[id].maxPct) acc[id].maxPct = r.pourcentage;
      return acc;
    }, {})
  )
    .map((e) => ({ ...e, moyenne: Math.round(e.totalScore / e.totalQuiz) }))
    .sort((a, b) => b.moyenne - a.moyenne || b.maxPct - a.maxPct)
    .slice(0, 20);

  const getMedaille = (index) => {
    if (index === 0) return '🥇';
    if (index === 1) return '🥈';
    if (index === 2) return '🥉';
    return `#${index + 1}`;
  };

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container" style={{ maxWidth: 900 }}>
        <h1 className="cyber-title">🏆 CLASSEMENT</h1>
        <p className="cyber-sub">Les meilleurs étudiants par moyenne aux quiz</p>

        {chargement && <p className="cyber-sub">Chargement du classement...</p>}

        {!chargement && classementParEtudiant.length === 0 && (
          <div className="cyber-question-card" style={{ textAlign: 'center' }}>
            <p className="cyber-question-text">
              Aucun quiz complété pour le moment.<br />
              Sois le premier à jouer ! 🚀
            </p>
          </div>
        )}

        {/* PODIUM TOP 3 */}
        {!chargement && classementParEtudiant.length >= 1 && (
          <div
            className="cyber-question-card"
            style={{
              background: 'linear-gradient(135deg, rgba(168,200,240,0.25), rgba(123,167,224,0.15))',
              textAlign: 'center',
            }}
          >
            <h3 style={{ color: '#f0f5ff', marginBottom: 20, fontSize: 18 }}>
              🎉 Top {Math.min(3, classementParEtudiant.length)}
            </h3>
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'flex-end',
                gap: 15,
                flexWrap: 'wrap',
              }}
            >
              {classementParEtudiant.slice(0, 3).map((e, i) => {
                const hauteur = [140, 110, 90][i];
                return (
                  <div
                    key={e.id}
                    style={{
                      background: 'linear-gradient(180deg, rgba(123,167,224,0.4), rgba(44,62,107,0.6))',
                      border: '1px solid rgba(168,200,240,0.5)',
                      borderRadius: '12px 12px 0 0',
                      padding: '12px 16px',
                      minWidth: 120,
                      height: hauteur,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ fontSize: 32 }}>{getMedaille(i)}</div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 'bold',
                        color: '#f0f5ff',
                        textAlign: 'center',
                        marginBottom: 4,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: 110,
                      }}
                    >
                      {e.nom}
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 'bold', color: '#a8c8f0' }}>
                      {e.moyenne}%
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* LISTE COMPLETE */}
        {!chargement && classementParEtudiant.length > 0 && (
          <div className="cyber-question-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 80px 80px',
                padding: '12px 20px',
                background: 'rgba(44, 62, 107, 0.7)',
                fontWeight: 'bold',
                fontSize: 13,
                color: '#a8c8f0',
                borderBottom: '1px solid rgba(168,200,240,0.3)',
              }}
            >
              <div>Rang</div>
              <div>Étudiant</div>
              <div style={{ textAlign: 'center' }}>Moyenne</div>
              <div style={{ textAlign: 'center' }}>Meilleur</div>
            </div>

            {classementParEtudiant.map((e, i) => (
              <div
                key={e.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '60px 1fr 80px 80px',
                  padding: '14px 20px',
                  borderBottom: '1px solid rgba(168,200,240,0.1)',
                  alignItems: 'center',
                  fontSize: 14,
                  color: '#e6efff',
                  background: i < 3 ? 'rgba(123,167,224,0.1)' : 'transparent',
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 'bold', color: '#a8c8f0' }}>
                  {getMedaille(i)}
                </div>
                <div style={{ fontWeight: i < 3 ? 'bold' : 'normal' }}>{e.nom}</div>
                <div
                  style={{
                    textAlign: 'center',
                    fontWeight: 'bold',
                    color: e.moyenne >= 80 ? '#86efac' : e.moyenne >= 50 ? '#a8c8f0' : '#fca5a5',
                  }}
                >
                  {e.moyenne}%
                </div>
                <div style={{ textAlign: 'center', fontSize: 13, opacity: 0.8 }}>
                  {e.maxPct}%
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Détails des derniers résultats */}
        {!chargement && resultats.length > 0 && (
          <div className="cyber-question-card" style={{ marginTop: 20 }}>
            <h3 style={{ fontSize: 16, color: '#f0f5ff', marginBottom: 15 }}>
              🕐 Derniers résultats
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {resultats.slice(0, 10).map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    background: 'rgba(44, 62, 107, 0.5)',
                    borderRadius: 10,
                    fontSize: 13,
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div>
                    <strong style={{ color: '#a8c8f0' }}>
                      {`${r.profils?.prenom || ''} ${r.profils?.nom || ''}`.trim() || 'Anonyme'}
                    </strong>
                    <span style={{ color: '#cfe0f7', marginLeft: 8 }}>
                      · {r.quiz?.titre || 'Quiz'}
                    </span>
                  </div>
                  <div
                    style={{
                      fontWeight: 'bold',
                      color: r.pourcentage >= 80 ? '#86efac' : r.pourcentage >= 50 ? '#a8c8f0' : '#fca5a5',
                    }}
                  >
                    {r.score}/{r.total} ({r.pourcentage}%)
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href="/" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </>
  );
}