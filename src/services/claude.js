const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Tu es un expert en analyse de retours d'expérience pour les administrations publiques françaises.
Tu travailles pour la DSI du Conseil Départemental des Yvelines (CD78) dans le cadre du POC MIA Artemia.
Tu produis des rapports professionnels, structurés, en français, avec un style institutionnel.
Tu utilises la syntaxe Markdown pour structurer tes rapports (# pour les titres, ## pour les sous-titres, ### pour les sections, - pour les listes, | pour les tableaux).
Tu es factuel, précis et objectif. Tu bases tes analyses sur les données statistiques fournies.`;

async function generateRapportDSI(data) {
  const { stats, reponses } = data;

  const verbatims = {
    positifs: reponses.filter((r) => r.g1_points_positifs).map((r) => r.g1_points_positifs).slice(0, 8),
    freins: reponses.filter((r) => r.g2_freins).map((r) => r.g2_freins).slice(0, 8),
    hallucinations: reponses.filter((r) => r.g3_hallucinations).map((r) => r.g3_hallucinations).slice(0, 6),
    recommandations: reponses.filter((r) => r.g4_recommandation).map((r) => r.g4_recommandation).slice(0, 8),
  };

  const prompt = `Tu dois produire un rapport technique DSI complet sur le POC MIA Artemia pour le CD78.

## Données statistiques

${JSON.stringify(stats, null, 2)}

## Verbatims collectés

### Points positifs (extraits)
${verbatims.positifs.map((v, i) => `${i + 1}. "${v}"`).join('\n')}

### Freins identifiés (extraits)
${verbatims.freins.map((v, i) => `${i + 1}. "${v}"`).join('\n')}

### Cas d'hallucinations signalés (extraits)
${verbatims.hallucinations.map((v, i) => `${i + 1}. "${v}"`).join('\n')}

### Recommandations des utilisateurs (extraits)
${verbatims.recommandations.map((v, i) => `${i + 1}. "${v}"`).join('\n')}

---

Génère un rapport DSI complet avec les sections suivantes :

# Rapport Technique DSI — POC MIA Artemia
## Conseil Départemental des Yvelines (CD78)

## 1. Synthèse exécutive
Résumé en 3-4 paragraphes des résultats du POC.

## 2. Méthodologie d'évaluation
Protocole, périmètre, directions participantes, nombre de répondants.

## 3. Analyse par axe d'évaluation

### 3.1. Axe A — Pertinence et adéquation fonctionnelle
Analyse détaillée avec les notes moyennes, points forts et points faibles.

### 3.2. Axe B — Expérience utilisateur
Analyse détaillée.

### 3.3. Axe C — Qualité des réponses IA
Analyse détaillée.

### 3.4. Axe D — Fonctionnalités avancées
Analyse détaillée.

### 3.5. Axe E — Sécurité et conformité RGPD
Analyse détaillée.

### 3.6. Axe F — Intégration et potentiel de déploiement
Analyse détaillée.

## 4. Analyse des verbatims

### 4.1. Points forts identifiés
Liste des points positifs récurrents.

### 4.2. Freins et obstacles
Liste des freins identifiés.

### 4.3. Incidents et hallucinations
Bilan qualitatif des incidents signalés.

## 5. Analyse par direction
Tableau comparatif des résultats par direction.

## 6. Matrice des risques

Tableau avec colonnes : Risque | Probabilité | Impact | Mitigation

Inclure au moins 5 risques : sécurité des données, hallucinations, adoption, formation, gouvernance.

## 7. Recommandations techniques

### 7.1. Recommandations immédiates (0-3 mois)
Liste des actions prioritaires.

### 7.2. Recommandations à moyen terme (3-12 mois)
Liste des actions à planifier.

### 7.3. Pré-requis pour un déploiement
Liste des conditions nécessaires.

## 8. Conclusion et avis technique
Conclusion factuelle et avis de la DSI sur la poursuite ou non du projet.

Utilise obligatoirement des tableaux Markdown pour les données comparatives. Sois précis et cite les chiffres des statistiques fournies.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  return response.content[0].text;
}

async function generateRapportDG(data) {
  const { stats, reponses } = data;

  const recommandationsSample = reponses
    .filter((r) => r.g4_recommandation)
    .map((r) => r.g4_recommandation)
    .slice(0, 5);

  const prompt = `Tu dois produire un rapport de synthèse destiné à la Direction Générale du CD78 sur le POC MIA Artemia.

## Données statistiques

${JSON.stringify(stats, null, 2)}

## Extrait de recommandations utilisateurs
${recommandationsSample.map((v, i) => `${i + 1}. "${v}"`).join('\n')}

---

Génère un rapport de Direction Générale en 2-3 pages A4 maximum, avec un langage non-technique et institutionnel.

# Note de Synthèse — POC MIA Artemia
## Direction Générale — Conseil Départemental des Yvelines (CD78)

## 1. Contexte et objectifs du POC
Rappel du contexte en termes simples (2-3 paragraphes).

## 2. Ce que nous avons testé
Description simple du périmètre : directions impliquées, types d'usages.

## 3. Ce que les agents en retiennent
Synthèse qualitative des retours, avec les points forts et les réserves exprimées.

## 4. Les chiffres clés

Tableau avec les indicateurs essentiels (nombre de participants, note globale, taux de satisfaction, etc.)

## 5. Bilan par grands axes

Tableau synthétique : Axe | Note /4 | Appréciation (Insuffisant / Acceptable / Bon)

## 6. Points de vigilance
Liste des 3-5 points d'attention principaux pour la DG.

## 7. Recommandation de la DSI
Avis clair et tranché : déploiement recommandé / conditionnel / non recommandé, avec les conditions.

## 8. Prochaines étapes proposées
Liste des 3-5 actions concrètes pour la suite.

Le ton doit être accessible à un non-technicien, institutionnel, et factuel. Cite les chiffres clés. Évite le jargon technique.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  return response.content[0].text;
}

module.exports = { generateRapportDSI, generateRapportDG };
