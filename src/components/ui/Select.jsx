import { forwardRef } from 'react';

const Select = forwardRef(function Select(
  { invalid = false, options, className = '', children, ...rest },
  ref,
) {
  return (
    <select
      ref={ref}
      className={`select ${invalid ? 'select--error' : ''} ${className}`.trim()}
      {...rest}
    >
      {options
        ? options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))
        : children}
    </select>
  );
});

export default Select;
