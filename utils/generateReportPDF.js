const PDFDocument = require('pdfkit');
const fs = require('fs');

function drawTable(doc, headers, rows, options = {}) {
    const startX = options.x || doc.x || 50;
    let startY = options.y || doc.y || 150;
    const columnWidths = options.columnWidths || [];
    const rowHeight = options.rowHeight || 20;
    const padding = options.padding || 6;

    const totalCols = headers.length;
    const availableWidth = (doc.page.width - doc.page.margins.left - doc.page.margins.right) - (startX - doc.page.margins.left);

    // fallback widths if not provided
    const widths = columnWidths.length === totalCols
        ? columnWidths
        : Array.from({ length: totalCols }, () => Math.floor(availableWidth / totalCols));

    // Header
    doc.font('Helvetica-Bold').fontSize(10).fillColor('#000');
    let x = startX;
    headers.forEach((h, i) => {
        const w = widths[i];
        // header background
        doc.rect(x, startY, w, rowHeight).fill('#F0F0F0').stroke('#000');
        doc.fillColor('#000').text(String(h), x + padding, startY + padding, { width: w - padding * 2, align: 'left' });
        x += w;
    });
    startY += rowHeight;

    // Rows
    doc.font('Helvetica').fontSize(10).fillColor('#000');
    rows.forEach((row) => {
        x = startX;
        row.forEach((cell, i) => {
            const w = widths[i];
            // cell border
            doc.rect(x, startY, w, rowHeight).stroke('#000');
            doc.text(cell === null || cell === undefined ? '' : String(cell), x + padding, startY + padding, { width: w - padding * 2, align: 'left' });
            x += w;
        });
        startY += rowHeight;

        // add page if needed
        if (startY + rowHeight > doc.page.height - doc.page.margins.bottom) {
            doc.addPage();
            startY = doc.page.margins.top;
        }
    });
}

exports.generateTerminalReport = (data, filepath) => {
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filepath);
    doc.pipe(stream);

    doc.fontSize(20).text('Awaso Academy International', { align: 'center' });
    doc.moveDown();
    doc.fontSize(16).text(`Terminal Report - ${data.student.first_name} ${data.student.last_name}`);
    doc.moveDown();

    doc.text(`Class: ${data.student.class_id}`);
    doc.moveDown();

    const headers = ['Subject', 'Score', 'Grade', 'Remark'];
    const rows = (data.scores || []).map(s => [s.subject_name, s.score, s.grade, s.remark]);
    drawTable(doc, headers, rows, { x: doc.x, y: doc.y, columnWidths: [200, 60, 70, 160], rowHeight: 20 });

    doc.end();

    return new Promise((resolve, reject) => {
        stream.on('finish', () => resolve(filepath));
        stream.on('error', (err) => reject(err));
    });
};