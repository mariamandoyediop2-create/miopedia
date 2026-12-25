'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import '../../niveau.css';

export default function Matiere() {
  const params = useParams();
  const id = params.id;
  const [matiere, setMatiere] = useState(null);
  const [ue, setUe] = useState(null);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchMatiere() {
      const { data: mat, error } = await supabase
        .from('matieres')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && mat) {
        setMatiere(mat);
        const { data: ueData } = await supabase
          .from('ues')
          .select('*')
          .eq('id', mat.ue_id)
          .single();
        if (ueData) setUe(ueData);
      }
      setChargement(false);
    }
    if (id) fetchMatiere();
  }, [id]);

  if (chargement) {
    return <p style={{ padding: 40, color: 'white' }}>Chargement...</p>;
  }
  if (!matiere) {
    return <p style={{ padding: 40, color: 'white' }}>Matière introuvable.</p>;
  }

  return (
    <>
      <div className="bg">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      <main className="container">
        <header className="header">
          <div className="univ">
            Université Assane Seck de Ziguinchor<br />
            <strong>Économie &amp; Gestion</strong><br />
            Management informatisé des Organisations
          </div>
          <h1>
            {matiere.code} <span>{matiere.nom}</span>
          </h1>
          {ue && (
            <p className="sub">
              UE {ue.code} — {ue.nom} • Coef {ue.coefficient} • {ue.credits} crédits
            </p>
          )}
          {matiere.description && (
            <p className="sub" style={{ marginTop: 8 }}>{matiere.description}</p>
          )}
        </header>

        <div className="grid-niveau">
          <Link href={`/cours/${matiere.id}`} className="carte-niveau">
            <div className="icon">📚</div>
            <h2>Cours PDF</h2>
          </Link>

          <Link href={`/quiz/${matiere.id}`} className="carte-niveau">
            <div className="icon">⏱</div>
            <h2>QCM</h2>
          </Link>

          <Link href={`/ia/${matiere.id}`} className="carte-niveau">
            <div className="icon">🤖</div>
            <h2>IA & Lecture</h2>
          </Link>

          <Link href={`/notes/${matiere.id}`} className="carte-niveau">
            <div className="icon">📊</div>
            <h2>Mes notes</h2>
          </Link>
        </div>

        <Link
          href={`/semestre/${matiere.niveau}/${matiere.semestre}`}
          className="btn-retour"
        >
          ← Retour au semestre
        </Link>
      </main>
    </>
  );
}