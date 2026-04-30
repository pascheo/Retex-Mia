const express = require('express');
const { PrismaClient } = require('@prisma/client');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/directions
router.get('/directions', async (req, res) => {
  try {
    const directions = await prisma.direction.findMany({
      select: { id: true, nom: true },
      orderBy: { nom: 'asc' },
    });
    res.json(directions);
  } catch (err) {
    console.error('[API] GET /directions error:', err.message);
    res.status(500).json({ error: 'Impossible de récupérer les directions.' });
  }
});

// POST /api/reponses
router.post('/reponses', async (req, res) => {
  const { nom, prenom, directionId, casUsages } = req.body;

  if (!nom || !prenom || !directionId || !Array.isArray(casUsages) || casUsages.length === 0) {
    return res.status(400).json({ error: 'Données manquantes ou invalides.' });
  }

  if (casUsages.length > 5) {
    return res.status(400).json({ error: 'Maximum 5 cas d\'usage autorisés.' });
  }

  try {
    // Check direction exists
    const direction = await prisma.direction.findUnique({ where: { id: Number(directionId) } });
    if (!direction) {
      return res.status(400).json({ error: 'Direction introuvable.' });
    }

    // Create respondent
    const repondant = await prisma.repondant.create({
      data: {
        nom: nom.trim(),
        prenom: prenom.trim(),
        directionId: Number(directionId),
      },
    });

    // Create one Reponse per cas usage
    const createdReponses = [];
    for (const cas of casUsages) {
      const reponse = await prisma.reponse.create({
        data: {
          repondantId: repondant.id,
          directionId: Number(directionId),
          casUsage: cas.casUsage || '',
          a1_adequation: cas.a1_adequation ? Number(cas.a1_adequation) : null,
          a2_richesse: cas.a2_richesse ? Number(cas.a2_richesse) : null,
          a3_valeur: cas.a3_valeur ? Number(cas.a3_valeur) : null,
          a_commentaire: cas.a_commentaire || null,
          b1_prise_en_main: cas.b1_prise_en_main ? Number(cas.b1_prise_en_main) : null,
          b2_ergonomie: cas.b2_ergonomie ? Number(cas.b2_ergonomie) : null,
          b3_rapidite: cas.b3_rapidite ? Number(cas.b3_rapidite) : null,
          b_commentaire: cas.b_commentaire || null,
          c1_precision: cas.c1_precision ? Number(cas.c1_precision) : null,
          c2_pertinence: cas.c2_pertinence ? Number(cas.c2_pertinence) : null,
          c3_cas_limites: cas.c3_cas_limites ? Number(cas.c3_cas_limites) : null,
          c_commentaire: cas.c_commentaire || null,
          d1_integration_simple: cas.d1_integration_simple ? Number(cas.d1_integration_simple) : null,
          d2_integration_analyse: cas.d2_integration_analyse ? Number(cas.d2_integration_analyse) : null,
          d3_integration_limites: cas.d3_integration_limites ? Number(cas.d3_integration_limites) : null,
          d4_assistant_config: cas.d4_assistant_config ? Number(cas.d4_assistant_config) : null,
          d5_assistant_partage: cas.d5_assistant_partage ? Number(cas.d5_assistant_partage) : null,
          d6_assistant_coherence: cas.d6_assistant_coherence ? Number(cas.d6_assistant_coherence) : null,
          d_commentaire: cas.d_commentaire || null,
          e1_confidentialite: cas.e1_confidentialite ? Number(cas.e1_confidentialite) : null,
          e2_rgpd: cas.e2_rgpd ? Number(cas.e2_rgpd) : null,
          e_commentaire: cas.e_commentaire || null,
          f1_integration_outils: cas.f1_integration_outils ? Number(cas.f1_integration_outils) : null,
          f2_potentiel_adoption: cas.f2_potentiel_adoption ? Number(cas.f2_potentiel_adoption) : null,
          f3_formation: cas.f3_formation ? Number(cas.f3_formation) : null,
          f_commentaire: cas.f_commentaire || null,
          g1_points_positifs: cas.g1_points_positifs || null,
          g2_freins: cas.g2_freins || null,
          g3_hallucinations: cas.g3_hallucinations || null,
          g4_recommandation: cas.g4_recommandation || null,
          g5_autres: cas.g5_autres || null,
        },
      });
      createdReponses.push(reponse.id);
    }

    // Log without personal data
    console.log(
      `[SUBMISSION] ${new Date().toISOString()} | Direction: ${direction.nom} | Cas d'usage: ${casUsages.map(c => c.casUsage).join(', ')}`
    );

    res.status(201).json({
      message: 'Réponses enregistrées avec succès.',
      repondantId: repondant.id,
      reponseIds: createdReponses,
    });
  } catch (err) {
    console.error('[API] POST /reponses error:', err.message);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement des réponses.' });
  }
});

module.exports = router;
