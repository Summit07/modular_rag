'use client';

import { useState } from 'react';
import { Header } from '@/components/header';
import { Documents } from '@/components/documents';
import { Chat } from '@/components/chat';

export default function Home() {
  const [docCount, setDocCount] = useState<number>(0);

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
      <Header />
      <main className="grid flex-1 grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <aside className="lg:col-span-5 xl:col-span-4">
          <Documents onDocumentsChange={setDocCount} />
        </aside>
        <section className="lg:col-span-7 xl:col-span-8">
          <Chat documentCount={docCount} />
        </section>
      </main>
    </div>
  );
}
