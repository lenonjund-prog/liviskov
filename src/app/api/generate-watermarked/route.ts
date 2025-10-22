import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

// Inicializa o cliente Supabase com a chave de serviço para operações de servidor
// Certifique-se de que NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY
// estejam definidos como variáveis de ambiente no seu ambiente de deploy (ex: Vercel).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('Variáveis de ambiente do Supabase ausentes para o cliente server-side.');
  // Em um aplicativo real, você pode querer lançar um erro ou lidar com isso de forma mais elegante.
  // Por enquanto, continuaremos, mas o cliente será indefinido se não for configurado.
}

const supabaseAdmin = createClient(supabaseUrl!, supabaseServiceRoleKey!);

export async function POST(req: NextRequest) {
  const { userId, name, email, cpf, pdfFilePath } = await req.json();

  if (!userId || !name || !pdfFilePath) {
    return NextResponse.json({ error: 'userId, name, and pdfFilePath are required' }, { status: 400 });
  }

  // Baixar PDF do Supabase Storage
  const bucketName = 'course-materials'; // Nome do bucket onde os PDFs estão armazenados
  const { data, error: downloadError } = await supabaseAdmin.storage
    .from(bucketName)
    .download(pdfFilePath);

  if (downloadError) {
    console.error('Erro ao baixar PDF do Supabase Storage:', downloadError);
    // Retorna a mensagem de erro específica do Supabase para ajudar na depuração
    return NextResponse.json({ error: `Falha ao baixar PDF do Storage: ${downloadError.message}` }, { status: 500 });
  }
  if (!data) {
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
    console.error(err);
    return NextResponse.json({ error: 'Internal server error during PDF processing' }, { status: 500 });
  }
}