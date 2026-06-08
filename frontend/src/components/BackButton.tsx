import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

interface BackButtonProps {
    className?: string;
    label?: string;
    to?: string; // Optional: Force specific destination instead of history -1
}

export function BackButton({ className = "", label = "Retour", to }: BackButtonProps) {
    const navigate = useNavigate();

    const handleBack = () => {
        if (to) {
            navigate(to);
        } else {
            navigate(-1);
        }
    };

    return (
        <motion.button
            whileHover={{ x: -4 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBack}
            className={`relative z-10 flex items-center gap-2 text-gray-500 hover:text-[#C8102E] transition-colors font-medium mb-6 ${className}`}
        >
            <ArrowLeft className="w-5 h-5" />
            <span>{label}</span>
        </motion.button>
    );
}
