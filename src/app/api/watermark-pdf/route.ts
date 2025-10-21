import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, rgb, StandardFonts, RotationTypes } from 'pdf-lib';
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

    const pdfFileName = 'Livi Skov - Estações Espirituais.pdf';
    const pdfPath = `/${pdfFileName}`; // Caminho relativo à pasta public
    const pdfUrl = new URL(pdfPath, request.url).href; // Constrói a URL completa

    let existingPdfBytes: ArrayBuffer;
    try {
      const response = await fetch(pdfUrl);
      if (!response.ok) {
        console.error(`Failed to fetch PDF from ${pdfUrl}: ${response.status} ${response.statusText}`);
        return new NextResponse(`Failed to load PDF: ${response.statusText}. Please ensure '${pdfFileName}' is in the 'public' directory.`, { status: response.status });
      }
      existingPdfBytes = await response.arrayBuffer();
    } catch (fetchError) {
      console.error('Error fetching PDF:', fetchError);
      return new NextResponse('Error fetching PDF from server. Check server logs for details.', { status: 500 });
    }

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
          type: RotationTypes.Radians,
          angle: -Math.PI / 8,
        },
      });
    }

    const pdfBytes = await pdfDoc.save();

    return new NextResponse(pdfBytes as BufferSource, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${pdfFileName.replace('.pdf', '')} (watermarked).pdf"`,
      },
    });
  } catch (error) {
    // Log o erro completo para depuração
    console.error('Error generating watermarked PDF:', error);
    return new NextResponse('Error generating PDF. Check server logs for details.', { status: 500 });
  }
}