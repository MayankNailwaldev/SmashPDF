const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const XLSX = require('xlsx');

(async () => {
  const outDir = path.resolve(__dirname, '..');
  // generate DOCX
  const zip = new JSZip();
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n  <Default Extension="xml" ContentType="application/xml"/>\n  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>\n</Types>`);
  zip.folder('_rels').file('.rels', `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>\n</Relationships>`);
  const word = zip.folder('word');
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">\n  <w:body>\n    <w:p><w:r><w:t xml:space=\"preserve\">Hello sample DOCX file for SmashPDF tests.\nThis is a second line.\n\nNew paragraph here.</w:t></w:r></w:p>\n    <w:sectPr>\n      <w:pgSz w:w=\"11906\" w:h=\"16838\"/>\n      <w:pgMar w:top=\"1440\" w:right=\"1440\" w:bottom=\"1440\" w:left=\"1440\"/>\n    </w:sectPr>\n  </w:body>\n</w:document>`;
  word.file('document.xml', documentXml);
  word.folder('_rels').file('document.xml.rels', `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  <Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"document.xml\"/>\n</Relationships>`);
  const content = await zip.generateAsync({ type: 'nodebuffer' });
  const docxPath = path.join(outDir, 'test-sample.docx');
  fs.writeFileSync(docxPath, content);
  console.log('Written', docxPath);

  // generate XLSX
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([
    ['Header 1', 'Header 2', 'Header 3'],
    ['Row1 Col1', 'Row1 Col2', 'Row1 Col3'],
    ['Row2 Col1', 'Row2 Col2', 'Row2 Col3']
  ]);
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  const xlsxPath = path.join(outDir, 'test-sample.xlsx');
  XLSX.writeFile(wb, xlsxPath);
  console.log('Written', xlsxPath);
})();