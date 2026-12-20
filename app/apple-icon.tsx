import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 64,
          background: '#090C0E',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#01A8B5',
          fontFamily: 'sans-serif',
          fontWeight: 800,
          borderRadius: 36,
          letterSpacing: '0.02em',
        }}
      >
        DNA
      </div>
    ),
    {
      ...size,
    }
  );
}
