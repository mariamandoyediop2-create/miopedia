'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../../lib/supabase';
import '../../../cyber.css';

export default function IA() {
  const params = useParams();
  const matiereId = params.matiereId;
  const [matiere, setMatiere] = useState(null);
  const [cours, setCours] = useState([]);
  const [chargement, setChargement] = useState(true);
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
        <h1 className="cyber-title">🤖 DEMANDER À L&apos;IA</h1>
        <p className="cyber-sub">{matiere?.nom || 'Chargement...'}</p>

        {chargement && <p className="cyber-sub">Chargement...</p>}

        {!chargement && cours.length > 0 && (
          <div className="cyber-question-card">
            <h3 style={{ marginBottom: 15, fontSize: 17 }}>📖 Cours de la matière</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {cours.map((c) => (
                <a
                  key={c.id}
                  href={c.fichier_pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    padding: 14,
                    background: 'rgba(44,62,107,0.6)',
                    borderRadius: 12,
                    border: '1px solid rgba(168,200,240,0.3)',
                    textDecoration: 'none',
                    color: '#fff',
                  }}
                >
                  <strong style={{ color: '#a8c8f0' }}>📄 {c.titre}</strong>
                  {c.description && (
                    <p style={{ fontSize: 13, color: '#cfe0f7', marginTop: 4 }}>
                      {c.description}
                    </p>
                  )}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="cyber-question-card">
          <h3 style={{ marginBottom: 15, fontSize: 17 }}>💬 Pose ta question</h3>
          <p style={{ fontSize: 14, color: '#cfe0f7', marginBottom: 15 }}>
            L&apos;IA t&apos;expliquera en ouvrant ChatGPT avec ta question.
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
              border: '1px solid rgba(168,200,240,0.4)',
              background: 'rgba(44,62,107,0.8)',
              color: '#fff',
              fontSize: 15,
              marginBottom: 12,
            }}
          />
          <button onClick={demanderIA} className="cyber-next-btn" style={{ width: '100%', margin: 0 }}>
            🤖 Demander à l&apos;IA
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href={`/matiere/${matiereId}`} className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à la matière
          </Link>
        </div>
      </div>
    </>
  );
}