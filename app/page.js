import Link from 'next/link';
import AuthButton from './AuthButton.js';
import './accueil.css';
import ServiceWorkerRegister from './ServiceWorkerRegister';

export default function Home() {
  return (
    <>
      <div className="bg">
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
        <div className="bubble"></div>
      </div>

      <div className="univ">
        Université Assane Seck de Ziguinchor<br />
        <strong>Economie &amp; Gestion</strong><br />
        Management informatisé des Organisations
      </div>

      <main className="card">
        <h1 className="effet-machine">🎓 ~MIO, Une famille Un système~ 🎓</h1>
        <h1>MIO<span>pédia</span></h1>

        <p className="sub">L&apos;encyclopédie des révisions MIO.</p>

        <div className="icons">
          <div className="icon">📚</div>
          <div className="icon">🎓</div>
          <div className="icon">📝</div>
        </div>

        <div className="modules-grid">
          <Link href="/niveau" className="module-carte">
            <span className="module-icon">📖</span>
            <span className="module-titre">Commencer</span>
            <span className="module-desc">Cours & matières</span>
          </Link>

          <Link href="/notes" className="module-carte">
            <span className="module-icon">📊</span>
            <span className="module-titre">Mes notes</span>
            <span className="module-desc">Calcul LMD</span>
          </Link>

          <Link href="/budget" className="module-carte">
            <span className="module-icon">💰</span>
            <span className="module-titre">Budget & Bourse</span>
            <span className="module-desc">Gère ton argent</span>
          </Link>

          <Link href="/cv" className="module-carte">
            <span className="module-icon">📄</span>
            <span className="module-titre">CV & Stage</span>
            <span className="module-desc">Ton dossier PDF</span>
          </Link>

          <Link href="/admin" className="module-carte">
            <span className="module-icon">🛠</span>
            <span className="module-titre">Administration</span>
            <span className="module-desc">Ajouter du contenu</span>
          </Link>
        </div>

          <Link href="/classement" className="module-carte">
            <span className="module-icon">🏆</span>
            <span className="module-titre">Classement</span>
            <span className="module-desc">Top des scores</span>
          </Link>

          <Link href="/forum" className="module-carte">
            <span className="module-icon">💬</span>
            <span className="module-titre">Forum</span>
            <span className="module-desc">Entraide entre étudiants</span>
          </Link>

          <Link href="/installer" className="module-carte">
            <span className="module-icon">📲</span>
            <span className="module-titre">Installer l&apos;appli</span>
            <span className="module-desc">Sur téléphone / PC</span>
          </Link>

        <AuthButton />
        <ServiceWorkerRegister />
      </main>
    </>
  );
}