'use client';

import React from 'react';
import { Button } from '@/components/ui/button'; // Usando o componente Button do shadcn/ui

type Props = {
  pdfFilePath: string; // Ex: '/Livi Skov - Estações Espirituais.pdf'
  user: { userId: string; name: string; email?: string; cpf?: string };
  btnText?: string;
};

export default function DownloadPdfButton({ pdfFilePath, user, btnText = 'Baixar material' }: Props) {
  const handleDownload = async () => {
    try {
      const res = await fetch('/api/generate-watermarked', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...user, pdfFilePath }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        alert(`Erro: ${json?.error || res.statusText}`);
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const filename = pdfFilePath.split('/').pop()?.split('.')[0] || 'material'; // Extrai o nome do arquivo sem extensão
      a.download = `${filename}_${user.userId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Falha ao gerar PDF. Confira o console.');
    }
  };

  return (
    <Button onClick={handleDownload} size="lg" className="w-full">
      {btnText}
    </Button>
  );
}