'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SiteHeader } from '@/components/header';
import { SiteFooter } from '@/components/footer';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

// Mock data for courses
const courses = [
  {
    id: 'estacoes-espirituais',
    title: 'Curso Estações Espirituais',
    description: 'Aprenda a reconhecer e a viver plenamente cada estação da sua vida com Deus.',
    imageUrl: 'https://picsum.photos/seed/course1/800/450',
    imageHint: 'spiritual journey',
  }
];

export default function CoursesPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* SiteHeader is now rendered inside the hero section */}
      <main className="flex-1">
        <section className="relative h-[50vh] min-h-[300px] w-full bg-secondary text-foreground">
          <SiteHeader className="absolute inset-x-0 top-0 z-50" /> {/* Position header absolutely */}
          <Image
            src="/fundo.jpg"
            alt="Ambiente de aprendizado inspirador"
            fill
            className="object-cover z-0"
            priority
            data-ai-hint="learning environment"
          />
          <div className="absolute inset-0 bg-background/60 z-10" />
          <div className="container relative z-20 flex h-full flex-col items-center justify-center text-center pt-20"> {/* Added pt-20 to push content below header */}
            <h1 className="text-4xl font-bold text-primary md:text-5xl">
              Área de Membros
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-foreground/80 md:text-xl">
              Bem-vindo(a), {user.displayName || 'Aluno(a)'}! Sua jornada de crescimento começa aqui.
            </p>
          </div>
        </section>

        <div className="container py-12 md:py-20">
          <div className="mt-12 flex flex-col items-center gap-8">
            {courses.map((course) => (
              <Card key={course.id} className="w-full max-w-4xl overflow-hidden shadow-lg transition-transform duration-300 hover:scale-[1.02] hover:shadow-2xl md:flex">
                <div className="relative h-60 w-full md:h-auto md:w-1/2 flex-shrink-0">
                    <Image
                        src={course.imageUrl}
                        alt={`Imagem do curso ${course.title}`}
                        fill
                        className="object-cover"
                        data-ai-hint={course.imageHint}
                    />
                </div>
                <div className="flex flex-col p-6 md:p-8">
                  <CardHeader className="p-0">
                    <CardTitle className="text-2xl font-bold text-primary">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 p-0 mt-4">
                    <CardDescription className="text-lg text-muted-foreground">{course.description}</CardDescription>
                  </CardContent>
                  <CardFooter className="p-0 mt-6">
                    <Link href={`/courses/${course.id}`} className="w-full md:w-auto">
                      <Button size="lg" className="w-full">Acessar Curso</Button>
                    </Link>
                  </CardFooter>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}