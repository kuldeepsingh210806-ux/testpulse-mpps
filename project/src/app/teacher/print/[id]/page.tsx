"use client";

import { useMppsStore } from '@/hooks/use-mpps-store';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { SchoolLogo } from '@/components/school-logo';
import { ArrowLeft, FileDown } from 'lucide-react';
import { useEffect } from 'react';

export default function PrintQuestionPaper() {
  const { id } = useParams();
  const router = useRouter();
  const { tests, currentUser, isLoaded } = useMppsStore();

  const test = tests.find(t => t.id === id);

  useEffect(() => {
    if (isLoaded && (!currentUser || currentUser.role !== 'teacher')) {
      router.push('/teacher/login');
    }
  }, [isLoaded, currentUser, router]);

  if (!isLoaded || !test || !currentUser || currentUser.role !== 'teacher') return null;

  const handleExport = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Control Bar - Hidden on Print */}
      <div className="bg-white border-b p-4 sticky top-0 z-50 shadow-sm print:hidden">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Console
          </Button>
          <div className="flex gap-3">
            <Button onClick={handleExport} className="bg-accent hover:bg-accent/90 shadow-md">
              <FileDown className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Printable Area */}
      <div className="max-w-[210mm] mx-auto bg-white p-[20mm] my-8 shadow-2xl print:shadow-none print:my-0 print:p-0">
        <div className="border-[3px] border-black p-8 relative min-h-[297mm]">
          <div className="flex flex-col items-center text-center mb-10 border-b-[2px] border-black pb-8">
            <div className="mb-4">
              <SchoolLogo className="w-24 h-24 mx-auto" />
            </div>
            <h1 className="text-4xl font-headline font-bold text-primary uppercase tracking-tight mb-1">MP Public School</h1>
            <p className="text-lg font-bold uppercase tracking-widest text-muted-foreground">Mathuranagar, District Maharajganj (U.P.)</p>
            <div className="mt-6 border-2 border-black px-8 py-2 font-bold text-xl uppercase tracking-tighter bg-slate-50">
              Examination Question Paper (MCQ Series)
            </div>
          </div>

          <div className="grid grid-cols-2 gap-y-6 mb-10 text-lg border-b border-black/20 pb-8">
            <div className="flex gap-3 items-center">
              <span className="font-bold min-w-[120px]">Test Title:</span>
              <span className="border-b border-dotted border-black flex-1 font-medium">{test.title}</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="font-bold min-w-[120px]">Subject:</span>
              <span className="border-b border-dotted border-black flex-1 font-medium">{test.subject}</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="font-bold min-w-[120px]">Class:</span>
              <span className="border-b border-dotted border-black flex-1 font-medium">{test.assignedClass}</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="font-bold min-w-[120px]">Allowed Time:</span>
              <span className="border-b border-dotted border-black flex-1 font-medium">{test.durationMinutes} Minutes</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="font-bold min-w-[120px]">Max Marks:</span>
              <span className="border-b border-dotted border-black flex-1 font-medium">{test.questions.length} Marks</span>
            </div>
            <div className="flex gap-3 items-center">
              <span className="font-bold min-w-[120px]">Export Date:</span>
              <span className="border-b border-dotted border-black flex-1 font-medium">{new Date().toLocaleDateString()}</span>
            </div>
          </div>

          <div className="mb-10 p-5 bg-slate-50 border border-black/10 rounded-sm">
            <p className="font-bold text-lg mb-2 underline">Important Guidelines for Students:</p>
            <ul className="list-disc list-inside space-y-1.5 text-md font-medium italic opacity-90">
              <li>Attendance in all sections is mandatory.</li>
              <li>Each question carries exactly 01 (one) mark.</li>
              <li>No marks will be deducted for incorrect responses.</li>
              <li>Carefully review each option before confirming your final choice.</li>
            </ul>
          </div>

          <div className="space-y-10">
            {test.questions.map((q, idx) => (
              <div key={q.id} className="break-inside-avoid">
                <div className="flex gap-4 items-start mb-4">
                  <div className="bg-black text-white w-10 h-10 flex items-center justify-center font-bold text-lg shrink-0 rounded-sm">
                    {idx + 1}
                  </div>
                  <p className="text-xl font-medium leading-relaxed">{q.text}</p>
                </div>
                <div className="grid grid-cols-2 gap-x-12 gap-y-4 pl-14">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full border-2 border-black flex items-center justify-center text-sm font-bold shrink-0">
                        {String.fromCharCode(65 + oIdx)}
                      </div>
                      <span className="text-lg">{opt}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end text-lg font-bold uppercase print:static print:mt-24">
            <div className="text-center w-60 border-t-2 border-black pt-2">
              Examination Head
            </div>
            <div className="text-center italic text-sm opacity-30 lowercase">
              --- generated via MPPS portal ---
            </div>
            <div className="text-center w-60 border-t-2 border-black pt-2">
              Principal Signature
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body { background: white !important; padding: 0 !important; margin: 0 !important; }
          @page { margin: 10mm; size: A4; }
          .print-hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}