'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../niveau.css';

const icones = ['🎓', '📘', '🏆'];

export default function Niveau() {
  const [niveaux, setNiveaux] = useState([]);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchNiveaux() {
      const { data, error } = await supabase
        .from('ues')
        .select('niveau')
        .order('niveau');

      if (!error && data) {
        const uniques = [...new Set(data.map(d => d.niveau))];
        setNiveaux(uniques);
      }
      setChargement(false);
    }
    fetchNiveaux();
  }, []);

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
            <strong>Économie & Gestion</strong><br />
            Management informatisé des Organisations
          </div>
          <h1>Sélectionne <span>ton cursus</span></h1>
          <p className="sub">Choisis un niveau d&apos;étude.</p>
        </header>

        <div className="grid-niveau">
          {chargement && <p>Chargement...</p>}
          {!chargement && niveaux.map((n, i) => (
            <Link key={n} href={`/licence/${n}`} className="carte-niveau">
              <div className="icon">{icones[i % icones.length]}</div>
              <h2>{n.replace('L', 'LICENCE ')}</h2>
            </Link>
          ))}
        </div>

        <Link href="/" className="btn-retour">← Retour à l&apos;accueil</Link>
      </main>
    </>
  );
}