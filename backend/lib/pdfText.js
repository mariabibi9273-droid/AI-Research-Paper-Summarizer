const { PDFParse } = require('pdf-parse');

/**
 * Extracts plain text and PDF metadata from a PDF buffer.
 * Shared by the file-upload route and DOI/URL imports so both paths behave the same.
 */
async function extractPdf(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const textResult = await parser.getText({ pageJoiner: '' });
    const info = await parser.getInfo();
    return {
      text: (textResult.text || '').replace(/\u0000/g, '').trim(),
      info: info || {},
    };
  } finally {
    await parser.destroy();
  }
}

module.exports = { extractPdf };
