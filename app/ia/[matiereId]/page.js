'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import '../../cyber.css';

export default function IA() {
  const params = useParams();
  const matiereId = params.matiereId;
  const [matiere, setMatiere] = useState(null);
  const [cours, setCours] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [enLecture, setEnLecture] = useState(null);
  const [question, setQuestion] = useState('');

  useEffect(() => {
    async function fetchData() {
      const { data: mat } = await supabase
        .from('matieres').select('*').eq('id', matiereId).single();
      const { data: c } = await supabase
        .from('cours').select('*').eq('matiere_id', matiereId);
      setMatiere(mat);
      setCours(c || []);
      setChargement(false);
    }
    if (matiereId) fetchData();
  }, [matiereId]);

  function lireVoixHaute(texte, id) {
    if (!('speechSynthesis' in window)) {
      alert('Ton navigateur ne supporte pas la lecture vocale');
      return;
    }
    window.speechSynthesis.cancel();

    if (enLecture === id) {
      setEnLecture(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(texte);
    utterance.lang = 'fr-FR';
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onend = () => setEnLecture(null);
    window.speechSynthesis.speak(utterance);
    setEnLecture(id);
  }

  function demanderIA() {
    if (!question.trim()) return;
    const prompt = encodeURIComponent(
      `Tu es un tuteur pour un étudiant en MIO (Management Informatisé des Organisations). ` +
      `Explique-moi de manière claire et pédagogique : ${question}`
    );
    window.open(`https://chat.openai.com/?q=${prompt}`, '_blank');
  }

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <h1 className="cyber-title">🤖 IA & LECTURE</h1>
        <p className="cyber-sub">{matiere?.nom || 'Chargement...'}</p>

        {chargement && <p className="cyber-sub">Chargement...</p>}

        {!chargement && cours.length === 0 && (
          <div className="cyber-question-card" style={{ textAlign: 'center' }}>
            <p className="cyber-question-text">
              Aucun cours disponible pour cette matière. Ajoute des cours depuis l&apos;admin.
            </p>
          </div>
        )}

        {!chargement && cours.length > 0 && (
          <>
            <div className="cyber-question-card">
              <h3 style={{ marginBottom: 15, fontSize: 17 }}>📖 Cours à écouter</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {cours.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: 14,
                      background: 'rgba(15,23,42,0.6)',
                      borderRadius: 12,
                      border: '1px solid rgba(6,182,212,0.3)',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <strong style={{ color: '#67e8f9' }}>{c.titre}</strong>
                      {c.description && (
                        <p style={{ fontSize: 13, color: '#a5b4fc', marginTop: 4 }}>
                          {c.description}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => lireVoixHaute(c.titre + '. ' + (c.description || ''), c.id)}
                      className="cyber-option"
                      style={{ padding: '10px 18px', margin: 0, width: 'auto' }}
                    >
                      {enLecture === c.id ? '⏹ Stop' : '🔊 Écouter'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="cyber-question-card">
              <h3 style={{ marginBottom: 15, fontSize: 17 }}>💬 Demander à l&apos;IA</h3>
              <p style={{ fontSize: 14, color: '#a5b4fc', marginBottom: 15 }}>
                Pose une question sur la matière, l&apos;IA t&apos;expliquera.
              </p>
              <textarea
                rows={3}
                placeholder="Ex : Explique-moi le crédit documentaire"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                style={{
                  width: '100%',
                  padding: 12,
                  borderRadius: 12,
                  border: '1px solid rgba(6,182,212,0.4)',
                  background: 'rgba(15,23,42,0.8)',
                  color: '#fff',
                  fontSize: 15,
                  marginBottom: 12,
                }}
              />
              <button
                onClick={demanderIA}
                className="cyber-next-btn"
                style={{ width: '100%', margin: 0 }}
              >
                🤖 Demander à l&apos;IA
              </button>
            </div>
          </>
        )}

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href={`/matiere/${matiereId}`} className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à la matière
          </Link>
        </div>
      </div>
    </>
  );
}