import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb, StandardFonts, RotationTypes } from 'pdf-lib'; // Importar RotationTypes
import { getAuth } from 'firebase/auth';
import { initializeFirebase } from '@/firebase';

export async function GET(request: NextRequest) {
  try {
    initializeFirebase();
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (!currentUser) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const userName = currentUser.displayName || 'Usuário Desconhecido';
    const userEmail = currentUser.email || 'email@desconhecido.com';

    const watermarkText = `${userName} - ${userEmail}`;

    const pdfPath = '/Livi Skov - Estações Espirituais.pdf';
    const pdfUrl = new URL(pdfPath, request.url).href;
    const existingPdfBytes = await fetch(pdfUrl).then(res => res.arrayBuffer());

    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const pages = pdfDoc.getPages();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    for (const page of pages) {
      const { width, height } = page.getSize();
      const fontSize = 10;
      const textWidth = font.widthOfTextAtSize(watermarkText, fontSize);

      const x = width - textWidth - 20;
      const y = 20;

      page.drawText(watermarkText, {
        x,
        y,
        font,
        size: fontSize,
        color: rgb(0.5, 0.5, 0.5),
        opacity: 0.3,
        rotate: {
          type: RotationTypes.Radians, // Corrigido para RotationTypes.Radians
          angle: -Math.PI / 8,
        },
      });
    }

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(pdfBytes as BufferSource, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="Livi Skov - Estacoes Espirituais (watermarked).pdf"',
      },
    });
  } catch (error) {
    console.error('Error generating watermarked PDF:', error);
    return new NextResponse('Error generating PDF', { status: 500 });
  }
}