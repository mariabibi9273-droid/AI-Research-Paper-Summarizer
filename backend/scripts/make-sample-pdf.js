/**
 * Generates a small text-based sample PDF for manual testing and demos.
 *
 * Usage:
 *   node scripts/make-sample-pdf.js [output-path]
 *
 * Default output: backend/samples/sample-paper.pdf
 */
const fs = require('fs');
const path = require('path');

const outputPath = path.resolve(
  process.argv[2] || path.join(__dirname, '..', 'samples', 'sample-paper.pdf')
);
const customTitle = process.argv[3];
const title = customTitle || 'Deep Learning for Early Detection of Chronic Diseases';
const rawLines = [
  title,
  'Ayesha Khan, Rohan Mehta, Sara Ali',
  'Department of Computer Science, National Institute of Technology',
  '',
  'Abstract',
  'Chronic diseases such as diabetes and cardiovascular disease are a leading cause of death worldwide. Early detection can significantly improve patient outcomes, but traditional screening is expensive and often unavailable in rural clinics. In this work we study deep learning models for early risk prediction using routine clinical data. We train and evaluate convolutional and recurrent networks on a cohort of 18,400 patient records collected over five years. Our best model achieves an area under the curve of 0.91, outperforming the logistic regression baseline by 12 percent. We also show that model explanations based on feature attribution help clinicians trust the predictions. Finally, we discuss deployment challenges in low resource settings and propose a lightweight model that runs on a single CPU.',
  '',
  '1. Introduction',
  'Machine learning has shown strong promise in healthcare analytics. Previous studies report good accuracy for disease prediction, yet most models are trained on small single hospital datasets and are difficult to reproduce. In this paper we address three questions: how well deep models generalize across hospitals, which clinical features matter most, and whether a compact model can match a large one.',
  '',
  '2. Related Work',
  'Early work used logistic regression and decision trees with hand crafted features. More recent studies apply gradient boosting and neural networks to electronic health records. However, few papers report calibration and subgroup performance, which are essential for clinical use.',
  '',
  '3. Methods',
  'We collected de-identified records from three hospitals between 2018 and 2023. Features include age, body mass index, blood pressure, cholesterol, smoking status, and laboratory results. We split the data by hospital to test generalization. Our convolutional model treats laboratory time series as a one dimensional signal, while a gated recurrent unit captures longer term trends. We use cross entropy loss with class weighting and early stopping on a validation split.',
  '',
  '4. Results',
  'The convolutional model reached an AUC of 0.91 and a recall of 0.86 at the chosen operating point. The compact model with 42 thousand parameters reached an AUC of 0.89 while using eight times less memory. Feature attribution showed that blood pressure, age, and cholesterol were the strongest predictors. Calibration error improved after temperature scaling.',
  '',
  '5. Discussion',
  'Our results suggest that deep learning can support early screening when data quality is good. The main limitation is that our cohort covers only three hospitals, so results may not transfer to other populations. Missing values were imputed, which may hide important clinical signals. Future work should validate the model prospectively and study fairness across demographic groups.',
  '',
  '6. Conclusion',
  'Deep learning models can improve early detection of chronic disease using routine clinical data. A lightweight model offers a practical path for deployment in clinics with limited hardware. We release our preprocessing code to support reproducibility.',
  '',
  'References',
  '[1] Chen L, Kumar R. Deep learning for healthcare analytics. J AI Med. 2024.',
  '[2] Wang Y, Lee M. AI applications in medical diagnosis. Nat Med. 2023.',
  '[3] Garcia R, Singh A. Machine learning for disease prediction. IEEE Trans. 2024.',
];

// Wrap long lines to ~88 characters.
const lines = [];
for (const line of rawLines) {
  if (!line) {
    lines.push('');
    continue;
  }
  let current = '';
  for (const word of line.split(' ')) {
    if ((current + ' ' + word).trim().length > 88) {
      lines.push(current.trim());
      current = word;
    } else {
      current = `${current} ${word}`;
    }
  }
  if (current.trim()) lines.push(current.trim());
}

const escaped = (value) => value.replace(/[()\\]/g, '\\$&');

// Paginate: ~46 lines per page (14pt leading starting at y=742).
const PER_PAGE = 46;
const pages = [];
for (let i = 0; i < lines.length; i += PER_PAGE) {
  pages.push(lines.slice(i, i + PER_PAGE));
}

const pageCount = pages.length;
const firstFont = 3 + pageCount * 2;
const regularFont = firstFont;
const boldFont = firstFont + 1;
const infoObj = firstFont + 2;

const contents = pages.map((pageLines) => {
  const ops = pageLines.map((line, index) => {
    const isTitle = line === title;
    const font = isTitle ? '/F2 16' : '/F1 11';
    const y = 742 - index * 14;
    // Trailing space keeps words separated when a parser joins text runs.
    return `1 0 0 1 50 ${y} Tm ${font} Tf (${escaped(line)} ) Tj`;
  });
  return `BT\n${ops.join('\n')}\nET\n`;
});

const objects = [];
objects.push('<< /Type /Catalog /Pages 2 0 R >>');
const pageIds = pages.map((_, index) => 3 + index * 2);
objects.push(`<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`);

pages.forEach((_, index) => {
  const pageId = 3 + index * 2;
  const contentId = pageId + 1;
  objects.push(
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${regularFont} 0 R /F2 ${boldFont} 0 R >> >> >>`
  );
  const stream = contents[index];
  objects.push(`<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`);
});

objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
objects.push(
  `<< /Title (${escaped(title)}) /Author (Ayesha Khan, Rohan Mehta, Sara Ali) /CreationDate (D:20241210090000Z) >>`
);

let pdf = '%PDF-1.4\n';
const offsets = [];
objects.forEach((objectBody, index) => {
  offsets.push(Buffer.byteLength(pdf, 'latin1'));
  pdf += `${index + 1} 0 obj\n${objectBody}\nendobj\n`;
});

const xrefStart = Buffer.byteLength(pdf, 'latin1');
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (const offset of offsets) {
  pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info ${infoObj} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, Buffer.from(pdf, 'latin1'));
console.log(`Sample PDF written to ${outputPath} (${Buffer.byteLength(pdf, 'latin1')} bytes, ${pageCount} pages)`);
