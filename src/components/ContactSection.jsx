import { siteConfig } from '../config/siteConfig.js';
import styles from './ContactSection.module.css';

// Small inline icons so no icon library is needed.
function Icon({ type }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (type === 'email') {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </svg>
    );
  }
  if (type === 'whatsapp') {
    return (
      <svg {...common}>
        <path d="M21 12a9 9 0 0 1-13.4 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z" />
        <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-.8.8a3.5 3.5 0 0 1-1.5-1.5l.8-.8-1-2z" />
      </svg>
    );
  }
  if (type === 'instagram') {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="0.8" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </svg>
  );
}

export default function ContactSection() {
  const { email, whatsapp, instagram, otherLinks = [] } = siteConfig.contact;

  // Build one list of contact cards. "href" empty means "not configured yet".
  const items = [
    {
      key: 'email',
      type: 'email',
      label: 'Email',
      href: email ? `mailto:${email}` : '',
      value: email,
    },
    {
      key: 'whatsapp',
      type: 'whatsapp',
      label: 'WhatsApp',
      href: whatsapp,
      value: 'Chat with us',
    },
    {
      key: 'instagram',
      type: 'instagram',
      label: 'Instagram',
      href: instagram,
      value: 'Follow our updates',
    },
    ...otherLinks.map((link) => ({
      key: link.label,
      type: 'link',
      label: link.label,
      href: link.url,
      value: 'Visit',
    })),
  ];

  return (
    <div>
      <div className="section-heading">
        <span className="eyebrow">Contact</span>
        <h2>Get in touch with the team</h2>
        <p>
          Have a question about sponsorship or the initiative? Reach out using
          any of the channels below.
        </p>
      </div>

      <div className={styles.grid}>
        {items.map((item) => {
          const isExternal = item.href && !item.href.startsWith('mailto:');
          const content = (
            <>
              <span className={styles.icon}>
                <Icon type={item.type} />
              </span>
              <span>
                <strong className={styles.label}>{item.label}</strong>
                <span className={styles.value}>
                  {item.href ? (
                    item.value
                  ) : (
                    <mark className="edit-highlight">To be added</mark>
                  )}
                </span>
              </span>
            </>
          );

          return item.href ? (
            <a
              key={item.key}
              href={item.href}
              className={`card ${styles.item} ${styles.active}`}
              {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {content}
            </a>
          ) : (
            <div key={item.key} className={`card ${styles.item} ${styles.inactive}`}>
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}