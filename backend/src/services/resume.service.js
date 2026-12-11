import pdfParse from 'pdf-parse';

export async function extractResumeText(file) {
  if (!file) return '';
  if (file.mimetype === 'text/plain') return file.buffer.toString('utf8');
  if (file.mimetype === 'application/pdf') {
    const parsed = await pdfParse(file.buffer);
    return parsed.text;
  }
  return '';
}
