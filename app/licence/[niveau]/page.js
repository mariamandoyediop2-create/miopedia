'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import '../../niveau.css';

const icones = ['📘', '📗', '📙', '📕'];

export default function Licence() {
  const params = useParams();
  const niveau = params.niveau;
  const [semestres, setSemestres] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchSemestres() {
      const { data, error } = await supabase
        .from('ues')
        .select('semestre')
        .eq('niveau', niveau)
        .order('semestre');

      if (!error && data) {
        const uniques = [...new Set(data.map(d => d.semestre))];
        setSemestres(uniques);
      }
      setChargement(false);
    }

    if (niveau) fetchSemestres();
  }, [niveau]);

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
          <h1>Licence <span>{niveau?.replace('L', '')}</span></h1>
          <p className="sub">Choisis un semestre.</p>
        </header>

        <div className="grid-niveau">
          {chargement && <p>Chargement...</p>}
          {!chargement && semestres.map((s, i) => (
            <Link
              key={s}
              href={`/semestre/${niveau}/${s}`}
              className="carte-niveau"
            >
              <div className="icon">{icones[i % icones.length]}</div>
              <h2>{s.replace('S', 'SEMESTRE ')}</h2>
            </Link>
          ))}
        </div>

        <Link href="/niveau" className="btn-retour">
          ← Retour aux niveaux
        </Link>
      </main>
    </>
  );
}