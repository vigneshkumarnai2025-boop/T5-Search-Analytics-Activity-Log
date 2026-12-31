import { ArrowLeft, Compass } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import Card from '../components/common/Card';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50/70 text-slate-900">
      <Navbar />
      <main className="container-app flex flex-1 items-center justify-center py-16">
        <Card className="w-full max-w-md text-center" padding="p-8 sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
            <Compass className="h-7 w-7" />
          </div>
          <p className="mt-5 text-sm font-bold uppercase tracking-widest text-brand-600">
            Error 404
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Page not found
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            The page you are looking for does not exist or may have been moved.
          </p>
          <div className="mt-6">
            <Button to="/" variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Return Home
            </Button>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
