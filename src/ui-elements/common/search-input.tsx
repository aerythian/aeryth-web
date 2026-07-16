import { Search } from 'lucide-react';
import { useIntl } from 'react-intl';

interface SearchInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function SearchInput({ placeholder, value, onChange, className }: SearchInputProps) {
  const intl = useIntl();
  return (
    <div className={`relative ${className || ''}`}>
      <Search
        className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4"
        style={{ color: 'var(--brutalist-muted)' }}
      />
      <input
        type="search"
        placeholder={placeholder ?? intl.formatMessage({ defaultMessage: 'SEARCH...' })}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        style={{
          backgroundColor: 'var(--brutalist-bg)',
          color: 'var(--brutalist-fg)',
          borderColor: 'var(--brutalist-border)',
          fontSize: '12px',
          fontFamily: 'monospace',
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
        }}
        className="w-full pl-9 pr-4 py-2 border-2 focus:outline-none"
      />
    </div>
  );
}
