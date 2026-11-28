---
name: debate
description: Use when Kess types /debate or asks for Claude and ChatGPT to discuss, debate or criticise each other on a question and return one final answer. For plans, designs, hard-to-reverse decisions and root-cause questions, not routine or factual questions.
---

# Debate: Claude and ChatGPT criticise each other, one final answer

The value is independent criticism. A round where both sides agree politely is a failed round.

## Steps

1. **Draft.** Write your own answer to the question first, without calling ChatGPT. Keep it under 300 words. Do not show it to Kess yet.

2. **Round 1.** Send ChatGPT the question, the context it needs, and your draft:

   ```bash
   python -I "00 System/Scripts/ask_codex.py" <<'EOF'
   <prompt>
   EOF
   ```

   The script prints JSON: `session_id`, `reply`, `model`, or `error`. Keep the `session_id`.

   The prompt must contain, in this order:
   - the question in Kess's words
   - the facts ChatGPT cannot know (it starts with no memory of this conversation; it can read files in the vault, so give paths instead of pasting long content)
   - your draft, labelled as Claude's draft
   - this instruction, verbatim:

     > Criticise this draft. List only findings: errors, missing considerations, weak assumptions, and what you would decide differently and why. No praise, no summary. If you would give a different answer, state it. End with exactly one line: `VERDICT: AGREE` if you have no material objection left, otherwise `VERDICT: REVISE`.

3. **Respond.** For each finding decide: accept, reject with a reason, or unsure. Change your draft where you accept. Do not accept a point because ChatGPT said it; check it against the facts you have.

4. **Next round**, only if the verdict was `REVISE` and at least one finding was rejected or left unsure:

   ```bash
   python -I "00 System/Scripts/ask_codex.py" --resume <session_id> <<'EOF'
   <your revised draft, then each rejected finding with your reason, then the same closing instruction>
   EOF
   ```

5. **Stop** when the verdict is `AGREE`, or after 3 rounds, whichever comes first. Never run a fourth round.

6. **Final answer to Kess**, in the conversation's language and output shape:
   - the answer, first
   - what changed because of ChatGPT's criticism (one line each)
   - where the two still disagree, each side's reason in one line, and which you would go with
   - rounds used and the ChatGPT model

## Rules

- Do not send confidential Huawei figures (prices, volumes, margins). Describe them or point to the file.
- If the script returns `error`, tell Kess the error text and give your own answer, marked as not debated. Do not retry more than once.
- Each round takes roughly 20 to 60 seconds and uses Kess's ChatGPT plan allowance. Say how many rounds ran.
- If ChatGPT only restates your draft or agrees in round 1 without a single finding, say so plainly: the debate added nothing.
