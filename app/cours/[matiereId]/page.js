'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { supabase } from '../../../lib/supabase';
import '../../cyber.css';
import '../../livre.css';

export default function CoursLivre() {
  const params = useParams();
  const matiereId = params.matiereId;
  const [matiere, setMatiere] = useState(null);
  const [cours, setCours] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [livreOuvert, setLivreOuvert] = useState(false);
  const [pageActuelle, setPageActuelle] = useState(0);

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

  if (chargement) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <p className="cyber-sub">Chargement...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <style jsx global>{`
        body {
          background: radial-gradient(circle at 50% 30%, #1e1b4b, #0a0a1f 70%) !important;
          perspective: 2000px;
        }

        .livre-scene {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 85vh;
          perspective: 2000px;
          padding: 20px;
        }

        /* --- LIVRE FERMÉ --- */
        .livre-ferme {
          position: relative;
          width: 320px;
          height: 440px;
          cursor: pointer;
          transform-style: preserve-3d;
          animation: flotte 3s ease-in-out infinite alternate;
          transition: transform 0.4s ease;
        }
        .livre-ferme:hover {
          transform: scale(1.03) rotateY(-5deg);
        }
        @keyframes flotte {
          0% { transform: translateY(0) rotateY(-5deg); }
          100% { transform: translateY(-12px) rotateY(5deg); }
        }
        .livre-couverture {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e1b4b 100%);
          border: 2px solid rgba(165,180,252,0.4);
          border-radius: 4px 16px 16px 4px;
          box-shadow:
            0 30px 60px rgba(0,0,0,0.6),
            inset 0 0 40px rgba(79,70,229,0.3),
            0 0 60px rgba(99,102,241,0.4),
            -8px 0 12px rgba(0,0,0,0.5) inset;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 30px;
          text-align: center;
        }
        .livre-couverture::before {
          content: "";
          position: absolute;
          left: 12px;
          top: 15px;
          bottom: 15px;
          width: 3px;
          background: linear-gradient(to bottom, transparent, rgba(165,180,252,0.7), transparent);
        }
        .livre-couverture .titre-livre {
          font-family: 'Playfair Display', serif;
          font-size: 28px;
          color: #ffffff;
          text-shadow: 0 0 20px rgba(165,180,252,0.8);
          margin-bottom: 15px;
        }
        .livre-couverture .matiere-livre {
          font-size: 14px;
          color: #a5b4fc;
          margin-bottom: 30px;
          letter-spacing: 1px;
        }
        .livre-couverture .nb-cours {
          font-size: 12px;
          color: #c7d2fe;
          padding: 6px 16px;
          border: 1px solid rgba(165,180,252,0.5);
          border-radius: 20px;
          background: rgba(79,70,229,0.2);
        }
        .livre-couverture .invite {
          position: absolute;
          bottom: 25px;
          font-size: 12px;
          color: #a5b4fc;
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }

        /* --- LIVRE OUVERT --- */
        .livre-ouvert {
          position: relative;
          width: 900px;
          max-width: 95vw;
          height: 560px;
          display: flex;
          perspective: 2000px;
          transform-style: preserve-3d;
        }

        .livre-page {
          flex: 1;
          background: linear-gradient(135deg, #f8fafc, #e2e8f0);
          color: #1e293b;
          padding: 45px 40px;
          border-radius: 4px;
          box-shadow:
            inset -15px 0 25px rgba(0,0,0,0.1),
            inset 15px 0 25px rgba(0,0,0,0.1),
            0 25px 50px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          position: relative;
        }
        .livre-page.gauche {
          border-radius: 16px 4px 4px 16px;
          box-shadow:
            inset -25px 0 30px rgba(0,0,0,0.15),
            0 25px 50px rgba(0,0,0,0.5);
          transform-origin: right center;
        }
        .livre-page.droite {
          border-radius: 4px 16px 16px 4px;
          box-shadow:
            inset 25px 0 30px rgba(0,0,0,0.15),
            0 25px 50px rgba(0,0,0,0.5);
          transform-origin: left center;
        }

        .livre-page .contenu-page {
          flex: 1;
          overflow-y: auto;
          padding: 10px 0;
        }
        .livre-page h2 {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          color: #1e1b4b;
          margin-bottom: 15px;
        }
        .livre-page p {
          font-size: 15px;
          line-height: 1.8;
          color: #475569;
          margin-bottom: 15px;
        }
        .livre-page .lien-pdf {
          display: inline-block;
          padding: 12px 24px;
          background: #1e1b4b;
          color: #ffffff;
          text-decoration: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: bold;
          transition: all 0.3s ease;
          margin-top: 15px;
        }
        .livre-page .lien-pdf:hover {
          background: #4F46E5;
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(79,70,229,0.5);
        }
        .livre-page .pagination {
          text-align: center;
          font-size: 12px;
          color: #64748b;
          margin-top: 20px;
          letter-spacing: 1px;
        }
        .livre-page .navigation {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          margin-top: 20px;
        }
        .livre-page .navigation button {
          padding: 10px 20px;
          background: #1e1b4b;
          color: #ffffff;
          border: none;
          border-radius: 10px;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .livre-page .navigation button:hover:not(:disabled) {
          background: #4F46E5;
          transform: translateY(-2px);
        }
        .livre-page .navigation button:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        /* Effet de tourne de page */
        .page-flip {
          animation: flip 0.7s ease-in-out;
        }
        @keyframes flip {
          0% { transform: rotateY(0); }
          50% { transform: rotateY(-90deg); opacity: 0.7; }
          100% { transform: rotateY(0); opacity: 1; }
        }

        /* --- Mobile : design simple --- */
        @media (max-width: 768px) {
          .livre-scene { display: none; }
          .mobile-liste { display: block !important; }
          .livre-ouvert { flex-direction: column; height: auto; }
        }
      `}</style>

      <div className="cyber-bg"></div>

      {/* ============ DESKTOP : LIVRE ============ */}
      <div className="livre-scene" style={{ display: 'flex' }}>
        {!livreOuvert ? (
          <div className="livre-ferme" onClick={() => setLivreOuvert(true)}>
            <div className="livre-couverture">
              <div className="titre-livre">📚 Cours</div>
              <div className="matiere-livre">{matiere?.nom || 'Matière'}</div>
              <div className="nb-cours">
                {cours.length} cours {cours.length > 1 ? 'disponibles' : 'disponible'}
              </div>
              <div className="invite">Cliquez pour ouvrir →</div>
            </div>
          </div>
        ) : (
          <div className="livre-ouvert">
            {/* PAGE GAUCHE */}
            <div className="livre-page gauche">
              <div className="contenu-page">
                <h2>📖 Sommaire</h2>
                <p>
                  <strong>{matiere?.nom}</strong>
                </p>
                <ul style={{ listStyle: 'none', padding: 0, marginTop: 20 }}>
                  {cours.map((c, i) => (
                    <li
                      key={c.id}
                      onClick={() => setPageActuelle(i)}
                      style={{
                        padding: '12px 15px',
                        marginBottom: 8,
                        background: pageActuelle === i ? 'rgba(79,70,229,0.2)' : 'rgba(100,116,139,0.08)',
                        borderRadius: 8,
                        cursor: 'pointer',
                        fontSize: 14,
                        fontWeight: pageActuelle === i ? 'bold' : 'normal',
                        color: pageActuelle === i ? '#1e1b4b' : '#475569',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {i + 1}. {c.titre}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pagination">— Page {pageActuelle * 2 + 1} —</div>
            </div>

            {/* PAGE DROITE */}
            <div className="livre-page droite" key={pageActuelle}>
              <div className="contenu-page" style={{ animation: 'flip 0.7s ease-in-out' }}>
                {cours.length === 0 ? (
                  <p style={{ textAlign: 'center', marginTop: 100 }}>
                    Aucun cours disponible pour le moment.
                  </p>
                ) : (
                  <>
                    <h2>{cours[pageActuelle].titre}</h2>
                    {cours[pageActuelle].description && (
                      <p>{cours[pageActuelle].description}</p>
                    )}
                    {cours[pageActuelle].fichier_pdf && (
                      <a
                        href={cours[pageActuelle].fichier_pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="lien-pdf"
                      >
                        📄 Ouvrir le PDF
                      </a>
                    )}
                  </>
                )}
              </div>

              <div>
                <div className="navigation">
                  <button
                    onClick={() => setPageActuelle(Math.max(0, pageActuelle - 1))}
                    disabled={pageActuelle === 0}
                  >
                    ← Précédent
                  </button>
                  <button
                    onClick={() => setPageActuelle(Math.min(cours.length - 1, pageActuelle + 1))}
                    disabled={pageActuelle >= cours.length - 1}
                  >
                    Suivant →
                  </button>
                </div>
                <div className="pagination">— Page {pageActuelle * 2 + 2} —</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ============ MOBILE : LISTE SIMPLE ============ */}
      <div className="mobile-liste" style={{ display: 'none', padding: 20, maxWidth: 600, margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', color: '#fff', fontSize: 22, marginBottom: 20 }}>
          📚 {matiere?.nom}
        </h1>
        {cours.map((c) => (
          <a
            key={c.id}
            href={c.fichier_pdf}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'block',
              padding: 20,
              background: 'rgba(15,23,42,0.85)',
              borderRadius: 14,
              marginBottom: 12,
              textDecoration: 'none',
              color: '#fff',
              border: '1px solid rgba(165,180,252,0.3)',
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 'bold' }}>📄 {c.titre}</div>
            {c.description && (
              <div style={{ fontSize: 13, color: '#a5b4fc', marginTop: 6 }}>{c.description}</div>
            )}
          </a>
        ))}
      </div>

      {/* BOUTONS */}
      <div style={{ textAlign: 'center', marginTop: 30, display: 'flex', gap: 15, justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link
          href="/cours/upload"
          style={{
            padding: '12px 28px',
            background: '#1e1b4b',
            color: '#ffffff',
            borderRadius: 12,
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: 14,
          }}
        >
          📤 Uploader un cours
        </Link>
        <Link
          href={`/matiere/${matiereId}`}
          style={{
            padding: '12px 28px',
            background: '#4F46E5',
            color: '#ffffff',
            borderRadius: 12,
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: 14,
          }}
        >
          ← Retour à la matière
        </Link>
      </div>
    </>
  );
}