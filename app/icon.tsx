import { ImageResponse } from 'next/og';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 12,
          background: '#090C0E',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#01A8B5',
          fontFamily: 'sans-serif',
          fontWeight: 800,
          borderRadius: 6,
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
