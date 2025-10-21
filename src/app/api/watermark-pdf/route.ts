import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { getAuth } from 'firebase/auth'; // Import getAuth
import { initializeFirebase } from '@/firebase'; // Import initializeFirebase

export async function GET(request: NextRequest) {
  try {
    // Initialize Firebase to ensure auth is available
    initializeFirebase();
    const auth = getAuth();
    const currentUser = auth.currentUser;

    if (!currentUser) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const userName = currentUser.displayName || 'Usuário Desconhecido';
    const userEmail = currentUser.email || 'email@desconhecido.com';

    const watermarkText = `${userName} - ${userEmail}`;

    // Fetch the original PDF from the public directory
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
      // const textHeight = font.heightAtSize(fontSize); // textHeight is not used

      // Calculate position for the watermark (e.g., bottom right, rotated)
      const x = width - textWidth - 20; // 20px from right edge
      const y = 20; // 20px from bottom edge

      page.drawText(watermarkText, {
        x,
        y,
        font,
        size: fontSize,
        color: rgb(0.5, 0.5, 0.5), // Gray color
        opacity: 0.3, // Semi-transparent
        rotate: {
          angle: -Math.PI / 8, // Rotate by -22.5 degrees
          x: x + textWidth / 2, // Define o centro do texto como origem da rotação
          y: y + fontSize / 2,
        },
      });
    }

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(pdfBytes as BufferSource, { // Corrigido o erro de tipo aqui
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