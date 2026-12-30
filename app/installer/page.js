'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import '../cyber.css';

export default function Installer() {
  const [appareil, setAppareil] = useState('inconnu');

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) setAppareil('ios');
    else if (/android/.test(ua)) setAppareil('android');
    else if (/windows|mac|linux/.test(ua)) setAppareil('desktop');
  }, []);

  const Card = ({ icon, title, children, highlight }) => (
    <div
      className="cyber-question-card"
      style={{
        border: highlight ? '2px solid #a8c8f0' : '1px solid rgba(168,200,240,0.35)',
        boxShadow: highlight ? '0 0 30px rgba(168,200,240,0.35)' : undefined,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
        <span style={{ fontSize: 32 }}>{icon}</span>
        <h3 style={{ fontSize: 18, color: '#f0f5ff', margin: 0 }}>{title}</h3>
      </div>
      <div style={{ fontSize: 14, color: '#cfe0f7', lineHeight: 1.8 }}>
        {children}
      </div>
    </div>
  );

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <h1 className="cyber-title">📲 INSTALLER MIOpédia</h1>
        <p className="cyber-sub">Une vraie appli sur votre écran d&apos;accueil</p>

        {appareil === 'android' && (
          <Card icon="🤖" title="Sur Android (recommandé)" highlight>
            <p>Ouvre le site dans <strong>Chrome</strong> (pas WhatsApp/Instagram).</p>
            <ol style={{ paddingLeft: 22, marginTop: 8 }}>
              <li>Clique sur le menu <strong>⋮</strong> (3 points en haut à droite)</li>
              <li>Choisis <strong>« Installer l&apos;application »</strong> ou <strong>« Ajouter à l&apos;écran d&apos;accueil »</strong></li>
              <li>Confirme <strong>Installer</strong></li>
            </ol>
            <p style={{ marginTop: 10, color: '#a8c8f0' }}>
              ✅ L&apos;icône MIOpédia apparaît sur votre écran d&apos;accueil.
            </p>
          </Card>
        )}

        {appareil === 'ios' && (
          <Card icon="🍎" title="Sur iPhone / iPad (Safari)" highlight>
            <p>Ouvre le site dans <strong>Safari</strong> (pas Chrome, pas WhatsApp).</p>
            <ol style={{ paddingLeft: 22, marginTop: 8 }}>
              <li>Appuie sur le bouton <strong>Partager</strong> ⬆️ (carré avec flèche vers le haut)</li>
              <li>Descends et choisis <strong>« Sur l&apos;écran d&apos;accueil »</strong></li>
              <li>Appuie sur <strong>Ajouter</strong></li>
            </ol>
            <p style={{ marginTop: 10, color: '#a8c8f0' }}>
              ✅ L&apos;icône MIOpédia apparaît sur votre écran d&apos;accueil.
            </p>
          </Card>
        )}

        {appareil === 'desktop' && (
          <Card icon="💻" title="Sur ordinateur (Chrome / Edge)" highlight>
            <ol style={{ paddingLeft: 22, marginTop: 8 }}>
              <li>Dans la <strong>barre d&apos;adresse</strong>, clique sur l&apos;icône <strong>📲</strong> (à droite)</li>
              <li><em>Ou :</em> menu <strong>⋮</strong> → <strong>« Installer MIOpédia »</strong></li>
              <li>Clique <strong>Installer</strong></li>
            </ol>
            <p style={{ marginTop: 10, color: '#a8c8f0' }}>
              ✅ MIOpédia s&apos;ouvre en plein écran comme une vraie appli.
            </p>
          </Card>
        )}

        {appareil === 'inconnu' && (
          <Card icon="📱" title="Choisissez votre appareil">
            <p>Regardez ci-dessous selon votre téléphone ou ordinateur.</p>
          </Card>
        )}

        <Card icon="🤖" title="Android — instructions générales">
          <ol style={{ paddingLeft: 22 }}>
            <li>Ouvrir <strong>Chrome</strong></li>
            <li>Aller sur <strong>miopedia.vercel.app</strong></li>
            <li>Menu <strong>⋮</strong> → <strong>Installer l&apos;application</strong></li>
            <li>Confirmer</li>
          </ol>
        </Card>

        <Card icon="🍎" title="iPhone — instructions générales">
          <ol style={{ paddingLeft: 22 }}>
            <li>Ouvrir <strong>Safari</strong></li>
            <li>Aller sur <strong>miopedia.vercel.app</strong></li>
            <li>Bouton <strong>Partager</strong> ⬆️ → <strong>Sur l&apos;écran d&apos;accueil</strong></li>
            <li>Ajouter</li>
          </ol>
        </Card>

        <Card icon="💻" title="Ordinateur (Chrome / Edge)">
          <ol style={{ paddingLeft: 22 }}>
            <li>Barre d&apos;adresse → icône <strong>📲</strong></li>
            <li><em>Ou</em> menu <strong>⋮</strong> → <strong>Installer MIOpédia</strong></li>
            <li>Cliquer <strong>Installer</strong></li>
          </ol>
        </Card>

        <div style={{ marginTop: 30, textAlign: 'center' }}>
          <Link href="/" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </>
  );
}