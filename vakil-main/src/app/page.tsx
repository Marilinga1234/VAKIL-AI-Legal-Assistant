import { Scale } from 'lucide-react';
import { VakilAssistPageContent } from '@/components/vakil-assist/vakil-assist-page-content';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center bg-background text-foreground p-4 sm:p-8 selection:bg-accent selection:text-accent-foreground">
      <header className="w-full max-w-3xl mb-8 sm:mb-12">
        <div className="flex items-center justify-center p-4 bg-primary text-primary-foreground rounded-xl shadow-xl">
          <Scale className="h-10 w-10 sm:h-12 sm:w-12 mr-3 text-accent-foreground" />
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            VAKIL Assist
          </h1>
        </div>
        <p className="text-center text-muted-foreground mt-3 text-sm sm:text-base">
          Your Virtual Assistant for Knowledge Edge in Indian Law
        </p>
      </header>
      
      <main className="w-full max-w-3xl">
        <VakilAssistPageContent />
      </main>

      <footer className="w-full max-w-3xl mt-12 text-center text-muted-foreground text-xs sm:text-sm">
        <p>&copy; {new Date().getFullYear()} VAKIL Assist. For informational purposes only. Not legal advice.</p>
      </footer>
    </div>
  );
}
