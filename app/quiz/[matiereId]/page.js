'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import '../../cyber.css';

export default function QuizListe() {
  const params = useParams();
  const matiereId = params.matiereId;
  const [matiere, setMatiere] = useState(null);
  const [quizList, setQuizList] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data: mat } = await supabase
        .from('matieres').select('*').eq('id', matiereId).single();
      const { data: quizData } = await supabase
        .from('quiz').select('*').eq('matiere_id', matiereId).order('id');
      setMatiere(mat);
      setQuizList(quizData || []);
      setChargement(false);
    }
    if (matiereId) fetchData();
  }, [matiereId]);

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <h1 className="cyber-title">⏱ QCM</h1>
        <p className="cyber-sub">{matiere?.nom || 'Chargement...'}</p>

        {chargement && <p className="cyber-sub">Chargement...</p>}

        {!chargement && quizList.length === 0 && (
          <div className="cyber-question-card" style={{ textAlign: 'center' }}>
            <p className="cyber-question-text">Aucun quiz disponible pour cette matière.</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          {!chargement && quizList.map((q) => (
            <Link
              key={q.id}
              href={`/quiz/jouer/${q.id}`}
              className="cyber-question-card"
              style={{
                textDecoration: 'none',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: 20,
                transition: 'all 0.3s ease',
              }}
            >
              <div style={{ fontSize: 42 }}>
                {q.difficulte === 'facile' ? '🟢' : q.difficulte === 'moyen' ? '🟠' : '🔴'}
              </div>
              <div>
                <h3 style={{ fontSize: 17, marginBottom: 5 }}>{q.titre}</h3>
                <p style={{ fontSize: 13, color: '#67e8f9' }}>{q.difficulte}</p>
              </div>
            </Link>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 15, justifyContent: 'center', marginTop: 30, flexWrap: 'wrap' }}>
          <Link href={`/matiere/${matiereId}`} className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à la matière
          </Link>
        </div>
      </div>
    </>
  );
}