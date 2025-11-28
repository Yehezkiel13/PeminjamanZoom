// src/components/SuccessCard.jsx
import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function SuccessCard({ message, onClose }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false); // trigger animasi keluar
      setTimeout(() => {
        onClose(); // benar-benar hilang setelah animasi
      }, 300); // waktu sesuai animasi exit
    }, 2000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white text-black border border-gray-300 rounded-3xl shadow-xl w-full max-w-md p-8 mx-4 text-center"
          >
            <CheckCircle className="mx-auto text-green-500" size={64} strokeWidth={1.5} />
            <h2 className="text-2xl font-semibold mt-4 mb-2">Pendaftaran Berhasil!</h2>
            <p className="text-gray-700 text-sm">{message}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
