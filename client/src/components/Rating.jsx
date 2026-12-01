export default function Rating({ value = 0, text }) {
  const stars = [1, 2, 3, 4, 5].map((i) => {
    if (value >= i) return '★';
    if (value >= i - 0.5) return '⯨';
    return '☆';
  });
  return (
    <span className="rating" aria-label={`Rated ${value} out of 5`}>
      <span className="stars">{stars.join('')}</span>
      {text && <span className="rating-text">{text}</span>}
    </span>
  );
}
