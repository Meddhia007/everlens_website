import { ImageResponse } from 'next/og';

export const alt = 'DNA Weddings | Archival Wedding Photography & Cinematography';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0F1413',
          padding: '44px',
          boxSizing: 'border-box',
        }}
      >
        {/* Editorial Frame */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: '1px solid rgba(234, 232, 218, 0.15)',
            padding: '52px 60px',
            boxSizing: 'border-box',
            backgroundColor: '#0F1413',
          }}
        >
          {/* Top Label */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                fontSize: 14,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: '#01A8B5',
                fontWeight: 600,
                fontFamily: 'sans-serif',
              }}
            >
              Archival Wedding Studio • Carthage & Worldwide
            </div>
          </div>

          {/* Center Brand Lockup */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              margin: '20px 0',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '18px',
              }}
            >
              <div
                style={{
                  fontFamily: 'sans-serif',
                  fontSize: 96,
                  fontWeight: 800,
                  color: '#EAE8DA',
                  letterSpacing: '0.04em',
                }}
              >
                DNA
              </div>
              <div
                style={{
                  fontFamily: 'serif',
                  fontStyle: 'italic',
                  fontSize: 80,
                  color: '#01A8B5',
                }}
              >
                Weddings
              </div>
            </div>

            {/* Brand Accent Line */}
            <div
              style={{
                width: '64px',
                height: '2px',
                backgroundColor: '#01A8B5',
                margin: '20px 0',
              }}
            />

            <div
              style={{
                fontSize: 24,
                color: '#EAE8DA',
                fontFamily: 'sans-serif',
                fontWeight: 500,
                letterSpacing: '0.03em',
                maxWidth: '750px',
                lineHeight: 1.4,
              }}
            >
              Archival Wedding Photography & Cinematography
            </div>

            <div
              style={{
                fontSize: 16,
                color: 'rgba(234, 232, 218, 0.65)',
                fontFamily: 'sans-serif',
                marginTop: '12px',
                letterSpacing: '0.02em',
              }}
            >
              Documented like art. Preserved for generations.
            </div>
          </div>

          {/* Bottom Quiet Footer */}
          <div
            style={{
              display: 'flex',
              width: '100%',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid rgba(234, 232, 218, 0.12)',
              paddingTop: '18px',
              fontSize: 14,
              color: 'rgba(234, 232, 218, 0.65)',
              fontFamily: 'sans-serif',
            }}
          >
            <div>Carthage • Sidi Bou Said • Destination Commissions</div>
            <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#01A8B5', fontWeight: 600 }}>
              DNA Weddings
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
