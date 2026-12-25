'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '../../../lib/supabase';
import '../../cyber.css';

export default function UploadCours() {
  const router = useRouter();
  const [verifie, setVerifie] = useState(false);
  const [estAdmin, setEstAdmin] = useState(false);
  const [matieres, setMatieres] = useState([]);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    matiere_id: '',
    titre: '',
    description: '',
    fichier: null,
  });

  useEffect(() => {
    async function verifier() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }

      const { data: profil } = await supabase
        .from('profils').select('role').eq('id', user.id).single();

      if (profil?.role === 'admin') {
        setEstAdmin(true);
        const { data: mats } = await supabase
          .from('matieres').select('*').order('code');
        setMatieres(mats || []);
      } else {
        router.push('/');
      }
      setVerifie(true);
    }
    verifier();
  }, []);

  async function uploader(e) {
    e.preventDefault();
    if (!form.fichier) return setMessage('❌ Choisis un fichier PDF');
    if (form.fichier.type !== 'application/pdf') return setMessage('❌ Seuls les PDF sont acceptés');
    if (form.fichier.size > 10 * 1024 * 1024) return setMessage('❌ Fichier trop lourd (max 10 Mo)');

    setUploading(true);
    setMessage('');

    const nomFichier = `${Date.now()}_${form.fichier.name.replace(/\s/g, '_')}`;

    const { error: uploadError } = await supabase.storage
      .from('cours-pdf')
      .upload(nomFichier, form.fichier);

    if (uploadError) {
      setUploading(false);
      return setMessage('❌ ' + uploadError.message);
    }

    const { data: publicUrl } = supabase.storage
      .from('cours-pdf')
      .getPublicUrl(nomFichier);

    const { error: dbError } = await supabase.from('cours').insert({
      matiere_id: Number(form.matiere_id),
      titre: form.titre,
      description: form.description,
      fichier_pdf: publicUrl.publicUrl,
    });

    setUploading(false);

    if (dbError) return setMessage('❌ ' + dbError.message);

    setMessage('✅ Cours ajouté avec succès !');
    setForm({ matiere_id: '', titre: '', description: '', fichier: null });
  }

  if (!verifie) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <p className="cyber-sub">Vérification des droits...</p>
        </div>
      </>
    );
  }

  if (!estAdmin) {
    return (
      <>
        <div className="cyber-bg"></div>
        <div className="cyber-container">
          <h1 className="cyber-title">⛔ ACCÈS REFUSÉ</h1>
          <p className="cyber-sub">Réservé aux administrateurs</p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="cyber-bg"></div>

      <div className="cyber-container">
        <h1 className="cyber-title">📤 AJOUTER UN COURS</h1>
        <p className="cyber-sub">Envoie un PDF pour une matière</p>

        {message && (
          <div
            className="cyber-feedback"
            style={{
              background: message.startsWith('✅')
                ? 'rgba(16,185,129,0.2)'
                : 'rgba(239,68,68,0.2)',
              border: `1px solid ${message.startsWith('✅') ? '#10b981' : '#ef4444'}`,
              marginBottom: 20,
            }}
          >
            <h4>{message}</h4>
          </div>
        )}

        <form onSubmit={uploader} className="cyber-question-card" style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <select
            value={form.matiere_id}
            onChange={(e) => setForm({ ...form, matiere_id: e.target.value })}
            required
            style={selectStyle}
          >
            <option value="">-- Choisir une matière --</option>
            {matieres.map((m) => (
              <option key={m.id} value={m.id}>
                {m.code} — {m.nom}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Titre du cours"
            value={form.titre}
            onChange={(e) => setForm({ ...form, titre: e.target.value })}
            required
            style={inputStyle}
          />

          <textarea
            placeholder="Description (optionnel)"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={inputStyle}
          />

          <input
            type="file"
            accept="application/pdf"
            onChange={(e) => setForm({ ...form, fichier: e.target.files[0] })}
            required
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={uploading}
            className="cyber-next-btn"
            style={{ width: '100%' }}
          >
            {uploading ? '⏳ Envoi...' : '📤 Envoyer le PDF'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 30 }}>
          <Link href="/admin" className="cyber-next-btn" style={{ textDecoration: 'none' }}>
            ← Retour à l&apos;admin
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
  width: '100%',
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