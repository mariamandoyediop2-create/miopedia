'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../niveau.css';

export default function Notes() {
  const [niveau, setNiveau] = useState('L1');
  const [semestre, setSemestre] = useState('S1');
  const [ues, setUes] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [notes, setNotes] = useState({});
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchData() {
      setChargement(true);

      const { data: uesData } = await supabase
        .from('ues')
        .select('*')
        .eq('niveau', niveau)
        .eq('semestre', semestre)
        .order('code');

      const { data: matieresData } = await supabase
        .from('matieres')
        .select('*')
        .eq('niveau', niveau)
        .eq('semestre', semestre)
        .order('code');

      setUes(uesData || []);
      setMatieres(matieresData || []);

      const sauvegarde = localStorage.getItem(`notes_${niveau}_${semestre}`);
      if (sauvegarde) {
        setNotes(JSON.parse(sauvegarde));
      } else {
        setNotes({});
      }
      setChargement(false);
    }
    fetchData();
  }, [niveau, semestre]);

  function updateNote(matiereId, champ, valeur) {
    const val = valeur === '' ? '' : Math.max(0, Math.min(20, parseFloat(valeur)));
    const nouvelles = {
      ...notes,
      [matiereId]: {
        ...(notes[matiereId] || { cc: '', examen: '' }),
        [champ]: val,
      },
    };
    setNotes(nouvelles);
    localStorage.setItem(`notes_${niveau}_${semestre}`, JSON.stringify(nouvelles));
  }

  function noteFinale(matiereId) {
    const n = notes[matiereId];
    if (!n || n.cc === '' || n.examen === '') return null;
    return Number(n.cc) * 0.3 + Number(n.examen) * 0.7;
  }

  function moyenneUE(ueId) {
    const mats = matieres.filter(m => m.ue_id === ueId);
    const notesValides = mats.map(m => noteFinale(m.id)).filter(v => v !== null);
    if (notesValides.length === 0) return null;
    return notesValides.reduce((a, b) => a + b, 0) / notesValides.length;
  }

  const moyenneGenerale = (() => {
    let total = 0;
    let count = 0;
    ues.forEach(ue => {
      const moy = moyenneUE(ue.id);
      if (moy !== null) {
        total += moy * ue.coefficient;
        count++;
      }
    });
    if (count === 0) return null;
    return total / 15;
  })();

  const creditsValides = ues.reduce((total, ue) => {
    const moy = moyenneUE(ue.id);
    return total + (moy !== null && moy >= 10 ? ue.credits : 0);
  }, 0);

  const creditsTotal = ues.reduce((t, ue) => t + ue.credits, 0);

  const semestreValide = ues.length > 0 && ues.every(ue => {
    const moy = moyenneUE(ue.id);
    return moy !== null && moy >= 10;
  });

  return (
    <>
      <style jsx global>{`
        select option {
          background: #1e1b4b;
          color: white;
        }
      `}</style>

      <div className="bg">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      <main className="container" style={{ maxWidth: 1100 }}>
        <header className="header">
          <h1>📊 <span>Mes notes</span></h1>
          <p className="sub">Calcul automatique LMD (CC × 0,3 + Examen × 0,7)</p>
        </header>

        <div style={{ display: 'flex', gap: 12, marginBottom: 25, flexWrap: 'wrap', justifyContent: 'center' }}>
          <select value={niveau} onChange={e => setNiveau(e.target.value)} style={selectStyle}>
            <option value="L1">Licence 1</option>
            <option value="L2">Licence 2</option>
            <option value="L3">Licence 3</option>
          </select>
          <select value={semestre} onChange={e => setSemestre(e.target.value)} style={selectStyle}>
            <option value="S1">Semestre 1</option>
            <option value="S2">Semestre 2</option>
            <option value="S3">Semestre 3</option>
            <option value="S4">Semestre 4</option>
            <option value="S5">Semestre 5</option>
            <option value="S6">Semestre 6</option>
          </select>
        </div>

        {!chargement && (
          <div className="carte-niveau" style={{ marginBottom: 25, cursor: 'default', padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 15, width: '100%' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, opacity: 0.7 }}>Moyenne générale</div>
                <div style={{ fontSize: 28, fontWeight: 'bold' }}>
                  {moyenneGenerale !== null ? moyenneGenerale.toFixed(2) : '—'}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, opacity: 0.7 }}>Crédits validés</div>
                <div style={{ fontSize: 28, fontWeight: 'bold' }}>
                  {creditsValides} / {creditsTotal}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 12, opacity: 0.7 }}>Statut</div>
                <div style={{ fontSize: 22, fontWeight: 'bold', color: semestreValide ? '#86efac' : '#fca5a5' }}>
                  {ues.length === 0 ? '—' : (semestreValide ? '✅ Validé' : '❌ Ajourné')}
                </div>
              </div>
            </div>
          </div>
        )}

        {chargement && <p style={{ textAlign: 'center' }}>Chargement...</p>}

        {!chargement && ues.map(ue => {
          const mats = matieres.filter(m => m.ue_id === ue.id);
          const moy = moyenneUE(ue.id);
          const valide = moy !== null && moy >= 10;

          return (
            <div key={ue.id} className="carte-niveau" style={{ marginBottom: 20, cursor: 'default', alignItems: 'stretch', padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: 16 }}>{ue.code} — {ue.nom}</div>
                  <div style={{ fontSize: 13, opacity: 0.75 }}>
                    Coef {ue.coefficient} • {ue.credits} crédits
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: valide ? '#86efac' : (moy !== null ? '#fca5a5' : 'white') }}>
                    {moy !== null ? moy.toFixed(2) : '—'}
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.75 }}>
                    {valide ? `✅ ${ue.credits} crédits validés` : (moy !== null ? '❌ Non validée' : 'À compléter')}
                  </div>
                </div>
              </div>

              {mats.map(m => {
                const n = notes[m.id] || { cc: '', examen: '' };
                const nf = noteFinale(m.id);

                return (
                  <div key={m.id} style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto auto auto',
                    gap: 10,
                    alignItems: 'center',
                    padding: '10px 0',
                    borderTop: '1px solid rgba(255,255,255,0.1)',
                  }}>
                    <div style={{ fontSize: 14 }}>{m.nom}</div>
                    <input
                      type="number" min="0" max="20" step="0.25"
                      placeholder="CC"
                      value={n.cc}
                      onChange={e => updateNote(m.id, 'cc', e.target.value)}
                      style={inputSmall}
                    />
                    <input
                      type="number" min="0" max="20" step="0.25"
                      placeholder="Exam"
                      value={n.examen}
                      onChange={e => updateNote(m.id, 'examen', e.target.value)}
                      style={inputSmall}
                    />
                    <div style={{ minWidth: 60, textAlign: 'right', fontWeight: 'bold', color: nf !== null && nf >= 10 ? '#86efac' : '#fca5a5' }}>
                      {nf !== null ? nf.toFixed(2) : '—'}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}

        <Link href="/" className="btn-retour">← Retour à l&apos;accueil</Link>
      </main>
    </>
  );
}

const selectStyle = {
  padding: '10px 16px',
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.3)',
  background: '#1e1b4b',
  color: 'white',
  fontSize: 15,
  fontWeight: 'bold',
  cursor: 'pointer',
};

const inputSmall = {
  width: 70,
  padding: '6px 8px',
  borderRadius: 8,
  border: '1px solid rgba(255,255,255,0.3)',
  background: 'rgba(255,255,255,0.15)',
  color: 'white',
  fontSize: 14,
  textAlign: 'center',
};