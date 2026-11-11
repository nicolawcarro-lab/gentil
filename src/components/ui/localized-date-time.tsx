import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { displayDateKey, parsePortugueseDate, parse24HourTime } from '@/lib/site';

type Props = Omit<React.ComponentProps<typeof Input>, 'type' | 'value' | 'defaultValue' | 'onChange'> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

function LocalizedInput({ kind, value, defaultValue = '', onValueChange, name, required, ...props }: Props & { kind: 'date' | 'time' }) {
  const display = (v: string) => kind === 'date' ? displayDateKey(v) : v;
  const parse = kind === 'date' ? parsePortugueseDate : parse24HourTime;
  const [text, setText] = useState(display(value ?? defaultValue));
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (value !== undefined) setText(display(value)); }, [value, kind]);
  useEffect(() => {
    ref.current?.setCustomValidity(text && !parse(text) ? (kind === 'date' ? 'Informe uma data válida no formato DD/MM/AAAA.' : 'Informe um horário entre 00:00 e 23:59.') : '');
  }, [text, kind]);
  return <>
    {name && <input type="hidden" name={name} value={parse(text)} />}
    <Input {...props} ref={ref} type="text" inputMode="numeric" required={required}
      placeholder={kind === 'date' ? 'DD/MM/AAAA' : 'HH:MM'}
      maxLength={kind === 'date' ? 10 : 5} value={text}
      onChange={e => { const next = e.target.value; setText(next); const parsed = parse(next); if (parsed) onValueChange?.(parsed); }} />
  </>;
}
export function DateInput(props: Props) { return <LocalizedInput kind="date" {...props} />; }
export function TimeInput(props: Props) { return <LocalizedInput kind="time" {...props} />; }