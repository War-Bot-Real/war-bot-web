import type { MessageNode, ParsedMessage } from "./types";

const tagMap = {
    b: "bold",
    i: "italic",
    u: "underline",
    c: "code",
    h1: "heading",
    h2: "heading",
    h3: "heading",
    m: "mini",
} as const;

type FormattingTag = keyof typeof tagMap;

const tokenRegex = /<[^>]*>/g;

export function parseMessage(raw: string): ParsedMessage {
    const nodes: MessageNode[] = [];
    const tokens = [...raw.matchAll(tokenRegex)];

    let position = 0;
    let tokenIndex = 0;

    function parseNodes(expectedTag?: FormattingTag): {
        nodes: MessageNode[];
        closed: boolean;
    } {
        const result: MessageNode[] = [];

        while (tokenIndex < tokens.length) {
            const token = tokens[tokenIndex];
            const tag = token[0];
            const start = token.index!;

            if (start > position) {
                result.push({
                    type: "text",
                    value: raw.slice(position, start),
                });
            }

            position = start + tag.length;
            tokenIndex++;

            // Closing tag
            const closingMatch = tag.match(/^<\/(b|i|u|c|h1|h2|h3|m)>$/);

            if (closingMatch) {
                if (closingMatch[1] === expectedTag) {
                    return { nodes: result, closed: true };
                }

                result.push({ type: "text", value: tag });
                continue;
            }

            // Flag
            const flagMatch = tag.match(/^<f=([A-Za-z]{2,3})>$/);

            if (flagMatch) {
                result.push({
                    type: "flag",
                    countryCode: flagMatch[1].toUpperCase(),
                });
                continue;
            }

            // Opening formatting tag
            const openingMatch = tag.match(/^<(b|i|u|c|h1|h2|h3|m)>$/);

            if (!openingMatch) {
                result.push({ type: "text", value: tag });
                continue;
            }

            const openingTag = openingMatch[1] as FormattingTag;
            const parsed = parseNodes(openingTag);

            // Preserve an unclosed opening tag as literal text.
            if (!parsed.closed) {
                result.push({ type: "text", value: tag });
                result.push(...parsed.nodes);
                continue;
            }

            const type = tagMap[openingTag];

            if (type === "heading") {
                result.push({
                    type: "heading",
                    level: Number(openingTag[1]) as 1 | 2 | 3,
                    children: parsed.nodes,
                });
            } else {
                result.push({
                    type,
                    children: parsed.nodes,
                });
            }
        }

        if (position < raw.length) {
            result.push({
                type: "text",
                value: raw.slice(position),
            });
            position = raw.length;
        }

        return { nodes: result, closed: false };
    }

    nodes.push(...parseNodes().nodes);

    return { raw, nodes };
}