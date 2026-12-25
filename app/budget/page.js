'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../lib/supabase';
import '../cyber.css';

export default function Budget() {
  const router = useRouter();
  const [verifie, setVerifie] = useState(false);
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [chargement, setChargement] = useState(true);

  // Onglet : 'suivi' ou 'bourse'
  const [onglet, setOnglet] = useState('bourse');

  // Calculateur de bourse
  const [montantBourse, setMontantBourse] = useState('');
  const [plan, setPlan] = useState(null);

  const [form, setForm] = useState({
    type: 'depense',
    categorie: '',
    montant: '',
    date_transaction: new Date().toISOString().slice(0, 10),
    description: '',
  });

  useEffect(() => {
    async function init() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUser(user);
      await chargerTransactions(user.id);
      setVerifie(true);
    }
    init();
  }, []);

  async function chargerTransactions(uid) {
    const { data } = await supabase
      .from('transactions')
      .select('*')
      .eq('utilisateur_id', uid)
      .order('date_transaction', { ascending: false });
    setTransactions(data || []);
    setChargement(false);
  }

  async function ajouter(e) {
    e.preventDefault();
    if (!form.montant || !form.categorie) return;
    const { error } = await supabase.from('transactions').insert({
      utilisateur_id: user.id,
      type: form.type,
      categorie: form.categorie,
      montant: Number(form.montant),
      date_transaction: form.date_transaction,
      description: form.description,
    });
    if (error) return alert('❌ ' + error.message);
    setForm({
      type: 'depense',
      categorie: '',
      montant: '',
      date_transaction: new Date().toISOString().slice(0, 10),
      description: '',
    });
    chargerTransactions(user.id);
  }

  async function supprimer(id) {
    if (!confirm('Supprimer cette transaction ?')) return;
    await supabase.from('transactions').delete().eq('id', id);
    chargerTransactions(user.id);
  }

  // 🎓 Calcul du plan de répartition de la bourse
  function calculerPlan() {
    const montant = Number(montantBourse);
    if (!montant || montant <= 0) return;

    const repartition = [
      { poste: '🏠 Loyer / Logement', pourcentage: 35, description: 'Chambre, cité U, colocation' },
      { poste: '🍽 Nourriture', pourcentage: 30, description: 'Repas, courses' },
      { poste: '🚌 Transport', pourcentage: 10, description: 'Bus, taxi, carburant' },
      { poste: '📚 Fournitures / Internet', pourcentage: 10, description: 'Livres, clés USB, connexion' },
      { poste: '🎉 Loisirs / Imprévus', pourcentage: 5, description: 'Sorties, urgences' },
      { poste: '💾 Épargne', pourcentage: 10, description: 'À mettre de côté pour plus tard' },
    ];

    setPlan(repartition.map((r) => ({
      ...r,
      montant: Math.round((montant * r.pourcentage) / 100),
    })));
  }

  const totalRevenus = transactions
    .filter((t) => t.type === 'revenu')
    .reduce((s, t) => s + Number(t.montant), 0);

  const totalDepenses = transactions
    .filter((t) => t.type === 'depense')
    .reduce((s, t) => s + Number(t.montant), 0);

  const solde = totalRevenus - totalDepenses;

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

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <h1 className="cyber-title">💰 BUDGET & BOURSE</h1>
        <p className="cyber-sub">Gère ton argent intelligemment 🇸🇳</p>

        {/* ONGLETS */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 25, flexWrap: 'wrap' }}>
          <button
            onClick={() => setOnglet('bourse')}
            className="cyber-next-btn"
            style={{
              margin: 0,
              background: onglet === 'bourse' ? 'linear-gradient(145deg, #06b6d4, #a855f7)' : '#1e293b',
              fontSize: 14,
              padding: '12px 24px',
            }}
          >
            🎓 Plan de bourse
          </button>
          <button
            onClick={() => setOnglet('suivi')}
            className="cyber-next-btn"
            style={{
              margin: 0,
              background: onglet === 'suivi' ? 'linear-gradient(145deg, #06b6d4, #a855f7)' : '#1e293b',
              fontSize: 14,
              padding: '12px 24px',
            }}
          >
            📊 Suivi dépenses
          </button>
        </div>

        {/* ====== ONGLET BOURSE ====== */}
        {onglet === 'bourse' && (
          <>
            <div className="cyber-question-card">
              <h3 style={{ fontSize: 18, marginBottom: 10 }}>🎓 Calcule ton plan de bourse</h3>
              <p style={{ fontSize: 14, color: '#a5b4fc', marginBottom: 15 }}>
                Entre le montant de ta bourse (ou de ton budget mensuel) et l&apos;application
                te propose une <strong>répartition intelligente</strong> pour bien gérer ton argent.
              </p>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <input
                  type="number"
                  placeholder="Montant de la bourse (FCFA)"
                  value={montantBourse}
                  onChange={(e) => setMontantBourse(e.target.value)}
                  style={{ ...inputStyle, flex: 1, minWidth: 200 }}
                />
                <button
                  onClick={calculerPlan}
                  className="cyber-next-btn"
                  style={{ margin: 0, padding: '12px 25px' }}
                >
                  Calculer
                </button>
              </div>
            </div>

            {plan && (
              <div className="cyber-question-card">
                <h3 style={{ fontSize: 18, marginBottom: 15 }}>
                  📊 Plan proposé pour {Number(montantBourse).toLocaleString('fr-FR')} FCFA
                </h3>

                {plan.map((p, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '12px 0',
                      borderBottom: '1px solid rgba(6,182,212,0.2)',
                      flexWrap: 'wrap',
                      gap: 10,
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 'bold', color: '#67e8f9' }}>{p.poste}</div>
                      <div style={{ fontSize: 12, color: '#a5b4fc' }}>{p.description}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 18, fontWeight: 'bold' }}>
                        {p.montant.toLocaleString('fr-FR')} FCFA
                      </div>
                      <div style={{ fontSize: 11, color: '#a5b4fc' }}>{p.pourcentage}%</div>
                    </div>
                  </div>
                ))}

                <div
                  style={{
                    marginTop: 15,
                    padding: 15,
                    background: 'rgba(6,182,212,0.1)',
                    borderRadius: 12,
                    fontSize: 13,
                    color: '#c7d2fe',
                  }}
                >
                  💡 <strong>Conseils :</strong> Si tu n&apos;as pas de loyer (cité U ou chez tes parents),
                  tu peux réduire les 35% et ajouter le surplus à ton épargne.
                  L&apos;objectif est d&apos;avoir au moins <strong>10% d&apos;épargne</strong> chaque mois.
                </div>
              </div>
            )}
          </>
        )}

        {/* ====== ONGLET SUIVI ====== */}
        {onglet === 'suivi' && (
          <>
            <div className="cyber-question-card" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 15 }}>
                <div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>Revenus</div>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#10b981' }}>
                    +{totalRevenus.toLocaleString('fr-FR')} FCFA
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>Dépenses</div>
                  <div style={{ fontSize: 24, fontWeight: 'bold', color: '#ef4444' }}>
                    -{totalDepenses.toLocaleString('fr-FR')} FCFA
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 12, opacity: 0.7 }}>Solde</div>
                  <div
                    style={{
                      fontSize: 24,
                      fontWeight: 'bold',
                      color: solde >= 0 ? '#67e8f9' : '#ef4444',
                    }}
                  >
                    {solde.toLocaleString('fr-FR')} FCFA
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={ajouter} className="cyber-question-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ fontSize: 16, marginBottom: 5 }}>➕ Ajouter une transaction</h3>

              <div style={{ display: 'flex', gap: 10 }}>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  style={{ ...selectStyle, flex: 1 }}
                >
                  <option value="depense">💸 Dépense</option>
                  <option value="revenu">💰 Revenu</option>
                </select>
                <input
                  type="date"
                  value={form.date_transaction}
                  onChange={(e) => setForm({ ...form, date_transaction: e.target.value })}
                  required
                  style={{ ...inputStyle, flex: 1 }}
                />
              </div>

              <input
                type="text"
                placeholder="Catégorie (bourse, loyer, nourriture, transport...)"
                value={form.categorie}
                onChange={(e) => setForm({ ...form, categorie: e.target.value })}
                required
                style={inputStyle}
              />

              <input
                type="number"
                step="0.01"
                placeholder="Montant (FCFA)"
                value={form.montant}
                onChange={(e) => setForm({ ...form, montant: e.target.value })}
                required
                style={inputStyle}
              />

              <input
                type="text"
                placeholder="Description (optionnel)"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                style={inputStyle}
              />

              <button type="submit" className="cyber-next-btn" style={{ margin: 0 }}>
                Ajouter
              </button>
            </form>

            {chargement && <p className="cyber-sub">Chargement...</p>}
            {!chargement && transactions.length === 0 && (
              <div className="cyber-question-card" style={{ textAlign: 'center' }}>
                <p className="cyber-question-text">Aucune transaction pour le moment.</p>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {transactions.map((t) => (
                <div
                  key={t.id}
                  className="cyber-question-card"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: 15,
                    margin: 0,
                    gap: 10,
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', color: t.type === 'revenu' ? '#10b981' : '#ef4444' }}>
                      {t.type === 'revenu' ? '💰' : '💸'} {t.categorie}
                    </div>
                    <div style={{ fontSize: 13, color: '#a5b4fc' }}>
                      {t.date_transaction} {t.description ? '— ' + t.description : ''}
                    </div>
                  </div>
                  <div style={{ fontWeight: 'bold', fontSize: 16, color: t.type === 'revenu' ? '#10b981' : '#ef4444' }}>
                    {t.type === 'revenu' ? '+' : '-'}{Number(t.montant).toLocaleString('fr-FR')} FCFA
                  </div>
                  <button
                    onClick={() => supprimer(t.id)}
                    style={{
                      background: 'rgba(239,68,68,0.2)',
                      border: '1px solid #ef4444',
                      color: '#fff',
                      borderRadius: 8,
                      padding: '6px 12px',
                      cursor: 'pointer',
                      fontSize: 13,
                    }}
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href="/" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </>
  );
}

const selectStyle = {
  padding: '12px 16px',
  borderRadius: 12,
  border: '1px solid rgba(6,182,212,0.4)',
  background: 'rgba(15,23,42,0.8)',
  color: '#ffffff',
  fontSize: 15,
  fontWeight: 'bold',
  cursor: 'pointer',
};

const inputStyle = {
  width: '100%',
  padding: '12px 16px',
  borderRadius: 12,
  border: '1px solid rgba(6,182,212,0.4)',
  background: 'rgba(15,23,42,0.8)',
  color: '#ffffff',
  fontSize: 15,
};