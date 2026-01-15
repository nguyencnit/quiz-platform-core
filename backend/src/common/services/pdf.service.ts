import { Injectable, Logger } from '@nestjs/common';
import PDFDocument from 'pdfkit';
import { ExamSession } from '../../modules/exam-sessions/entities/exam-session.entity';

@Injectable()
export class PdfService {
  private readonly logger = new Logger(PdfService.name);

  async generateExamReport(session: ExamSession): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ margin: 50, size: 'A4' });
        const buffers: Buffer[] = [];

        doc.on('data', (buffer: Buffer) => buffers.push(buffer));
        doc.on('end', () => resolve(Buffer.concat(buffers)));
        doc.on('error', (err: any) => {
            this.logger.error('PDF Generation Error', err);
            reject(err);
        });

        // Header
        doc.fontSize(20).text('Exam Report', { align: 'center' });
        doc.moveDown();

        // Exam Info
        doc.fontSize(12).text(`Exam: ${this.sanitizeText(session.quiz?.title || session.mode)}`);
        doc.text(`Date: ${session.endTime ? session.endTime.toLocaleDateString() : 'N/A'}`);
        doc.text(`Score: ${session.score}/${session.totalQuestions} (${Math.round((session.score / session.totalQuestions) * 100)}%)`);
        doc.text(`Status: ${session.score / session.totalQuestions >= 0.72 ? 'PASSED' : 'FAILED'}`);
        doc.moveDown();
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        // Questions
        session.userAnswers.forEach((ua, index) => {
            const question = ua.question;
            if (!question) return;

            // Question Title
            doc.fontSize(12).font('Helvetica-Bold').text(`Q${index + 1}: ${this.sanitizeText(question.content)}`);
            doc.moveDown(0.5);

            // Options
            if (question.options) {
                question.options.forEach((opt, optIndex) => {
                    const label = String.fromCharCode(65 + optIndex);
                    let prefix = '[ ]';
                    let color = 'black';

                    const isSelected = ua.selectedOption?.id === opt.id;
                    const isOptCorrect = opt.isCorrect;

                    if (isSelected) prefix = '[x]';
                    
                    if (isSelected && isOptCorrect) color = 'green';
                    else if (isSelected && !isOptCorrect) color = 'red';
                    else if (!isSelected && isOptCorrect) color = 'green';

                    doc.fontSize(10).font('Helvetica').fillColor(color)
                       .text(`${prefix} ${label}. ${this.sanitizeText(opt.content)}`);
                });
            }
            
            // Reset color
            doc.fillColor('black');
            doc.moveDown(0.5);

            // Explanation
            if (question.explanation) {
                doc.fontSize(10).font('Helvetica-Oblique').text(`Explanation: ${this.sanitizeText(question.explanation)}`);
            }

            doc.moveDown();
            doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke().moveDown();
        });

        doc.end();
      } catch (error) {
          this.logger.error('PDF Service Error', error);
          reject(error);
      }
    });
  }

  private sanitizeText(text: string): string {
      if (!text) return '';
      return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d").replace(/Đ/g, "D")
        .replace(/[^\x00-\x7F]/g, "");
  }
}