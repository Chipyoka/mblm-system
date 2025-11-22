import { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Menu } from 'lucide-react';

const SidePanel = ({ children }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const togglePanel = () => {
    setIsOpen(!isOpen);
  };

  const toggleMobilePanel = () => {
    setIsMobileOpen(!isMobileOpen);
  };

  return (
    <>
      {/* Mobile toggle button - always on left side */}
      <button
        onClick={toggleMobilePanel}
        className={`lg:hidden ${isMobileOpen ? 'hidden' : 'fixed'} top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md border border-gray-200 hover:bg-gray-50 transition-colors`}
      >
        <ChevronRight size={20} />
      </button>

      {/* Side Panel Container */}
      <div className={`
        flex
        ${isOpen ? 'md:w-64' : 'w-0'}
        transition-all duration-300 ease-in-out md:pl-8
        bg-gray-50 border border-gray-200
        relative
      `}>
        {/* Side Panel */}
        <div className={`
          h-[88dvh] max-h-[88dvh]
          bg-gray-50
          transition-all duration-300 ease-in-out
          overflow-hidden
          ${isMobileOpen 
            ? 'fixed left-0 top-0 w-full h-full z-40' // Full width and height on mobile
            : 'fixed -translate-x-full lg:translate-x-0 lg:relative'
          }
          ${isOpen 
            ? 'w-full opacity-100' 
            : 'w-0 opacity-0'
          }
        `}>
          {/* Mobile close button - inside panel at top right */}
          {isMobileOpen && (
            <button
              onClick={toggleMobilePanel}
              className="lg:hidden absolute top-4 right-4 z-50 p-2 bg-white rounded-md shadow-md border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <X size={20} />
            </button>
          )}
          
          <div className="p-4 h-full overflow-y-auto w-full lg:w-64">
            {children}
          </div>
        </div>

        {/* Desktop toggle button - always visible on large screens */}
        <button
          onClick={togglePanel}
          className={`
            hidden lg:flex absolute -right-4 top-8
            p-1 bg-white rounded-full shadow-md border border-gray-200
            hover:bg-gray-50 transition-all duration-300 text-gray-500
            z-10
           
          `}
        >
          {isOpen ? <ChevronLeft size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </>
  );
};

export default SidePanel;