const STORAGE_KEY = 'iskcon_error_log';
const MAX_STORED_ERRORS = 50;

let initialized = false;
const originalConsoleError = console.error.bind(console);

function formatErrorDetails(error) {
  if (!error) return { message: 'Unknown error', stack: '' };
  if (error instanceof Error) {
    return {
      message: error.message || error.name || 'Error',
      stack: error.stack || '',
    };
  }
  if (typeof error === 'string') {
    return { message: error, stack: '' };
  }
  try {
    return { message: JSON.stringify(error), stack: '' };
  } catch {
    return { message: String(error), stack: '' };
  }
}

function saveToStorage(entry) {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const next = Array.isArray(existing) ? [...existing, entry] : [entry];
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(next.slice(-MAX_STORED_ERRORS))
    );
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function sendToDevServer(entry) {
  if (!import.meta.env.DEV) return;
  try {
    fetch('/__log-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never throw from the logger itself
  }
}

export function logError(source, error, extra = {}) {
  const { message, stack } = formatErrorDetails(error);
  const entry = {
    timestamp: new Date().toISOString(),
    source,
    url: typeof window !== 'undefined' ? window.location.href : '',
    message,
    stack,
    ...extra,
  };

  saveToStorage(entry);
  sendToDevServer(entry);
}

export function downloadErrorLog() {
  try {
    const entries = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const text = entries
      .map(
        (e) =>
          `[${e.timestamp}] [${e.source}] ${e.message}\nURL: ${e.url}${
            e.stack ? `\n${e.stack}` : ''
          }\n${'-'.repeat(60)}`
      )
      .join('\n');

    const blob = new Blob([text || 'No errors recorded.\n'], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'error.log';
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    // Ignore
  }
}

export function initErrorLogger() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.__downloadErrorLog = downloadErrorLog;

  // Catch uncaught JS errors and failed resource loads (capture phase)
  window.addEventListener(
    'error',
    (event) => {
      if (event.error) {
        logError('window.error', event.error, {
          file: event.filename,
          line: event.lineno,
          col: event.colno,
        });
      } else if (event.target && event.target !== window) {
        const tag = event.target.tagName || 'RESOURCE';
        const src = event.target.src || event.target.href || '';
        logError('resource.error', `Failed to load <${tag}>: ${src}`);
      }
    },
    true
  );

  // Catch unhandled Promise rejections (e.g. async Supabase/network errors)
  window.addEventListener('unhandledrejection', (event) => {
    logError('unhandledrejection', event.reason);
  });

  // Mirror console.error calls to error.log
  console.error = (...args) => {
    originalConsoleError(...args);
    const text = args
      .map((a) => (a instanceof Error ? a.stack || a.message : String(a)))
      .join(' ');
    if (!text.includes('/__log-error')) {
      logError('console.error', text);
    }
  };
}
