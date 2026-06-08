import { useEffect, useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';

type MembershipStatus = 'Silver' | 'Gold' | 'Platinum';

interface MembershipCardProps {
  status: MembershipStatus;
  milesAvailable: number;
  statusMiles?: number;
  milesNeeded: number;
  memberSince: string;
  userName: string;
  progressToGold: number;
}

export function MembershipCard({
  status,
  milesAvailable,
  statusMiles,
  milesNeeded,
  memberSince,
  userName,
  progressToGold,
}: MembershipCardProps) {
  const [mounted, setMounted] = useState(false);
  const safeProgress = Math.min(100, Math.max(0, progressToGold));
  const particles = useMemo(
    () =>
      Array.from({ length: 5 }).map(() => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        delay: Math.random() * 0.5,
      })),
    []
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="relative w-full" style={{ perspective: '1000px' }}>
      <div
        className="relative w-full aspect-[1.586/1] rounded-3xl overflow-hidden shadow-2xl"
        style={{
          transformStyle: 'preserve-3d',
          transition: 'all 1s ease-out',
          transform: mounted ? 'translateY(0) rotateX(0deg)' : 'translateY(20px) rotateX(10deg)',
          opacity: mounted ? 1 : 0,
        }}
      >
        <style>{`
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(200%); }
          }

          @keyframes floatParticle {
            0% { transform: translateY(0) scale(1); opacity: 0; }
            50% { opacity: 0.5; }
            100% { transform: translateY(-20px) scale(1.5); opacity: 0; }
          }

          @keyframes goldSweep {
            0% { transform: translateX(-120%) skewX(-18deg); opacity: 0; }
            30% { opacity: 0.65; }
            60% { opacity: 0.65; }
            100% { transform: translateX(160%) skewX(-18deg); opacity: 0; }
          }
        `}</style>

        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-300 to-gray-400">
          <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/brushed-alum.png')]" />
          <div
            className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/40 to-transparent"
            style={{ animation: 'shimmer 8s infinite linear' }}
          />
        </div>

        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          <div
            className="absolute inset-y-[-20%] left-[-40%] w-1/2 bg-gradient-to-r from-transparent via-white/50 to-transparent"
            style={{ animation: mounted ? 'goldSweep 7s ease-in-out infinite' : 'none', mixBlendMode: 'screen' }}
          />
        </div>

        <div
          className="absolute inset-0 z-10"
          style={{
            clipPath: mounted ? `inset(0 ${100 - safeProgress}% 0 0)` : 'inset(0 100% 0 0)',
            transition: 'clip-path 2.5s ease-in-out 0.2s',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#BF953F] via-[#FCF6BA] to-[#B38728]">
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/brushed-alum.png')]" />
            <div className="absolute inset-0 opacity-30">
              {particles.map((particle, index) => (
                <div
                  key={`${particle.top}-${particle.left}-${index}`}
                  className="absolute bg-white rounded-full w-1 h-1"
                  style={{
                    top: particle.top,
                    left: particle.left,
                    animation: `floatParticle 3s infinite ${particle.delay}s ease-in-out`,
                  }}
                />
              ))}
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-[2px] bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
          </div>
        </div>

        <div className="relative z-20 h-full p-6 md:p-8 flex flex-col justify-between text-gray-800">
          <div className="flex justify-between items-start">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30 shadow-inner">
                <img
                  src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Royal_Air_Maroc_logo.svg/2560px-Royal_Air_Maroc_logo.svg.png"
                  alt="Royal Air Maroc"
                  className="w-8 h-auto opacity-70 mix-blend-multiply"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                  }}
                />
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-[0.2em] font-bold opacity-60">Safar Flyer</h3>
                <div className="text-2xl font-black tracking-tighter flex items-center gap-2">
                  {status}
                  {safeProgress > 0 && (
                    <div
                      className="text-xs bg-black/10 px-2 py-0.5 rounded-full font-medium flex items-center transition-opacity duration-1000 delay-1000"
                      style={{ opacity: mounted ? 1 : 0 }}
                    >
                      <TrendingUp size={10} className="mr-1" />
                      Vers Gold
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase font-bold opacity-50">Membre depuis</p>
              <p className="font-mono font-medium text-sm">{memberSince}</p>
            </div>
          </div>

          <div className="flex items-center space-x-4 opacity-50 my-2">
            <div className="w-10 h-8 rounded-md border border-gray-500/30 bg-gradient-to-br from-yellow-100/30 to-yellow-600/30 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute top-1/2 left-0 right-0 h-px bg-gray-600/20" />
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gray-600/20" />
            </div>
            <div className="text-xs tracking-widest font-mono">   1957</div>
          </div>

          <div className="flex gap-8 items-end">
            <div>
              <p className="text-[10px] uppercase font-bold opacity-50 mb-1">Miles Primes</p>
              <div className="text-4xl font-black tracking-tight drop-shadow-sm text-gray-900">
                {milesAvailable.toLocaleString('fr-FR')}
              </div>
              <p className="text-xs mt-1 font-medium text-gray-700/80">
                À dépenser
              </p>
            </div>

            <div className="hidden sm:block">
              <p className="text-[10px] uppercase font-bold opacity-50 mb-1">Miles Statut</p>
              <div className="text-2xl font-black tracking-tight drop-shadow-sm text-gray-900">
                {(milesAvailable * 0.8).toLocaleString('fr-FR', { maximumFractionDigits: 0 })}
              </div>
              <p className="text-xs mt-1 font-medium text-gray-700/80">
                Progression {status}
              </p>
            </div>
          </div>


        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}
