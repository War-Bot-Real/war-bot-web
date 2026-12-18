export type MessageNode =
    | { type: "text"; value: string }
    | { type: "flag"; countryCode: string }
    | { type: "bold"; children: MessageNode[] }
    | { type: "italic"; children: MessageNode[] }
    | { type: "underline"; children: MessageNode[] }
    | { type: "code"; children: MessageNode[] }
    | { type: "heading"; level: 1 | 2 | 3; children: MessageNode[] }
    | { type: "mini"; children: MessageNode[] };

export interface ParsedMessage {
    raw: string;
    nodes: MessageNode[];
}