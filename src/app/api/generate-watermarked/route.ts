import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';

// ATENÇÃO: Em produção, substitua a autenticação simples pela sua
// camada de auth (cookies / JWT / NextAuth / etc.). Aqui só há uma
// checagem de placeholder.

export async function POST(req: NextRequest) {
  const { userId, name, email, cpf, pdfFilePath } = await req.json();

  if (!userId || !name || !pdfFilePath) {
    return NextResponse.json({ error: 'userId, name, and pdfFilePath are required' }, { status: 400 });
  }

  // CARREGUE O PDF BASE (ex: public/Livi Skov - Estações Espirituais.pdf)
  // Ajuste o caminho para o local onde guarda os PDFs originais (S3, public, etc.)
  const absolutePdfPath = path.join(process.cwd(), 'public', pdfFilePath);
  
  if (!fs.existsSync(absolutePdfPath)) {
    return NextResponse.json({ error: `PDF file not found at ${pdfFilePath}` }, { status: 404 });
  }

  const basePdfBytes = fs.readFileSync(absolutePdfPath);

  // CARACTERÍSTICAS DA WATERMARK (ajuste conforme quiser)
  const displayCpf = cpf ? `CPF: ***.***.${String(cpf).slice(-6)}` : undefined;
  const lines = [
    `Nome: ${name}`,
    `ID: ${userId}`,
    `Email: ${email || '—'}`,
  ];
  if (displayCpf) lines.push(displayCpf);

  try {
    const pdfDoc = await PDFDocument.load(basePdfBytes);
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

    for (const page of pdfDoc.getPages()) {
      const { width, height } = page.getSize();

      // montar string única que aparecerá repetida na página
      const watermarkText = lines.join('  —  ');

      // parâmetros: espaçamento entre linhas, tamanho da fonte, rotação
      const fontSize = Math.max(20, Math.floor(Math.min(width, height) / 14));
      const xStart = -width; // começar fora da página para cobrir melhor
      const yStep = fontSize * 6;

      // repetição em colunas/linhas para cobrir a área
      for (let x = xStart; x < width * 2; x += fontSize * 14) {
        for (let y = -height; y < height * 2; y += yStep) {
          page.drawText(watermarkText, {
            x,
            y,
            size: fontSize,
            font: helveticaFont,
            rotate: degrees(-30),
            // PDF-Lib não expõe alpha diretamente nas cores; use cor muito clara.
            color: rgb(0.7, 0.7, 0.7),
            opacity: 0.18 as any, // opcional: algumas versões aceitam; se não, será ignorado
            xSkew: 0,
            ySkew: 0,
          });
        }
      }

      // rodapé com timestamp (não rotacionado)
      const timestamp = new Date().toISOString().replace('T', ' ').replace('Z', ' UTC');
      const footer = `Gerado para ${name} — ${timestamp}`;
      page.drawText(footer, {
        x: 20,
        y: 20,
        size: 9,
        font: helveticaFont,
        color: rgb(0.4, 0.4, 0.4),
      });
    }

    // adiciona metadados mínimos (útil para rastrear)
    const filenameWithoutExtension = path.basename(pdfFilePath, path.extname(pdfFilePath));
    pdfDoc.setTitle(`Material - ${filenameWithoutExtension} - ${name}`);
    pdfDoc.setProducer('Livi Skov - Social DRM');

    const modifiedPdfBytes = await pdfDoc.save();

    // LOG: guardar em DB/arquivo quem baixou quando — aqui só printamos
    console.log(`[LOG] watermarked PDF generated for user=${userId} name=${name} file=${pdfFilePath}`);

    const headers = new Headers();
    headers.set('Content-Type', 'application/pdf');
    headers.set('Content-Disposition', `attachment; filename="${filenameWithoutExtension}_${userId}.pdf"`);
    
    return new NextResponse(Buffer.from(modifiedPdfBytes), { headers });

  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}