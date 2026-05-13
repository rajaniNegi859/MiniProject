import React, { useId } from 'react';

const InputField = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  hint,
  required = false,
  icon,
  rightElement,
  className = '',
  ...rest
}) => {
  const inputId = useId();
  const hasError = Boolean(error);

  return (
    <div className={`space-y-2 ${className}`}>
      {label ? (
        <label htmlFor={inputId} className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label}
          {required ? <span className="text-red-500"> *</span> : null}
        </label>
      ) : null}

      <div className="relative">
        {icon ? <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span> : null}
        <input
          id={inputId}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-800 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-200/60 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500 ${
            icon ? 'pl-10' : ''
          } ${rightElement ? 'pr-11' : ''} ${
            hasError
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200/60'
              : 'border-slate-200 dark:border-slate-800'
          }`}
          {...rest}
        />
        {rightElement ? <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div> : null}
      </div>

      {hasError ? (
        <p className="text-xs font-medium text-red-500">{error}</p>
      ) : hint ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
};

export default InputField;
