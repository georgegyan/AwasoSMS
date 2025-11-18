const db = require('../config/db');
const { sendEmail, sendSMS } = require('../utils/notifications');

exports.getFees = (req, res) => {
    const sql = 'SELECT * FROM fees';
    db.query(sql, (err, fees) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(fees);
    });
};

// Export a helper to generate a PDF Buffer for a payment object
exports.generatePdfBufferForPayment = (payment) => {
    // replicate same generation used in generateReceiptPDF
    return new Promise((resolve, reject) => {
        try {
            const PDFDocument = require('pdfkit');
            const { PassThrough } = require('stream');
            const stream = new PassThrough();
            const chunks = [];
            stream.on('data', c => chunks.push(c));
            stream.on('end', () => resolve(Buffer.concat(chunks)));
            stream.on('error', reject);

            const doc = new PDFDocument({ size: 'A4', margin: 50 });
            doc.pipe(stream);

            const fmtCurrency = (v) => new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS', maximumFractionDigits: 2 }).format(v || 0);
            const fmtDate = (d) => {
                try { return new Date(d).toLocaleDateString('en-GB'); } catch (e) { return d || '' }
            };

            const schoolName = process.env.SCHOOL_NAME || 'Awaso Academy International';
            const schoolAddress = process.env.SCHOOL_ADDRESS || 'P.O. Box 123, Awaso';
            const schoolPhone = process.env.SCHOOL_PHONE || '';

            doc.fontSize(18).font('Helvetica-Bold').text(schoolName, { align: 'center' });
            if (schoolAddress) doc.fontSize(10).font('Helvetica').text(schoolAddress, { align: 'center' });
            if (schoolPhone) doc.fontSize(10).text(`Tel: ${schoolPhone}`, { align: 'center' });
            doc.moveDown(1);

            doc.fontSize(14).font('Helvetica-Bold').text('Fee Payment Receipt', { align: 'center' });
            doc.moveDown(1);

            const receiptNo = payment.receipt_number || `#${payment.id}`;
            doc.fontSize(11).font('Helvetica').text(`Receipt No: ${receiptNo}`);
            doc.text(`Payment ID: ${payment.id}`);
            doc.text(`Date: ${fmtDate(payment.payment_date || new Date())}`);
            doc.moveDown(0.5);

            doc.fontSize(12).font('Helvetica-Bold').text('Payer Details');
            doc.moveDown(0.2);
            doc.fontSize(11).font('Helvetica').text(`Student: ${payment.first_name || ''} ${payment.last_name || ''}`);
            if (payment.guardian_name) doc.text(`Guardian: ${payment.guardian_name}`);
            if (payment.guardian_phone) doc.text(`Phone: ${payment.guardian_phone}`);
            if (payment.guardian_email) doc.text(`Email: ${payment.guardian_email}`);
            doc.moveDown(0.5);

            const startX = doc.x;
            const startY = doc.y;
            const boxWidth = 400;
            const boxHeight = 80;
            doc.save().rect(startX, startY, boxWidth, boxHeight).stroke();

            const labelX = startX + 10;
            let labelY = startY + 8;
            doc.font('Helvetica-Bold').fontSize(11).text('Description', labelX, labelY);
            doc.text('Amount', labelX + 250, labelY);
            labelY += 18;
            doc.font('Helvetica').fontSize(11).text('Amount Paid', labelX, labelY);
            doc.text(fmtCurrency(payment.amount_paid), labelX + 250, labelY);
            labelY += 16;
            doc.text('Class Fee', labelX, labelY);
            doc.text(fmtCurrency(payment.class_fee || 0), labelX + 250, labelY);
            labelY += 16;
            const remaining = (payment.class_fee || 0) - payment.amount_paid;
            doc.font('Helvetica-Bold').text('Remaining', labelX, labelY);
            doc.text(fmtCurrency(remaining), labelX + 250, labelY);
            doc.restore();

            doc.moveDown(6);
            doc.fontSize(11).font('Helvetica').text('Thank you for your payment.', { align: 'left' });
            doc.moveDown(2);
            doc.text('__________________________', { continued: false });
            doc.text('  Authorized Signature', { align: 'left' });

            doc.end();
        } catch (e) { reject(e); }
    });
};

exports.createFee = (req, res) => {
    const { class_id, term, amount } = req.body;
    if (!class_id || !amount) return res.status(400).json({ error: 'class_id and amount are required' });
    const sql = 'INSERT INTO fees (class_id, term, amount) VALUES (?, ?, ?)';
    db.query(sql, [class_id, term || '1st Term', amount], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId });
    });
};

exports.payFee = (req, res) => {
    const { student_id, amount_paid } = req.body;
    if (!student_id || !amount_paid) return res.status(400).json({ error: 'student_id and amount_paid are required' });

    const receipt_number = 'REC-' + Date.now();

    const studentSql = 'SELECT first_name, last_name, guardian_name, guardian_phone, guardian_email, class_id FROM students WHERE id = ?';
    db.query(studentSql, [student_id], (err, students) => {
        if (err) return res.status(500).json({ error: err.message });
        if (students.length === 0) return res.status(404).json({ error: 'Student not found' });

        const student = students[0];
        const feeSql = 'SELECT amount FROM fees WHERE class_id = ? LIMIT 1';
        db.query(feeSql, [student.class_id], (err, feeResult) => {
            const classFee = feeResult[0]?.amount || 0;
            const remaining = classFee - amount_paid;

            const sql = 'INSERT INTO fee_payments (student_id, amount_paid, payment_date, receipt_number) VALUES (?, ?, CURDATE(), ?)';
            db.query(sql, [student_id, amount_paid, receipt_number], (err2, result) => {
                if (err2) return res.status(500).json({ error: err2.message });

                // send notifications (best-effort)
                const message = `Hi ${student.guardian_name || 'Parent'}, payment of GHC ${amount_paid} received for ${student.first_name}. Remaining: GHC ${remaining}.`;
                if (student.guardian_email) sendEmail(student.guardian_email, 'Fee Payment Confirmation', message);
                if (student.guardian_phone) sendSMS(student.guardian_phone, message);

                res.status(201).json({ payment_id: result.insertId, receipt_number });
            });
        });
    });
};

exports.generateReceiptPDF = (req, res) => {
    const paymentId = req.params.payment_id;
    const sql = `SELECT fp.*, s.first_name, s.last_name, s.guardian_name, s.guardian_email, s.guardian_phone, f.amount as class_fee
                 FROM fee_payments fp
                 JOIN students s ON fp.student_id = s.id
                 LEFT JOIN fees f ON s.class_id = f.class_id
                 WHERE fp.id = ? LIMIT 1`;

    db.query(sql, [paymentId], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!results || results.length === 0) return res.status(404).json({ error: 'Payment not found' });

        const p = results[0];
        // generate PDF receipt (improved layout)
        // Use helper to produce a buffer so other features (ZIP export) can reuse it
        const generatePdfBuffer = (payment) => {
            return new Promise((resolve, reject) => {
                try {
                    const PDFDocument = require('pdfkit');
                    const { PassThrough } = require('stream');
                    const stream = new PassThrough();
                    const chunks = [];
                    stream.on('data', c => chunks.push(c));
                    stream.on('end', () => resolve(Buffer.concat(chunks)));
                    stream.on('error', reject);

                    const doc = new PDFDocument({ size: 'A4', margin: 50 });
                    doc.pipe(stream);

                    const fmtCurrency = (v) => new Intl.NumberFormat('en-GH', { style: 'currency', currency: 'GHS', maximumFractionDigits: 2 }).format(v || 0);
                    const fmtDate = (d) => {
                        try { return new Date(d).toLocaleDateString('en-GB'); } catch (e) { return d || '' }
                    };

                    const schoolName = process.env.SCHOOL_NAME || 'Awaso Academy International';
                    const schoolAddress = process.env.SCHOOL_ADDRESS || 'P.O. Box 123, Awaso';
                    const schoolPhone = process.env.SCHOOL_PHONE || '';

                    doc.fontSize(18).font('Helvetica-Bold').text(schoolName, { align: 'center' });
                    if (schoolAddress) doc.fontSize(10).font('Helvetica').text(schoolAddress, { align: 'center' });
                    if (schoolPhone) doc.fontSize(10).text(`Tel: ${schoolPhone}`, { align: 'center' });
                    doc.moveDown(1);

                    doc.fontSize(14).font('Helvetica-Bold').text('Fee Payment Receipt', { align: 'center' });
                    doc.moveDown(1);

                    const receiptNo = payment.receipt_number || `#${payment.id}`;
                    doc.fontSize(11).font('Helvetica').text(`Receipt No: ${receiptNo}`);
                    doc.text(`Payment ID: ${payment.id}`);
                    doc.text(`Date: ${fmtDate(payment.payment_date || new Date())}`);
                    doc.moveDown(0.5);

                    doc.fontSize(12).font('Helvetica-Bold').text('Payer Details');
                    doc.moveDown(0.2);
                    doc.fontSize(11).font('Helvetica').text(`Student: ${payment.first_name || ''} ${payment.last_name || ''}`);
                    if (payment.guardian_name) doc.text(`Guardian: ${payment.guardian_name}`);
                    if (payment.guardian_phone) doc.text(`Phone: ${payment.guardian_phone}`);
                    if (payment.guardian_email) doc.text(`Email: ${payment.guardian_email}`);
                    doc.moveDown(0.5);

                    const startX = doc.x;
                    const startY = doc.y;
                    const boxWidth = 400;
                    const boxHeight = 80;
                    doc.save().rect(startX, startY, boxWidth, boxHeight).stroke();

                    const labelX = startX + 10;
                    let labelY = startY + 8;
                    doc.font('Helvetica-Bold').fontSize(11).text('Description', labelX, labelY);
                    doc.text('Amount', labelX + 250, labelY);
                    labelY += 18;
                    doc.font('Helvetica').fontSize(11).text('Amount Paid', labelX, labelY);
                    doc.text(fmtCurrency(payment.amount_paid), labelX + 250, labelY);
                    labelY += 16;
                    doc.text('Class Fee', labelX, labelY);
                    doc.text(fmtCurrency(payment.class_fee || 0), labelX + 250, labelY);
                    labelY += 16;
                    const remaining = (payment.class_fee || 0) - payment.amount_paid;
                    doc.font('Helvetica-Bold').text('Remaining', labelX, labelY);
                    doc.text(fmtCurrency(remaining), labelX + 250, labelY);
                    doc.restore();

                    doc.moveDown(6);
                    doc.fontSize(11).font('Helvetica').text('Thank you for your payment.', { align: 'left' });
                    doc.moveDown(2);
                    doc.text('__________________________', { continued: false });
                    doc.text('  Authorized Signature', { align: 'left' });

                    doc.end();
                } catch (e) {
                    reject(e);
                }
            });
        };

        // stream PDF to response using helper
        generatePdfBuffer(p).then(buffer => {
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=receipt-${p.receipt_number || p.id}.pdf`);
            res.send(buffer);
        }).catch(err => res.status(500).json({ error: 'Failed to generate PDF' }));
    });
};
