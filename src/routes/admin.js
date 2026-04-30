const express = require('express');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Parser } = require('json2csv');

const authMiddleware = require('../middleware/auth');
const { computeStats } = require('../services/stats');
const { generateRapportDSI, generateRapportDG } = require('../services/claude');
const { buildDocx } = require('../services/docxGenerator');

const router = express.Router();
const prisma = new PrismaClient();

// POST /api/admin/login (public)
router.post('/login', async (req, res) => {
  const { login, password } = req.body;
  if (!login || !password) {
    return res.status(400).json({ error: 'Login et mot de passe requis.' });
  }

  try {
    const admin = await prisma.adminUser.findUnique({ where: { login } });
    if (!admin) {
      return res.status(401).json({ error: 'Identifiants incorrects.' });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Identifiants incorrects.' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'Configuration serveur incorrecte.' });
    }

    const token = jwt.sign(
      { adminId: admin.id, login: admin.login },
      secret,
      { expiresIn: '24h' }
    );

    res.json({ token });
  } catch (err) {
    console.error('[ADMIN] POST /login error:', err.message);
    res.status(500).json({ error: 'Erreur lors de la connexion.' });
  }
});

// All routes below require authentication
router.use(authMiddleware);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await computeStats();
    res.json(stats);
  } catch (err) {
    console.error('[ADMIN] GET /stats error:', err.message);
    res.status(500).json({ error: 'Erreur lors du calcul des statistiques.' });
  }
});

// GET /api/admin/reponses
router.get('/reponses', async (req, res) => {
  try {
    const reponses = await prisma.reponse.findMany({
      include: {
        repondant: { select: { nom: true, prenom: true } },
        direction: { select: { nom: true } },
      },
      orderBy: { soumisLe: 'desc' },
    });
    res.json(reponses);
  } catch (err) {
    console.error('[ADMIN] GET /reponses error:', err.message);
    res.status(500).json({ error: 'Erreur lors de la récupération des réponses.' });
  }
});

// GET /api/admin/reponses/:id
router.get('/reponses/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'ID invalide.' });

  try {
    const reponse = await prisma.reponse.findUnique({
      where: { id },
      include: {
        repondant: { select: { nom: true, prenom: true, createdAt: true } },
        direction: { select: { nom: true } },
      },
    });

    if (!reponse) return res.status(404).json({ error: 'Réponse introuvable.' });
    res.json(reponse);
  } catch (err) {
    console.error('[ADMIN] GET /reponses/:id error:', err.message);
    res.status(500).json({ error: 'Erreur lors de la récupération de la réponse.' });
  }
});

// DELETE /api/admin/reponses/:id
router.delete('/reponses/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: 'ID invalide.' });

  try {
    await prisma.reponse.delete({ where: { id } });
    res.json({ message: 'Réponse supprimée.' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Réponse introuvable.' });
    }
    console.error('[ADMIN] DELETE /reponses/:id error:', err.message);
    res.status(500).json({ error: 'Erreur lors de la suppression.' });
  }
});

// POST /api/admin/rapport/dsi
router.post('/rapport/dsi', async (req, res) => {
  try {
    const stats = await computeStats();
    const allReponses = await prisma.reponse.findMany({
      include: {
        direction: { select: { nom: true } },
      },
    });

    const texte = await generateRapportDSI({ stats, reponses: allReponses });
    const buffer = await buildDocx(texte, 'DSI', stats);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="Rapport_DSI_MIA_${new Date().toISOString().slice(0, 10)}.docx"`);
    res.send(buffer);
  } catch (err) {
    console.error('[ADMIN] POST /rapport/dsi error:', err.message);
    res.status(500).json({ error: 'Erreur lors de la génération du rapport DSI.' });
  }
});

// POST /api/admin/rapport/dg
router.post('/rapport/dg', async (req, res) => {
  try {
    const stats = await computeStats();
    const allReponses = await prisma.reponse.findMany({
      include: {
        direction: { select: { nom: true } },
      },
    });

    const texte = await generateRapportDG({ stats, reponses: allReponses });
    const buffer = await buildDocx(texte, 'DG', stats);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="Rapport_DG_MIA_${new Date().toISOString().slice(0, 10)}.docx"`);
    res.send(buffer);
  } catch (err) {
    console.error('[ADMIN] POST /rapport/dg error:', err.message);
    res.status(500).json({ error: 'Erreur lors de la génération du rapport Direction Générale.' });
  }
});

// GET /api/admin/export/csv
router.get('/export/csv', async (req, res) => {
  try {
    const reponses = await prisma.reponse.findMany({
      include: {
        repondant: { select: { nom: true, prenom: true } },
        direction: { select: { nom: true } },
      },
      orderBy: { soumisLe: 'desc' },
    });

    const rows = reponses.map((r) => ({
      id: r.id,
      soumisLe: r.soumisLe.toISOString(),
      direction: r.direction.nom,
      nom: r.repondant.nom,
      prenom: r.repondant.prenom,
      casUsage: r.casUsage,
      a1_adequation: r.a1_adequation,
      a2_richesse: r.a2_richesse,
      a3_valeur: r.a3_valeur,
      a_commentaire: r.a_commentaire,
      b1_prise_en_main: r.b1_prise_en_main,
      b2_ergonomie: r.b2_ergonomie,
      b3_rapidite: r.b3_rapidite,
      b_commentaire: r.b_commentaire,
      c1_precision: r.c1_precision,
      c2_pertinence: r.c2_pertinence,
      c3_cas_limites: r.c3_cas_limites,
      c_commentaire: r.c_commentaire,
      d1_integration_simple: r.d1_integration_simple,
      d2_integration_analyse: r.d2_integration_analyse,
      d3_integration_limites: r.d3_integration_limites,
      d4_assistant_config: r.d4_assistant_config,
      d5_assistant_partage: r.d5_assistant_partage,
      d6_assistant_coherence: r.d6_assistant_coherence,
      d_commentaire: r.d_commentaire,
      e1_confidentialite: r.e1_confidentialite,
      e2_rgpd: r.e2_rgpd,
      e_commentaire: r.e_commentaire,
      f1_integration_outils: r.f1_integration_outils,
      f2_potentiel_adoption: r.f2_potentiel_adoption,
      f3_formation: r.f3_formation,
      f_commentaire: r.f_commentaire,
      g1_points_positifs: r.g1_points_positifs,
      g2_freins: r.g2_freins,
      g3_hallucinations: r.g3_hallucinations,
      g4_recommandation: r.g4_recommandation,
      g5_autres: r.g5_autres,
    }));

    const parser = new Parser({ delimiter: ';' });
    const csv = parser.parse(rows);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="Export_MIA_${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send('\uFEFF' + csv); // BOM for Excel UTF-8
  } catch (err) {
    console.error('[ADMIN] GET /export/csv error:', err.message);
    res.status(500).json({ error: 'Erreur lors de l\'export CSV.' });
  }
});

module.exports = router;
