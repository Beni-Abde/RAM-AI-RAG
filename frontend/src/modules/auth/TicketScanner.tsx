import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scan, Plane, X, Loader2, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TicketScannerProps {
  onClose: () => void;
}

export function TicketScanner({ onClose }: TicketScannerProps) {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [scanned, setScanned] = useState(false);

  const handleScan = () => {
    setScanning(true);
    // Simulate scan process
    setTimeout(() => {
      setScanning(false);
      setScanned(true);
      
      // Redirect after success animation
      setTimeout(() => {
        navigate('/safar-flyer'); // Redirect to home or dashboard
      }, 1500);
    }, 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/10 hover:bg-black/20 rounded-full transition-colors"
        >
          <X className="w-6 h-6 text-gray-800" />
        </button>

        <div className="p-8 text-center space-y-6">
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-gray-900">Scanner votre billet</h3>
            <p className="text-gray-500">
              Placez le code-barres de votre billet ou carte d'embarquement devant la caméra.
            </p>
          </div>

          <div className="relative aspect-[3/4] bg-gray-900 rounded-2xl overflow-hidden flex items-center justify-center">
             {/* Mock Camera View */}
             <div className="absolute inset-0 opacity-50">
                <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-800 via-gray-900 to-black"></div>
             </div>
             
             <AnimatePresence mode="wait">
               {!scanning && !scanned && (
                 <motion.div
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="relative z-10 flex flex-col items-center gap-4"
                 >
                   <Scan className="w-16 h-16 text-white/50" />
                   <p className="text-white/70 text-sm">En attente de détection...</p>
                 </motion.div>
               )}

               {scanning && (
                 <motion.div
                   key="scanning"
                   initial={{ opacity: 0 }}
                   animate={{ opacity: 1 }}
                   exit={{ opacity: 0 }}
                   className="relative z-10 flex flex-col items-center gap-4"
                 >
                    <div className="absolute inset-0 border-2 border-[#C8102E] rounded-lg animate-pulse"></div>
                    <div className="w-full h-1 bg-[#C8102E] absolute top-1/2 -translate-y-1/2 animate-[scan_2s_ease-in-out_infinite]"></div>
                    <Loader2 className="w-12 h-12 text-[#C8102E] animate-spin" />
                    <p className="text-white font-medium">Analyse en cours...</p>
                 </motion.div>
               )}

               {scanned && (
                 <motion.div
                   key="success"
                   initial={{ scale: 0.5, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                   className="relative z-10 flex flex-col items-center gap-4"
                 >
                   <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30">
                     <CheckCircle2 className="w-10 h-10 text-white" />
                   </div>
                   <div className="text-center">
                     <p className="text-white font-bold text-lg">Billet Identifié !</p>
                     <p className="text-green-400 text-sm">AT 402 - Casablanca (CMN)</p>
                   </div>
                 </motion.div>
               )}
             </AnimatePresence>

             {/* Scanning Frame Overlay */}
             <div className="absolute inset-8 border-2 border-white/20 rounded-xl pointer-events-none">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-white rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-white rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-white rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-white rounded-br-xl"></div>
             </div>
          </div>

          {!scanned && (
            <button
              onClick={handleScan}
              disabled={scanning}
              className="w-full py-4 bg-[#C8102E] text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#A60D25] transition-colors disabled:opacity-70"
            >
              {scanning ? (
                'Analyse...'
              ) : (
                <>
                  <Scan className="w-5 h-5" />
                  Scanner maintenant
                </>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
