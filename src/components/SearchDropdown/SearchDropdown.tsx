import { useEffect, useRef, useState } from "react";
import "./SearchDropdown.css";

export interface SearchDropdownOption {
    value: string;
    detail?: string;
}

interface SearchDropdownProps {
    id: string;
    value: string;
    options: SearchDropdownOption[];
    onChange: (value: string) => void;
    onSelect: (value: string) => void;
    placeholder: string;
    optionsLabel: string;
    emptyMessage: string;
    noResultsMessage: string;
    disabled?: boolean;
    loading?: boolean;
    loadingMessage?: string;
    errorMessage?: string;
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
}: SearchDropdownProps) {
    const [open, setOpen] = useState(false);
    const pickerRef = useRef<HTMLDivElement>(null);
    const optionsId = `${id}-options`;
    const filteredOptions = options.filter(option =>
        option.value.toLowerCase().includes(value.trim().toLowerCase())
    );

    useEffect(() => {
        const handlePointerDown = (event: PointerEvent) => {
            if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, []);

    const selectOption = (optionValue: string) => {
        onSelect(optionValue);
        setOpen(false);
    };

    return (
        <div className="search-dropdown" ref={pickerRef}>
            <input
                id={id}
                type="text"
                value={value}
                autoComplete="off"
                placeholder={placeholder}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={open && !disabled}
                aria-controls={optionsId}
                disabled={disabled}
                onFocus={() => setOpen(true)}
                onClick={() => setOpen(true)}
                onChange={event => {
                    onChange(event.target.value);
                    setOpen(true);
                }}
                onKeyDown={event => {
                    if (event.key === "Escape") setOpen(false);
                    if (event.key === "ArrowDown") setOpen(true);
                    if (event.key === "Enter" && open && filteredOptions.length > 0) {
                        event.preventDefault();
                        selectOption(filteredOptions[0].value);
                    }
                }}
            />
            {open && !disabled && (
                <div
                    id={optionsId}
                    className="search-dropdown-options"
                    role="listbox"
                    aria-label={optionsLabel}
                >
                    {loading ? (
                        <p>{loadingMessage}</p>
                    ) : errorMessage ? (
                        <p>{errorMessage}</p>
                    ) : filteredOptions.length === 0 ? (
                        <p>{value.trim() ? noResultsMessage : emptyMessage}</p>
                    ) : (
                        filteredOptions.map(option => (
                            <button
                                type="button"
                                role="option"
                                aria-selected={value === option.value}
                                key={option.value}
                                onClick={() => selectOption(option.value)}
                            >
                                <span>{option.value}</span>
                                {option.detail && <span>{option.detail}</span>}
                            </button>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}

export default SearchDropdown;
