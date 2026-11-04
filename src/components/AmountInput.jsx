import { formatDigits } from '../lib/money.js';

/** Rupiah field: shows dots as thousand separators, reports a plain number (or '' when empty). */
export default function AmountInput({ id, value, onChange, onBlur, ariaLabel, placeholder = '0' }) {
  return (
    <span className="amount-field">
      <span className="amount-prefix" aria-hidden="true">
        Rp
      </span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={ariaLabel}
        placeholder={placeholder}
        value={formatDigits(value)}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
          onChange(digits ? Number(digits) : '');
        }}
        onBlur={onBlur}
      />
    </span>
  );
}
