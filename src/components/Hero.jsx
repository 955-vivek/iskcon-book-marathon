import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/siteConfig.js';
import { assetUrl } from '../utils/assetUrl.js';
import useSectionNav from '../hooks/useSectionNav.js';
import styles from './Hero.module.css';

function BookIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5z" />
      <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5A2.5 2.5 0 0 1 22 22V5.5z" />
    </svg>
  );
}

function LotusIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4c2.2 3 3 6 0 10-3-4-2.2-7 0-10z" />
      <path d="M12 14c-3.5-1.2-6-3.8-6.5-7 3.2.5 5.3 2.5 6.5 7z" />
      <path d="M12 14c3.5-1.2 6-3.8 6.5-7-3.2.5-5.3 2.5-6.5 7z" />
      <path d="M5 17c2.5 1.5 5 2 7 2s4.5-.5 7-2" />
    </svg>
  );
}

function CornerLeaves() {
  return (
    <svg
      className={styles.cornerLeaves}
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 4C36 42 54 88 52 142"
        stroke="#8B6D43"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M36 44C18 44 6 58 4 76C22 76 36 62 36 44Z"
        fill="#8B6D43"
      />
      <path
        d="M48 76C68 64 88 68 100 84C80 94 60 90 48 76Z"
        fill="#8B6D43"
      />
      <path
        d="M46 108C26 106 10 118 6 136C24 138 40 126 46 108Z"
        fill="#8B6D43"
      />
      <path
        d="M86 6C98 34 114 58 142 74"
        stroke="#8B6D43"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M108 38C124 24 146 24 162 36C146 48 124 48 108 38Z"
        fill="#8B6D43"
      />
      <path
        d="M128 62C148 56 168 64 178 80C158 86 138 78 128 62Z"
        fill="#8B6D43"
      />
    </svg>
  );
}

function TempleSilhouette() {
  return (
    <svg
      className={styles.templeSilhouette}
      viewBox="0 0 420 460"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M210 18l4 18h-8l4-18zm0 22c-12 22-34 40-34 74v26h68v-26c0-34-22-52-34-74zm-44 106h88v24h-88v-24zm-24 30h136v28H142v-28zm-62-40l3 14h-6l3-14zm0 18c-9 16-24 30-24 54v20h48v-20c0-24-15-38-24-54zm260-18l3 14h-6l3-14zm0 18c-9 16-24 30-24 54v20h48v-20c0-24-15-38-24-54zM40 234h340v216H40V234zm52 44v110h24V278H92zm56 0v110h24V278h-24zm100 0v110h24V278h-24zm56 0v110h24V278h-24z" />
    </svg>
  );
}

export default function Hero() {
  const goToSection = useSectionNav();
  const [bookEdition, setBookEdition] = useState('hindi');
  const heroRef = useRef(null);
  const bgRef = useRef(null);
  const bgLeavesRef = useRef(null);

  const hindiCover = assetUrl(
    siteConfig.sponsorship?.pricing?.hindi?.coverPath ||
      'images/hindi-gita-cover.png'
  );
  const englishCover = assetUrl(
    siteConfig.sponsorship?.pricing?.english?.coverPath ||
      'images/english-gita-cover.png'
  );

  // Preload both covers so switching is instantaneous
  useEffect(() => {
    [hindiCover, englishCover].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [hindiCover, englishCover]);

  function handleToggleKeyDown(event) {
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown'
    ) {
      event.preventDefault();
      setBookEdition((prev) => (prev === 'hindi' ? 'english' : 'hindi'));
    }
  }

  useEffect(() => {
    const heroEl = heroRef.current;
    const bgEl = bgRef.current;
    const leavesEl = bgLeavesRef.current;
    if (!heroEl || !bgEl || typeof window === 'undefined') return;

    const motionQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motionQuery?.matches) {
      bgEl.style.transform = 'translate3d(0px, 0px, 0)';
      if (leavesEl) leavesEl.style.transform = 'translate3d(0px, 0px, 0)';
      return;
    }

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const height = heroEl.offsetHeight || window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, window.scrollY / height));
      const vw = window.innerWidth;

      // Subtle diagonal shift from top-left toward bottom-right, scaled per viewport
      const maxX = vw < 640 ? 14 : vw < 960 ? 24 : 36;
      const maxY = vw < 640 ? 18 : vw < 960 ? 22 : 28;
      const x = progress * maxX;
      const y = progress * maxY;
      const transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

      bgEl.style.transform = transform;
      if (leavesEl) leavesEl.style.transform = transform;
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="home" ref={heroRef} className={styles.hero}>
      <div className={styles.bgLayer} aria-hidden="true">
        <img
          ref={bgRef}
          src={assetUrl('images/Hero-Bg.png')}
          alt=""
          className={styles.bgImage}
        />
        <img
          ref={bgLeavesRef}
          src={assetUrl('images/Hero-Bg.png')}
          alt=""
          className={styles.bgLeaves}
        />
      </div>

      <div className={`container ${styles.inner}`}>
        <div className={`${styles.content} fade-up`}>
          <aside className={styles.dedication} aria-label="Dedication to Srila Prabhupada">
            <div className={styles.dedicationPortraitWrap}>
              <img
                src={assetUrl('images/Srila_Prabhupada.png')}
                alt="His Divine Grace A. C. Bhaktivedanta Swami Prabhupada"
                className={styles.dedicationPortrait}
                width="54"
                height="54"
              />
            </div>
            <div className={styles.dedicationText}>
              <span className={styles.dedicationEyebrow}>A HUMBLE DEDICATION</span>
              <span className={styles.dedicationLead}>Dedicated to</span>
              <strong className={styles.dedicationName}>
                His Divine Grace A. C. Bhaktivedanta Swami Prabhupada
              </strong>
              <span className={styles.dedicationRole}>Founder-Ācārya of ISKCON</span>
            </div>
          </aside>

          <div className={styles.eyebrowRow}>
            <span className={styles.eyebrowLine} aria-hidden="true" />
            <span className={styles.eyebrow}>
              ISKCON BOOK DISTRIBUTION MARATHON
            </span>
            <span className={styles.eyebrowLine} aria-hidden="true" />
          </div>

          <h1 className={styles.headline}>
            Share the Timeless Wisdom of Bhagavad Gita.
          </h1>

          <p className={styles.text}>
            Help bring the wisdom of the Bhagavad Gita into the lives of
            students, families and individuals through book distribution.
          </p>

          <div className={styles.actions}>
            <button
              type="button"
              className={`btn ${styles.primaryBtn}`}
              onClick={() => goToSection('sponsor')}
            >
              <BookIcon />
              <span>Sponsor a Bhagavad Gita</span>
              <span aria-hidden="true">&rarr;</span>
            </button>
            <button
              type="button"
              className={`btn ${styles.secondaryBtn}`}
              onClick={() => goToSection('mission')}
            >
              <LotusIcon />
              <span>Explore Our Mission</span>
            </button>
          </div>

          <div className={styles.supportingRow}>
            <span className={styles.supportingLineBar} aria-hidden="true" />
            <p className={styles.supportingLine}>
              Every contribution helps make spiritual wisdom accessible.
            </p>
            <span className={styles.supportingLineBar} aria-hidden="true" />
          </div>
        </div>

        <div className={styles.visual}>
          <div className={styles.goldRing} aria-hidden="true" />

          <div
            className={styles.editionSwitcher}
            role="radiogroup"
            aria-label="Bhagavad Gita edition"
            onKeyDown={handleToggleKeyDown}
          >
            <button
              type="button"
              role="radio"
              aria-checked={bookEdition === 'hindi'}
              className={`${styles.editionBtn} ${
                bookEdition === 'hindi' ? styles.editionBtnActive : ''
              }`}
              onClick={() => setBookEdition('hindi')}
            >
              <span lang="hi">हिंदी</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={bookEdition === 'english'}
              className={`${styles.editionBtn} ${
                bookEdition === 'english' ? styles.editionBtnActive : ''
              }`}
              onClick={() => setBookEdition('english')}
            >
              English
            </button>
          </div>

          <div className={styles.bookStage}>
            <div className={styles.book}>
              <div className={styles.backCover} aria-hidden="true" />
              <div className={styles.pages} aria-hidden="true" />
              <div className={styles.frontCover}>
                <div className={styles.spine} aria-hidden="true">
                  <span className={styles.spineBandTop} />
                  <span className={styles.spineBandBottom} />
                </div>
                <div className={styles.hinge} aria-hidden="true" />
                <img
                  src={hindiCover}
                  alt="Shrimad Bhagavad Gita Yatharoop (Hindi Edition) cover"
                  className={`${styles.cover} ${
                    bookEdition === 'hindi' ? styles.coverVisible : styles.coverHidden
                  }`}
                  width="340"
                  height="476"
                />
                <img
                  src={englishCover}
                  alt="Bhagavad-Gita As It Is (English Edition) cover"
                  className={`${styles.cover} ${
                    bookEdition === 'english' ? styles.coverVisible : styles.coverHidden
                  }`}
                  width="340"
                  height="476"
                />
              </div>
            </div>

            <div className={styles.pedestal} aria-hidden="true">
              <div className={styles.pedestalTop} />
              <div className={styles.pedestalBase} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom parchment verse banner & layered curved border */}
      <div className={styles.bottomStage}>
        <div className={`container ${styles.bannerWrap}`}>
          <figure id="verse" className={styles.parchmentBanner}>
            <blockquote className={styles.verseBlock}>
              <div className={styles.sanskrit} lang="sa">
                <p>य इदं परमं गुह्यं मद्भक्तेष्वभिधास्यति ।</p>
                <p>भक्तिं मयि परां कृत्वा मामेवैष्यत्यसंशयः ॥</p>
              </div>
              <div className={styles.transliteration}>
                <p>ya idaṁ paramaṁ guhyaṁ</p>
                <p>mad-bhakteṣv abhidhāsyati</p>
                <p>bhaktiṁ mayi parāṁ kṛtvā</p>
                <p>mām evaiṣyaty asaṁśayaḥ</p>
              </div>
              <p className={styles.translation}>
                &ldquo;For one who explains this supreme secret to the devotees,
                devotional service is guaranteed, and at the end he will come
                back to Me.&rdquo;
              </p>
            </blockquote>
            <figcaption className={styles.verseRef}>
              <span className={styles.refRule} aria-hidden="true" />
              <span>Bhagavad Gita 18.68</span>
              <span className={styles.refRule} aria-hidden="true" />
            </figcaption>
          </figure>
        </div>

        <svg
          className={styles.bottomCurve}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,26 C260,82 520,8 820,44 C1090,76 1280,46 1440,12 L1440,120 L0,120 Z"
            fill="#C9A66B"
            opacity="0.72"
          />
          <path
            d="M0,48 C300,98 620,24 940,56 C1160,78 1320,52 1440,28 L1440,120 L0,120 Z"
            fill="#6D2F24"
          />
          <path
            d="M0,74 C360,36 740,104 1140,68 C1280,55 1370,64 1440,74"
            fill="none"
            stroke="#C9A66B"
            strokeWidth="1.5"
            opacity="0.5"
          />
        </svg>
      </div>
    </section>
  );
}
