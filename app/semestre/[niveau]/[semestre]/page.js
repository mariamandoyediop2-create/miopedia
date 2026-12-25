'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../../lib/supabase';
import '../../../niveau.css';

const icones = ['📘', '📗', '📙', '📕', '📔', '📓', '📒'];

export default function Semestre() {
  const params = useParams();
  const niveau = params.niveau;
  const semestre = params.semestre;
  const [matieres, setMatieres] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchMatieres() {
      const { data, error } = await supabase
        .from('matieres')
        .select('*')
        .eq('niveau', niveau)
        .eq('semestre', semestre)
        .order('nom');

      if (!error && data) setMatieres(data);
      setChargement(false);
    }
    if (niveau && semestre) fetchMatieres();
  }, [niveau, semestre]);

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
            Licence {niveau?.replace('L', '')} — <span>{semestre?.replace('S', 'Semestre ')}</span>
          </h1>
          <p className="sub">Choisis une matière.</p>
        </header>

        <div className="grid-niveau">
          {chargement && <p>Chargement...</p>}
          {!chargement && matieres.length === 0 && (
            <p>Aucune matière trouvée.</p>
          )}
          {!chargement && matieres.map((m, i) => (
            <Link
              key={m.id}
              href={`/matiere/${m.id}`}
              className="carte-niveau"
            >
              <div className="icon">{icones[i % icones.length]}</div>
              <h2>{m.nom}</h2>
            </Link>
          ))}
        </div>

        <Link href={`/licence/${niveau}`} className="btn-retour">
          ← Retour aux semestres
        </Link>
      </main>
    </>
  );
}