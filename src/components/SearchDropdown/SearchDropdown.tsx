import { useEffect, useRef, useState } from "react";
import "./SearchDropdown.css";

export interface SearchDropdownOption {
    value: string;
    label?: string;
    detail?: string;
}

interface SearchDropdownProps {
    id: string;
    value: string;
    options: SearchDropdownOption[];
    onChange: (value: string) => void;
    onSelect: (value: string) => void;
    placeholder?: string;
    optionsLabel?: string;
    emptyMessage?: string;
    noResultsMessage?: string;
    disabled?: boolean;
    loading?: boolean;
    loadingMessage?: string;
    errorMessage?: string;
    onInputClick?: () => void;
    className?: string;
    selectFirstOnEnter?: boolean;
}

function SearchDropdown({
    id,
    value,
    options,
    onChange,
    onSelect,
    placeholder,
    optionsLabel,
    emptyMessage,
    noResultsMessage,
    disabled = false,
    loading = false,
    loadingMessage = "Loading options...",
    errorMessage,
    onInputClick,
    className,
    selectFirstOnEnter = true,
}: SearchDropdownProps) {
    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const pickerRef = useRef<HTMLDivElement>(null);
    const optionsId = `${id}-options`;
    const filteredOptions = options.filter(option =>
        (option.label ?? option.value).toLowerCase().includes(value.trim().toLowerCase())
    );
    const emptyStateMessage = value.trim() ? noResultsMessage : emptyMessage;
    const showOptions = open && !disabled && (
        loading ||
        Boolean(errorMessage) ||
        filteredOptions.length > 0 ||
        Boolean(emptyStateMessage)
    );

    useEffect(() => {
        const handlePointerDown = (event: PointerEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                setOpen(false);
                setHighlightedIndex(-1);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, []);

    const selectOption = (optionValue: string) => {
        onSelect(optionValue);
        setOpen(false);
        setHighlightedIndex(-1);
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Escape") {
            setOpen(false);
            setHighlightedIndex(-1);
            return;
        }

        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            if (filteredOptions.length === 0) return;

            event.preventDefault();
            setOpen(true);
            setHighlightedIndex(current => {
                if (event.key === "ArrowDown") {
                    return current < filteredOptions.length - 1 ? current + 1 : 0;
                }

                return current > 0 ? current - 1 : filteredOptions.length - 1;
            });
            return;
        }

        if (event.key === "Enter" && open && filteredOptions.length > 0) {
            event.preventDefault();
            const optionIndex = highlightedIndex >= 0
                ? highlightedIndex
                : selectFirstOnEnter ? 0 : -1;

            if (optionIndex >= 0) {
                selectOption(filteredOptions[optionIndex].value);
            }
        }
    };

    return (
        <div className={`search-dropdown${className ? ` ${className}` : ""}`} ref={pickerRef}>
            <input
                id={id}
                type="text"
                value={value}
                autoComplete="off"
                placeholder={placeholder}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={showOptions}
                aria-controls={optionsId}
                disabled={disabled}
                onFocus={() => setOpen(true)}
                onClick={() => {
                    onInputClick?.();
                    setOpen(true);
                }}
                onChange={event => {
                    onChange(event.target.value);
                    setOpen(true);
                    setHighlightedIndex(-1);
                }}
                onKeyDown={handleKeyDown}
            />
            {showOptions && (
                <div
                    id={optionsId}
                    className="search-dropdown-options"
                    role="listbox"
                    aria-label={optionsLabel ?? "Options"}
                >
                    {loading ? (
                        <p>{loadingMessage}</p>
                    ) : errorMessage ? (
                        <p>{errorMessage}</p>
                    ) : filteredOptions.length === 0 ? (
                        <p>{emptyStateMessage}</p>
                    ) : (
                        filteredOptions.map((option, index) => (
                            <button
                                type="button"
                                role="option"
                                aria-selected={highlightedIndex === index || value === option.value}
                                key={option.value}
                                className={`search-dropdown-option${highlightedIndex === index ? " search-dropdown-option-highlighted" : ""}`}
                                onClick={() => selectOption(option.value)}
                            >
                                <span className="search-dropdown-label">{option.label ?? option.value}</span>
                                {option.detail && <span className="search-dropdown-detail">{option.detail}</span>}
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchDropdown;
