
import type { ReactNode } from "react";
import Flag from "../components/Flag";
import type { MessageNode } from "./types";
import { parseMessage } from "./parser";

interface MessageRendererProps {
    message: string;
    flattenHeadings?: boolean;
}

function renderNodes(
    nodes: MessageNode[],
    flattenHeadings: boolean
): ReactNode[] {
    return nodes.map((node, index) => {
        switch (node.type) {
            case "text":
                return node.value;

            case "flag":
                return (
                    <span key={index} className="flag">
                        <Flag code={node.countryCode} className="flag" />
                    </span>
                );

            case "bold":
                return <strong key={index}>{renderNodes(node.children, flattenHeadings)}</strong>;

            case "italic":
                return <em key={index}>{renderNodes(node.children, flattenHeadings)}</em>;

            case "underline":
                return <u key={index}>{renderNodes(node.children, flattenHeadings)}</u>;

            case "code":
                return <code key={index}>{renderNodes(node.children, flattenHeadings)}</code>;

            case "heading": {
                const children = renderNodes(node.children, flattenHeadings);

                if (flattenHeadings) {
                    return <span key={index}>{children}</span>;
                }

                const Heading = `h${node.level}` as "h1" | "h2" | "h3";
                return <Heading key={index}>{children}</Heading>;
            }

            case "mini":
                return <small key={index}>{renderNodes(node.children, flattenHeadings)}</small>;
        }
    });
}

function MessageRenderer({
    message,
    flattenHeadings = false,
}: MessageRendererProps) {
    const parsed = parseMessage(message);

    return <>{renderNodes(parsed.nodes, flattenHeadings)}</>;
}

export default MessageRenderer;
