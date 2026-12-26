---
paths:
  - "components/chat/**"
  - "lib/chat-inquiry.ts"
  - "app/api/chat-*/**"
---

## AI Chat Interface (HeroChat)

### Overview
Prominent AI chat interface in the Hero section, powered by ElevenLabs Conversational AI. Uses the same agent as the WhatsApp integration. Text-only for Phase 1.

### Components (`components/chat/`)
| Component | Description |
|-----------|-------------|
| `HeroChat.tsx` | Main container with ElevenLabs integration |
| `ChatInput.tsx` | Text input with send button |
| `ChatMessages.tsx` | Expandable conversation panel |
| `QuickActions.tsx` | Suggestion buttons (compare, licensing, technical) |
| `index.ts` | Barrel export |

### ElevenLabs Integration
- **SDK**: `@elevenlabs/react` with `useConversation` hook
- **Mode**: `textOnly: true` (no audio processing)
- **Agent ID**: `agent_8501kesasj5fe8b8rm6nnxcvn4kb` (same as WhatsApp)
- **Config**: `lib/constants.ts` → `ELEVENLABS.agentId`
- **Environment Variable**: `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`

### Features
- Glassmorphism styling matching site aesthetic
- Quick action buttons inside chat panel (not in hero - avoids redundancy with main CTAs)
- Expandable message panel with auto-scroll
- Welcome message with quick actions on first focus
- Locale passed to agent for multilingual support
- Error handling with retry capability
- **Lead capture**: Detects when AI collects customer email during conversation (progressive profiling) and sends notification to `bma_messenger_hub`
- **Escalation modal**: When AI triggers escalation, modal collects customer contact info for human follow-up

### UI States
**Collapsed (Default)** - Clean hero with only chat input:
```
┌───────────────────────────────────────────────────┐
│  Ask anything about our music solutions...    ➤  │
└───────────────────────────────────────────────────┘
```

**Expanded (On Focus)** - Welcome with quick actions:
```
┌───────────────────────────────────────────────────┐
│  BMAsia AI Assistant                        ─ ✕  │
├───────────────────────────────────────────────────┤
│  Hi! I can help you with:                        │
│  [ Compare solutions ] [ How licensing works ] [ Technical help ]
│  Or ask me anything!                             │
├───────────────────────────────────────────────────┤
│  Type your message...                         ➤  │
└───────────────────────────────────────────────────┘
```

**Conversation Active** - Quick actions disappear:
```
┌───────────────────────────────────────────────────┐
│  BMAsia AI Assistant                        ─ ✕  │
├───────────────────────────────────────────────────┤
│  Agent: Great question! Our pricing depends...   │
│                        You: How much does it cost │
├───────────────────────────────────────────────────┤
│  Type your message...                         ➤  │
└───────────────────────────────────────────────────┘
```

### Translations
All 8 language files include `chat` namespace with:
- `placeholder`, `send`, `assistantName`, `minimize`, `close`
- `quickActions.*` - Button labels
- `quickActionMessages.*` - Pre-defined messages sent when buttons clicked
- `status.*` - Connection states
- `errors.*` - Error messages
- `welcomeMessage`, `welcomePrompt`, `orAskAnything` - Welcome state strings

### Phase 2 (Planned)
Voice input/output using cheaper alternatives (Fish Audio or ChatterboxTTS).
