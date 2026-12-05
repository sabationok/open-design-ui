import { SearchInput } from '../SearchInput';
import { useSearchBox } from './SearchBoxContext';

/** The text input of SearchBox; reads the box's context. */
export function SearchBoxInput() {
  const { size, placeholder, text, setText } = useSearchBox();
  return (
    <div className="flex min-w-0 flex-1">
      <SearchInput
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        size={size}
        className="min-w-0"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
    </div>
  );
}
