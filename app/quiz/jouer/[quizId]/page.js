'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../../lib/supabase';
import '../../../cyber.css';

export default function JouerQuiz() {
  const params = useParams();
  const quizId = params.quizId;
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [reponse, setReponse] = useState(null);
  const [score, setScore] = useState(0);
  const [termine, setTermine] = useState(false);
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function fetchData() {
      const { data: qz } = await supabase
        .from('quiz').select('*').eq('id', quizId).single();
      const { data: qs } = await supabase
        .from('questions').select('*').eq('quiz_id', quizId).order('id');
      setQuiz(qz);
      setQuestions(qs || []);
      setChargement(false);
    }
    if (quizId) fetchData();
  }, [quizId]);

  if (chargement) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <p className="cyber-sub">Chargement du quiz...</p>
        </div>
      </>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <p className="cyber-sub">Quiz introuvable ou sans questions.</p>
          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Link href="/" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
              ← Retour
            </Link>
          </div>
        </div>
      </>
    );
  }

  const question = questions[index];
  const estRepondu = reponse !== null;
  const progression = ((index + (estRepondu ? 1 : 0)) / questions.length) * 100;

  function choisirLettre(lettre) {
    if (estRepondu) return;
    setReponse(lettre);
    if (lettre === question.bonne_reponse) setScore(score + 1);
  }

  async function suivante() {
    if (index + 1 >= questions.length) {
      const scoreFinal = score + (reponse === question.bonne_reponse ? 1 : 0);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('resultats_quiz').insert({
          utilisateur_id: user.id,
          quiz_id: Number(quizId),
          score: scoreFinal,
          total: questions.length,
        });
      }
      setTermine(true);
    } else {
      setIndex(index + 1);
      setReponse(null);
    }
  }

  if (termine) {
    const pct = (score / questions.length) * 100;
    let message = '';
    if (pct >= 80) message = '🏆 EXCELLENT !';
    else if (pct >= 60) message = '🔥 BIEN JOUÉ !';
    else if (pct >= 40) message = '💪 CONTINUE À RÉVISER';
    else message = '📚 À RETRAVAILLER';

    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <h1 className="cyber-title">🏁 MISSION TERMINÉE</h1>
          <div className="cyber-result">
            <div className="cyber-score">{score} / {questions.length}</div>
            <p className="cyber-result-msg">{message}</p>
            <div className="cyber-result-btns">
              <button onClick={() => { setIndex(0); setReponse(null); setScore(0); setTermine(false); }}>
                🔁 Rejouer
              </button>
              <Link href={`/quiz/${quiz.matiere_id}`}>
                📚 Autres quiz
              </Link>
              <Link href={`/matiere/${quiz.matiere_id}`}>
                ← Retour à la matière
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const options = [
    { lettre: 'A', texte: question.option_a },
    { lettre: 'B', texte: question.option_b },
    question.option_c && { lettre: 'C', texte: question.option_c },
    question.option_d && { lettre: 'D', texte: question.option_d },
  ].filter(Boolean);

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <div style={{ textAlign: 'left', marginBottom: 15 }}>
          <Link
            href={`/quiz/${quiz.matiere_id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 16px',
              background: 'rgba(44,62,107,0.8)',
              color: '#a8c8f0',
              borderRadius: 10,
              textDecoration: 'none',
              fontSize: 13,
              fontWeight: 'bold',
              border: '1px solid rgba(168,200,240,0.4)',
            }}
          >
            ← Retour
          </Link>
        </div>

        <h1 className="cyber-title">{quiz.titre}</h1>
        <p className="cyber-sub">Question {index + 1} / {questions.length}</p>

        <div className="cyber-progress">
          <div className="cyber-progress-fill" style={{ width: `${progression}%` }}></div>
        </div>

        <div className="cyber-question-card">
          <p className="cyber-question-text">{question.enonce}</p>

          <div className="cyber-options">
            {options.map(opt => {
              const estBonne = opt.lettre === question.bonne_reponse;
              const estChoisie = reponse === opt.lettre;
              let classe = 'cyber-option';
              if (estRepondu) {
                if (estBonne) classe += ' correct';
                else if (estChoisie) classe += ' wrong';
              }
              return (
                <button
                  key={opt.lettre}
                  onClick={() => choisirLettre(opt.lettre)}
                  disabled={estRepondu}
                  className={classe}
                >
                  <span className="letter">{opt.lettre}</span>
                  <span>{opt.texte}</span>
                </button>
              );
            })}
          </div>

          {estRepondu && (
            <div className={`cyber-feedback ${reponse === question.bonne_reponse ? 'correct' : 'wrong'}`}>
              <h4>
                {reponse === question.bonne_reponse
                  ? '✅ Bonne réponse !'
                  : `❌ Mauvaise réponse. La bonne était ${question.bonne_reponse}.`}
              </h4>
              {question.explication && (
                <p>💡 {question.explication}</p>
              )}
            </div>
          )}
        </div>

        {estRepondu && (
          <button onClick={suivante} className="cyber-next-btn">
            {index + 1 >= questions.length ? '🏁 Voir le résultat' : 'Question suivante →'}
          </button>
        )}
      </div>
    </>
  );
}