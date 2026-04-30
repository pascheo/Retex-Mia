const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function avg(values) {
  const filtered = values.filter((v) => v !== null && v !== undefined);
  if (filtered.length === 0) return null;
  return Math.round((filtered.reduce((a, b) => a + b, 0) / filtered.length) * 100) / 100;
}

function sectionAvg(reponse, fields) {
  const vals = fields.map((f) => reponse[f]).filter((v) => v !== null && v !== undefined);
  return vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

const SECTION_FIELDS = {
  A: ['a1_adequation', 'a2_richesse', 'a3_valeur'],
  B: ['b1_prise_en_main', 'b2_ergonomie', 'b3_rapidite'],
  C: ['c1_precision', 'c2_pertinence', 'c3_cas_limites'],
  D: ['d1_integration_simple', 'd2_integration_analyse', 'd3_integration_limites', 'd4_assistant_config', 'd5_assistant_partage', 'd6_assistant_coherence'],
  E: ['e1_confidentialite', 'e2_rgpd'],
  F: ['f1_integration_outils', 'f2_potentiel_adoption', 'f3_formation'],
};

function analyseRecommandation(text) {
  if (!text) return 'neutre';
  const lower = text.toLowerCase();
  const positiveWords = ['oui', 'recommande', 'favorable', 'absolument', 'certainement', 'déployer', 'adopter', 'pour', 'positif'];
  const negativeWords = ['non', 'contre', 'réticent', 'réticence', 'pas prêt', 'trop tôt', 'insuffisant', 'négatif'];
  let pos = 0;
  let neg = 0;
  for (const w of positiveWords) if (lower.includes(w)) pos++;
  for (const w of negativeWords) if (lower.includes(w)) neg++;
  if (pos > neg) return 'favorable';
  if (neg > pos) return 'défavorable';
  return 'neutre';
}

async function computeStats() {
  const [allRepondants, allReponses, allDirections] = await Promise.all([
    prisma.repondant.findMany({ select: { id: true, directionId: true } }),
    prisma.reponse.findMany({
      include: { direction: { select: { nom: true } } },
      orderBy: { soumisLe: 'desc' },
    }),
    prisma.direction.findMany({ select: { id: true, nom: true } }),
  ]);

  // Global averages per section
  const moyennesGlobales = {};
  for (const [section, fields] of Object.entries(SECTION_FIELDS)) {
    const allVals = [];
    for (const r of allReponses) {
      for (const f of fields) {
        if (r[f] !== null && r[f] !== undefined) allVals.push(r[f]);
      }
    }
    moyennesGlobales[section] = avg(allVals);
  }

  // Global average across all sections
  const allSectionAvgs = Object.values(moyennesGlobales).filter((v) => v !== null);
  moyennesGlobales.globale = allSectionAvgs.length > 0
    ? Math.round((allSectionAvgs.reduce((a, b) => a + b, 0) / allSectionAvgs.length) * 100) / 100
    : null;

  // Averages by direction
  const directionMap = {};
  for (const r of allReponses) {
    const nom = r.direction.nom;
    if (!directionMap[nom]) directionMap[nom] = [];
    directionMap[nom].push(r);
  }

  const moyennesParDirection = Object.entries(directionMap).map(([nom, reponses]) => {
    const sectionAvgs = {};
    for (const [section, fields] of Object.entries(SECTION_FIELDS)) {
      const vals = [];
      for (const r of reponses) {
        for (const f of fields) {
          if (r[f] !== null && r[f] !== undefined) vals.push(r[f]);
        }
      }
      sectionAvgs[section] = avg(vals);
    }
    const allAvgs = Object.values(sectionAvgs).filter((v) => v !== null);
    return {
      direction: nom,
      nbReponses: reponses.length,
      moyennes: sectionAvgs,
      globale: allAvgs.length > 0
        ? Math.round((allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length) * 100) / 100
        : null,
    };
  });

  // Averages by cas usage
  const casUsageMap = {};
  for (const r of allReponses) {
    const cu = r.casUsage;
    if (!casUsageMap[cu]) casUsageMap[cu] = [];
    casUsageMap[cu].push(r);
  }

  const moyennesParCasUsage = Object.entries(casUsageMap).map(([casUsage, reponses]) => {
    const sectionAvgs = {};
    for (const [section, fields] of Object.entries(SECTION_FIELDS)) {
      const vals = [];
      for (const r of reponses) {
        for (const f of fields) {
          if (r[f] !== null && r[f] !== undefined) vals.push(r[f]);
        }
      }
      sectionAvgs[section] = avg(vals);
    }
    return { casUsage, nbReponses: reponses.length, moyennes: sectionAvgs };
  });

  // Latest submissions
  const dernieresReponses = allReponses.slice(0, 10).map((r) => ({
    id: r.id,
    direction: r.direction.nom,
    casUsage: r.casUsage,
    soumisLe: r.soumisLe,
  }));

  // Taux de recommandation
  const recommandations = allReponses.map((r) => analyseRecommandation(r.g4_recommandation));
  const nbFavorable = recommandations.filter((v) => v === 'favorable').length;
  const nbDefavorable = recommandations.filter((v) => v === 'défavorable').length;
  const nbNeutre = recommandations.filter((v) => v === 'neutre').length;

  // Unique directions represented
  const directionIds = new Set(allRepondants.map((r) => r.directionId));

  return {
    totalRepondants: allRepondants.length,
    totalReponses: allReponses.length,
    directionsRepresentees: directionIds.size,
    moyennesGlobales,
    moyennesParDirection,
    moyennesParCasUsage,
    dernieresReponses,
    recommandations: { favorable: nbFavorable, defavorable: nbDefavorable, neutre: nbNeutre },
  };
}

module.exports = { computeStats };
