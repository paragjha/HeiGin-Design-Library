/**
 * Pixel type from any font: each filter reads the text once per cell and fills the whole cell with what
 * it finds. `.hero-pixel` in heroes.css applies them. Render this once in a section that uses the class.
 */
export function PixelType() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      {[2, 3].map((cell) => (
        <filter key={cell} id={`hero-pixel-${cell}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feFlood x={cell - 2} y={cell - 2} width="1" height="1" />
          <feComposite width={cell} height={cell} />
          <feTile result="cells" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={cell / 4} />
          <feComposite in2="cells" operator="in" />
          <feComponentTransfer result="dots">
            <feFuncA type="linear" slope="12" intercept="-5.5" />
          </feComponentTransfer>
          {cell === 3 ? (
            <feMorphology operator="dilate" radius="1" />
          ) : (
            <>
              <feOffset dx="1" result="right" />
              <feMerge result="pair">
                <feMergeNode in="dots" />
                <feMergeNode in="right" />
              </feMerge>
              <feOffset dy="1" result="below" />
              <feMerge>
                <feMergeNode in="pair" />
                <feMergeNode in="below" />
              </feMerge>
            </>
          )}
        </filter>
      ))}
    </svg>
  );
}
