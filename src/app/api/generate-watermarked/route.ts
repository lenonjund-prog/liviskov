import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  const { userId, name, email, cpf, pdfFilePath } = await req.json();

  if (!userId || !name || !pdfFilePath) {
    console.error('[API ERROR] Missing required fields: userId, name, or pdfFilePath.');
    return NextResponse.json({ error: 'userId, name, and pdfFilePath are required' }, { status: 400 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    console.error('[API ERROR] Supabase environment variables are missing. Check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.');
    return NextResponse.json({ error: 'Supabase environment variables not configured on the server.' }, { status: 500 });
  }

  let supabaseAdmin;
  try {
    supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
  } catch (e) {
    console.error('[SUPABASE ERROR] Failed to create Supabase client:', e);
    return NextResponse.json({ error: 'Failed to initialize Supabase client.' }, { status: 500 });
  }

  // Baixar PDF do Supabase Storage
  const bucketName = 'course-materials'; // Nome do bucket onde os PDFs estão armazenados
  let data;
  let downloadError;

  try {
    ({ data, error: downloadError } = await supabaseAdmin.storage
      .from(bucketName)
      .download(pdfFilePath));
  } catch (e) {
    console.error('[SUPABASE ERROR] Exception during Supabase Storage download:', e);
    return NextResponse.json({ error: `An unexpected error occurred during PDF download from storage: ${e instanceof Error ? e.message : String(e)}` }, { status: 500 });
  }

  if (downloadError) {
    // Melhorando o log para incluir mais detalhes do erro
    console.error('Erro ao baixar PDF do Supabase Storage:', downloadError.message || JSON.stringify(downloadError));
    return NextResponse.json({ error: `Falha ao baixar PDF do Storage: ${downloadError.message || 'Erro desconhecido'}` }, { status: 500 });
  }
  if (!data) {
    console.error(`[SUPABASE ERROR] PDF file not found in bucket '${bucketName}' at path '${pdfFilePath}'.`);
    return NextResponse.json({ error: 'Arquivo PDF não encontrado no armazenamento.' }, { status: 404 });
  }

  const basePdfBytes = await data.arrayBuffer(); // Converte Blob para ArrayBuffer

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
    const filenameWithoutExtension = pdfFilePath.split('/').pop()?.split('.')[0] || 'material';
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
    console.error('[PDF PROCESSING ERROR] Internal server error during PDF processing:', err);
    return NextResponse.json({ error: 'Internal server error during PDF processing' }, { status: 500 });
  }
}