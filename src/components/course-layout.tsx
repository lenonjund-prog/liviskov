"use client";

import React, { useState } from 'react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Home,
  BookOpen,
  LogOut,
  PlayCircle,
  FileText,
  CheckCircle,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { getAuth, signOut } from 'firebase/auth';
import { useIsMobile } from '@/hooks/use-mobile';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';

// Mock data for courses (moved from page.tsx)
const courseData = {
  title: 'Curso Estações Espirituais',
  modules: [
    {
      id: 'modulo-0',
      title: 'Introdução',
      lessons: [
        { id: 'intro-1', title: 'Boas-vindas', type: 'video', videoId: 'Dc4EBMJXQgg', completed: true, subtitle: 'Boas-vindas ao Curso!', description: 'Bem-vinda ao curso Estações Espirituais! 🌿\n\nNeste módulo introdutório, você entenderá como as diferentes fases da vida refletem as estações do ano e como Deus trabalha em cada uma delas. Vou compartilhar minha jornada e como fui moldada por cada estação. Prepare-se para uma experiência de aprendizado e transformação. 🚀✨' },
        { id: 'intro-2', title: 'O que são as Estações Espirituais?', type: 'video', videoId: 'Dc4EBMJXQgg', completed: true, subtitle: 'Entendendo o Conceito', description: 'Este curso é uma jornada espiritual através das estações da minha vida. Assim como a natureza passa por mudanças, nossa caminhada com Deus também é marcada por períodos de crescimento, renúncia, desafios e renovações.\n\n🔍 O que você vai aprender?\n\n✔️ Como reconhecer a estação espiritual que está vivendo.\n✔️ Como abraçar cada fase com confiança.\n✔️ Como permitir que Deus fortaleça seu coração.\n\nQue esta caminhada traga clareza, esperança e transformação para sua vida! 🙏' },
        { id: 'intro-3', title: 'Livro Estações Espirituais', type: 'resource', content: '/api/watermark-pdf', completed: false, subtitle: 'Sobre o Livro de Apoio', description: 'Acesse e baixe o material de apoio principal do curso. Este livro é a base da nossa jornada, aprofundando os temas abordados nas aulas e oferecendo exercícios práticos para cada estação.' },
      ],
    },
    {
        id: 'modulo-1',
        title: '🍂 Outono',
        lessons: [
            { id: 'outono-1', title: 'Aula 1: Outono', type: 'video', videoId: 'QEx5SiEROtg', completed: false, subtitle: '🍂 Outono – O Tempo de Soltar e Confiar', description: 'O outono é um tempo de transição e desapego. Algumas coisas que carregamos já no fazem sentido e precisamos confiar em Deus para deixá-las ir.\n\n💡 Reflexões para este módulo:\n\n🔸 O que Deus está me pedindo para abrir mão?\n🔸 Como posso confiar mais nele neste tempo?\n🔸 Quais mudanças preciso aceitar para crescer?\n\nO outono nos ensina que, para viver o novo, é preciso soltar o velho. Confie no processo! 🍁' },
        ],
    },
    {
        id: 'modulo-2',
        title: '❄️ Inverno',
        lessons: [
            { id: 'inverno-1', title: 'Aula 2: Inverno', type: 'video', videoId: '1CZvtjsZ8_M', completed: false, subtitle: '❄️ Inverno – Fortalecendo Raízes na Espera', description: 'O inverno espiritual é um tempo de espera, paciência e profundidade. Muitas vezes, nos sentimos isoladas, mas é nesse silêncio que Deus nos leva a um nível mais profundo com Ele.\n\n🔎 Dicas para enfrentar o inverno espiritual:\n\n✔️ Confie no tempo de Deus.\n✔️ Busque forças na oração e na Palavra.\n✔️ Entenda que a preparação acontece no silêncio.\n\nO inverno pode parecer longo, mas ele sempre precede um novo florescer. 🌨️' },
        ],
    },
    {
        id: 'modulo-3',
        title: '🌱 Primavera',
        lessons: [
            { id: 'prim-1', title: 'Aula 3: Primavera', type: 'video', videoId: 'w4fnk9onusU', completed: false, subtitle: '🌸 Primavera – O Florescer de uma Nova Temporada', description: 'A primavera espiritual é tempo de novidade e transformação! 🌷 Após uma longa fase de silêncio, Deus nos chama a despertar e crescer.\n\n🎯 Desafios da primavera:\n\n🌱 Sair da zona de conforto.\n🌱 Abraçar as novas oportunidades.\n🌱 Celebrar os pequenos avanços.\n\nNem sempre é fácil crescer, mas Deus nos fortalece para cada etapa. Abrace esse tempo de renovação! ✨' },
        ],
    },
    {
        id: 'modulo-5',
        title: '🔄 Transição',
        lessons: [
            { id: 'trans-1', title: 'Aula 4: Transição', type: 'video', videoId: '5rt6pkMFD2E', completed: false, subtitle: '🔄 Transição – Abraçando Mudanças e Novos Começos', description: 'A transição pode ser desafiadora, pois o antigo já não serve mais, mas o novo ainda não chegou completamente. É o momento de confiar que Deus está no controle e nos guiará para a próxima fase.\n\n🌟 Como lidar com a transição?\n\n✨ Mantenha a calma e confie em Deus.\n✨ Não tenha medo do novo.\n✨ Use esse tempo para se fortalecer.\n\nA transição pode parecer incerta, mas Deus já preparou o caminho para você! 💖' },
        ],
    },
    {
        id: 'modulo-4',
        title: '☀️ Verão',
        lessons: [
            { id: 'verao-1', title: 'Aula 5: Verão', type: 'video', videoId: 'DewkwZFGMXY', completed: false, subtitle: '☀️ Verão – A Colheita e o Impacto do Propósito', description: 'O verão espiritual é tempo de colheita e abundância! 🌻 Após um longo processo de aprendizado, Deus nos leva a frutificar. É a hora de compartilhar, abençoar e viver a plenitude do chamado dele para nós.\n\n📌 O que aprender com o verão?\n\n✔️ Desfrutar dos frutos do esforço.\n✔️ Usar a bênção para abençoar outros.\n✔️ Permanecer firme no propósito de Deus.\n\nO verão é uma estação de alegria e responsabilidade. Que possamos viver esse tempo com gratidão e sabedoria! 🌞' },
        ],
    },
    {
        id: 'modulo-6',
        title: '🎉 Encerramento',
        lessons: [
            { id: 'enc-1', title: 'Live de Encerramento', type: 'video', videoId: 'hfQRwqcqsxU', completed: false, subtitle: 'GRANDE ENCONTRO FINAL – Aulão ao Vivo no Zoom! (Gravação)', description: 'Este foi o nosso último encontro, um momento de conexão e reflexão sobre tudo o que vivemos.\n\n💡 O que tivemos?\n\n✅ Compartilhamento de experiências.\n✅ Reflexões sobre cada estação.\n✅ Direcionamentos para o futuro.\n✅ Um tempo de comunhão e gratidão.\n\n🚀 Prepare-se para um GRANDE encerramento numa reunião maravilhosa no Zoom! 🎓🎊' },
        ],
    },
  ],
};

type Lesson = (typeof courseData.modules)[0]['lessons'][0] & { videoId?: string; subtitle?: string; };

export function CourseLayout() {
  const { user } = useUser();
  const router = useRouter();
  const auth = getAuth();
  const [selectedLesson, setSelectedLesson] = useState<Lesson>(courseData.modules[0].lessons[0]);
  const isMobile = useIsMobile();
  const { isOpen, setIsOpen } = useSidebar(); // Use para o estado do dialog mobile

  const handleLogout = () => {
    signOut(auth).then(() => {
      router.push('/');
    });
  };

  const renderLessonContent = () => {
    if (!selectedLesson) return <p>Selecione uma aula para começar.</p>;

    switch (selectedLesson.type) {
      case 'video':
        return (
          <div className="w-full aspect-video rounded-lg overflow-hidden">
             {selectedLesson.videoId && (
                <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${selectedLesson.videoId}`}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                ></iframe>
             )}
          </div>
        );
      case 'resource':
        return (
          <Card className="bg-card overflow-hidden">
             <CardContent className="p-6 flex flex-col md:flex-row items-center justify-center gap-6 text-center md:text-left">
                <div className="w-48 flex-shrink-0">
                  <Image src="/capa_livro.jpg" alt="Capa do Livro Estações Espirituais" width={300} height={450} className="rounded-lg shadow-lg" data-ai-hint="book cover" />
                </div>
                <div className="flex flex-col items-center md:items-start">
                    <h3 className="text-2xl font-bold text-foreground">{selectedLesson.title}</h3>
                    <p className="text-muted-foreground mt-2">Material de Apoio Principal</p>
                    <Button asChild size="lg" className="mt-4">
                        <a href={selectedLesson.content} target="_blank" rel="noopener noreferrer">Baixar Livro em PDF</a>
                    </Button>
                </div>
             </CardContent>
          </Card>
        )
      default:
        return <p>Selecione uma aula para começar.</p>;
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
        {/* Desktop Sidebar - Sempre visível em telas não-móveis */}
        {!isMobile && (
            <Sidebar className="fixed left-0 top-0 h-screen border-r"> {/* Sidebar fixo */}
                <SidebarHeader>
                    <div className="flex items-center justify-center gap-2 p-2">
                        <Image src="/logo.png" alt="Logo Livi Skov" width={40} height={40} className="rounded-full" data-ai-hint="logo"/>
                        <span className="text-lg font-bold text-foreground">Estações Espirituais</span>
                    </div>
                </SidebarHeader>
                <SidebarContent className="p-0">
                    <Accordion type="multiple" defaultValue={['modulo-0']} className="w-full">
                        {courseData.modules.map((module) => (
                            <AccordionItem value={module.id} key={module.id} className="border-none">
                                <AccordionTrigger className="px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:no-underline">
                                   {module.title}
                                </AccordionTrigger>
                                <AccordionContent className="pb-0 pl-3">
                                    <ul className="flex flex-col gap-1 py-2 border-l border-border ml-3">
                                        {module.lessons.map(lesson => (
                                            <li key={lesson.id} className="px-2">
                                                <button
                                                    onClick={() => setSelectedLesson(lesson)}
                                                    className={`w-full text-left text-sm p-2 rounded-md flex items-center gap-3 transition-colors ${selectedLesson.id === lesson.id ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-sidebar-accent'}`}
                                                >
                                                    {lesson.type === 'video' ? <PlayCircle className="h-4 w-4 flex-shrink-0"/> : <FileText className="h-4 w-4 flex-shrink-0" />}
                                                    <span className="flex-1 truncate">{lesson.title}</span>
                                                    {lesson.completed && <CheckCircle className="h-4 w-4 text-green-500" />}
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </SidebarContent>
                <SidebarFooter>
                    <div className="flex flex-col gap-2 p-2">
                        <Button variant="ghost" className="justify-start gap-2" asChild>
                            <Link href="/courses">
                                <Home className="h-4 w-4" />
                                <span>Área de Membros</span>
                            </Link>
                        </Button>
                        <Button variant="ghost" onClick={handleLogout} className="justify-start gap-2">
                            <LogOut className="h-4 w-4" />
                            <span>Sair</span>
                        </Button>
                    </div>
                </SidebarFooter>
            </Sidebar>
        )}

        <div className={`flex-1 ${!isMobile ? 'ml-64' : ''}`}> {/* Adiciona margem à esquerda para desktop */}
            <header className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">
                <div className="flex items-center gap-4">
                    {isMobile && ( // Renderiza o Dialog e o DialogTrigger apenas em mobile
                        <Dialog open={isOpen} onOpenChange={setIsOpen}>
                            <DialogTrigger asChild>
                                <SidebarTrigger className="md:hidden"/>
                            </DialogTrigger>
                            <DialogContent
                                className="fixed inset-y-0 left-0 h-full w-64 p-0 bg-sidebar text-sidebar-foreground border-r
                                    data-[state=open]:animate-in data-[state=closed]:animate-out
                                    data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0
                                    data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left
                                    sm:max-w-sm" // Classes customizadas para o comportamento de drawer lateral
                            >
                                <DialogHeader>
                                    <DialogTitle className="sr-only">Navegação do Curso</DialogTitle>
                                    <DialogDescription className="sr-only">
                                        Menu de navegação para o conteúdo do curso.
                                    </DialogDescription>
                                </DialogHeader>
                                <Sidebar isMobileView={true}> {/* Passa a prop isMobileView */}
                                    <SidebarHeader>
                                        <div className="flex items-center justify-center gap-2 p-2">
                                            <Image src="/logo.png" alt="Logo Livi Skov" width={40} height={40} className="rounded-full" data-ai-hint="logo"/>
                                            <span className="text-lg font-bold text-foreground">Estações Espirituais</span>
                                        </div>
                                    </SidebarHeader>
                                    <SidebarContent className="p-0">
                                        <Accordion type="multiple" defaultValue={['modulo-0']} className="w-full">
                                            {courseData.modules.map((module) => (
                                                <AccordionItem value={module.id} key={module.id} className="border-none">
                                                    <AccordionTrigger className="px-4 py-2 text-sm font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:no-underline">
                                                       {module.title}
                                                    </AccordionTrigger>
                                                    <AccordionContent className="pb-0 pl-3">
                                                        <ul className="flex flex-col gap-1 py-2 border-l border-border ml-3">
                                                            {module.lessons.map(lesson => (
                                                                <li key={lesson.id} className="px-2">
                                                                    <button
                                                                        onClick={() => setSelectedLesson(lesson)}
                                                                        className={`w-full text-left text-sm p-2 rounded-md flex items-center gap-3 transition-colors ${selectedLesson.id === lesson.id ? 'bg-primary/10 text-primary font-semibold' : 'hover:bg-sidebar-accent'}`}
                                                                    >
                                                                        {lesson.type === 'video' ? <PlayCircle className="h-4 w-4 flex-shrink-0"/> : <FileText className="h-4 w-4 flex-shrink-0" />}
                                                                        <span className="flex-1 truncate">{lesson.title}</span>
                                                                        {lesson.completed && <CheckCircle className="h-4 w-4 text-green-500" />}
                                                                    </button>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </SidebarContent>
                                                    <SidebarFooter>
                                                        <div className="flex flex-col gap-2 p-2">
                                                            <Button variant="ghost" className="justify-start gap-2" asChild>
                                                                <Link href="/courses">
                                                                    <Home className="h-4 w-4" />
                                                                    <span>Área de Membros</span>
                                                                </Link>
                                                            </Button>
                                                            <Button variant="ghost" onClick={handleLogout} className="justify-start gap-2">
                                                                <LogOut className="h-4 w-4" />
                                                                <span>Sair</span>
                                                            </Button>
                                                        </div>
                                                    </SidebarFooter>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </SidebarContent>
                                </Sidebar>
                            </DialogContent>
                        </Dialog>
                    )}
                    <h1 className="text-xl font-bold text-primary">
                        {selectedLesson ? selectedLesson.title : courseData.title}
                    </h1>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground hidden md:inline">
                        {user?.displayName}
                    </span>
                </div>
            </header>
            <main className="p-4 md:p-6 lg:p-8">
                <div className="mx-auto max-w-4xl">
                    {renderLessonContent()}
                    <div className="mt-8">
                        <h2 className="text-2xl font-bold text-primary">
                           {selectedLesson?.subtitle || 'Sobre a aula'}
                        </h2>
                        <div className="mt-4 text-muted-foreground space-y-4 whitespace-pre-wrap">
                          {selectedLesson?.description}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>
  );
}