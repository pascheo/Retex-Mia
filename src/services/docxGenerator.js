const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  Header,
  Footer,
  PageNumber,
  NumberFormat,
  SectionType,
  convertInchesToTwip,
} = require('docx');

const PRIMARY_COLOR = '1A3C6B';
const FONT = 'Arial';

function makeHeading1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 32, // 16pt
        color: PRIMARY_COLOR,
        font: FONT,
      }),
    ],
  });
}

function makeHeading2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 300, after: 150 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 26, // 13pt
        font: FONT,
      }),
    ],
  });
}

function makeHeading3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 24, // 12pt
        font: FONT,
      }),
    ],
  });
}

function makeNormal(text) {
  if (!text || text.trim() === '') {
    return new Paragraph({ spacing: { after: 100 } });
  }
  return new Paragraph({
    spacing: { after: 160 },
    children: [
      new TextRun({
        text: text.trim(),
        size: 24, // 12pt
        font: FONT,
      }),
    ],
  });
}

function makeBullet(text) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 80 },
    children: [
      new TextRun({
        text: text.trim(),
        size: 24,
        font: FONT,
      }),
    ],
  });
}

function makeTableFromRows(rows) {
  if (rows.length < 2) return null;

  const headerCells = rows[0].map((cell) =>
    new TableCell({
      shading: { fill: PRIMARY_COLOR },
      children: [
        new Paragraph({
          children: [
            new TextRun({
              text: cell.trim(),
              bold: true,
              color: 'FFFFFF',
              size: 20,
              font: FONT,
            }),
          ],
          alignment: AlignmentType.CENTER,
        }),
      ],
    })
  );

  const tableRows = [new TableRow({ children: headerCells, tableHeader: true })];

  for (let i = 1; i < rows.length; i++) {
    const dataCells = rows[i].map((cell) =>
      new TableCell({
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: cell.trim(),
                size: 20,
                font: FONT,
              }),
            ],
          }),
        ],
      })
    );
    tableRows.push(new TableRow({ children: dataCells }));
  }

  return new Table({
    rows: tableRows,
    width: { size: 100, type: WidthType.PERCENTAGE },
  });
}

function parseMarkdown(text) {
  const lines = text.split('\n');
  const elements = [];
  let tableBuffer = [];
  let inTable = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Detect table rows
    if (line.trim().startsWith('|')) {
      // Skip separator rows like |---|---|
      if (/^\|[\s\-|:]+\|$/.test(line.trim())) {
        inTable = true;
        continue;
      }
      const cells = line.trim().split('|').filter((c) => c !== '').map((c) => c.trim());
      tableBuffer.push(cells);
      inTable = true;
      continue;
    } else if (inTable) {
      // Flush table
      if (tableBuffer.length >= 2) {
        const tbl = makeTableFromRows(tableBuffer);
        if (tbl) {
          elements.push(tbl);
          elements.push(new Paragraph({ spacing: { after: 160 } }));
        }
      }
      tableBuffer = [];
      inTable = false;
    }

    if (line.startsWith('### ')) {
      elements.push(makeHeading3(line.slice(4)));
    } else if (line.startsWith('## ')) {
      elements.push(makeHeading2(line.slice(3)));
    } else if (line.startsWith('# ')) {
      elements.push(makeHeading1(line.slice(2)));
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(makeBullet(line.slice(2)));
    } else if (line.trim() === '') {
      elements.push(new Paragraph({ spacing: { after: 80 } }));
    } else {
      elements.push(makeNormal(line));
    }
  }

  // Flush any remaining table
  if (inTable && tableBuffer.length >= 2) {
    const tbl = makeTableFromRows(tableBuffer);
    if (tbl) {
      elements.push(tbl);
      elements.push(new Paragraph({ spacing: { after: 160 } }));
    }
  }

  return elements;
}

function makeStatsTable(stats) {
  const rows = [
    ['Indicateur', 'Valeur'],
    ['Nombre de répondants', String(stats.totalRepondants || 0)],
    ['Nombre de réponses', String(stats.totalReponses || 0)],
    ['Directions représentées', String(stats.directionsRepresentees || 0)],
    ['Note globale /4', stats.moyennesGlobales?.globale != null ? String(stats.moyennesGlobales.globale) : 'N/A'],
    ['Axe A — Pertinence', stats.moyennesGlobales?.A != null ? String(stats.moyennesGlobales.A) : 'N/A'],
    ['Axe B — UX', stats.moyennesGlobales?.B != null ? String(stats.moyennesGlobales.B) : 'N/A'],
    ['Axe C — Qualité', stats.moyennesGlobales?.C != null ? String(stats.moyennesGlobales.C) : 'N/A'],
    ['Axe D — Fonctionnalités avancées', stats.moyennesGlobales?.D != null ? String(stats.moyennesGlobales.D) : 'N/A'],
    ['Axe E — Sécurité', stats.moyennesGlobales?.E != null ? String(stats.moyennesGlobales.E) : 'N/A'],
    ['Axe F — Intégration', stats.moyennesGlobales?.F != null ? String(stats.moyennesGlobales.F) : 'N/A'],
    ['Recommandations favorables', String(stats.recommandations?.favorable || 0)],
    ['Recommandations défavorables', String(stats.recommandations?.defavorable || 0)],
    ['Recommandations neutres', String(stats.recommandations?.neutre || 0)],
  ];
  return makeTableFromRows(rows);
}

async function buildDocx(markdownText, type, stats) {
  const titleText = type === 'DSI'
    ? 'Rapport Technique DSI — POC MIA Artemia'
    : 'Note de Synthèse — Direction Générale — POC MIA Artemia';

  const headerText = `DSI - CD78 | POC MIA Artemia`;
  const footerText = 'DSI — Conseil Départemental des Yvelines (CD78) | POC MIA Artemia | Confidentiel';

  const header = new Header({
    children: [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({
            text: headerText,
            size: 18,
            color: PRIMARY_COLOR,
            font: FONT,
          }),
        ],
        border: {
          bottom: { style: BorderStyle.SINGLE, size: 1, color: PRIMARY_COLOR },
        },
      }),
    ],
  });

  const footer = new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: footerText + ' | Page ',
            size: 16,
            color: '666666',
            font: FONT,
          }),
          new TextRun({
            children: [PageNumber.CURRENT],
            size: 16,
            font: FONT,
          }),
          new TextRun({
            text: ' / ',
            size: 16,
            font: FONT,
          }),
          new TextRun({
            children: [PageNumber.TOTAL_PAGES],
            size: 16,
            font: FONT,
          }),
        ],
        border: {
          top: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' },
        },
      }),
    ],
  });

  const bodyElements = [];

  // Title page header
  bodyElements.push(
    new Paragraph({
      spacing: { before: 800, after: 400 },
      children: [
        new TextRun({
          text: titleText,
          bold: true,
          size: 40,
          color: PRIMARY_COLOR,
          font: FONT,
        }),
      ],
    })
  );

  bodyElements.push(
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: `Document généré le ${new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}`,
          size: 20,
          color: '666666',
          font: FONT,
          italics: true,
        }),
      ],
    })
  );

  bodyElements.push(new Paragraph({ spacing: { after: 400 } }));

  // Stats table for DSI report
  if (type === 'DSI' && stats) {
    bodyElements.push(makeHeading2('Tableau de bord statistique'));
    const statsTable = makeStatsTable(stats);
    if (statsTable) {
      bodyElements.push(statsTable);
      bodyElements.push(new Paragraph({ spacing: { after: 400 } }));
    }
  }

  // Parsed markdown content
  const contentElements = parseMarkdown(markdownText);
  bodyElements.push(...contentElements);

  const doc = new Document({
    numbering: {
      config: [
        {
          reference: 'default-numbering',
          levels: [
            {
              level: 0,
              format: NumberFormat.BULLET,
              text: '\u2022',
              alignment: AlignmentType.LEFT,
              style: {
                paragraph: {
                  indent: { left: convertInchesToTwip(0.5), hanging: convertInchesToTwip(0.25) },
                },
              },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        headers: { default: header },
        footers: { default: footer },
        children: bodyElements,
      },
    ],
  });

  return await Packer.toBuffer(doc);
}

module.exports = { buildDocx };
