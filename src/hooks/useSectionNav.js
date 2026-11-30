import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

export default function useSectionNav() {
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(
    (sectionId) => {
      if (sectionId === 'gallery') {
        navigate('/gallery');
        return;
      }

      if (location.pathname === '/') {
        const element = document.getElementById(sectionId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (sectionId === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      } else {
        // Go to the Home page; MainLayout will perform the scroll.
        navigate('/', { state: { scrollTo: sectionId } });
      }
    },
    [location.pathname, navigate]
  );
}