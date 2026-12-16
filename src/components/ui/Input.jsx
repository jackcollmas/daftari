import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { invalid = false, className = '', ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      className={`input ${invalid ? 'input--error' : ''} ${className}`.trim()}
      {...rest}
    />
  );
});

export default Input;
