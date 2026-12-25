'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import '../../cyber.css';

export default function ListeCours() {
  const params = useParams();
  const matiereId = params.matiereId;
  const [matiere, setMatiere] = useState(null);
  const [cours, setCours] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data: mat } = await supabase
        .from('matieres').select('*').eq('id', matiereId).single();
      const { data: c } = await supabase
        .from('cours').select('*').eq('matiere_id', matiereId).order('date_ajout', { ascending: false });
      setMatiere(mat);
      setCours(c || []);
      setChargement(false);
    }
    if (matiereId) fetchData();
  }, [matiereId]);

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <h1 className="cyber-title">📚 COURS DISPONIBLES</h1>
        <p className="cyber-sub">{matiere?.nom || 'Chargement...'}</p>

        {chargement && <p className="cyber-sub">Chargement...</p>}

        {!chargement && cours.length === 0 && (
          <div className="cyber-question-card" style={{ textAlign: 'center' }}>
            <p className="cyber-question-text">Aucun cours pour cette matière.</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          {!chargement && cours.map((c) => (
            <a
              key={c.id}
              href={c.fichier_pdf}
              target="_blank"
              rel="noopener noreferrer"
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
              <div style={{ fontSize: 42 }}>📄</div>
              <div>
                <h3 style={{ fontSize: 17, marginBottom: 5 }}>{c.titre}</h3>
                {c.description && (
                  <p style={{ fontSize: 13, color: '#a5b4fc' }}>{c.description}</p>
                )}
              </div>
            </a>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 15, justifyContent: 'center', marginTop: 30, flexWrap: 'wrap' }}>
          <Link href="/cours/upload" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            📤 Uploader un cours
          </Link>
          <Link href={`/matiere/${matiereId}`} className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à la matière
          </Link>
        </div>
      </div>
    </>
  );
}