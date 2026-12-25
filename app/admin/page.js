'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../niveau.css';

export default function Admin() {
  const router = useRouter();
  const [verifie, setVerifie] = useState(false);
  const [estAdmin, setEstAdmin] = useState(false);

  const [onglet, setOnglet] = useState('matiere');
  const [message, setMessage] = useState('');
  const [ues, setUes] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [quizzes, setQuizzes] = useState([]);

  const [nouvelleUe, setNouvelleUe] = useState({
    code: '', nom: '', niveau: 'L1', semestre: 'S1', coefficient: 3, credits: 5,
  });
  const [nouvelleMatiere, setNouvelleMatiere] = useState({
    ue_id: '', nom: '', code: '', description: '',
  });
  const [nouveauQuiz, setNouveauQuiz] = useState({
    matiere_id: '', titre: '', difficulte: 'moyen',
  });
  const [nouvelleQuestion, setNouvelleQuestion] = useState({
    quiz_id: '', enonce: '', option_a: '', option_b: '', option_c: '', option_d: '',
    bonne_reponse: 'A', explication: '',
  });

  async function chargerListes() {
    const { data: u } = await supabase.from('ues').select('*').order('code');
    const { data: m } = await supabase.from('matieres').select('*').order('code');
    const { data: q } = await supabase.from('quiz').select('*').order('id');
    setUes(u || []);
    setMatieres(m || []);
    setQuizzes(q || []);
  }

  useEffect(() => {
    async function verifier() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      const { data: profil } = await supabase
        .from('profils')
        .select('role')
        .eq('id', user.id)
        .single();

      if (profil?.role === 'admin') {
        setEstAdmin(true);
        chargerListes();
      } else {
        router.push('/');
      }
      setVerifie(true);
    }
    verifier();
  }, []);

  function afficherMessage(msg) {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  }

  async function ajouterUe(e) {
    e.preventDefault();
    const { error } = await supabase.from('ues').insert({
      ...nouvelleUe,
      coefficient: Number(nouvelleUe.coefficient),
      credits: Number(nouvelleUe.credits),
    });
    if (error) return afficherMessage('❌ ' + error.message);
    afficherMessage('✅ UE ajoutée');
    setNouvelleUe({ code: '', nom: '', niveau: 'L1', semestre: 'S1', coefficient: 3, credits: 5 });
    chargerListes();
  }

  async function ajouterMatiere(e) {
    e.preventDefault();
    const ue = ues.find(u => u.id === Number(nouvelleMatiere.ue_id));
    if (!ue) return afficherMessage('❌ Sélectionne une UE');
    const { error } = await supabase.from('matieres').insert({
      ue_id: ue.id,
      nom: nouvelleMatiere.nom,
      code: nouvelleMatiere.code,
      niveau: ue.niveau,
      semestre: ue.semestre,
      description: nouvelleMatiere.description,
    });
    if (error) return afficherMessage('❌ ' + error.message);
    afficherMessage('✅ Matière ajoutée');
    setNouvelleMatiere({ ue_id: '', nom: '', code: '', description: '' });
    chargerListes();
  }

  async function ajouterQuiz(e) {
    e.preventDefault();
    const { error } = await supabase.from('quiz').insert({
      matiere_id: Number(nouveauQuiz.matiere_id),
      titre: nouveauQuiz.titre,
      difficulte: nouveauQuiz.difficulte,
    });
    if (error) return afficherMessage('❌ ' + error.message);
    afficherMessage('✅ Quiz ajouté');
    setNouveauQuiz({ matiere_id: '', titre: '', difficulte: 'moyen' });
    chargerListes();
  }

  async function ajouterQuestion(e) {
    e.preventDefault();
    const { error } = await supabase.from('questions').insert({
      quiz_id: Number(nouvelleQuestion.quiz_id),
      enonce: nouvelleQuestion.enonce,
      option_a: nouvelleQuestion.option_a,
      option_b: nouvelleQuestion.option_b,
      option_c: nouvelleQuestion.option_c || null,
      option_d: nouvelleQuestion.option_d || null,
      bonne_reponse: nouvelleQuestion.bonne_reponse,
      explication: nouvelleQuestion.explication,
    });
    if (error) return afficherMessage('❌ ' + error.message);
    afficherMessage('✅ Question ajoutée');
    setNouvelleQuestion({
      quiz_id: '', enonce: '', option_a: '', option_b: '', option_c: '', option_d: '',
      bonne_reponse: 'A', explication: '',
    });
  }

  if (!verifie) {
    return (
      <>
        <div className="bg">
          <div className="bubble"></div>
          <div className="bubble"></div>
          <div className="bubble"></div>
          <div className="bubble"></div>
        </div>
        <main className="container">
          <p style={{ textAlign: 'center', padding: 40 }}>Vérification des droits...</p>
        </main>
      </>
    );
  }

  if (!estAdmin) {
    return (
      <>
        <div className="bg">
          <div className="bubble"></div>
          <div className="bubble"></div>
          <div className="bubble"></div>
          <div className="bubble"></div>
        </div>
        <main className="container">
          <p style={{ textAlign: 'center', padding: 40 }}>⛔ Accès réservé aux administrateurs.</p>
          <div style={{ textAlign: 'center' }}>
            <Link href="/" className="btn-retour">← Retour</Link>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <div className="bg">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      <main className="container" style={{ maxWidth: 900 }}>
        <header className="header">
          <h1>🛠 <span>Administration</span></h1>
          <p className="sub">Ajouter du contenu à MIOpédia</p>
        </header>
         <div style={{ textAlign: 'center', marginBottom: 15 }}>
  <button
    onClick={async () => {
      await supabase.auth.signOut();
      window.location.href = '/';
    }}
    style={{
      padding: '8px 18px',
      background: '#c0392b',
      color: '#ffffff',
      border: 'none',
      borderRadius: 10,
      fontSize: 13,
      fontWeight: 'bold',
      cursor: 'pointer',
    }}
  >
    🚪 Se déconnecter
  </button>
</div>
        {message && (
          <div style={{
            padding: 12, borderRadius: 10, marginBottom: 15, textAlign: 'center',
            background: message.startsWith('✅') ? 'rgba(39,174,96,0.3)' : 'rgba(192,57,43,0.3)',
            border: `1px solid ${message.startsWith('✅') ? '#27ae60' : '#c0392b'}`,
            fontWeight: 'bold',
          }}>{message}</div>
        )}

        <div style={{ display: 'flex', gap: 10, marginBottom: 25, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[
            { id: 'ue', label: '📚 UE' },
            { id: 'matiere', label: '📘 Matière' },
            { id: 'quiz', label: '⏱ Quiz' },
            { id: 'question', label: '❓ Question' },
          ].map(o => (
            <button
              key={o.id}
              onClick={() => setOnglet(o.id)}
              style={{
                ...selectStyle,
                background: onglet === o.id ? '#4F46E5' : '#1e1b4b',
                color: '#ffffff',
              }}
            >{o.label}</button>
          ))}
        </div>

        {onglet === 'ue' && (
          <form onSubmit={ajouterUe} className="carte-niveau" style={formStyle}>
            <h2 style={h2Style}>➕ Nouvelle UE</h2>
            <input placeholder="Code (ex: MIO111)" value={nouvelleUe.code}
              onChange={e => setNouvelleUe({ ...nouvelleUe, code: e.target.value })} required style={inputStyle} />
            <input placeholder="Nom de l'UE" value={nouvelleUe.nom}
              onChange={e => setNouvelleUe({ ...nouvelleUe, nom: e.target.value })} required style={inputStyle} />
            <div style={{ display: 'flex', gap: 10 }}>
              <select value={nouvelleUe.niveau}
                onChange={e => setNouvelleUe({ ...nouvelleUe, niveau: e.target.value })}
                style={{ ...selectStyle, flex: 1 }}>
                <option value="L1">L1</option>
                <option value="L2">L2</option>
                <option value="L3">L3</option>
              </select>
              <select value={nouvelleUe.semestre}
                onChange={e => setNouvelleUe({ ...nouvelleUe, semestre: e.target.value })}
                style={{ ...selectStyle, flex: 1 }}>
                <option value="S1">S1</option>
                <option value="S2">S2</option>
                <option value="S3">S3</option>
                <option value="S4">S4</option>
                <option value="S5">S5</option>
                <option value="S6">S6</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <input type="number" placeholder="Coef" value={nouvelleUe.coefficient}
                onChange={e => setNouvelleUe({ ...nouvelleUe, coefficient: e.target.value })}
                required style={{ ...inputStyle, flex: 1 }} />
              <input type="number" placeholder="Crédits" value={nouvelleUe.credits}
                onChange={e => setNouvelleUe({ ...nouvelleUe, credits: e.target.value })}
                required style={{ ...inputStyle, flex: 1 }} />
            </div>
            <button type="submit" style={btnSubmit}>Ajouter l&apos;UE</button>
          </form>
        )}

        {onglet === 'matiere' && (
          <form onSubmit={ajouterMatiere} className="carte-niveau" style={formStyle}>
            <h2 style={h2Style}>➕ Nouvelle matière</h2>
            <select value={nouvelleMatiere.ue_id}
              onChange={e => setNouvelleMatiere({ ...nouvelleMatiere, ue_id: e.target.value })}
              required style={selectStyle}>
              <option value="">-- Choisir une UE --</option>
              {ues.map(u => (
                <option key={u.id} value={u.id}>{u.code} — {u.nom} ({u.niveau} {u.semestre})</option>
              ))}
            </select>
            <input placeholder="Nom de la matière" value={nouvelleMatiere.nom}
              onChange={e => setNouvelleMatiere({ ...nouvelleMatiere, nom: e.target.value })} required style={inputStyle} />
            <input placeholder="Code (ex: MIO1111)" value={nouvelleMatiere.code}
              onChange={e => setNouvelleMatiere({ ...nouvelleMatiere, code: e.target.value })} style={inputStyle} />
            <input placeholder="Description (optionnel)" value={nouvelleMatiere.description}
              onChange={e => setNouvelleMatiere({ ...nouvelleMatiere, description: e.target.value })} style={inputStyle} />
            <button type="submit" style={btnSubmit}>Ajouter la matière</button>
          </form>
        )}

        {onglet === 'quiz' && (
          <form onSubmit={ajouterQuiz} className="carte-niveau" style={formStyle}>
            <h2 style={h2Style}>➕ Nouveau quiz</h2>
            <select value={nouveauQuiz.matiere_id}
              onChange={e => setNouveauQuiz({ ...nouveauQuiz, matiere_id: e.target.value })}
              required style={selectStyle}>
              <option value="">-- Choisir une matière --</option>
              {matieres.map(m => (
                <option key={m.id} value={m.id}>{m.code} — {m.nom}</option>
              ))}
            </select>
            <input placeholder="Titre du quiz" value={nouveauQuiz.titre}
              onChange={e => setNouveauQuiz({ ...nouveauQuiz, titre: e.target.value })} required style={inputStyle} />
            <select value={nouveauQuiz.difficulte}
              onChange={e => setNouveauQuiz({ ...nouveauQuiz, difficulte: e.target.value })}
              style={selectStyle}>
              <option value="facile">🟢 Facile</option>
              <option value="moyen">🟠 Moyen</option>
              <option value="difficile">🔴 Difficile</option>
            </select>
            <button type="submit" style={btnSubmit}>Ajouter le quiz</button>
          </form>
        )}

        {onglet === 'question' && (
          <form onSubmit={ajouterQuestion} className="carte-niveau" style={formStyle}>
            <h2 style={h2Style}>➕ Nouvelle question</h2>
            <select value={nouvelleQuestion.quiz_id}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, quiz_id: e.target.value })}
              required style={selectStyle}>
              <option value="">-- Choisir un quiz --</option>
              {quizzes.map(q => (
                <option key={q.id} value={q.id}>{q.titre}</option>
              ))}
            </select>
            <textarea placeholder="Énoncé de la question" rows={3}
              value={nouvelleQuestion.enonce}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, enonce: e.target.value })}
              required style={inputStyle} />
            <input placeholder="Option A" value={nouvelleQuestion.option_a}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, option_a: e.target.value })} required style={inputStyle} />
            <input placeholder="Option B" value={nouvelleQuestion.option_b}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, option_b: e.target.value })} required style={inputStyle} />
            <input placeholder="Option C (optionnel)" value={nouvelleQuestion.option_c}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, option_c: e.target.value })} style={inputStyle} />
            <input placeholder="Option D (optionnel)" value={nouvelleQuestion.option_d}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, option_d: e.target.value })} style={inputStyle} />
            <select value={nouvelleQuestion.bonne_reponse}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, bonne_reponse: e.target.value })}
              style={selectStyle}>
              <option value="A">Bonne réponse : A</option>
              <option value="B">Bonne réponse : B</option>
              <option value="C">Bonne réponse : C</option>
              <option value="D">Bonne réponse : D</option>
            </select>
            <textarea placeholder="Explication (💡)" rows={3}
              value={nouvelleQuestion.explication}
              onChange={e => setNouvelleQuestion({ ...nouvelleQuestion, explication: e.target.value })}
              style={inputStyle} />
            <button type="submit" style={btnSubmit}>Ajouter la question</button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Link href="/" className="btn-retour">← Retour à l&apos;accueil</Link>
        </div>
      </main>
    </>
  );
}

const selectStyle = {
  padding: '10px 16px',
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.3)',
  background: '#1e1b4b',
  color: '#ffffff',
  fontSize: 15,
  fontWeight: 'bold',
  cursor: 'pointer',
};

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 10,
  border: '1px solid rgba(255,255,255,0.3)',
  background: 'rgba(255,255,255,0.15)',
  color: '#ffffff',
  fontSize: 15,
  marginBottom: 10,
};

const btnSubmit = {
  padding: '12px 25px',
  background: '#1e1b4b',
  color: '#ffffff',
  border: '2px solid #4F46E5',
  borderRadius: 10,
  fontSize: 15,
  fontWeight: 'bold',
  cursor: 'pointer',
  marginTop: 8,
};

const formStyle = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'stretch',
  cursor: 'default',
  padding: 25,
};

const h2Style = {
  fontSize: 18,
  marginBottom: 15,
  textAlign: 'center',
  color: '#1e1b4b',
};