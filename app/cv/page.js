'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../cyber.css';

export default function CV() {
  const router = useRouter();
  const [verifie, setVerifie] = useState(false);
  const [user, setUser] = useState(null);
  const [onglet, setOnglet] = useState('cv');
  const [message, setMessage] = useState('');
  const [modeApercu, setModeApercu] = useState(false);

  const [cv, setCv] = useState({
    telephone: '', adresse: '', objectif: '',
    experiences: '', formations: '', competences: '', langues: '',
  });
  const [nomComplet, setNomComplet] = useState('');
  const [email, setEmail] = useState('');

  const [stages, setStages] = useState([]);
  const [stageForm, setStageForm] = useState({
    entreprise: '', poste: '',
    date_debut: '', date_fin: '',
    lettre_motivation: '',
    statut: 'brouillon',
  });

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUser(user);
      setEmail(user.email || '');

      const { data: profil } = await supabase
        .from('profils').select('*').eq('id', user.id).single();
      if (profil) {
        setNomComplet(((profil.prenom || '') + ' ' + (profil.nom || '')).trim().toUpperCase());
      }

      const { data: cvData } = await supabase
        .from('cv_infos').select('*').eq('utilisateur_id', user.id).single();
      if (cvData) {
        setCv({
          telephone: cvData.telephone || '',
          adresse: cvData.adresse || '',
          objectif: cvData.objectif || '',
          experiences: cvData.experiences || '',
          formations: cvData.formations || '',
          competences: cvData.competences || '',
          langues: cvData.langues || '',
        });
      }

      const { data: stg } = await supabase
        .from('dossiers_stage').select('*')
        .eq('utilisateur_id', user.id)
        .order('id', { ascending: false });
      setStages(stg || []);

      setVerifie(true);
    }
    init();
  }, []);

  function afficherMessage(m) {
    setMessage(m);
    setTimeout(() => setMessage(''), 3000);
  }

  async function sauvegarderCV(e) {
    e.preventDefault();
    const { error } = await supabase.from('cv_infos').upsert({
      utilisateur_id: user.id,
      ...cv,
    }, { onConflict: 'utilisateur_id' });
    if (error) return afficherMessage('❌ ' + error.message);
    afficherMessage('✅ CV sauvegardé');
    setModeApercu(true);
  }

  function imprimerCV() {
    window.print();
  }

  async function ajouterStage(e) {
    e.preventDefault();
    const { error } = await supabase.from('dossiers_stage').insert({
      utilisateur_id: user.id,
      ...stageForm,
    });
    if (error) return afficherMessage('❌ ' + error.message);
    afficherMessage('✅ Dossier ajouté');

    const { data: stg } = await supabase
      .from('dossiers_stage').select('*')
      .eq('utilisateur_id', user.id).order('id', { ascending: false });
    setStages(stg || []);
    setStageForm({ entreprise: '', poste: '', date_debut: '', date_fin: '', lettre_motivation: '', statut: 'brouillon' });
  }

  async function supprimerStage(id) {
    if (!confirm('Supprimer ce dossier ?')) return;
    await supabase.from('dossiers_stage').delete().eq('id', id);
    const { data: stg } = await supabase
      .from('dossiers_stage').select('*').eq('utilisateur_id', user.id).order('id', { ascending: false });
    setStages(stg || []);
  }

  if (!verifie) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <p className="cyber-sub">Vérification...</p>
        </div>
      </>
    );
  }

  const lignesFormations = cv.formations.split('\n').filter(l => l.trim());
  const lignesExperiences = cv.experiences.split('\n').filter(l => l.trim());
  const lignesCompetences = cv.competences.split(',').map(s => s.trim()).filter(Boolean);
  const lignesLangues = cv.langues.split(',').map(s => s.trim()).filter(Boolean);

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <h1 className="cyber-title">📄 CV & STAGE</h1>
        <p className="cyber-sub">Ton dossier professionnel en un clic</p>

        {message && (
          <div className="cyber-feedback" style={{
            background: message.startsWith('✅') ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
            border: `1px solid ${message.startsWith('✅') ? '#10b981' : '#ef4444'}`,
            marginBottom: 20,
          }}>
            <h4>{message}</h4>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 25, flexWrap: 'wrap' }}>
          <button
            onClick={() => setOnglet('cv')}
            className="cyber-next-btn"
            style={{
              margin: 0,
              background: onglet === 'cv' ? 'linear-gradient(145deg, #06b6d4, #a855f7)' : '#1e293b',
              fontSize: 14, padding: '12px 24px',
            }}
          >📄 Mon CV</button>
          <button
            onClick={() => setOnglet('stage')}
            className="cyber-next-btn"
            style={{
              margin: 0,
              background: onglet === 'stage' ? 'linear-gradient(145deg, #06b6d4, #a855f7)' : '#1e293b',
              fontSize: 14, padding: '12px 24px',
            }}
          >💼 Mes stages</button>
        </div>

        {onglet === 'cv' && (
          <>
            {!modeApercu ? (
              <form onSubmit={sauvegarderCV} className="cyber-question-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <h3 style={{ fontSize: 17, marginBottom: 5 }}>✏️ Éditer mon CV</h3>

                <input placeholder="Téléphone" value={cv.telephone}
                  onChange={(e) => setCv({ ...cv, telephone: e.target.value })} style={inputStyle} />
                <input placeholder="Adresse (ex : Ziguinchor, Sénégal)" value={cv.adresse}
                  onChange={(e) => setCv({ ...cv, adresse: e.target.value })} style={inputStyle} />
                <textarea placeholder="Profil / Objectif professionnel" rows={2} value={cv.objectif}
                  onChange={(e) => setCv({ ...cv, objectif: e.target.value })} style={inputStyle} />
                <textarea placeholder="Formations (une par ligne)" rows={3} value={cv.formations}
                  onChange={(e) => setCv({ ...cv, formations: e.target.value })} style={inputStyle} />
                <textarea placeholder="Expériences / Stages (une par ligne)" rows={3} value={cv.experiences}
                  onChange={(e) => setCv({ ...cv, experiences: e.target.value })} style={inputStyle} />
                <textarea placeholder="Compétences (séparées par des virgules)" rows={2} value={cv.competences}
                  onChange={(e) => setCv({ ...cv, competences: e.target.value })} style={inputStyle} />
                <textarea placeholder="Langues (séparées par des virgules)" rows={2} value={cv.langues}
                  onChange={(e) => setCv({ ...cv, langues: e.target.value })} style={inputStyle} />

                <button type="submit" className="cyber-next-btn" style={{ margin: 0 }}>
                  💾 Sauvegarder et voir le CV
                </button>
              </form>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
                  <button onClick={() => setModeApercu(false)} className="cyber-next-btn" style={{ margin: 0, padding: '10px 20px', fontSize: 13 }}>
                    ✏️ Modifier
                  </button>
                  <button onClick={imprimerCV} className="cyber-next-btn" style={{ margin: 0, padding: '10px 20px', fontSize: 13, background: 'linear-gradient(145deg, #10b981, #059669)' }}>
                    🖨 Imprimer / PDF
                  </button>
                </div>

                <div id="cv-preview" style={{
                  background: '#ffffff',
                  color: '#1e293b',
                  borderRadius: 12,
                  overflow: 'hidden',
                  display: 'grid',
                  gridTemplateColumns: '34% 66%',
                  fontFamily: 'Georgia, serif',
                  boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                  minHeight: 700,
                }}>
                  {/* COLONNE GAUCHE */}
                  <div style={{ background: '#253746', color: '#ffffff', padding: '30px 22px' }}>
                    <div style={{
                      width: 110, height: 110, borderRadius: '50%', background: '#4F46E5',
                      margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 38, fontWeight: 'bold', border: '3px solid rgba(255,255,255,0.4)'
                    }}>
                      {nomComplet ? nomComplet.charAt(0) : 'M'}
                    </div>

                    <h4 style={colTitre}>CONTACT</h4>
                    <p style={colTexte}>📞 {cv.telephone || '—'}</p>
                    <p style={colTexte}>✉️ {email}</p>
                    <p style={colTexte}>📍 {cv.adresse || '—'}</p>

                    {lignesCompetences.length > 0 && (
                      <>
                        <h4 style={colTitre}>COMPÉTENCES</h4>
                        <ul style={{ paddingLeft: 18, margin: 0 }}>
                          {lignesCompetences.map((c, i) => (
                            <li key={i} style={colTexte}>{c}</li>
                          ))}
                        </ul>
                      </>
                    )}

                    {lignesLangues.length > 0 && (
                      <>
                        <h4 style={colTitre}>LANGUES</h4>
                        <ul style={{ paddingLeft: 18, margin: 0 }}>
                          {lignesLangues.map((l, i) => (
                            <li key={i} style={colTexte}>{l}</li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>

                  {/* COLONNE DROITE */}
                  <div style={{ padding: '35px 30px', background: '#ffffff' }}>
                    <h2 style={{ fontSize: 28, color: '#1e293b', margin: 0, letterSpacing: 1 }}>
                      {nomComplet || 'NOM PRÉNOM'}
                    </h2>
                    <p style={{ fontSize: 13, color: '#4F46E5', letterSpacing: 2, marginBottom: 15, fontWeight: 'bold' }}>
                      ÉTUDIANT EN MIO
                    </p>
                    <hr style={{ border: 'none', borderTop: '2px solid #cbd5e1', marginBottom: 20 }} />

                    {cv.objectif && (
                      <>
                        <h4 style={sectionTitre}>🎯 PROFIL</h4>
                        <p style={sectionTexte}>{cv.objectif}</p>
                      </>
                    )}

                    {lignesFormations.length > 0 && (
                      <>
                        <h4 style={sectionTitre}>🎓 FORMATION</h4>
                        {lignesFormations.map((f, i) => (
                          <p key={i} style={sectionTexte}>• {f}</p>
                        ))}
                      </>
                    )}

                    {lignesExperiences.length > 0 && (
                      <>
                        <h4 style={sectionTitre}>💼 EXPÉRIENCES & STAGES</h4>
                        {lignesExperiences.map((x, i) => (
                          <p key={i} style={sectionTexte}>• {x}</p>
                        ))}
                      </>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {onglet === 'stage' && (
          <>
            <form onSubmit={ajouterStage} className="cyber-question-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ fontSize: 17, marginBottom: 5 }}>➕ Nouveau dossier de stage</h3>
              <input placeholder="Entreprise" value={stageForm.entreprise}
                onChange={(e) => setStageForm({ ...stageForm, entreprise: e.target.value })} required style={inputStyle} />
              <input placeholder="Poste" value={stageForm.poste}
                onChange={(e) => setStageForm({ ...stageForm, poste: e.target.value })} required style={inputStyle} />
              <div style={{ display: 'flex', gap: 10 }}>
                <input type="date" value={stageForm.date_debut}
                  onChange={(e) => setStageForm({ ...stageForm, date_debut: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
                <input type="date" value={stageForm.date_fin}
                  onChange={(e) => setStageForm({ ...stageForm, date_fin: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
              </div>
              <textarea placeholder="Lettre de motivation" rows={4} value={stageForm.lettre_motivation}
                onChange={(e) => setStageForm({ ...stageForm, lettre_motivation: e.target.value })} style={inputStyle} />
              <select value={stageForm.statut}
                onChange={(e) => setStageForm({ ...stageForm, statut: e.target.value })} style={selectStyle}>
                <option value="brouillon">📝 Brouillon</option>
                <option value="envoyé">📤 Envoyé</option>
                <option value="accepté">✅ Accepté</option>
                <option value="refusé">❌ Refusé</option>
              </select>
              <button type="submit" className="cyber-next-btn" style={{ margin: 0 }}>Ajouter le dossier</button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {stages.map((s) => (
                <div key={s.id} className="cyber-question-card" style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold', fontSize: 16, color: '#67e8f9' }}>{s.entreprise}</div>
                      <div style={{ fontSize: 14 }}>{s.poste}</div>
                      <div style={{ fontSize: 12, color: '#a5b4fc' }}>
                        {s.date_debut} → {s.date_fin} • Statut : <strong>{s.statut}</strong>
                      </div>
                    </div>
                    <button onClick={() => supprimerStage(s.id)}
                      style={{ background: 'rgba(239,68,68,0.2)', border: '1px solid #ef4444', color: '#fff', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', height: 'fit-content' }}>
                      🗑
                    </button>
                  </div>
                  {s.lettre_motivation && (
                    <div style={{ marginTop: 12, padding: 12, background: 'rgba(6,182,212,0.08)', borderRadius: 10, fontSize: 13, color: '#c7d2fe' }}>
                      {s.lettre_motivation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href="/" className="cyber-next-btn" style={{ textDecoration: 'none' }}>← Retour à l&apos;accueil</Link>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body * { visibility: hidden; }
          #cv-preview, #cv-preview * { visibility: visible; }
          #cv-preview { position: absolute; left: 0; top: 0; width: 100%; border-radius: 0; }
          .cyber-bg { display: none !important; }
        }
      `}</style>
    </>
  );
}

const inputStyle = {
  width: '100%', padding: '12px 16px', borderRadius: 12,
  border: '1px solid rgba(6,182,212,0.4)', background: 'rgba(15,23,42,0.8)',
  color: '#ffffff', fontSize: 15,
};

const selectStyle = {
  padding: '12px 16px', borderRadius: 12, border: '1px solid rgba(6,182,212,0.4)',
  background: 'rgba(15,23,42,0.8)', color: '#ffffff', fontSize: 15,
  fontWeight: 'bold', cursor: 'pointer', width: '100%',
};

const colTitre = {
  fontSize: 12, letterSpacing: 2, marginTop: 22, marginBottom: 10,
  borderBottom: '1px solid rgba(255,255,255,0.3)', paddingBottom: 4,
};

const colTexte = {
  fontSize: 12.5, lineHeight: 1.8, color: '#e2e8f0', margin: 0,
};

const sectionTitre = {
  fontSize: 13, color: '#253746', letterSpacing: 1.5,
  marginTop: 18, marginBottom: 8, borderBottom: '1px solid #cbd5e1', paddingBottom: 4,
};

const sectionTexte = {
  fontSize: 13, lineHeight: 1.6, color: '#334155', marginBottom: 4,
};