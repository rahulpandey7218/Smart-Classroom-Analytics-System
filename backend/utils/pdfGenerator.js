const PDFDocument = require('pdfkit');

const generateStudentReport = (student, performance, attendance) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const chunks = [];

    doc.on('data', chunk => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).text('Student Performance Report', 50, 50);
    doc.fontSize(14).text(`Name: ${student.name}`, 50, 100);
    doc.text(`Roll No: ${student.rollNo}`, 50, 120);
    doc.text(`Department: ${student.department}`, 50, 140);
    doc.text(`Attendance: ${attendance}%`, 50, 160);
    doc.text(`Grade: ${performance.overallGrade}`, 50, 180);

    doc.end();
  });
};

module.exports = { generateStudentReport };
