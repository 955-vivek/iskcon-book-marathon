import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Gallery from '../components/Gallery.jsx';

export default function GalleryPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <section className="section section-alt">
      <div className="container">
        <div style={{ marginBottom: '1.5rem' }}>
          <Link to="/" className="btn btn-outline">
            &larr; Back to Home
          </Link>
        </div>
        <Gallery />
      </div>
    </section>
  );
}
