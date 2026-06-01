"use client";

import { useState, useEffect } from "react";

const WHATSAPP_NUMBER = "2348069628615";

export default function WhatsAppButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="whatsapp-btn group fixed bottom-6 right-6 z-50
                 flex items-center justify-center
                 w-12 h-12 md:w-14 md:h-14 rounded-full
                 bg-[#25D366] hover:bg-[#1ebe5d]
                 shadow-[0_4px_20px_rgba(37,211,102,0.45)]
                 transition-transform duration-200
                 hover:scale-110 active:scale-95"
    >
      {/* Official WhatsApp icon — phone handset inside speech bubble */}
      <svg
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 md:w-7 md:h-7 fill-white"
        aria-hidden="true"
      >
        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.867-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.345.223-.643.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
      </svg>

      {/* Tooltip — slides in from the right, appears to the left of the button */}
      <span
        className="pointer-events-none
                   absolute right-full mr-3
                   whitespace-nowrap rounded
                   bg-gray-900/80 px-3 py-1.5
                   font-body text-xs text-white tracking-wide
                   opacity-0 translate-x-2
                   group-hover:opacity-100 group-hover:translate-x-0
                   transition-all duration-200"
        role="tooltip"
      >
        Chat with us
      </span>
    </a>
  );
}
