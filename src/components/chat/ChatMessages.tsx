import ChatMessage from "./ChatMessage";
import TypingIndicator from "./TypingIndicator";

import type { Message } from "../../types/chat";

interface Props {
    messages: Message[];
    isLoading?: boolean;
}

export default function ChatMessages({
    messages,
    isLoading,
}: Props) {
    return (
        <div className="space-y-8">
            {messages.map((message, index) => (
                <ChatMessage
                    key={`${index}-${message.role}`}
                    role={message.role}
                    content={message.content}
                    generation={message.generation}
                />
            ))}

            {isLoading && <TypingIndicator />}
        </div>
    );
}